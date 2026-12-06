#!/usr/bin/env python3
"""story.json + words.json -> project.json (fully timed). Pure Python, no Node needed.
usage: python build_project.py story.json words.json [project.json]
"""
import sys, json, copy, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import utf8
import presets
utf8()

def warn(m): print('WARN  ' + m)
clamp = lambda x, a, b: min(b, max(a, x))

def build(story, words):
    offset = (story.get('audio') or {}).get('start', 0) or 0
    preset = story.get('preset', 'clean')
    lines = copy.deepcopy(story['lines'])
    # 1) timed chunks
    for li, line in enumerate(lines):
        if line.get('blank'): continue
        if not line.get('chunks'): raise SystemExit(f'line {li} has no chunks (use {{"blank": true}} for empty lines)')
        for c in line['chunks']:
            if c.get('w') is None: continue
            a, b = (c['w'] if isinstance(c['w'], list) else [c['w'], c['w']])
            if b < a: raise SystemExit(f'line {li}: w range [{a},{b}] is backwards')
            if not (0 <= a < len(words) and 0 <= b < len(words)): raise SystemExit(f'line {li}: word index {a}..{b} does not exist (words has {len(words)})')
            c['t0'] = words[a]['start'] - offset
            c['t1'] = max(words[b]['end'] - offset, c['t0'] + 0.12)
            if c['t0'] < 0:
                warn(f'line {li}: word {a} is before audio.start; clamped to 0'); c['t0'] = 0; c['t1'] = max(c['t1'], 0.2)
    # 2) scaffolding chunks
    prev_end = 0.0
    for li, line in enumerate(lines):
        if line.get('blank'): continue
        ch = line['chunks']; i = 0
        while i < len(ch):
            if ch[i].get('t0') is not None:
                prev_end = ch[i]['t1']; i += 1; continue
            j = i
            while j < len(ch) and ch[j].get('t0') is None: j += 1
            n = sum(len(c['text']) for c in ch[i:j])
            d = clamp(n * 0.035, 0.1, 0.45)
            if j < len(ch):
                end = ch[j]['t0']; start = max(prev_end, end - d)
                if end - start < 0.05: start = end - 0.05
            else:
                start = prev_end; end = start + d
            start = max(0, start)
            cur = start
            for k in range(i, j):
                share = len(ch[k]['text']) / n * (end - start)
                ch[k]['t0'] = cur; ch[k]['t1'] = cur + share; cur += share
            prev_end = end; i = j
        for k in range(1, len(ch)):
            if ch[k]['t0'] < ch[k - 1]['t1'] - 0.01:
                warn(f'line {li}: chunk {k} starts before chunk {k - 1} ends (word order differs from code order?)')
    # 3) blank lines
    for li, l in enumerate(lines):
        if not l.get('blank'): continue
        nx = next((x for x in lines[li + 1:] if not x.get('blank')), None)
        l['t'] = nx['chunks'][0]['t0'] if nx else (lines[li - 1]['chunks'][-1]['t1'] if li and not lines[li - 1].get('blank') else 0)
    last = 0.0; last_start = -1.0
    for li, l in enumerate(lines):
        s = l['t'] if l.get('blank') else l['chunks'][0]['t0']
        if s < last_start - 0.01: warn(f'line {li} starts before the previous line; lyrics must be used in order')
        last_start = s
        if not l.get('blank'): last = max(last, l['chunks'][-1]['t1'])
    first_start = next(l for l in lines if not l.get('blank'))['chunks'][0]['t0']

    size = story.get('size') or {}
    fps, width, height = size.get('fps', 30), size.get('width', 1080), size.get('height', 1920)
    duration = (story.get('audio') or {}).get('duration') or int(last + 4.5 + 0.999)
    if duration < last + 1.5:
        warn(f'audio.duration ({duration}s) cuts the last line (ends at {last:.1f}s); extending'); duration = int(last + 1.5 + 0.999)
    dflt = lambda v, f: f if v is None else v
    pd = presets.resolve(preset)
    dfl = pd.get('defaults', {})
    min_t = first_start + 3
    if dfl.get('camera') == 'ide':
        cam_def = [{'t': max(min_t, duration * 0.38), 'dur': 1.5}, {'t': max(min_t + 4, duration * 0.7), 'dur': 1.5}, {'t': duration - 4.2, 'dur': 4.2}]
    else:
        cam_def = [{'t': max(min_t, duration * 0.5), 'dur': 1.1}, {'t': duration - 3.2, 'dur': 3.2}]
    camera = dflt(story.get('camera'), cam_def)
    prof = dfl.get('events', 'none')
    ev_full = [
        {'type': 'glitch', 't': duration * 0.3, 'dur': 0.5}, {'type': 'notResponding', 't': duration * 0.45, 'dur': 1.4},
        {'type': 'led', 't': duration * 0.58, 'dur': 1.6}, {'type': 'glitch', 't': duration * 0.62, 'dur': 0.6},
        {'type': 'bug', 't': duration * 0.7, 'dur': 2.6, 'from': [0.12, 0.82], 'to': [0.86, 0.22]},
        {'type': 'glitch', 't': duration - 2.4, 'dur': 0.7}]
    ev_light = [{'type': 'glitch', 't': duration * 0.3, 'dur': 0.5}, {'type': 'glitch', 't': duration * 0.62, 'dur': 0.6}, {'type': 'glitch', 't': duration - 2.4, 'dur': 0.7}]
    events = dflt(story.get('events'), {'glitch-full': ev_full, 'glitch-light': ev_light}.get(prof, []))
    has_panel = pd['layout'] == 'ide' and (pd.get('chrome') or {}).get('terminalPanel', True)
    terminal = story.get('terminal')
    if terminal is None and has_panel:
        terminal = {'cmd': 'node play.js', 'lines': [
            {'t': duration - 3.0, 'text': '\u266a now playing: ' + (story.get('title') or 'untitled'), 'cls': 'dim'},
            {'t': duration - 2.2, 'text': 'process exited with code 0', 'cls': 'ok'}]}
    return {
        'preset': preset, 'presetDef': pd, 'width': width, 'height': height, 'fps': fps, 'duration': duration,
        'audio': {'file': (story.get('audio') or {}).get('file', 'song.mp3'), 'start': offset},
        'title': story.get('title'), 'file': story.get('file'), 'folder': story.get('folder'), 'branch': story.get('branch'), 'otherTab': story.get('otherTab'),
        'wrapper': story.get('wrapper'),
        'intro': story.get('intro') or {'t0': 0.2, 't1': max(0.6, first_start - 0.25)},
        'lines': lines, 'camera': camera, 'events': events, 'terminal': terminal,
        'watermark': story.get('watermark'), 'beats': story.get('beats') or [], 'style': story.get('style'),
    }, first_start, last

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    story = json.load(open(sys.argv[1], encoding='utf-8')); words = json.load(open(sys.argv[2], encoding='utf-8'))
    if isinstance(words, dict): words = words['words']
    out = sys.argv[3] if len(sys.argv) > 3 else 'project.json'
    proj, fs, last = build(story, words)
    json.dump(proj, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"OK  {out}: {len(proj['lines'])} lines, {proj['duration']}s @ {proj['fps']}fps {proj['width']}x{proj['height']}, first line at {fs:.2f}s, last ends {last:.2f}s")
