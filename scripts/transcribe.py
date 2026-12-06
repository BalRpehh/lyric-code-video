#!/usr/bin/env python3
"""mp3 -> words.json with word-level timestamps (flat list: [{"w","start","end"}]).
usage: python transcribe.py song.mp3 words.json [--lang id|en|...] [--model base] [--start 45 --dur 35]
--start/--dur: transcribe only that part of the song (MUCH faster on long songs). Timestamps stay in SONG time.
Uses faster-whisper (pip install faster-whisper); falls back to openai-whisper if that is what is installed.
Tip: for songs with loud music, results are better on isolated vocals (optional: pip install demucs; demucs --two-stems=vocals song.mp3).
"""
import argparse, json, sys, subprocess, tempfile, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import utf8, ensure_ffmpeg, ensure_pkg
utf8()
ensure_ffmpeg()

ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('out')
ap.add_argument('--lang', default=None); ap.add_argument('--model', default='base')
ap.add_argument('--start', type=float, default=0.0); ap.add_argument('--dur', type=float, default=None)
a = ap.parse_args()
src = a.audio
if a.start > 0 or a.dur:
    src = os.path.join(tempfile.mkdtemp(), 'cut.wav')
    cmd = ['ffmpeg', '-y', '-v', 'error', '-ss', str(max(0, a.start - 1.0)), '-i', a.audio] + (['-t', str(a.dur + 2.0)] if a.dur else []) + ['-ac', '1', '-ar', '16000', src]
    subprocess.run(cmd, check=True)
    a.start = max(0, a.start - 1.0)


words = []
try:
    ensure_pkg('faster_whisper', 'faster-whisper')
    from faster_whisper import WhisperModel
    m = WhisperModel(a.model, compute_type='int8')
    segs, info = m.transcribe(src, word_timestamps=True, language=a.lang, vad_filter=False, condition_on_previous_text=False)
    for s in segs:
        for w in s.words or []:
            words.append({'w': w.word.strip(), 'start': round(w.start, 2), 'end': round(w.end, 2)})
    print('language:', info.language)
except ImportError:
    try:
        import whisper
    except ImportError:
        sys.exit('Install one of: pip install faster-whisper   |   pip install openai-whisper')
    r = whisper.load_model(a.model).transcribe(src, word_timestamps=True, language=a.lang)
    for s in r['segments']:
        for w in s.get('words', []):
            words.append({'w': w['word'].strip(), 'start': round(w['start'], 2), 'end': round(w['end'], 2)})
words = [dict(w, start=round(w['start'] + a.start, 2), end=round(w['end'] + a.start, 2)) for w in words if w['w']]
json.dump(words, open(a.out, 'w'), ensure_ascii=False, indent=0)
print(f'{len(words)} words -> {a.out}')
for i, w in enumerate(words): print(f"[{i}] {w['start']:6.2f} {w['w']}")
