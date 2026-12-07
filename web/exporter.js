/* In-browser MP4 export: engine DOM -> SVG foreignObject -> canvas -> WebCodecs (H.264 + AAC) -> MP4Mux. */
(function (root) {
  'use strict';
  const XHTML = 'http://www.w3.org/1999/xhtml';

  // ---- DOM stage -> canvas (SVG foreignObject). The engine itself is not modified.
  function snapshotURL(stage, W, H) {
    const clone = stage.cloneNode(true);
    const src = stage.querySelectorAll('canvas'), dst = clone.querySelectorAll('canvas');
    src.forEach((c, i) => {            // cloned canvases are empty: swap in a picture of them
      const im = document.createElementNS(XHTML, 'img');
      im.setAttribute('src', c.toDataURL('image/png'));
      im.setAttribute('style', c.getAttribute('style') || '');
      im.setAttribute('width', c.width); im.setAttribute('height', c.height);
      dst[i].replaceWith(im);
    });
    clone.setAttribute('xmlns', XHTML);
    const xml = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  async function drawStage(ctx, stage, W, H) {
    const img = new Image();
    img.src = snapshotURL(stage, W, H);
    await img.decode();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
  }

  // ---- capability checks
  function codecCandidates(W, H) {
    const px = W * H, level = px <= 921600 ? '1f' : (px <= 2088960 ? '28' : '32');
    return ['64', '4d', '42'].map((p) => `avc1.${p}00${level}`);
  }
  async function pickVideoConfig(W, H, fps, bitrate) {
    if (typeof VideoEncoder === 'undefined') return null;
    for (const codec of codecCandidates(W, H)) {
      const cfg = { codec, width: W, height: H, bitrate, framerate: fps, avc: { format: 'avc' }, latencyMode: 'quality' };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r.supported) return r.config || cfg; } catch (e) { /* next */ }
    }
    return null;
  }
  async function pickAudioConfig() {
    if (typeof AudioEncoder === 'undefined') return null;
    const cfg = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 };
    try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return cfg; } catch (e) { /* none */ }
    return null;
  }
  async function capabilities(W, H, fps) {
    const v = await pickVideoConfig(W, H, fps, 4e6);
    const a = await pickAudioConfig();
    return { video: !!v, audio: !!a, foreignObject: true };
  }

  // ---- audio: slice + resample to 48 kHz stereo with a short fade in/out
  async function prepareAudio(buffer, start, dur) {
    const sr = 48000, n = Math.ceil(dur * sr);
    const ctx = new OfflineAudioContext(2, n, sr);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, 0.04);
    g.gain.setValueAtTime(1, Math.max(0.05, dur - 1.2)); g.gain.linearRampToValueAtTime(0, dur);
    src.connect(g); g.connect(ctx.destination);
    src.start(0, start, dur);
    return ctx.startRendering();
  }

  const chunkBytes = (c) => { const u = new Uint8Array(c.byteLength); c.copyTo(u); return u; };

  /**
   * opts: { stage, render(t), width, height, fps, duration, audioBuffer?, audioStart?, onProgress(p, note), signal }
   * returns { blob, hasAudio, note }
   */
  async function exportMP4(opts) {
    const { stage, render, width: W, height: H, fps, duration, onProgress, signal } = opts;
    const bitrate = Math.round(W * H * fps * 0.11);
    const vcfg = await pickVideoConfig(W, H, fps, bitrate);
    if (!vcfg) throw new Error('NO_H264');
    const test = opts.__testAAC || null;   // test hook: pre-encoded AAC frames
    const acfg = test ? { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 } : (opts.audioBuffer ? await pickAudioConfig() : null);

    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d', { alpha: false });
    const frames = Math.round(duration * fps);

    let avcC = null, mux = null, err = null;
    const vOut = [];  // collect until avcC known
    const venc = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description.buffer ? meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset, meta.decoderConfig.description.byteOffset + meta.decoderConfig.description.byteLength) : meta.decoderConfig.description);
        vOut.push([chunkBytes(chunk), chunk.type === 'key']);
      },
      error: (e) => { err = e; }
    });
    venc.configure(vcfg);

    // audio encoder (optional)
    let aOut = [], asc = null, aenc = null;
    if (acfg && !test) {
      aenc = new AudioEncoder({
        output: (chunk, meta) => {
          let d = chunkBytes(chunk);
          if (d.length > 7 && d[0] === 0xff && (d[1] & 0xf0) === 0xf0) d = d.slice((d[1] & 1) ? 7 : 9);  // strip ADTS if present
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !asc) asc = new Uint8Array(meta.decoderConfig.description instanceof ArrayBuffer ? meta.decoderConfig.description : meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset, meta.decoderConfig.description.byteOffset + meta.decoderConfig.description.byteLength));
          aOut.push(d);
        },
        error: (e) => { err = e; }
      });
      aenc.configure(Object.assign({}, acfg, { aac: { format: 'aac' } }));
    }

    // ---- video frames
    for (let n = 0; n < frames; n++) {
      if (signal && signal.aborted) { venc.close(); if (aenc) aenc.close(); throw new Error('ABORTED'); }
      if (err) throw err;
      render(n / fps);
      await drawStage(ctx, stage, W, H);
      const vf = new VideoFrame(canvas, { timestamp: Math.round(n * 1e6 / fps), duration: Math.round(1e6 / fps) });
      venc.encode(vf, { keyFrame: n % (fps * 2) === 0 });
      vf.close();
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 2));
      if (n % 3 === 0 || n === frames - 1) {
        onProgress && onProgress((n + 1) / frames * (acfg ? 0.92 : 0.98));
        await new Promise((r) => setTimeout(r, 0));   // let the UI breathe
      }
    }
    await venc.flush(); venc.close();

    // ---- audio
    if (test) { aOut = test.frames.map((f) => Uint8Array.from(atob(f), (c) => c.charCodeAt(0))); asc = new Uint8Array(test.asc); }
    else if (acfg) {
      onProgress && onProgress(0.93);
      const ab = await prepareAudio(opts.audioBuffer, opts.audioStart || 0, duration);
      const L = ab.getChannelData(0), R = ab.getChannelData(1), total = ab.length, step = 4096;
      for (let off = 0; off < total; off += step) {
        const nf = Math.min(step, total - off), data = new Float32Array(nf * 2);
        data.set(L.subarray(off, off + nf), 0); data.set(R.subarray(off, off + nf), nf);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: nf, numberOfChannels: 2, timestamp: Math.round(off / 48000 * 1e6), data });
        aenc.encode(ad); ad.close();
        while (aenc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 2));
      }
      await aenc.flush(); aenc.close();
    }
    if (err) throw err;
    if (!avcC) throw new Error('NO_AVCC');

    mux = new MP4Mux({
      width: W, height: H, fps, avcC,
      audio: acfg && aOut.length ? { sampleRate: 48000, channels: 2, bitrate: 128000, asc: asc || new Uint8Array([0x11, 0x90]) } : null
    });
    for (const [d, key] of vOut) mux.addVideo(d, key);
    for (const d of aOut) mux.addAudio(d);
    onProgress && onProgress(1);
    return { blob: mux.finish(), hasAudio: !!(acfg && aOut.length), bytes: vOut.reduce((s, x) => s + x[0].length, 0) };
  }

  root.LCVExport = { exportMP4, capabilities, drawStage, snapshotURL };
})(typeof self !== 'undefined' ? self : this);
