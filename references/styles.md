# What the two original presets look like (measured from the two reference videos)

`clean` and `glitch` reproduce the two reference videos. The other presets reuse the same engine with different themes and layouts: see `presets.md`.

Both: 9:16, dark, one line being typed in the vertical middle (about 48-50% of the screen height), lines above scroll up, camera slightly tilted in 3D and slowly drifting, text typed word by word exactly while it is sung.

## clean  (reference video 1, ~60 s)
- Background near-black navy `#04040a`; editor panel slightly lighter, rounded border.
- Window chrome at the top while the camera is up there: tab `TS merryChristmas.ts ×`, second tab `bass.ts`, breadcrumb `PROJECT > src > file > f function`, window title top right.
- Gutter with line numbers `01 02 ...` in dim blue-grey, active line number brighter. Active line has a blue translucent band with a blue strip at the left edge.
- Code font JetBrains Mono, ~24 characters across the screen (so lines are cut at the right edge; the camera pans right as the cursor advances). Cursor: white vertical bar, solid while typing, blinking while idle.
- Colours: head calls magenta `#d46bf0`, properties blue `#3aa6e8`, variables lavender `#b794ff`, strings green `#a6d96b`, comments yellow italic `#d8c870`, braces orange.
- Faint mirrored reflection of the active line under it (fades downward).
- Red wavy underline on mistake words + small red pill with message at the end of the line.
- Autocomplete suggestion list under the cursor on an uncertain word.
- Last word highlighted with a blue box.
- Zoom-out ("overview") a few times: the whole editor becomes small, then zooms back. The last zoom-out shows the terminal panel with output (`process exited with code 0`).
- Camera nudges slightly (rotation kick) each time a new line starts. Slight motion blur while scrolling.

## glitch  (reference video 2, ~30 s)
- Background pure black. No window chrome; only a faint file name at the very top at the start.
- Bigger text (~16 characters across). Cursor: solid red block with a red glow, never blinks while typing.
- Colours: white text, red keywords (`never`, `always`, `god:`, `oh,`), pale blue properties, orange strings, grey comments.
- Depth of field: lines far from the active line are blurred and dimmed; the active line is sharp.
- Strong camera movement: bigger tilt (about 9 deg), shake, whip blur when moving to the next line, rgb-split + coloured streak bands during `glitch` events.
- Gag events: red-bordered "not responding" card with spinner and "Force quit" button, a beetle running over the screen, a tiny green "camera on" LED. Optional creator watermark top right (only if the user provides one).
- Scanlines + vignette.

## Tuning with `style` in story.json
`style` is deep-merged over the resolved preset (same shape as an entry in `resources/engine/presets.json`). Only write what you change:
```jsonc
"style": {
  "font":   { "size": 44, "lineH": 74, "charsAcross": 24 },   // charsAcross smaller = bigger text
  "view":   { "xAnchor": 0.64, "yAnchor": 0.48 },              // where the cursor sits on screen (0-1)
  "cursor": { "type": "bar", "color": "#ffffff" },             // bar | block | underline
  "colors": { "head": "#d46bf0", "prop": "#3aa6e8", "str": "#a6d96b", "com": "#d8c870" },
  "fx":     { "mb": 0.35, "glow": 0, "scanlines": 0, "vignette": 0.72, "dofPx": 0, "reflection": true },
  "cam":    { "tilt": { "y": 5, "x": 3, "z": 1.2 }, "drift": 10, "shake": 0, "kick": 0.8, "punch": 0.02 }
}
```
`fx.mb` scales motion blur (0 = off). `fx.dofPx` is blur per row of distance from the active line. `fx.glow` is neon glow in px. `cam.kick` is the camera nudge on every new line, `cam.punch` the zoom punch on `beats`.
To create a reusable look, add a preset to `presets.json` instead (see CONTRIBUTING.md).
