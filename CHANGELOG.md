# Changelog

## 2.0.0
- 15 presets: clean, glitch, light, dracula, nord, gruvbox, monokai, synthwave, cyberpunk, mac, pastel, terminal, matrix, amber, vim. Defined in `resources/engine/presets.json` (theme, layout, effects, camera), extendable.
- New layouts: window (macOS), terminal (commands + output rows), vim (relative numbers, live status line), plus effects: neon glow, synthwave sun and grid, matrix rain, CRT scanlines/roll/flicker.
- One-command pipeline (`scripts/pipeline.py prepare|render|presets`), cross-platform (Windows, macOS, Linux), no Node needed.
- `draft_story.py`: rule-based first draft of the code for every preset family, so a valid video needs no hand-written timing.
- Transcription only for the chosen song range (much faster), word alignment for user-provided lyrics.
- Smoke test + CI for every preset, gallery generator.

## 1.0.0
- First version: `clean` and `glitch` presets, Remotion wrapper and Playwright renderer.
