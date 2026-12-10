<div align="center">

# 🎵 lyric-code-video

**Turn any song into a vertical video where the lyrics are typed as code.**

Word-by-word sync with the music, inside a dark (or light, neon, retro...) editor with a tilting camera, zoom-outs and glitch effects.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Python](https://img.shields.io/badge/python-3.9%2B-blue.svg)
![Output](https://img.shields.io/badge/output-1080x1920%20%40%2030fps-purple.svg)
![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)

[English](README.md) · [Bahasa Indonesia](README_ID.md)

<img src="docs/gallery.jpg" alt="15 presets gallery" width="100%">

<!-- TIP: put a demo GIF or MP4 here, e.g. docs/demo.gif, then uncomment:
<img src="docs/demo.gif" alt="Demo" width="320">
-->

</div>

---

## ✨ Features

- 🎨 **15 presets**: VS Code dark, glitch, light, Dracula, Nord, Gruvbox, Monokai, synthwave, cyberpunk, macOS window, pastel, terminal, Matrix, amber CRT, Vim. See [all presets](references/presets.md).
- 🎯 **Word-accurate sync**: speech recognition ([Whisper](https://github.com/openai/whisper)) finds when each word is sung. If you provide the lyrics, **your wording is used** and only the timing comes from the audio.
- 🎬 **Cinematic effects**: tilting camera, zoom-outs, glitches, error squiggles, highlights and autocomplete popups.
- ⚡ **One command per stage**: no video editor needed. The output is a `1080x1920`, `30 fps` `.mp4` with your audio, ready for TikTok, Reels and Shorts.
- 🌐 **Web app for phones**: no install, runs in the browser ([try it](#-use-it-in-your-browser-works-on-phones)).
- 🤖 **Works as an agent skill** for coding agents (Google Antigravity, Claude Code) or as a plain **command line tool**.
- 💻 **Cross-platform**: Windows, macOS and Linux.
- 🛠️ **Fully hackable**: edit `story.json` to change the code text and effects, or override any style value.

---

## 📥 Installation

### 1. What you need

| Requirement | Required? | Notes |
| --- | --- | --- |
| **Python 3.9+** | ✅ Yes | [Download Python](https://www.python.org/downloads/). On Windows, tick **"Add Python to PATH"** during setup. |
| **Internet connection** | ✅ First run only | Used to download Chromium, ffmpeg and the Whisper model automatically. |
| **Git** | Optional | Only needed if you download with `git clone`. You can use the ZIP instead. |
| Playwright + Chromium, ffmpeg, Whisper | 🤖 Automatic | Installed on first run. Manual steps are below in case something fails. |

Check your Python version first:

```bash
python --version      # Windows
python3 --version     # macOS / Linux
```

> On macOS and Linux, use `python3` and `pip3` wherever this README says `python` and `pip`. On Windows you can also use `py`.

### 2. Download the project

**Option A: Git (recommended, easy to update)**

```bash
git clone https://github.com/BalRpehh/lyric-code-video.git
cd lyric-code-video
```

**Option B: ZIP (no Git needed)**

1. Open the [repository page](https://github.com/BalRpehh/lyric-code-video).
2. Click the green **Code** button, then **Download ZIP**.
3. Extract the ZIP and open a terminal inside the extracted folder (`lyric-code-video-main`).

### 3. Create a virtual environment (recommended)

A virtual environment keeps this project's packages separate from the rest of your system.

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

> If PowerShell blocks the script, run `Set-ExecutionPolicy -Scope Process Bypass` first, then activate again. In Command Prompt (CMD) use `.venv\Scripts\activate.bat` instead.

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

When it works, your terminal prompt starts with `(.venv)`.

### 4. Install the dependencies

```bash
pip install -r requirements.txt
```

> Playwright + Chromium, ffmpeg and Whisper are set up automatically the first time you run the pipeline, so the first run takes longer. It is normal.

### 5. Manual install (only if the automatic setup fails)

**ffmpeg**

| System | Command |
| --- | --- |
| Windows | `winget install ffmpeg` |
| macOS | `brew install ffmpeg` |
| Ubuntu / Debian | `sudo apt update && sudo apt install ffmpeg` |

Check it with `ffmpeg -version`.

**Playwright + Chromium**

```bash
pip install playwright
playwright install chromium
```

On Linux you may also need system libraries: `playwright install-deps chromium`.

### 6. Verify the installation

```bash
python scripts/pipeline.py presets
```

If you see the list of presets, you are ready to go. Want a deeper check? Run `pip install -r requirements-dev.txt` and then `python tests/smoke.py`, which renders every preset.

### 7. Update to the latest version

```bash
git pull
pip install -r requirements.txt
```

If you used the ZIP, download it again and replace the old folder.

### Troubleshooting

| Problem | Solution |
| --- | --- |
| `python` is not recognized | Reinstall Python with **Add Python to PATH** ticked, or try `py` (Windows) / `python3` (macOS, Linux). |
| `pip` is not recognized | Use `python -m pip install -r requirements.txt` instead. |
| `ffmpeg` not found | Install it with the table in step 5, then **restart your terminal**. |
| Chromium / Playwright errors | Run `playwright install chromium` (and `playwright install-deps chromium` on Linux). |
| First run is very slow or seems stuck | It is downloading Chromium and the Whisper model. Wait for it and keep your internet on. |
| Song path with spaces fails | Wrap the path in quotes: `"my song.mp3"`. |
| Words in the video are wrong | Pass `--lyrics lyrics.txt --lang en` (or `id`) so your own wording is used. |
| Fonts look different | Drop JetBrains Mono `.ttf` files into `resources/engine/fonts/`. |

Still stuck? [Open an issue](https://github.com/BalRpehh/lyric-code-video/issues) and include your OS, Python version and the full error message.

---

## 🚀 Quick start

Finished the [installation](#-installation)? Then you only need three commands:

```bash
# 1) Prepare: transcribes only the chosen part of the song,
#    aligns your lyrics (optional) and drafts the code
python scripts/pipeline.py prepare "song.mp3" --start 63 --dur 20 --preset dracula --lyrics lyrics.txt --lang en

# 2) Look check: renders six stills (look/sheet.png) + an 8 s preview
python scripts/pipeline.py render --workdir "video-song" --preview

# 3) Final video -> video-song/out.mp4
python scripts/pipeline.py render --workdir "video-song"
```

| Option | Meaning |
| --- | --- |
| `--start` | Second of the song where the clip starts |
| `--dur` | Length of the clip in seconds (**20 to 45 s works best**) |
| `--preset` | Visual theme (list them with `python scripts/pipeline.py presets`) |
| `--lyrics` | Optional text file with your lyrics (recommended) |
| `--lang` | Language code of the song (e.g. `en`, `id`) |

> 💡 Between steps 1 and 2 you can edit `video-song/story.json` to improve the code text. Just keep the `"w"` word ranges intact.

---

## 🌐 Use it in your browser (works on phones)

No Python, no install. Open the web app, pick your song, paste the lyrics, tap along to the beat and export an `.mp4`:

**https://balrpehh.github.io/lyric-code-video/web/**

| | Web app | Command line / agent skill |
| --- | --- | --- |
| Install | none | Python + dependencies |
| Phone | ✅ (Chrome on Android recommended) | ❌ |
| Word timing | tap along (accurate), Auto (Whisper, GPU when available) or Even | automatic with Whisper |
| Quality | 540p / 720p / 1080p, rendered in your browser | 1080p, rendered by ffmpeg |

Everything runs on your device, nothing is uploaded. Keep the screen on while it renders. The browser needs WebCodecs (recent Chrome, Edge, Android Chrome or Safari).

Auto timing runs Whisper on WebGPU when the browser supports it (WASM otherwise; software GPU adapters are skipped), with tiny/base/small models and an Auto/CPU/GPU device choice. Paste the lyrics first: Auto only matches their timing to the song and does not transcribe them, because Whisper often mishears singing. Whisper runs on 15 s slices, not one 30 s window: a 30 s window often collapses to `[MUSIK]` on sung audio and loses the first verse, while the 15 s slices keep the voice dominant; their words are merged before alignment. For singing, small is the reliable model (base is faster but often misses words). The GPU runs a full-precision encoder with a q4 decoder, and falls back to CPU automatically if a slice takes too long. Whisper runs in a Web Worker, so the page stays responsive and it can be canceled mid-run; the progress line shows the elapsed time, model and GPU/CPU. Word starts are nudged to nearby audio onsets, near-miss lyric words are matched fuzzily, and the typing animation follows each word's own timing instead of spreading characters over the whole phrase. A successful run switches the timing method to Auto; editing the lyrics or clip range clears the result so stale timing cannot be exported by accident.

> To host it yourself: *Settings → Pages → Deploy from a branch → `main` / `(root)`*, then open `/web/`.

---

## 🤖 Use as an agent skill

Copy this folder (the one containing `SKILL.md`) to:

| Agent | Project | Global |
| --- | --- | --- |
| Google Antigravity | `.agents/skills/lyric-code-video/` | `~/.gemini/config/skills/lyric-code-video/` |
| Claude Code | `.claude/skills/lyric-code-video/` | `~/.claude/skills/lyric-code-video/` |

Check your agent's docs if your version uses a different path. Then put your mp3 (and lyrics) in the project and ask, for example:

> Use the lyric-code-video skill. Song: song.mp3, preset synthwave, part 1:03-1:23, language Indonesian.

The agent runs the pipeline, writes better code for the lyrics (see [`references/lyric-to-code.md`](references/lyric-to-code.md)), checks the look sheet and renders the video.

---

## ⚙️ How it works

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

---

## 🎛️ Customize

- **Code text and effects**: edit `story.json` ([schema](references/story-schema.md)). You can control chunks, `err` squiggles, `hl` highlights, autocomplete / glitch / bug events and zoom-out windows.
- **Look**: the `style` field overrides any preset value (colors, font size, tilt, glow...). See [styles](references/styles.md).
- **New preset**: add an entry to `resources/engine/presets.json` ([how to](CONTRIBUTING.md)).
- **Font**: drop JetBrains Mono `.ttf` files into `resources/engine/fonts/` for the exact look. Otherwise a system monospace font is used.

---

## 🎯 Tips for the best result

1. **Always pass `--lyrics` and `--lang`.** Speech recognition on loud music can mis-hear words, and this fixes most of it.
2. **Pick the best 20 to 45 seconds**, usually the hook or the chorus.
3. **Run the look check** (`--preview`) before the final render to save time.
4. **Polish `story.json`** by hand: a few well-placed errors, highlights and glitches make the video feel much more alive.
5. **Try several presets.** The same song looks very different in `dracula`, `synthwave` and `matrix`.

---

## 📁 Project layout

```
SKILL.md                       agent instructions (workflow, rules)
scripts/                       pipeline.py, transcribe.py, align_lyrics.py, draft_story.py,
                               build_project.py, render_fallback.py, ...
resources/engine/              engine.js, presets.json, index.html
resources/remotion-template/   optional Remotion project using the same engine
references/                    presets, story schema, lyrics-to-code guide, style notes
examples/                      invented example lyrics + stories
tests/smoke.py                 renders every preset and checks the output
```

---

## 🧪 Tests

`tests/smoke.py` renders every preset and checks the output.

```bash
pip install -r requirements-dev.txt
python tests/smoke.py
```

---

## 🤝 Contributing

Contributions are welcome, especially **new presets**, bug fixes and better lyric-to-code drafting. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and see the [CHANGELOG](CHANGELOG.md) for what changed.

---

## ⚖️ Legal notes

- You are responsible for having the rights to the music and lyrics you use in a video. The examples in this repo use invented lyrics.
- Not affiliated with any editor or terminal product. The looks are inspired by common themes.

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

If this project is useful to you, consider giving it a ⭐

</div>
