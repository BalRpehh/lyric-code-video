/* Minimal MP4 muxer: one H.264 (avc1) video track + optional AAC-LC audio track, faststart (moov before mdat).
 * Input: WebCodecs EncodedVideoChunk / EncodedAudioChunk (video in 'avc' format, no B-frames).
 * Usage:
 *   const m = new MP4Mux({width, height, fps, avcC: Uint8Array, audio: {sampleRate, channels, asc: Uint8Array} | null});
 *   m.addVideo(uint8, isKey); m.addAudio(uint8);  ... const blob = m.finish();
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MP4Mux = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const enc = new TextEncoder();
  const u32 = (n) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  const u16 = (n) => new Uint8Array([(n >>> 8) & 255, n & 255]);
  const u8 = (n) => new Uint8Array([n & 255]);
  const str = (s) => enc.encode(s);
  function cat(...parts) {
    let n = 0; for (const p of parts) n += p.length;
    const out = new Uint8Array(n); let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  const box = (type, ...payload) => { const body = cat(...payload); return cat(u32(body.length + 8), str(type), body); };
  const fullbox = (type, ver, flags, ...payload) => box(type, u8(ver), new Uint8Array([(flags >> 16) & 255, (flags >> 8) & 255, flags & 255]), ...payload);
  const zeros = (n) => new Uint8Array(n);
  const MATRIX = cat(u32(0x00010000), u32(0), u32(0), u32(0), u32(0x00010000), u32(0), u32(0), u32(0), u32(0x40000000));

  // MPEG-4 descriptor length (single byte form is enough here, but write the 4-byte form for safety)
  const desc = (tag, ...payload) => { const body = cat(...payload); const n = body.length; return cat(u8(tag), new Uint8Array([0x80 | ((n >> 21) & 0x7f), 0x80 | ((n >> 14) & 0x7f), 0x80 | ((n >> 7) & 0x7f), n & 0x7f]), body); };

  class MP4Mux {
    constructor(o) {
      this.o = o; this.v = []; this.vKey = []; this.a = [];
      this.W = o.width; this.H = o.height; this.fps = o.fps;
    }
    addVideo(data, key) { this.v.push(data); if (key) this.vKey.push(this.v.length); }
    addAudio(data) { this.a.push(data); }
    _stts(count, delta) { return fullbox('stts', 0, 0, u32(1), u32(count), u32(delta)); }
    _videoTrak(offset) {
      const { W, H, fps } = this, n = this.v.length, TS = fps * 1000, dur = n * 1000;
      const tkhd = fullbox('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(Math.round(dur / TS * 1000)), zeros(8), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(W << 16), u32(H << 16));
      const mdhd = fullbox('mdhd', 0, 0, u32(0), u32(0), u32(TS), u32(dur), u16(0x55c4), u16(0));
      const hdlr = fullbox('hdlr', 0, 0, u32(0), str('vide'), zeros(12), str('VideoHandler\0'));
      const vmhd = fullbox('vmhd', 0, 1, zeros(8));
      const dinf = box('dinf', fullbox('dref', 0, 0, u32(1), fullbox('url ', 0, 1)));
      const avc1 = box('avc1', zeros(6), u16(1), zeros(16), u16(W), u16(H), u32(0x00480000), u32(0x00480000), u32(0), u16(1), zeros(32), u16(0x18), u16(0xffff), box('avcC', this.o.avcC));
      const stsd = fullbox('stsd', 0, 0, u32(1), avc1);
      const stts = this._stts(n, 1000);
      const stss = fullbox('stss', 0, 0, u32(this.vKey.length), ...this.vKey.map(u32));
      const stsc = fullbox('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1));
      const stsz = fullbox('stsz', 0, 0, u32(0), u32(n), ...this.v.map((d) => u32(d.length)));
      const stco = fullbox('stco', 0, 0, u32(1), u32(offset));
      const stbl = box('stbl', stsd, stts, stss, stsc, stsz, stco);
      return box('trak', tkhd, box('mdia', mdhd, hdlr, box('minf', vmhd, dinf, stbl)));
    }
    _audioTrak(offset) {
      const { sampleRate, channels, asc } = this.o.audio, n = this.a.length, dur = n * 1024;
      const movieDur = Math.round(dur / sampleRate * 1000);
      const tkhd = fullbox('tkhd', 0, 3, u32(0), u32(0), u32(2), u32(0), u32(movieDur), zeros(8), u16(0), u16(0), u16(0x0100), u16(0), MATRIX, u32(0), u32(0));
      const mdhd = fullbox('mdhd', 0, 0, u32(0), u32(0), u32(sampleRate), u32(dur), u16(0x55c4), u16(0));
      const hdlr = fullbox('hdlr', 0, 0, u32(0), str('soun'), zeros(12), str('SoundHandler\0'));
      const smhd = fullbox('smhd', 0, 0, u16(0), u16(0));
      const dinf = box('dinf', fullbox('dref', 0, 0, u32(1), fullbox('url ', 0, 1)));
      const dsi = desc(0x05, asc);
      const dcd = desc(0x04, u8(0x40), u8(0x15), new Uint8Array([0, 0, 0]), u32(this.o.audio.bitrate || 128000), u32(this.o.audio.bitrate || 128000), dsi);
      const esds = fullbox('esds', 0, 0, desc(0x03, u16(2), u8(0), dcd, desc(0x06, u8(2))));
      const mp4a = box('mp4a', zeros(6), u16(1), zeros(8), u16(channels), u16(16), u16(0), u16(0), u32(sampleRate << 16), esds);
      const stsd = fullbox('stsd', 0, 0, u32(1), mp4a);
      const stts = this._stts(n, 1024);
      const stsc = fullbox('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1));
      const stsz = fullbox('stsz', 0, 0, u32(0), u32(n), ...this.a.map((d) => u32(d.length)));
      const stco = fullbox('stco', 0, 0, u32(1), u32(offset));
      return box('trak', tkhd, box('mdia', mdhd, hdlr, box('minf', smhd, dinf, box('stbl', stsd, stts, stsc, stsz, stco))));
    }
    _moov(vOff, aOff) {
      const hasA = !!(this.o.audio && this.a.length);
      const vDur = Math.round(this.v.length / this.fps * 1000);
      const aDur = hasA ? Math.round(this.a.length * 1024 / this.o.audio.sampleRate * 1000) : 0;
      const mvhd = fullbox('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(Math.max(vDur, aDur)), u32(0x00010000), u16(0x0100), u16(0), zeros(8), MATRIX, zeros(24), u32(hasA ? 3 : 2));
      return box('moov', mvhd, this._videoTrak(vOff), ...(hasA ? [this._audioTrak(aOff)] : []));
    }
    finish() {
      const ftyp = box('ftyp', str('isom'), u32(512), str('isom'), str('iso2'), str('avc1'), str('mp41'));
      const vSize = this.v.reduce((s, d) => s + d.length, 0), aSize = this.a.reduce((s, d) => s + d.length, 0);
      const hasA = !!(this.o.audio && this.a.length);
      const moov0 = this._moov(0, 0);
      const base = ftyp.length + moov0.length + 8;  // + mdat header
      const moov = this._moov(base, base + vSize);
      const mdatHead = cat(u32(vSize + (hasA ? aSize : 0) + 8), str('mdat'));
      return new Blob([ftyp, moov, mdatHead, ...this.v, ...(hasA ? this.a : [])], { type: 'video/mp4' });
    }
  }
  return MP4Mux;
});
