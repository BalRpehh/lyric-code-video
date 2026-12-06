# story.json (what you write) -> project.json (what the renderer reads)

```jsonc
{
  "preset": "clean",                       // any preset name, see presets.md (15 built in)
  "title": "song title",                   // used in the terminal output (clean)
  "file": "myFunction.ts",                 // clean: tab + breadcrumb name. glitch: faint name at the top. (name it after the song)
  "folder": "PROJECT", "branch": "main", "otherTab": "index.ts",   // clean chrome (optional)
  "audio": { "file": "song.mp3", "start": 12.0, "duration": 36 },  // song range in seconds
  "size":  { "width": 1080, "height": 1920, "fps": 30 },
  "wrapper": { "head": "async function myFunction(you) {", "tail": "}" },   // clean usually has it; glitch: null
  "lines": [ ... ],                        // see below
  "events": [ ... ],                       // optional, see below. Omit = preset defaults. [] = none.
  "camera": [ {"t": 14, "dur": 1.5} ],     // optional zoom-out windows (video seconds). Omit = auto.
  "terminal": { "cmd": "node play.js", "lines": [ {"t": 30, "text": "process exited with code 0", "cls": "ok"} ] },  // clean, shown on the final zoom-out
  "watermark": { "text": "", "sub": "" },  // optional
  "beats": [],                             // optional seconds
  "style": { "fontSize": 44, "c": { "str": "#a6d96b" } }   // optional overrides, see styles.md
}
```

## lines
A line is either `{ "blank": true }` (empty numbered line, appears with the next line) or:
```jsonc
{ "indent": 1,                 // 1 = 2 spaces (default), 2 = continuation line, 0 = none
  "error": "x is not defined", // optional red pill at the end of the line (editor presets), appears after the line is typed
  "out": "printed text",       // terminal presets: output row printed under the command after it is typed
  "outErr": true,              // print that output in the error colour
  "chunks": [
    { "text": "when(i.said(" },                         // scaffolding: no "w" -> typed fast just before the next timed chunk
    { "text": "\"hello there\"", "w": [0, 1] },         // typed from the start of word 0 to the end of word 1
    { "text": "\"oops\"", "w": 2, "err": true },        // "w": 2 = single word. err = red wavy underline
    { "text": "\"goodbye\"", "w": [3, 3], "hl": true }, // hl = highlighted box once typed (use for the last/important word)
    { "text": "));" }
  ] }
```
`w` indexes point into `words.json`. A chunk's text may be anything: the lyric words as a string, or turned into identifiers (`soWhat.if(you.call(me))`).

## events (video seconds)
| type | fields | preset | look |
|---|---|---|---|
| `autocomplete` | `t, dur, items:[{label, detail}]` | editors (ide/window/vim layouts) | suggestion list under the cursor, first item selected |
| `notResponding` | `t, dur` | any (made for glitch/cyberpunk) | red-bordered "Editor is not responding / Force quit" card with spinner |
| `bug` | `t, dur, from:[x,y], to:[x,y]` (0-1 of screen) | any (made for glitch/cyberpunk) | beetle crawling across the screen |
| `led` | `t, dur, text?, x?, y?` | any (made for glitch/cyberpunk) | small green "camera on" dot |
| `glitch` | `t, dur` | both | RGB split, coloured streaks, extra blur burst |

Defaults when `events` is omitted come from the preset (`defaults.events` in presets.json): `glitch` gets all of the events above, `cyberpunk` and `matrix` get glitch bursts only, the others none (the draft adds one `autocomplete` for editor presets).

## project.json
Same as the story plus: `presetDef` (the resolved preset, so renderers need nothing else), every chunk has `t0`/`t1` (video seconds), blank lines have `t`, `duration` is resolved, `camera`/`events`/`terminal` defaults are filled. Do not edit it by hand; change story.json and rebuild.
