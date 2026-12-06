# Presets

Pick one with `--preset <name>` (`python scripts/pipeline.py presets` lists them). Each preset is defined in `resources/engine/presets.json`; see CONTRIBUTING.md to add your own.

![all presets](../docs/gallery.jpg)

| preset | look | pattern |
|---|---|---|
| `clean` | Clean (VS Code dark) | editor, lyrics become chained method calls |
| `glitch` | Glitch (red cursor, blur, bug) | bare editor, short nervous lines |
| `light` | Light (GitHub light) | editor, lyrics become chained method calls |
| `dracula` | Dracula | editor, lyrics become chained method calls |
| `nord` | Nord | editor, lyrics become chained method calls |
| `gruvbox` | Gruvbox | editor, lyrics become chained method calls |
| `monokai` | Monokai | editor, lyrics become chained method calls |
| `synthwave` | Synthwave (neon sunset) | editor, lyrics become chained method calls |
| `cyberpunk` | Cyberpunk (yellow & cyan) | bare editor, short nervous lines |
| `mac` | Mac window (aesthetic) | editor, lyrics become chained method calls |
| `pastel` | Pastel (soft pink window) | editor, lyrics become chained method calls |
| `terminal` | Terminal (zsh) | shell, lyrics become commands + their output |
| `matrix` | Matrix (green rain) | shell, lyrics become commands + their output |
| `amber` | Amber CRT (retro monitor) | shell, lyrics become commands + their output |
| `vim` | Vim (Tokyo Night) | Neovim, relative numbers + live status line |

## clean

**Clean (VS Code dark)**. Tidy VS Code look: white bar cursor, reflection, autocomplete, red squiggles, zoom-out to the terminal. Matches reference video 1.

![clean](../docs/gallery/clean.jpg)

## glitch

**Glitch (red cursor, blur, bug)**. Nervous internal monologue: red block cursor, depth-of-field, whip blur, RGB split, 'not responding' popup, beetle, camera LED. Matches reference video 2.

![glitch](../docs/gallery/glitch.jpg)

## light

**Light (GitHub light)**. Bright, clean daylight editor. Good for calm, happy or acoustic songs.

![light](../docs/gallery/light.jpg)

## dracula

**Dracula**. Purple-pink Dracula palette. Moody, romantic or night songs.

![dracula](../docs/gallery/dracula.jpg)

## nord

**Nord**. Cold arctic blue-grey. Calm, melancholic, winter songs.

![nord](../docs/gallery/nord.jpg)

## gruvbox

**Gruvbox**. Warm retro browns and oranges. Nostalgic, folk, vintage songs.

![gruvbox](../docs/gallery/gruvbox.jpg)

## monokai

**Monokai**. Classic Monokai: pink keywords, green calls, cyan properties. Energetic pop and rock.

![monokai](../docs/gallery/monokai.jpg)

## synthwave

**Synthwave (neon sunset)**. Neon text with glow over a retro sunset and a moving perspective grid. Synth-pop, 80s, electronic.

![synthwave](../docs/gallery/synthwave.jpg)

## cyberpunk

**Cyberpunk (yellow & cyan)**. Neon yellow cursor, cyan and hot-pink text, scanlines and glitch bursts. Rap, EDM, dark pop.

![cyberpunk](../docs/gallery/cyberpunk.jpg)

## mac

**Mac window (aesthetic)**. A macOS-style window with traffic lights floating over a peach-lavender wallpaper. The zoom-out shows the whole window. Lo-fi, chill, aesthetic edits.

![mac](../docs/gallery/mac.jpg)

## pastel

**Pastel (soft pink window)**. Light pastel window on a pink-blue gradient. Cute, sweet, K-pop / indie-pop vibes.

![pastel](../docs/gallery/pastel.jpg)

## terminal

**Terminal (zsh)**. A shell: lyrics typed as commands (echo, git commit, grep...) with their output printed under each command.

![terminal](../docs/gallery/terminal.jpg)

## matrix

**Matrix (green rain)**. Green phosphor shell over falling character rain. Hacker, dark, techno, cinematic songs.

![matrix](../docs/gallery/matrix.jpg)

## amber

**Amber CRT (retro monitor)**. Old amber phosphor monitor with scanlines, glow, a rolling bar and slight flicker. Retro, vintage, oldies.

![amber](../docs/gallery/amber.jpg)

## vim

**Vim (Tokyo Night)**. Neovim in insert mode: relative line numbers, live status line with line:col, '-- INSERT --'. For developers and nerdy edits.

![vim](../docs/gallery/vim.jpg)

## Choosing by song

- calm / acoustic / happy: `light`, `pastel`, `nord`
- sad / night / romantic: `dracula`, `clean`, `gruvbox`
- pop / rock / energetic: `monokai`, `clean`, `synthwave`
- electronic / 80s / synth-pop: `synthwave`, `cyberpunk`
- dark / rap / hard: `glitch`, `cyberpunk`, `matrix`
- lo-fi / chill / aesthetic: `mac`, `pastel`
- nerdy / hacker / developer: `terminal`, `matrix`, `vim`
- retro / oldies: `amber`, `gruvbox`
