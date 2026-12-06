---
name: lyric-code-video
description: Turns a song (mp3, optional lyrics) into a vertical 9:16 "lyrics typed as code" video for TikTok, Reels and Shorts - the lyrics are rewritten as pseudo-code (JavaScript/TypeScript) and typed word-by-word in sync with the music inside a code editor, with tilting camera, zoom-outs and glitch effects. Use when the user sends an mp3 (or names a song file) and wants a lyric video in code-editor / coding / typing style, or says "video lirik kode", "video lirik ala coding", "lyrics as code", "code typing lyric video", "lyric video coding". 15 presets - clean (VS Code), glitch (red cursor, blur, bug), light, dracula, nord, gruvbox, monokai, synthwave, cyberpunk, mac, pastel, terminal, matrix, amber, vim. Output is always 1080x1920 (9:16); not for horizontal videos or karaoke-style captions.
---

# lyric-code-video

Input: an **mp3** (required), a **preset** (default `clean`; 15 available, see `references/presets.md` or run `python SKILL_DIR/scripts/pipeline.py presets`), a **time range** of the song (default: best 30-45 s), optionally the **lyrics** (a text file or pasted text; gives exact wording).
Output: `out.mp4`, 1080x1920, 30 fps, with the song's audio, ready to post.

Reply to the user in the language they write in (usually Indonesian). Keep the lyrics in their original language.
`SKILL_DIR` = the folder containing this file. Commands below use `python`; on macOS/Linux it may be `python3`. Everything works on Windows (no bash, no Node needed).

## Before you start
- If the user did not give a song file, ask for it in one short question (and the time range only if the song is long and they have a preference). Do not ask about anything else: choose sensible defaults for preset, range and language and tell the user what you chose.
- Other audio formats (wav, m4a, flac...) usually work, because the scripts read audio through ffmpeg. If one fails, convert it to mp3 (for example `ffmpeg -i song.m4a song.mp3`) and keep the original untouched.
- Do not download songs from the internet. Work only with the file the user provides. The user is responsible for having the rights to the music and lyrics; mention this in one short line only in the final message, not as a lecture.

## The whole job is 3 commands

```
python SKILL_DIR/scripts/pipeline.py prepare "<song.mp3>" --start <sec> --dur <sec> --preset clean [--lyrics lyrics.txt] [--lang id] [--title "song name"]
   (read the printed code preview, polish story.json if you can improve it - see step 2)
python SKILL_DIR/scripts/pipeline.py render --workdir "<the video-... folder printed by prepare>" --preview
   (open look/sheet.png and check it - see step 3)
python SKILL_DIR/scripts/pipeline.py render --workdir "<the video-... folder>"
```
All files go to `video-<song>/` next to the mp3. The first run installs things (faster-whisper, playwright + Chromium about 150 MB, ffmpeg via static-ffmpeg, a speech model) and takes several minutes. Later runs are fast. Do not interrupt installs; if a command seems to hang for more than ~5 minutes, stop it and run `python SKILL_DIR/scripts/check_env.py --fix` to see which part is stuck.

## Steps

**1. Choose range, preset, language.**
- Time range: use what the user said (`1:03-1:23` means 63 to 83 seconds; `--start 63 --dur 20`). If none was given and the song is long, pick 30-45 s around the chorus or hook and tell the user which. 20-45 s works best.
- Always pass `--start/--dur`: transcribing a whole 3-4 minute song on a laptop CPU takes many minutes, the range takes well under one.
- Preset: use the one the user named. If they described a mood instead ("gelap", "retro", "lucu", "hacker"), choose from the table "Choosing by song" in `references/presets.md`. If nothing was said, use `clean`. Presets can be mixed only by editing `presets.json`.
- Language: pass `--lang id|en|...` when you know it, it improves accuracy a lot.
- With lyrics: pass `--lyrics`. The wording then comes from the file and only the timing from the audio. The prepare output prints the match rate (the script shows a WARNING below 50%); anything under ~60% is suspicious and usually means wrong language or very loud music: retry with `--lang`, or `--model small`.
- If the user pasted lyrics in the chat, save them to a `lyrics.txt` next to the mp3 first (one line per sung line, original language, no extra notes).

