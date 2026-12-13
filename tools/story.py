#!/usr/bin/env python3
"""IG story card (1080x1920 PNG): 3D background plate + Biti sticker + Hebrew text boxes (engine/props/story-ig/card.html).
Usage: story.py N BG.jpg OUT.png    (N = 1 thanks/about · 2 emoji-slider question; plates from engine/props/story-ig)"""
import sys, os, threading, http.server, functools
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n, bg, out = sys.argv[1], os.path.abspath(sys.argv[2]), sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8791), functools.partial(Q, directory=REPO))
threading.Thread(target=srv.serve_forever, daemon=True).start()
rel = os.path.relpath(bg, REPO)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto(f"http://127.0.0.1:8791/engine/props/story-ig/card.html?s={n}&bg=/{rel}")
    pg.wait_for_function("window.ready===true", timeout=60000); pg.screenshot(path=out); b.close()
srv.shutdown(); print("wrote", out)
