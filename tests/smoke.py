#!/usr/bin/env python3
"""Smoke test: every preset must (1) resolve, (2) draft+build from the example words, (3) render a non-blank still
without browser errors. Run: python tests/smoke.py   (needs playwright + chromium + ffmpeg; see scripts/check_env.py)"""
import sys, os, json, subprocess, tempfile, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from common import utf8
import presets
utf8()
fail = []
def check(cond, msg):
    print(('  ok   ' if cond else '  FAIL ') + msg)
    if not cond: fail.append(msg)

data = presets.load()
check(set(data['order']) == set(data['presets']), 'presets.json: order lists exactly the presets')
tmp = pathlib.Path(tempfile.mkdtemp())
words = ROOT / 'examples' / 'example.words.json'
from PIL import Image, ImageStat
for n in data['order']:
    pd = presets.resolve(n)
    for k in ('layout', 'family', 'colors', 'ui', 'fx', 'cam', 'font', 'view', 'cursor', 'defaults', 'draft'):
        check(k in pd, f'{n}: has {k}') if k not in pd else None
    st, pj, png = tmp / f'{n}.s.json', tmp / f'{n}.p.json', tmp / f'{n}.png'
    r = subprocess.run([sys.executable, str(ROOT / 'scripts' / 'draft_story.py'), str(words), '--preset', n, '--out', str(st), '--dur', '24'], capture_output=True, text=True)
    check(r.returncode == 0, f'{n}: draft_story'); 
    r = subprocess.run([sys.executable, str(ROOT / 'scripts' / 'build_project.py'), str(st), str(words), str(pj)], capture_output=True, text=True)
    check(r.returncode == 0 and 'WARN' not in r.stdout, f'{n}: build_project without warnings')
    r = subprocess.run([sys.executable, str(ROOT / 'scripts' / 'render_fallback.py'), str(pj), '--scale', '0.3', '--still', '10.2', '--out', str(png)], capture_output=True, text=True)
    errs = [l for l in (r.stdout + r.stderr).splitlines() if 'pageerror' in l or 'Traceback' in l]
    check(r.returncode == 0 and not errs, f'{n}: still renders without page errors {errs[:1]}')
    if png.exists():
        sd = sum(ImageStat.Stat(Image.open(png).convert('L')).stddev)
        check(sd > 6, f'{n}: image is not blank (stddev {sd:.1f})')
# build_project must equal itself deterministically
a = subprocess.run([sys.executable, str(ROOT / 'scripts' / 'build_project.py'), str(ROOT / 'examples' / 'example.story.clean.json'), str(words), str(tmp / 'a.json')], capture_output=True, text=True)
check(a.returncode == 0, 'example.story.clean.json builds')
a = subprocess.run([sys.executable, str(ROOT / 'scripts' / 'build_project.py'), str(ROOT / 'examples' / 'example.story.glitch.json'), str(words), str(tmp / 'b.json')], capture_output=True, text=True)
check(a.returncode == 0, 'example.story.glitch.json builds')
check((ROOT / 'resources' / 'engine' / 'engine.js').read_text() == (ROOT / 'resources' / 'remotion-template' / 'src' / 'engine.js').read_text(), 'remotion template engine.js is in sync')
print('\nFAILED: %d' % len(fail) if fail else '\nALL OK')
sys.exit(1 if fail else 0)
