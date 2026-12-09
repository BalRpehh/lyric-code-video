# Changelog

## Unreleased
- **More accurate web timing**: Auto now offers Whisper tiny/base/small, runs on WebGPU with a WASM fallback, decodes padded audio without crossing Whisper's 30 s chunk boundary (so a clip never costs an extra encoder pass), snaps word starts to nearby onsets, matches near-miss words fuzzily and interpolates missed words by length. While transcribing it shows an elapsed timer, the model and whether it runs on GPU or CPU. The renderer types each word inside its real audio window (`ct` schedule) instead of spreading characters across a phrase. A/V export sync was verified sample-accurately with a click track. New check: `tests/web_accuracy_test.js`.
- **Auto timing can be canceled**: Whisper now runs in a Web Worker, so the page stays responsive and Cancel terminates it immediately. Auto now requires pasted lyrics (Whisper often mishears singing, so the video must use your words). The Auto panel also has an Auto/CPU/GPU device choice; on WebGPU the encoder runs in fp32 and the decoder in q4 (Whisper is very sensitive to encoder quantization), software adapters (SwiftShader/WARP) fall back to WASM, and a GPU run that exceeds its time budget automatically retries on CPU. The progress line names the GPU, and choosing small for a clip over 30 s shows a speed hint. Transformers.js is pinned to 3.8.1.
- **Web app UI redesign**: studio-style layout with a sticky live preview, waveform selection, preset swatches, step progress, drag-and-drop audio, bilingual copy, a full-screen tap-sync mode and a cleaner mobile experience. The new UI lives in `web/index.html`, `web/studio.css` and `web/app.js`.

## 2.1.0
- **Web app (`web/`)**: make the video in the browser, on a phone or a computer, nothing to install and nothing uploaded. Choose song and lyrics, tap along (or Auto/Even) for timing, preview and export an MP4 (H.264, plus AAC audio where the browser supports it).
- Web app splits long lyric lines into short phrases (about 5 words) so the code stays readable, and `tests/web_smoke.py` exports a real MP4 in headless Chromium in CI.
- The web app reuses the same `engine.js` and `presets.json`; the lyrics-to-code logic is ported to JavaScript and checked against the Python scripts in CI (`tests/web_core_test.js`).

## 2.0.0
- 15 presets: clean, glitch, light, dracula, nord, gruvbox, monokai, synthwave, cyberpunk, mac, pastel, terminal, matrix, amber, vim. Defined in `resources/engine/presets.json` (theme, layout, effects, camera), extendable.
- New layouts: window (macOS), terminal (commands + output rows), vim (relative numbers, live status line), plus effects: neon glow, synthwave sun and grid, matrix rain, CRT scanlines/roll/flicker.
- One-command pipeline (`scripts/pipeline.py prepare|render|presets`), cross-platform (Windows, macOS, Linux), no Node needed.
- `draft_story.py`: rule-based first draft of the code for every preset family, so a valid video needs no hand-written timing.
- Transcription only for the chosen song range (much faster), word alignment for user-provided lyrics.
- Smoke test + CI for every preset, gallery generator.

## 1.0.0
- First version: `clean` and `glitch` presets, Remotion wrapper and Playwright renderer.
