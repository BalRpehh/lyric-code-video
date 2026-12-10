# Changelog

## Unreleased
- **More accurate web timing**: Auto now offers Whisper tiny/base/small, runs on WebGPU with a WASM fallback, and transcribes in 15 s slices instead of one 30 s window: on sung audio a 30 s window often collapses to `[MUSIK]` and loses the first verse, while 15 s slices keep the vocal dominant; their words are merged and deduplicated before alignment. For singing, small is the reliable model (base is faster but often misses words). Word starts are snapped to nearby onsets, near-miss words are matched fuzzily and missed words are interpolated by length. While transcribing it shows an elapsed timer, the model and whether it runs on GPU or CPU. The renderer types each word inside its real audio window (`ct` schedule) instead of spreading characters across a phrase. A/V export sync was verified sample-accurately with a click track. New check: `tests/web_accuracy_test.js`.
- **Auto timing can be canceled**: Whisper now runs in a Web Worker, so the page stays responsive and Cancel terminates it immediately. Auto now requires pasted lyrics (Whisper often mishears singing, so the video must use your words). The Auto panel also has an Auto/CPU/GPU device choice; on WebGPU the encoder runs in fp32 and the decoder in q4 (Whisper is very sensitive to encoder quantization), software adapters (SwiftShader/WARP) fall back to WASM, and a GPU run that exceeds its time budget (checked per 15 s slice) automatically retries on CPU. The progress line names the GPU. A successful run switches the timing method to Auto, and editing the lyrics or clip range clears the old result so stale timing cannot be exported by accident. Transformers.js is pinned to 3.8.1.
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
