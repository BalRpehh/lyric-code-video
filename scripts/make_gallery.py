#!/usr/bin/env python3
"""Renders one still per preset (and a montage) for docs/. usage: python make_gallery.py [out_dir]
Uses examples/example.words.json (invented lyrics)."""
import sys, os, json, subprocess, tempfile, pathlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from common import utf8, ensure_ffmpeg
import presets
utf8(); ensure_ffmpeg()
ROOT = pathlib.Path(HERE).parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'docs' / 'gallery'); out.mkdir(parents=True, exist_ok=True)
words = ROOT / 'examples' / 'example.words.json'
tmp = pathlib.Path(tempfile.mkdtemp())
imgs = []
for n in presets.names():
    st, pj = tmp / f'{n}.story.json', tmp / f'{n}.project.json'
    subprocess.run([sys.executable, HERE + '/draft_story.py', str(words), '--preset', n, '--title', 'midnight example', '--dur', '24', '--out', str(st)], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, HERE + '/build_project.py', str(st), str(words), str(pj)], check=True, stdout=subprocess.DEVNULL)
    png = tmp / f'{n}.png'
    subprocess.run([sys.executable, HERE + '/render_fallback.py', str(pj), '--scale', '0.4', '--still', '6.4', '--out', str(png)], check=True, stdout=subprocess.DEVNULL)
    jpg = out / f'{n}.jpg'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(png), '-q:v', '4', str(jpg)], check=True)
    imgs.append(jpg); print('ok', n)
cols = 5
rows = [imgs[i:i + cols] for i in range(0, len(imgs), cols)]
rowfiles = []
for r, row in enumerate(rows):
    cmd = ['ffmpeg', '-y', '-v', 'error']
    for f in row: cmd += ['-i', str(f)]
    cmd += ['-filter_complex', f'hstack={len(row)}', '-q:v', '4', str(tmp / f'row{r}.jpg')]
    subprocess.run(cmd, check=True); rowfiles.append(tmp / f'row{r}.jpg')
cmd = ['ffmpeg', '-y', '-v', 'error']
for f in rowfiles: cmd += ['-i', str(f)]
subprocess.run(cmd + ['-filter_complex', f'vstack={len(rowfiles)}', '-q:v', '4', str(out.parent / 'gallery.jpg')], check=True)
print('wrote', out.parent / 'gallery.jpg')

# ---- references/presets.md (kept in sync with presets.json)
d = presets.load()
md = ["# Presets", "", "Pick one with `--preset <name>` (`python scripts/pipeline.py presets` lists them). Each preset is defined in `resources/engine/presets.json`; see CONTRIBUTING.md to add your own.", "",
      "![all presets](../docs/gallery.jpg)", ""]
guide = {"ide": "editor, lyrics become chained method calls", "glitch": "bare editor, short nervous lines", "term": "shell, lyrics become commands + their output", "vim": "Neovim, relative numbers + live status line"}
md += ["| preset | look | pattern |", "|---|---|---|"]
for n in d["order"]:
    pd = presets.resolve(n, d)
    md.append(f"| `{n}` | {pd['label']} | {guide[pd['family']]} |")
md.append("")
for n in d["order"]:
    pd = presets.resolve(n, d)
    md += [f"## {n}", "", f"**{pd['label']}**. {pd['description']}", "", f"![{n}](../docs/gallery/{n}.jpg)", ""]
md += ["## Choosing by song", "", "- calm / acoustic / happy: `light`, `pastel`, `nord`", "- sad / night / romantic: `dracula`, `clean`, `gruvbox`", "- pop / rock / energetic: `monokai`, `clean`, `synthwave`", "- electronic / 80s / synth-pop: `synthwave`, `cyberpunk`", "- dark / rap / hard: `glitch`, `cyberpunk`, `matrix`", "- lo-fi / chill / aesthetic: `mac`, `pastel`", "- nerdy / hacker / developer: `terminal`, `matrix`, `vim`", "- retro / oldies: `amber`, `gruvbox`", ""]
(ROOT / "references" / "presets.md").write_text("\n".join(md), encoding="utf-8")
print("wrote references/presets.md")
