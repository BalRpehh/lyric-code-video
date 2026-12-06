# lyric-code-video

Turn any song into a vertical **9:16 video where the lyrics are typed as code**, word by word in sync with the music, inside a dark (or light, neon, retro...) editor with a tilting camera, zoom-outs and glitch effects.

![15 presets](docs/gallery.jpg)

- **15 presets**: VS Code dark, glitch, light, Dracula, Nord, Gruvbox, Monokai, synthwave, cyberpunk, macOS window, pastel, terminal, Matrix, amber CRT, Vim. [All of them](references/presets.md).
- **Word-accurate sync**: speech recognition (Whisper) finds when each word is sung; if you provide the lyrics, your wording is used and only the timing comes from the audio.
- **One command per stage**, no video editor needed. Output is a 1080x1920, 30 fps `.mp4` with your audio.
- Works as a **skill for coding agents** (Google Antigravity, Claude Code) or as a plain **command line tool**. Windows, macOS and Linux.

## Quick start (command line)

Needs Python 3.9+. Everything else (Playwright + Chromium, ffmpeg, Whisper) is installed on first run.

```bash
# 1) prepare: transcribes only the chosen part of the song, aligns your lyrics (optional), drafts the code
python scripts/pipeline.py prepare "song.mp3" --start 63 --dur 20 --preset dracula --lyrics lyrics.txt --lang en

# 2) look check: renders six stills (look/sheet.png) + an 8 s preview
python scripts/pipeline.py render --workdir "video-song" --preview

# 3) final video -> video-song/out.mp4
python scripts/pipeline.py render --workdir "video-song"
```

`--start/--dur` are seconds of the song to use (20 to 45 s works best). Between steps 1 and 2 you can edit `video-song/story.json` to improve the code text (keep the `"w"` word ranges). List presets with `python scripts/pipeline.py presets`.

## Use as an agent skill
Copy this folder (the one containing `SKILL.md`) to:

| agent | project | global |
|---|---|---|
| Google Antigravity | `.agents/skills/lyric-code-video/` | `~/.gemini/config/skills/lyric-code-video/` |
| Claude Code | `.claude/skills/lyric-code-video/` | `~/.claude/skills/lyric-code-video/` |

Check your agent's docs if your version uses a different path. Then put your mp3 (and lyrics) in the project and ask, e.g.:

> Use the lyric-code-video skill. Song: song.mp3, preset synthwave, part 1:03-1:23, language Indonesian.

The agent runs the pipeline, writes better code for the lyrics (`references/lyric-to-code.md`), checks the look sheet and renders the video.

## How it works
```
song.mp3 ──► transcribe (range only) ──► words + timings ─┐
lyrics.txt ──► align to the audio ─────────────────────────┤
                                                           ▼
                        draft_story.py: lyrics -> code (per preset family)  ──► story.json  (edit me)
                                                           ▼
                        build_project.py: timing + preset -> project.json
                                                           ▼
        engine.js (pure function of time) ──► Playwright screenshots ──► ffmpeg + audio ──► out.mp4
```
`engine.js` renders any frame from `project.json` alone, so the same engine also runs inside Remotion (`resources/remotion-template`, experimental, not covered by CI).

## Customize
- **Code text / effects**: edit `story.json` ([schema](references/story-schema.md)): chunks, `err` squiggles, `hl` highlight, autocomplete / glitch / bug events, zoom-out windows.
- **Look**: the `style` field overrides any preset value (colors, font size, tilt, glow...), see [styles](references/styles.md).
- **New preset**: add an entry to `resources/engine/presets.json` ([how](CONTRIBUTING.md)).
- **Font**: drop JetBrains Mono `.ttf` files into `resources/engine/fonts/` for the exact look; otherwise a system monospace font is used.

## Project layout
```
SKILL.md                  agent instructions (workflow, rules)
scripts/                  pipeline.py, transcribe.py, align_lyrics.py, draft_story.py, build_project.py, render_fallback.py, ...
resources/engine/         engine.js, presets.json, index.html
resources/remotion-template/   optional Remotion project using the same engine
references/               presets, story schema, lyrics-to-code guide, style notes
examples/                 invented example lyrics + stories
tests/smoke.py            renders every preset and checks the output
```

## Notes
- Speech recognition on loud music can mis-hear words. Passing the lyrics file and `--lang` fixes most of it.
- You are responsible for having the rights to the music and lyrics you use in a video. The examples in this repo use invented lyrics.
- Not affiliated with any editor or terminal product; the looks are inspired by common themes.

## License
MIT, see [LICENSE](LICENSE).

---
Bahasa Indonesia: [README_ID.md](README_ID.md)
