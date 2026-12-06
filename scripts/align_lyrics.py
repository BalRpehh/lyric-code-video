#!/usr/bin/env python3
"""Give the user's own lyrics the timings of the transcribed words.
usage: python align_lyrics.py lyrics.txt words.asr.json words.json
 lyrics.txt   : one lyric line per line (blank lines ignored). Section labels like [Chorus] are skipped.
 words.asr.json: output of transcribe.py
 words.json   : flat list [{"w","start","end","line"}] using YOUR lyric words; chunks in story.json reference its indexes.
Words Whisper missed get interpolated timings; the report at the end lists how many were matched.
"""
import json, re, sys, difflib

if len(sys.argv) != 4: sys.exit(__doc__)
lyr_path, asr_path, out_path = sys.argv[1:]
norm = lambda s: re.sub(r"[^\w']+", '', s.lower().replace('’', "'"))

lyric = []  # (word, line_index)
li = 0
for raw in open(lyr_path, encoding='utf-8'):
    line = raw.strip()
    if not line or re.fullmatch(r'\[.*\]', line): continue
    for w in line.split():
        if norm(w): lyric.append((w, li))
    li += 1
asr = json.load(open(asr_path))
A = [norm(w['w']) for w in asr]; B = [norm(w) for w, _ in lyric]
sm = difflib.SequenceMatcher(None, B, A, autojunk=False)
t0 = [None] * len(B); t1 = [None] * len(B); matched = 0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        t0[blk.a + k] = asr[blk.b + k]['start']; t1[blk.a + k] = asr[blk.b + k]['end']; matched += 1
# interpolate gaps
i = 0
while i < len(B):
    if t0[i] is not None: i += 1; continue
    j = i
    while j < len(B) and t0[j] is None: j += 1
    left = t1[i - 1] if i > 0 else (t0[j] - 0.4 * (j - i) if j < len(B) else 0.0)
    right = t0[j] if j < len(B) else left + 0.4 * (j - i)
    step = (right - left) / (j - i)
    for k in range(i, j):
        t0[k] = round(left + step * (k - i), 2); t1[k] = round(left + step * (k - i + 1) - 0.03, 2)
    i = j
out = [{'w': w, 'start': round(t0[k], 2), 'end': round(max(t1[k], t0[k] + 0.1), 2), 'line': l} for k, (w, l) in enumerate(lyric)]
json.dump(out, open(out_path, 'w'), ensure_ascii=False, indent=0)
print(f'{matched}/{len(B)} lyric words matched to the audio ({100 * matched // max(1, len(B))}%). Unmatched ones were interpolated.')
if matched < 0.5 * len(B): print('WARNING: low match. Check the language (--lang) or use vocals-only audio; timings may be off.')
cur = -1
for k, o in enumerate(out):
    if o['line'] != cur: cur = o['line']; print(f"\nline {cur}:", end='')
    print(f" [{k}]{o['w']}@{o['start']}", end='')
print()
