#!/usr/bin/env python3
"""Render project.json to mp4 with Playwright (Chromium) + ffmpeg. No Remotion needed.

usage:
  python render_fallback.py project.json --audio song.mp3 --out out.mp4
  python render_fallback.py project.json --still 6.5 --out frame.png      # one frame, for checking the look
  python render_fallback.py project.json --scale 0.5 --end 8 --out test.mp4   # quick low-res preview of first 8s
Needs: pip install playwright && playwright install chromium ; ffmpeg on PATH.
"""
import argparse, json, subprocess, sys, pathlib, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import utf8, ensure_ffmpeg, ensure_chromium
utf8()
if not ensure_ffmpeg(): sys.exit('ffmpeg not found: pip install static-ffmpeg  (or install ffmpeg)')
if not ensure_chromium(): sys.exit('Chromium for Playwright is not working: python -m playwright install chromium')

ap = argparse.ArgumentParser()
ap.add_argument('project')
ap.add_argument('--audio', help='mp3/wav; trimmed with project.audio.start and duration')
ap.add_argument('--out', default='out.mp4')
ap.add_argument('--scale', type=float, default=1.0, help='resolution multiplier (0.5 = quick preview)')
ap.add_argument('--still', type=float, help='render a single PNG at this second')
ap.add_argument('--start', type=float, default=0.0)
ap.add_argument('--end', type=float, help='stop at this second (preview)')
a = ap.parse_args()

from playwright.sync_api import sync_playwright

P = json.load(open(a.project, encoding='utf-8'))
P['width'] = int(round(P['width'] * a.scale / 2) * 2)
P['height'] = int(round(P['height'] * a.scale / 2) * 2)
fps, dur = P['fps'], P['duration']
end = min(a.end or dur, dur)
html = pathlib.Path(__file__).resolve().parent.parent / 'resources' / 'engine' / 'index.html'

with sync_playwright() as p:
    br = p.chromium.launch(args=['--font-render-hinting=none', '--disable-lcd-text'])
    pg = br.new_page(viewport={'width': P['width'], 'height': P['height']})
    pg.on('console', lambda m: print('[browser]', m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: print('[pageerror]', e))
    pg.goto(html.as_uri())
    info = pg.evaluate('p => window.initLCV(p)', P)
    print('engine ready:', info)
    if a.still is not None:
        pg.evaluate('t => window.renderAt(t)', a.still)
        pg.screenshot(path=a.out, type='png')
        print('wrote', a.out)
        sys.exit(0)

    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-']
    if a.audio:
        cmd += ['-ss', str(P['audio'].get('start', 0) + a.start), '-t', str(end - a.start), '-i', a.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k']
    cmd += ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(fps), '-movflags', '+faststart', '-shortest', a.out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n0, n1 = int(a.start * fps), int(end * fps)
    for n in range(n0, n1):
        pg.evaluate('t => window.renderAt(t)', n / fps)
        ff.stdin.write(pg.screenshot(type='jpeg', quality=94))
        if n % (fps * 5) == 0:
            print(f'  {n / fps:5.1f}s / {end:.1f}s', flush=True)
    ff.stdin.close()
    ff.wait()
    br.close()
print('wrote', a.out)
