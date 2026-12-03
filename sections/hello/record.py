"""Renders index.html frame-by-frame to output.mp4 at desktop width (1920 px).
Usage:  python record.py [fps] [loops]     needs: pip install playwright && playwright install chromium ; ffmpeg"""
import subprocess, sys, threading, http.server, functools, os
from playwright.sync_api import sync_playwright

FPS = int(sys.argv[1]) if len(sys.argv) > 1 else 60
LOOPS = int(sys.argv[2]) if len(sys.argv) > 2 else 1
ROOT = os.path.dirname(os.path.abspath(__file__))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8798),
      functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("http://127.0.0.1:8798/index.html?record=1")
    pg.evaluate("window.ready")
    total = pg.evaluate("window.LOOP") * LOOPS
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                           "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",          # x264 needs even sizes
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
                           "-movflags", "+faststart", os.path.join(ROOT, "output.mp4")], stdin=subprocess.PIPE)
    root = pg.locator("#root")
    for i in range(int(total * FPS)):
        pg.evaluate(f"window.renderAt({i / FPS})")
        ff.stdin.write(root.screenshot(type="png"))
    ff.stdin.close(); ff.wait(); b.close()
srv.shutdown()
print("done -> output.mp4")
