#!/usr/bin/env python3
"""words.json -> a complete, valid story.json (rule-based first draft of "lyrics as code").
It already renders well. The agent should then POLISH the code text (see references/lyric-to-code.md)
but never has to hand-compute word indexes or timings.

usage: python draft_story.py words.json --preset clean --start 63 --dur 20 --title "song title" --audio song.mp3 --out story.json
Pattern families (chosen by the preset): ide (clean, light, dracula, nord, gruvbox, monokai, synthwave, mac, pastel),
glitch (glitch, cyberpunk), term (terminal, matrix, amber), vim (vim).
"""
import sys, os, re, json, argparse, random, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import utf8
import presets
utf8()

ap = argparse.ArgumentParser()
ap.add_argument('words'); ap.add_argument('--preset', default='clean')
ap.add_argument('--start', type=float, default=0.0); ap.add_argument('--dur', type=float, default=None)
ap.add_argument('--title', default='song'); ap.add_argument('--audio', default='song.mp3')
ap.add_argument('--out', default='story.json'); ap.add_argument('--seed', type=int, default=7)
a = ap.parse_args()
rnd = random.Random(a.seed)
PD = presets.resolve(a.preset)
FAM = PD['family']

allw = json.load(open(a.words, encoding='utf-8'))
if isinstance(allw, dict): allw = allw['words']
end_t = a.start + a.dur if a.dur else 1e9
sel = [i for i, w in enumerate(allw) if w['start'] >= a.start - 0.05 and w['end'] <= end_t + 0.25]
if not sel: sys.exit('No words inside the chosen range. Check --start/--dur against words.json.')

def strip(w): return re.sub(r'^[^\w]+|[^\w]+$', '', w['w']).replace('"', '').replace('\\', '')
def ident(ws):
    parts = [re.sub(r"[^\w]", '', w['w']).lower() for w in ws]
    return '.'.join(p for p in parts if p) or 'x'
def camel(text):
    ps = re.findall(r"[A-Za-z0-9À-￿]+", text) or ['song']
    return ps[0].lower() + ''.join(p.capitalize() for p in ps[1:])
def s_of(ws): return ' '.join(strip(w) for w in ws).strip()
def hexid(k): return hashlib.md5(f'{a.seed}-{k}'.encode()).hexdigest()[:7]

# ---- group into lyric lines
groups = []
if all('line' in allw[i] for i in sel):
    for i in sel:
        if groups and allw[groups[-1][-1]]['line'] == allw[i]['line']: groups[-1].append(i)
        else: groups.append([i])
else:
    for i in sel:
        if groups:
            prev = allw[groups[-1][-1]]
            if allw[i]['start'] - prev['end'] < 0.45 and len(groups[-1]) < 7:
                groups[-1].append(i); continue
        groups.append([i])
code_lines = []  # (idx list, is_continuation, lyric_line_no)
for g_no, g in enumerate(groups):
    if len(g) > 6:
        h = len(g) // 2
        code_lines.append((g[:h], False, g_no)); code_lines.append((g[h:], True, g_no))
    else:
        code_lines.append((g, False, g_no))
merged = []
for idx, cont, g in code_lines:
    if merged and len(idx) == 1 and not cont and allw[idx[0]]['start'] - allw[merged[-1][0][-1]]['end'] < 0.9 and len(merged[-1][0]) < 6:
        merged[-1] = (merged[-1][0] + idx, merged[-1][1], merged[-1][2]); continue
    merged.append((idx, cont, g))
code_lines = merged

NEG = re.compile(r"\b(wrong|sorry|lost|lose|miss|never|lie|lies|liar|cry|hurt|pain|die|dead|alone|goodbye|gone|broken|fault|salah|maaf|hilang|sakit|pergi|bohong|sepi|sendiri|luka|menangis)\b", re.I)
err_used = 0
def W(idx): return [allw[i] for i in idx]
def span(idx): return [idx[0], idx[-1]]
Q = lambda ws: '"' + s_of(ws) + '"'

