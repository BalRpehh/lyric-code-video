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

self.onmessage = async (e) => {
  const d = e.data || {};
  if (d.type !== 'run') return;
  const { id, model, pcm, opts } = d;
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
    let out;
    try { out = await pipe(pcm, opts); }
    catch (err) {
      if (device !== 'webgpu') throw err;
      device = 'wasm';
      post({ type: 'load', id, device });
      post({ type: 'device', id, device, fellBack: true });
      await load(model, device, id);
      post({ type: 'run', id, device });
      out = await pipe(pcm, opts);
    }
    // Keep the reply structured-cloneable (no tokens / BigInt).
    const chunks = (out.chunks || []).map((c) => ({
      text: String(c.text || ''),
      timestamp: Array.isArray(c.timestamp) ? [Number(c.timestamp[0]), Number(c.timestamp[1])] : null,
    }));
    post({ type: 'done', id, out: { text: String(out.text || ''), chunks } });
  } catch (err) {
    post({ type: 'error', id, message: String((err && err.message) || err) });
  }
};
