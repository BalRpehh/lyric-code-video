"""Smoke test for the browser app (web/): loads the page, builds a project from pasted lyrics and
exports a short MP4 in headless Chromium. Fails on any page error or an invalid file."""
import base64, http.server, math, os, socketserver, struct, sys, tempfile, threading, wave
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
LYRICS = ("the lights go down and we start to move and the whole room hums when you say my name\n"
          "then the city sings along and we never want to go home tonight")


def make_wav(path, secs=12):
    sr = 22050
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(8000 * math.sin(2 * math.pi * 220 * i / sr))) for i in range(sr * secs)))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(self, *a): pass


def main():
    srv = socketserver.TCPServer(('127.0.0.1', 0), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_address[1]
    tmp = Path(tempfile.mkdtemp()); wav = tmp / 'song.wav'; make_wav(wav)
    errors = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        pg = br.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:{port}/web/index.html')
        pg.wait_for_selector('.chip')
        assert pg.locator('.chip').count() == 15, 'expected 15 preset chips'
        pg.set_input_files('#file', str(wav)); pg.wait_for_selector('#partbox:not([hidden])')
        pg.fill('#lyrics', LYRICS); pg.select_option('#res', '540')
        pg.evaluate("const l=document.getElementById('len'); l.value=6; l.dispatchEvent(new Event('input'))")
        pg.click('#seg button[data-m="even"]'); pg.wait_for_timeout(800)
        assert pg.evaluate('!!window.__lcvApp.project'), 'project was not built'
        pg.uncheck('#inclaudio')
        pg.wait_for_timeout(300)
        if pg.is_disabled('#make'):
            print('SKIP export: this browser cannot encode H.264'); br.close(); srv.shutdown(); return 1 if errors else 0
        pg.click('#make'); pg.wait_for_selector('#result:not([hidden])', timeout=180000)
        b64 = pg.evaluate("""async()=>{const r=await fetch(document.getElementById('dl').href);const b=new Uint8Array(await r.arrayBuffer());
            let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)}""")
        br.close()
    srv.shutdown()
    data = base64.b64decode(b64)
    assert data[4:8] == b'ftyp' and b'moov' in data[:4096] and b'mdat' in data[:8192], 'not a faststart MP4'
    assert len(data) > 20000, 'MP4 is suspiciously small'
    out = tmp / 'out.mp4'; out.write_bytes(data)
    if os.system(f'ffmpeg -v error -i "{out}" -f null - ') != 0: raise SystemExit('ffmpeg could not decode the exported MP4')
    if errors: raise SystemExit('page errors: ' + '; '.join(errors[:3]))
    print('WEB SMOKE OK', len(data), 'bytes')


if __name__ == '__main__':
    sys.exit(main() or 0)
