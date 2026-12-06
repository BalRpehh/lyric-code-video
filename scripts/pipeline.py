#!/usr/bin/env python3
"""One-command pipeline. Works on Windows / macOS / Linux.

  python pipeline.py presets                      (list the 15 presets)
  python pipeline.py prepare SONG.mp3 --start 63 --dur 20 --preset clean [--lyrics lyrics.txt] [--lang id] [--title "name"] [--words words.json]
      -> setup check, transcription of ONLY the chosen range, lyric alignment, numbered words list,
         first-draft story.json (valid and ready) + a printed code preview.
  (optional) edit story.json: polish the "text" of chunks. Keep the "w" ranges and order.
  python pipeline.py render [--workdir DIR] [--scale 1.0] [--preview]
      -> project.json, look-check sheet (look/sheet.png), final mp4, verification.

Everything lands in <song folder>/video-<song name>/ (override with --workdir).
"""
import sys, os, json, argparse, subprocess, shutil, pathlib, re
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common import utf8, ensure_ffmpeg, ensure_pkg, ensure_chromium
import presets as PRESETS
utf8()
PY = sys.executable

def run(args, **kw):
    print('$', ' '.join(str(x) for x in args), flush=True)
    r = subprocess.run([str(x) for x in args], **kw)
    if r.returncode != 0: sys.exit(f'command failed ({r.returncode}): {args[1] if len(args) > 1 else args[0]}')
    return r

ap = argparse.ArgumentParser()
sub = ap.add_subparsers(dest='cmd', required=True)
p = sub.add_parser('prepare')
p.add_argument('song'); p.add_argument('--start', type=float, default=0.0); p.add_argument('--dur', type=float, default=None)
p.add_argument('--preset', default='clean', choices=PRESETS.names()); p.add_argument('--lyrics'); p.add_argument('--lang')
p.add_argument('--model', default='base'); p.add_argument('--title'); p.add_argument('--workdir'); p.add_argument('--words', help='existing words.json (skips transcription)')
sub.add_parser('presets', help='list the available presets')
r = sub.add_parser('render')
r.add_argument('--workdir', default=None); r.add_argument('--scale', type=float, default=1.0)
r.add_argument('--preview', action='store_true', help='only look-check sheet + 8s low-res preview, no final render')

a = ap.parse_args()

if a.cmd == 'presets':
    d = PRESETS.load()
    for n in d['order']:
        pd = PRESETS.resolve(n, d)
        print(f"{n:10s} {pd['label']}\n{'':10s} {pd['description']}")
    sys.exit(0)

if a.cmd == 'prepare':
    song = pathlib.Path(a.song).resolve()
    if not song.exists(): sys.exit(f'song not found: {song}')
    wd = pathlib.Path(a.workdir) if a.workdir else song.parent / f'video-{re.sub(r"[^A-Za-z0-9_-]+", "-", song.stem)[:40]}'
    wd.mkdir(parents=True, exist_ok=True)
    if not ensure_ffmpeg(): ensure_pkg('static_ffmpeg', 'static-ffmpeg'); ensure_ffmpeg() or sys.exit('ffmpeg missing')
    ensure_pkg('playwright'); ensure_chromium()
    out_audio = wd / song.name
    if not out_audio.exists(): shutil.copy2(song, out_audio)
    words = wd / 'words.json'
    if a.words:
        shutil.copy2(a.words, words)
    else:
        asr = wd / ('words.asr.json' if a.lyrics else 'words.json')
        cmd = [PY, HERE + '/transcribe.py', song, asr, '--model', a.model, '--start', a.start]
        if a.dur: cmd += ['--dur', a.dur]
        if a.lang: cmd += ['--lang', a.lang]
        run(cmd)
        if a.lyrics:
            run([PY, HERE + '/align_lyrics.py', a.lyrics, asr, words])
    ws = json.load(open(words, encoding='utf-8'))
    with open(wd / 'words.txt', 'w', encoding='utf-8') as f:
        for i, w in enumerate(ws): f.write(f"[{i}] {w['start']:7.2f}  {w['w']}\n")
    title = a.title or re.sub(r'[_-]+', ' ', song.stem)
    run([PY, HERE + '/draft_story.py', words, '--preset', a.preset, '--start', a.start, '--title', title, '--audio', song.name, '--out', wd / 'story.json'] + (['--dur', a.dur] if a.dur else []))
    json.dump({'song': str(out_audio), 'preset': a.preset}, open(wd / 'pipeline.json', 'w'))
    print(f'\nREADY. Folder: {wd}\nNext: (optionally polish {wd / "story.json"}) then: python {HERE}/pipeline.py render --workdir "{wd}"')

else:
    wd = pathlib.Path(a.workdir) if a.workdir else pathlib.Path('.')
    state = json.load(open(wd / 'pipeline.json'))
    ensure_ffmpeg() or sys.exit('ffmpeg missing: pip install static-ffmpeg')
    run([PY, HERE + '/build_project.py', wd / 'story.json', wd / 'words.json', wd / 'project.json'])
    proj = json.load(open(wd / 'project.json', encoding='utf-8'))
    look = wd / 'look'; look.mkdir(exist_ok=True)
    first = min((l['chunks'][0]['t0'] for l in proj['lines'] if not l.get('blank')))
    last = max((l['chunks'][-1]['t1'] for l in proj['lines'] if not l.get('blank')))
    cam = proj.get('camera') or []
    times = sorted({round(first + 0.8, 1), round(first + (last - first) * 0.25, 1), round(first + (last - first) * 0.5, 1),
                    round(cam[0]['t'] + 0.9, 1) if cam else round(first + (last - first) * 0.35, 1),
                    round(first + (last - first) * 0.8, 1), round(proj['duration'] - 0.6, 1)})
    pngs = []
    for t in times:
        f = look / f'still_{t}.png'
        run([PY, HERE + '/render_fallback.py', wd / 'project.json', '--scale', 0.4, '--still', t, '--out', f], stdout=subprocess.DEVNULL)
        pngs.append(f)
    cmd = ['ffmpeg', '-y', '-v', 'error'] + sum([['-i', str(f)] for f in pngs], []) + ['-filter_complex', f'hstack={len(pngs)}', str(look / 'sheet.png')]
    subprocess.run(cmd)
    print(f'\nLOOK CHECK: open {look / "sheet.png"} (stills at {times}s). Fix story.json and re-run render if anything is wrong.')
    if a.preview:
        run([PY, HERE + '/render_fallback.py', wd / 'project.json', '--audio', state['song'], '--scale', 0.4, '--end', 8, '--out', wd / 'preview.mp4'])
        print('preview:', wd / 'preview.mp4'); sys.exit(0)
    out = wd / 'out.mp4'
    run([PY, HERE + '/render_fallback.py', wd / 'project.json', '--audio', state['song'], '--scale', a.scale, '--out', out])
    pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', str(out)], capture_output=True, text=True)
    info = json.loads(pr.stdout)
    kinds = [s['codec_type'] for s in info['streams']]
    v = next(s for s in info['streams'] if s['codec_type'] == 'video')
    print(f"\nDONE {out}: {v['width']}x{v['height']}, {float(info['format']['duration']):.1f}s (expected {proj['duration']}s), audio={'yes' if 'audio' in kinds else 'NO'}")