**2. Prepare, then polish `story.json`.** `prepare` already writes a valid, renderable `story.json` (rule-based draft) and prints a code preview. If you can, improve it by editing only the `"text"` of chunks, following `references/lyric-to-code.md` (turn lyric lines into code that still reads as the song, add a mistake/err moment, autocomplete on an uncertain word, `hl` on the last word). Rules:
  - Never change a chunk's `"w"` range or the order of chunks; that is what keeps the typing in sync with the singing.
  - Fix obviously wrong words from speech recognition in the `text` (timing stays).
  - Do not hand-write story.json from scratch unless the draft is unusable. Field reference: `references/story-schema.md`.
  - Keep each code line short enough to fit the screen width (see Troubleshooting) and keep the meaning of the lyric recognizable in the code.

**3. Look check (never skip).** `render --preview` builds `project.json`, renders six stills into `look/sheet.png` and an 8 s low-res `preview.mp4`. Open the sheet image and check: text readable, the active line not cut off mid-word, words appear when sung, no overlapping popups, last word highlighted. Fix `story.json` and run again until it looks right. What the styles should look like: `references/styles.md`.

**4. Final render.** Run `render` without `--preview`. About 1-2 minutes per 30 s of video at full resolution. It prints the size, duration and whether audio is present; the duration must equal the expected one and `audio=yes`. If either is wrong, do not hand the file over: find the cause (see Troubleshooting) and render again.

**5. Hand over.** Tell the user, in their language and in a few short lines:
  - the path of `out.mp4`,
  - which song range and preset you used (and the language if you chose it),
  - how to ask for changes: another preset, another range, or editing a specific line,
  - one short line that they need the rights to the music and lyrics they post.

## Done checklist
- `look/sheet.png` was opened and checked, and the problems found were fixed.
- `out.mp4` exists, duration matches the requested range, `audio=yes`.
- No chunk `"w"` range or chunk order was changed in `story.json`.
- The user knows the file path, the range and the preset used.

## Optional
- Remotion renderer (`resources/remotion-template/`, same engine) only if the user asks for it; the default pipeline does not need it.
- `beats` (seconds) for a zoom punch on each beat; `watermark` `{text, sub}` top-right only if the user supplies the text (never copy a watermark from the reference videos); `style` overrides: `references/styles.md`.
- Exact font: put JetBrains Mono `JetBrainsMono-Regular.ttf`, `-Italic.ttf`, `-Bold.ttf` into `SKILL_DIR/resources/engine/fonts/`. Without it a system monospace font is used, which is fine.
- Manual steps (when you need to run them separately): `scripts/transcribe.py`, `scripts/align_lyrics.py`, `scripts/draft_story.py`, `scripts/build_project.py`, `scripts/render_fallback.py` (`--still <sec>` for one frame, `--scale 0.5 --end 8` for a quick preview).

## Troubleshooting
- Check the environment first when anything fails to start: `python SKILL_DIR/scripts/check_env.py` (add `--fix` to repair what is missing).
- Chromium hangs or fails to launch: first start can be slow because of antivirus. If it fails: `python -m playwright install chromium`, then `python SKILL_DIR/scripts/check_env.py`.
- `ffmpeg` not found: `pip install static-ffmpeg` (the scripts pick it up automatically).
- Weird characters / UnicodeEncodeError in the console: already handled by the scripts; do not pipe through `cmd` code pages.
- Lyrics typed too early/late: speech recognition timing is off; rerun with `--model small`, or give the lyrics file.
- Match rate under ~60%: wrong language or very loud music; set `--lang`, pass the lyrics file, or try `--model small`. For very loud songs, isolating the vocals first gives better timing (optional: `pip install demucs`, then `demucs --two-stems=vocals song.mp3`, and use the vocals file for `prepare`).
- A line is cut off at the right edge while typing: shorten the code line or split it with a `.continuation` line.
- Warning "chunk starts before previous ends": the code order differs from the sung order; reorder chunks so words appear in sung order.
- Final video has no sound or the wrong length: re-run the final `render`; if it persists, check that the mp3 plays, then run `check_env.py`.
