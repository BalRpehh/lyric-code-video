"""Shared helpers (cross-platform: Windows / macOS / Linux)."""
import sys, os, shutil, subprocess, importlib


def utf8():
    """Windows consoles default to cp1252 and crash on non-ASCII lyrics."""
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass


def ensure_ffmpeg():
    """Make `ffmpeg` and `ffprobe` available on PATH; falls back to the static-ffmpeg pip package."""
    if shutil.which('ffmpeg') and shutil.which('ffprobe'):
        return True
    try:
        import static_ffmpeg
        static_ffmpeg.add_paths()
    except Exception:
        pass
    return bool(shutil.which('ffmpeg') and shutil.which('ffprobe'))


def ensure_pkg(import_name, pip_name=None):
    """Import a package, pip-installing it first when it is missing."""
    try:
        return importlib.import_module(import_name)
    except ImportError:
        pass
    print(f'[setup] installing {pip_name or import_name} ...', flush=True)
    cmd = [sys.executable, '-m', 'pip', 'install', '-q', pip_name or import_name]
    r = subprocess.run(cmd)
    if r.returncode != 0:
        subprocess.run(cmd + ['--break-system-packages'])
    importlib.invalidate_caches()
    return importlib.import_module(import_name)


def chromium_ok(timeout=90):
    """True if Playwright can launch Chromium. Runs in a subprocess with a timeout so a hang cannot block us."""
    code = "from playwright.sync_api import sync_playwright\nwith sync_playwright() as p:\n    b=p.chromium.launch(); b.close()\nprint('ok')"
    try:
        r = subprocess.run([sys.executable, '-c', code], capture_output=True, text=True, timeout=timeout)
        return r.returncode == 0 and 'ok' in r.stdout, (r.stderr or '')[-400:]
    except subprocess.TimeoutExpired:
        return False, f'launching Chromium took more than {timeout}s (antivirus scan on first start? wait and retry)'


def ensure_chromium():
    ensure_pkg('playwright')
    ok, err = chromium_ok()
    if ok:
        return True
    print('[setup] installing Chromium for Playwright (about 150 MB, one time) ...', flush=True)
    subprocess.run([sys.executable, '-m', 'playwright', 'install', 'chromium'])
    ok, err = chromium_ok()
    if not ok:
        print('Chromium still cannot start:', err)
    return ok
