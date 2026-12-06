#!/usr/bin/env python3
"""Checks (and with --fix installs) everything the pipeline needs. Works on Windows, macOS, Linux.
usage: python check_env.py [--fix] [--no-whisper]
"""
import sys, shutil, argparse
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *

utf8()
ap = argparse.ArgumentParser()
ap.add_argument('--fix', action='store_true', help='install what is missing')
ap.add_argument('--no-whisper', action='store_true', help='skip the speech-recognition check (timings already available)')
a = ap.parse_args()
bad = 0
def line(ok, msg):
    global bad
    print(('  [ok]   ' if ok else '  [MISS] ') + msg); bad += (not ok)

print('python', sys.version.split()[0])
if a.fix:
    ensure_pkg('playwright'); 
    if not shutil.which('ffmpeg'): ensure_pkg('static_ffmpeg', 'static-ffmpeg')
    if not a.no_whisper: ensure_pkg('faster_whisper', 'faster-whisper')
line(ensure_ffmpeg(), 'ffmpeg + ffprobe' + ('' if shutil.which('ffmpeg') else '  -> pip install static-ffmpeg'))
try:
    import playwright; line(True, 'playwright (python)')
    ok, err = chromium_ok(60)
    line(ok, 'chromium for playwright' + ('' if ok else f'  -> python -m playwright install chromium   ({err.strip()[:120]})'))
    if not ok and a.fix:
        line(ensure_chromium(), 'chromium (after install)')
except ImportError:
    line(False, 'playwright  -> pip install playwright')
if not a.no_whisper:
    try:
        import faster_whisper; line(True, 'faster-whisper')
    except ImportError:
        try:
            import whisper; line(True, 'openai-whisper')
        except ImportError:
            line(False, 'faster-whisper  -> pip install faster-whisper   (not needed if you already have word timings)')
print('node:', shutil.which('node') or 'not found (only needed for the optional Remotion renderer)')
print('READY' if not bad else 'NOT READY - run again with --fix')
sys.exit(1 if bad else 0)
