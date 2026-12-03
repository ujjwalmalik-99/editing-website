"""Renders index.html frame-by-frame to output.mp4 (1920x720, loops CONFIG.duration seconds).
Usage:  python3 record.py [fps]        needs: pip install playwright && playwright install chromium ; ffmpeg"""
import subprocess, sys, threading, http.server, functools, os
from playwright.sync_api import sync_playwright

FPS = int(sys.argv[1]) if len(sys.argv) > 1 else 60
W, H = 1920, 720
ROOT = os.path.dirname(os.path.abspath(__file__))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8799),
      functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": W, "height": H})
    pg.goto("http://127.0.0.1:8799/index.html?record=1")
    pg.wait_for_function("window.ready !== undefined")
    pg.evaluate("window.ready")
    total = pg.evaluate("CONFIG.duration")
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
                           "-movflags", "+faststart", os.path.join(ROOT, "output.mp4")], stdin=subprocess.PIPE)
    banner = pg.locator("#banner")
    for i in range(int(total * FPS)):
        pg.evaluate(f"window.renderAt({i / FPS})")
        ff.stdin.write(banner.screenshot(type="png"))
    ff.stdin.close(); ff.wait(); b.close()
srv.shutdown()
print("done -> output.mp4")