def ide_line(k, g_no, idx, ws, n, cont, last):
    indent = 0 if FAM == 'vim' else 1
    if cont:
        head = rnd.choice(['.and(', '.but(', '.that(', '.then('])
        return 2, [{'text': head}, {'text': Q(ws), 'w': span(idx)}, {'text': ');'}]
    if last:
        if n == 1: return indent, [{'text': 'return i.say('}, {'text': Q(ws), 'w': span(idx), 'hl': True}, {'text': ');'}]
        return indent, [{'text': 'return i.say("'}, {'text': s_of(ws[:-1]) + ' ', 'w': span(idx[:-1])}, {'text': strip(ws[-1]), 'w': span(idx[-1:]), 'hl': True}, {'text': '");'}]
    pat = (k + g_no) % 4
    if n <= 4 and pat in (0, 3): ch = [{'text': 'soWhat.if('}, {'text': ident(ws), 'w': span(idx)}, {'text': ')'}]
    elif n >= 3 and pat == 1:
        m = min(2, n - 1)
        ch = [{'text': 'now.when('}, {'text': ident(ws[:m]), 'w': span(idx[:m])}, {'text': '('}, {'text': Q(ws[m:]), 'w': span(idx[m:])}, {'text': '))'}]
    elif pat == 2: ch = [{'text': 'oh.whatIf('}, {'text': Q(ws), 'w': span(idx)}, {'text': ')'}]
    else: ch = [{'text': 'when(i.said('}, {'text': Q(ws), 'w': span(idx)}, {'text': '))'}]
    return indent, ch

def glitch_line(k, idx, ws, n, last):
    if k == 0: return 0, [{'text': '// note to self: '}, {'text': s_of(ws), 'w': span(idx)}]
    pat = k % 7
    if n > 4 and pat in (0, 3, 6): pat = 1 if pat == 0 else (2 if pat == 3 else 5)
    S_ = Q(ws)
    ch = {0: [{'text': 'never.hang('}, {'text': ident(ws), 'w': span(idx)}, {'text': ');'}],
          1: [{'text': 'i.want('}, {'text': S_, 'w': span(idx)}, {'text': ');'}],
          2: [{'text': 'god: you.look('}, {'text': S_, 'w': span(idx)}, {'text': ')'}],
          3: [{'text': 'when('}, {'text': ident(ws), 'w': span(idx)}, {'text': ')'}],
          4: [{'text': '.wish('}, {'text': S_, 'w': span(idx)}, {'text': ');'}],
          5: [{'text': 'but.nice('}, {'text': S_, 'w': span(idx)}, {'text': ')'}],
          6: [{'text': 'oh, we.can('}, {'text': ident(ws), 'w': span(idx)}, {'text': ');'}]}[pat]
    if last: ch[-2]['hl'] = True
    return 0, ch

def term_line(k, idx, ws, n, last):
    t = s_of(ws)
    if last:
        if n == 1: return {'chunks': [{'text': 'echo "'}, {'text': strip(ws[0]), 'w': span(idx), 'hl': True}, {'text': '" && exit 0'}], 'out': t}
        return {'chunks': [{'text': 'echo "'}, {'text': s_of(ws[:-1]) + ' ', 'w': span(idx[:-1])}, {'text': strip(ws[-1]), 'w': span(idx[-1:]), 'hl': True}, {'text': '" && exit 0'}], 'out': t}
    neg = NEG.search(t)
    if neg and rnd.random() < 0.8 and err_used < 2:
        return {'chunks': [{'text': 'cat '}, {'text': Q(ws), 'w': span(idx), 'err': True}], 'out': f'cat: {t}: No such file or directory', 'outErr': True, 'err': True}
    pat = k % 5 if n <= 5 else rnd.choice([0, 3])
    return {
        0: {'chunks': [{'text': 'echo '}, {'text': Q(ws), 'w': span(idx)}], 'out': t},
        1: {'chunks': [{'text': 'git commit -m '}, {'text': Q(ws), 'w': span(idx)}], 'out': f'[main {hexid(k)}] {t}'},
        2: {'chunks': [{'text': 'grep -r '}, {'text': Q(ws), 'w': span(idx)}, {'text': ' ./memories'}], 'out': f'./memories/{(k * 7) % 90 + 10}.txt: {t}'},
        3: {'chunks': [{'text': 'say '}, {'text': Q(ws), 'w': span(idx)}]},
        4: {'chunks': [{'text': 'curl -d '}, {'text': Q(ws), 'w': span(idx)}, {'text': ' heart.io/send'}], 'out': '{"status":"sent"}'},
    }[pat]

