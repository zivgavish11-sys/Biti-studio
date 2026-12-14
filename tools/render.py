#!/usr/bin/env python3
"""Render an episode page to video frames with headless Chromium (WebGL via SwiftShader).

Usage:
  render.py frames EPDIR t1,t2,...            -> EPDIR/frames/fr_<t>.jpg (render-time seconds)
  render.py video  EPDIR OUT.mp4 [--from A --to B] [--scale 1.0] [--port 8765]
     A/B are OUTPUT seconds (default whole timeline). scale>1 slows the animation to match a slower voice.
  render.py sfx    EPDIR                      -> EPDIR/sfx.json (auto sound cues, render-time seconds)
Serve root is the repo root, so pages can import /engine/... paths.
"""
import sys, os, json, time, subprocess, threading, http.server, functools, argparse
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(port):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

def open_page(p, epdir, port):
    exe = "/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: print("pageerror:", e))
    rel = os.path.relpath(os.path.abspath(epdir), REPO)
    q = f"?style={os.environ['STYLE']}" if os.environ.get("STYLE") else ""  # STYLE=clean -> clean look
    if os.environ.get("QUERY"): q += ("&" if q else "?") + os.environ["QUERY"]   # e.g. QUERY=cam=v3 (media 2026-11-27 camera test)
    pg.goto(f"http://127.0.0.1:{port}/{rel}/index.html{q}")
    pg.wait_for_function("window.ready===true", timeout=120000)
    return b, pg

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("mode"); ap.add_argument("epdir"); ap.add_argument("arg", nargs="?")
    ap.add_argument("--from", dest="a", type=float, default=0.0); ap.add_argument("--to", dest="b", type=float, default=None)
    ap.add_argument("--scale", type=float, default=1.0); ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--mblur", type=int, default=1, help="motion blur: sub-frames per frame (e.g. 6); 1 = off")
    ap.add_argument("--shutter", type=float, default=.5, help="shutter as a fraction of the frame (0.5 = 180 deg)")
    o = ap.parse_args()
    srv = serve(o.port)
    with sync_playwright() as p:
        b, pg = open_page(p, o.epdir, o.port)
        if o.mode == "frames":
            os.makedirs(os.path.join(o.epdir, "frames"), exist_ok=True)
            for ts in o.arg.split(","):
                t0 = time.time(); pg.evaluate(f"renderAt({ts})")
                pg.screenshot(path=os.path.join(o.epdir, "frames", f"fr_{ts}.jpg"), type="jpeg", quality=92)
                print(ts, round(time.time() - t0, 2))
        elif o.mode == "occ":   # hidden-text QA (Ziv 2026-12-15): step the whole timeline at 10 fps without drawing
            tl = json.load(open(os.path.join(o.epdir, "timeline.json"))); end = o.b if o.b is not None else tl["end"]
            pg.evaluate("window.__occ=true; window.__occOnly=true; window.OCC=[]")
            t = o.a
            cams = []
            while t < end: pg.evaluate(f"renderAt({t})"); cams.append((t, pg.evaluate("window.__studio.cam.position.toArray()"))); t += .2
            occ = pg.evaluate("window.OCC"); bad = {}
            for r in occ:
                k = (r["name"], "covered" if r["hid"] > 0 else "cut by the frame edge")
                if (r["hid"] > 0) or r["cut"] > .15: bad.setdefault(k, []).append(r["t"])
            json.dump(occ, open(os.path.join(o.epdir, "occ.json"), "w"))
            # camera freeze check (Ziv 2026-12-15): the camera must never stand still for 0.6 s+
            fr = []
            for i in range(len(cams) - 3):
                (t0, a0), (t3, a3) = cams[i], cams[i + 3]
                if sum((x - y) ** 2 for x, y in zip(a0, a3)) ** .5 < .004: fr.append(round(t0, 1))
            if fr: bad[("camera", "frozen")] = fr
            if not bad: print("PASS  hidden text              no screen/card/sign covered or cut")

            for (n, why), ts in bad.items(): print(f"FAIL  hidden text              '{n}' {why} at {ts[0]:.1f}-{ts[-1]:.1f}s ({len(ts)} checks)")
            b.close(); srv.shutdown(); sys.exit(1 if bad else 0)
        elif o.mode == "sfx":
            json.dump(pg.evaluate("window.SFX"), open(os.path.join(o.epdir, "sfx.json"), "w"))
            print("sfx cues written")
        elif o.mode == "video":
            tl = json.load(open(os.path.join(o.epdir, "timeline.json")))
            end = o.b if o.b is not None else tl["end"] * o.scale
            tmp = o.arg + ".part.mp4"
            ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
                                   "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", tmp], stdin=subprocess.PIPE)
            n = int(round((end - o.a) * 30)); t0 = time.time()
            for i in range(n):
                if o.mblur > 1:   # average sub-frames across the shutter (centred on the frame time) = real motion blur
                    import numpy as np, io
                    from PIL import Image
                    acc = None
                    for s in range(o.mblur):
                        ts = o.a + i / 30 + (s / (o.mblur - 1) - .5) * o.shutter / 30
                        pg.evaluate(f"renderAt({ts / o.scale})"); im = np.asarray(Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB"), dtype=np.float32)
                        acc = im if acc is None else acc + im
                    b2 = io.BytesIO(); Image.fromarray((acc / o.mblur).clip(0, 255).astype("uint8")).save(b2, "JPEG", quality=92); ff.stdin.write(b2.getvalue())
                else:
                    pg.evaluate(f"renderAt({(o.a + i / 30) / o.scale})"); ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
                if i % 150 == 0: print(f"frame {i}/{n} {round(time.time()-t0)}s", flush=True)
            ff.stdin.close(); rc = ff.wait()
            if rc == 0: os.replace(tmp, o.arg)
            print("exit", rc)
        b.close()
    srv.shutdown()

if __name__ == "__main__":
    main()
