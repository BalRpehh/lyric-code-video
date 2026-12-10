/*
 * Auto timing worker. Whisper runs here so the page stays responsive and Cancel can
 * terminate it immediately (WASM inference cannot be interrupted from the main thread).
 * Input:  { type:'run', id, model, device, pcm: Float32Array, opts }
 * Output: load/device/run/progress/done/error messages.
 */
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm';

let pipe = null, key = '';

const post = (m) => self.postMessage(m);

async function load(model, device, id) {
  const o = {
    device,
    progress_callback: (p) => {
      if (p && p.status === 'progress' && p.progress != null) post({ type: 'progress', id, p: p.progress });
    },
  };
  // Whisper is very sensitive to encoder quantization, so keep the encoder in fp32 and only
  // quantize the autoregressive decoder. Forced fp16 was much slower on some AMD/Windows GPUs.
  if (device === 'webgpu') o.dtype = { encoder_model: 'fp32', decoder_model_merged: 'q4' };
  pipe = await pipeline('automatic-speech-recognition', model, o);
  key = model + '|' + device;
  return pipe;
}

// Whisper's 30 s window regularly collapses to "[MUSIK]" on sung audio: the first half of a
// one-minute song gets no words at all, so the lyrics are then interpolated across the whole
// clip. 15 s windows keep the voice dominant and transcribe the verse reliably.
const WINDOW_S = 15;
const MIN_TAIL_S = 5; // don't spend a whole model pass on a tiny tail; extend the previous window

function planWindows(dur) {
  const out = [];
  for (let a = 0; a < dur; a += WINDOW_S) {
    if (dur - a < MIN_TAIL_S && out.length) { out[out.length - 1].b = dur; break; }
    out.push({ a, b: Math.min(dur, a + WINDOW_S) });
  }
  return out.length ? out : [{ a: 0, b: Math.max(0.25, dur) }];
}

function collectChunks(out, offset, end, into) {
  for (const c of out.chunks || []) {
    const text = String(c.text || '').trim();
    if (!text) continue;
    let s = Number(c.timestamp && c.timestamp[0]);
    let e = Number(c.timestamp && c.timestamp[1]);
    if (!isFinite(s)) continue;
    if (!isFinite(e) || e < s) e = s + 0.3;
    s += offset; e += offset;
    if (s > end + 0.15) continue;          // a token sitting in the 30 s padding
    e = Math.min(e, end);
    if (e <= s) e = s + 0.05;
    into.push({ text, timestamp: [s, e] });
  }
}

async function transcribe(pcm, opts, id, device, sr) {
  const wins = planWindows(pcm.length / sr);
  const chunks = [];
  for (let k = 0; k < wins.length; k++) {
    const w = wins[k];
    post({ type: 'window', id, index: k, total: wins.length, start: w.a, device });
    const a = Math.floor(w.a * sr), b = Math.min(pcm.length, Math.floor(w.b * sr));
    const out = await pipe(pcm.subarray(a, b), opts);
    collectChunks(out, w.a, w.b, chunks);
  }
  chunks.sort((x, y) => x.timestamp[0] - y.timestamp[0] || x.timestamp[1] - y.timestamp[1]);
  // A word split by a window boundary can be heard twice. Keep the longer copy; leave
  // genuinely different readings for the lyric aligner to skip as an extra ASR word.
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const out = [];
  for (const c of chunks) {
    const p = out[out.length - 1];
    if (p && norm(p.text) === norm(c.text) && Math.abs(p.timestamp[0] - c.timestamp[0]) < 0.4) {
      if (c.timestamp[1] - c.timestamp[0] > p.timestamp[1] - p.timestamp[0]) out[out.length - 1] = c;
      continue;
    }
    out.push(c);
  }
  return out;
}

self.onmessage = async (e) => {
  const d = e.data || {};
  if (d.type !== 'run') return;
  const { id, model, pcm, opts } = d;
  const sr = Number(d.sr) || 16000;
  let device = d.device === 'webgpu' ? 'webgpu' : 'wasm';
  try {
    if (!pipe || key !== model + '|' + device) {
      post({ type: 'load', id, device });
      try { await load(model, device, id); }
      catch (err) {
        if (device !== 'webgpu') throw err;
        device = 'wasm';
        post({ type: 'load', id, device });
        post({ type: 'device', id, device, fellBack: true });
        await load(model, device, id);
      }
      post({ type: 'device', id, device });
    }
    post({ type: 'run', id, device });
    let chunks;
    try {
      chunks = await transcribe(pcm, opts, id, device, sr);
    } catch (err) {
      if (device !== 'webgpu') throw err;
      device = 'wasm';
      post({ type: 'load', id, device });
      post({ type: 'device', id, device, fellBack: true });
      await load(model, device, id);
      post({ type: 'run', id, device });
      chunks = await transcribe(pcm, opts, id, device, sr);
    }
    // Keep the reply structured-cloneable (no tokens / BigInt).
    post({ type: 'done', id, out: { text: '', chunks } });
  } catch (err) {
    post({ type: 'error', id, message: String((err && err.message) || err) });
  }
};