lines = []
n_total = len(code_lines)
for k, (idx, cont, g_no) in enumerate(code_lines):
    ws = W(idx); n = len(idx); last_line = (k == n_total - 1)
    if k > 0:
        prev_idx = code_lines[k - 1][0]
        if allw[idx[0]]['start'] - allw[prev_idx[-1]]['end'] > 1.1 and not cont and FAM != 'term':
            lines.append({'blank': True})
    err = None
    if FAM in ('ide', 'vim'):
        indent, ch = ide_line(k, g_no, idx, ws, n, cont, last_line)
        ln = {'indent': indent, 'chunks': ch}
        m_neg = NEG.search(s_of(ws))
        if m_neg and err_used < 2 and not last_line and any(c['text'].startswith('"') and c.get('w') for c in ch):
            for c in ch:
                if c.get('w') and c['text'].startswith('"'): c['err'] = True
            ln['error'] = f"'{m_neg.group(0).lower()}' is not defined"; err_used += 1
    elif FAM == 'glitch':
        indent, ch = glitch_line(k, idx, ws, n, last_line)
        ln = {'indent': indent, 'chunks': ch}
    else:  # term
        d = term_line(k, idx, ws, n, last_line)
        if d.pop('err', False): err_used += 1
        ln = {'indent': 0, **d}
    lines.append(ln)

# ---- events (one autocomplete on a mid line, for editors)
events = None
if FAM in ('ide', 'vim') and n_total >= 4:
    mid = n_total // 2
    idx = code_lines[mid][0]
    def tail2(i): w = W(code_lines[i % n_total][0]); return '"' + s_of(w[-2:]) + '"'
    t = allw[idx[-1]]['start'] - a.start - 0.25
    events = [{'type': 'autocomplete', 't': round(max(0.5, t), 2), 'dur': round(allw[idx[-1]]['end'] - allw[idx[-1]]['start'] + 1.3, 2),
               'items': [{'label': tail2(mid), 'detail': 'lyric'}, {'label': tail2(mid - 1), 'detail': 'history'}, {'label': tail2(mid + 1), 'detail': 'unused'}]}]

fname = camel(a.title)
story = {
    'preset': a.preset, 'title': a.title,
    'audio': {'file': os.path.basename(a.audio), 'start': a.start},
    'size': {'width': 1080, 'height': 1920, 'fps': 30},
    'lines': lines,
}
if a.dur: story['audio']['duration'] = a.dur
ext = PD['draft'].get('ext', '.ts')
if PD['draft'].get('wrapper'):
    story.update({'file': fname + ext, 'folder': 'PROJECT', 'branch': 'main', 'otherTab': 'index' + ext,
                  'wrapper': {'head': f'async function {fname}(you) {{', 'tail': '}'}})
elif FAM == 'glitch': story.update({'file': 'note_to_self.js', 'wrapper': None})
elif FAM == 'term': story.update({'file': 'zsh', 'wrapper': None})
else: story.update({'file': fname + ext, 'wrapper': None})
if events is not None: story['events'] = events
json.dump(story, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print(f'wrote {a.out}: preset={a.preset} ({FAM}), {sum(1 for l in lines if not l.get("blank"))} code lines from {len(sel)} words')
print('--- code preview (edit the "text" of chunks in story.json to improve; keep "w" and the order) ---')
if story.get('wrapper'): print(story['wrapper']['head'])
for l in lines:
    if l.get('blank'): print(''); continue
    pre = '$ ' if FAM == 'term' else ''
    print(pre + ' ' * (l['indent'] * 2) + ''.join(c['text'] for c in l['chunks']) + (f"   // ✖ {l['error']}" if l.get('error') else ''))
    if l.get('out'): print('  ' + l['out'])
if story.get('wrapper'): print(story['wrapper']['tail'])
