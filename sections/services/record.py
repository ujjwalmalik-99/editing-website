"""python3 record.py  -> services.png (transparent) + services.mp4 (6s sway loop, on white)
needs: pip install playwright && playwright install chromium ; ffmpeg"""
import subprocess, threading, http.server, functools, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.abspath(__file__)); FPS = 30
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8821), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1920, "height": 1400})
    pg.goto("http://127.0.0.1:8821/index.html?record=1"); pg.evaluate("window.ready")
    el = pg.locator("#s"); el.screenshot(path=os.path.join(ROOT, "services.png"), omit_background=True)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
        "-vf", "split[a][b];[b]drawbox=c=white:t=fill[w];[w][a]overlay", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", os.path.join(ROOT, "services.mp4")], stdin=subprocess.PIPE)
    for i in range(int(pg.evaluate("window.LOOP") * FPS)):
        pg.evaluate(f"window.renderAt({i / FPS})"); ff.stdin.write(el.screenshot(omit_background=True))
    ff.stdin.close(); ff.wait(); b.close()
srv.shutdown(); print("done")
