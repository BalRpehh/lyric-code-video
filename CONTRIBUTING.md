# Contributing

## Add a preset (most welcome)
1. Open `resources/engine/presets.json`. Copy a similar preset, give it a new key and add the key to `"order"`. Use `"extends": "<other>"` to only override what differs.
2. Fields: `layout` (`ide` | `window` | `term` | `vim` | `bare`), `family` (draft pattern set: `ide` | `glitch` | `term` | `vim`), `colors` (syntax), `ui` (chrome colours), `fx` (glow, scanlines, vignette, reflection, rain, grid, crt...), `cam` (tilt, drift, shake), `defaults` (camera windows and events), `draft` (wrapper, file extension).
3. Check it: `python tests/smoke.py`, then look at it: `python scripts/make_gallery.py` (regenerates `docs/gallery*` and `references/presets.md`). Text must stay readable in follow view and in the zoom-out; light themes need `reflection: false` and a light `vignetteRGB`.
4. Add a line to `CHANGELOG.md`.

## Engine changes
`resources/engine/engine.js` is a pure function of time (`renderFrame(t)`): no randomness without a fixed seed, no `Date.now()`, no state between frames. The Remotion template copy `resources/remotion-template/src/engine.js` must be identical (the smoke test checks this).

## Style
Python 3.9+, standard library plus playwright/pillow only. Scripts must work on Windows (no bash, UTF-8 output via `common.utf8()`). Do not add song lyrics from real songs to examples or docs: use invented lyrics.
