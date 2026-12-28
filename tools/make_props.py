#!/usr/bin/env python3
"""Export the in-house procedural prop kit (engine/props/kit.js) to GLB files.
Usage: make_props.py [name-filter]   (kit.js + kit-pro.js + kit-tlv.js; filter "tlv/" = Tel-Aviv kit; filter "pro/" = the realistic news kit; "pool/" = backyard pool kit; "farm/" = orchard + picker drone; "windowBotPro"/"tlvWindowRoom" = ep025 window kit; "car/" = ep024 cabin car (+ road/nightHighway, people/mannequin-driver); space/deepProbe; "biti" = Biti directions; kitchenLiving/crumpledBag/mannequin-sit = ep026; suvRobotaxi/conciergeDesk = news; showroom/geofenceMap/restaurant = run 18; apartment31/homeHub/splitAC/mamadDoor/milkCarton/fridgeOpen/shabbatTable = ep031 run 19; dayHighway/radarSedan/sedanLite = ep029; familyCar/infantSeat/mannequin-baby/blanket/babyBag/parkingLot = ep030; fab/* (wafer, foup, processTool, cleanroomBay, mobileManipulator) + buildings/aptEntrance = run 21; kit-ep032..037.js (export KITX, imported dynamically) = batch run 22; kit-ep038.js (serviceBalcony38, litterDrum38, cat38, companion38, guideBot38) = run 23; kit-ep039..045.js (+ kitlib.js) = run 25 batch ep039–045; kit-ep046..048.js = run 26; kit-news29.js (batteryDock, theatreStage, typewriter) = run 29; PORT env = server port)   → engine/assets/models/<folder>/<name>.glb
Also: make_props.py --preview OUT.jpg  → contact sheet of all props in the classic look (for review).
"""
import sys, os, base64, threading, http.server, functools
from playwright.sync_api import sync_playwright

PORT = int(os.environ.get('PORT', '8771'))
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = """<!doctype html><meta charset=utf-8><body style="margin:0;background:#0b1020">
<script type="importmap">{"imports":{"three":"/engine/node_modules/three/build/three.module.js","three/addons/":"/engine/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {KIT as KIT0} from '/engine/props/kit.js';
import {KITPRO} from '/engine/props/kit-pro.js';
import {KITTLV, BAKE, bake} from '/engine/props/kit-tlv.js';
import {KITPOOL} from '/engine/props/kit-pool.js';
import {KITFARM} from '/engine/props/kit-farm.js';
import {KITCABIN} from '/engine/props/kit-cabin.js';
import {KITWINDOW} from '/engine/props/kit-window.js';
import {KITNEWS} from '/engine/props/kit-newsparts.js';
import {KITBITI} from '/engine/props/kit-biti.js';
import {KITHOME26} from '/engine/props/kit-home26.js';
import {KITCHORES} from '/engine/props/kit-chores.js';
import {KIT028} from '/engine/props/kit-ep028.js';
import {KITSHOW} from '/engine/props/kit-showroom.js';
import {KIT031} from '/engine/props/kit-ep031.js';
import {KIT029} from '/engine/props/kit-ep029.js';
import {KIT030} from '/engine/props/kit-ep030.js';
import {KITFAB} from '/engine/props/kit-fab.js';
const EXTRA = {};
for (const f of ['kit-news24.js','kit-ep032.js','kit-ep033.js','kit-ep034.js','kit-ep035.js','kit-ep036.js','kit-ep037.js','kit-ep038.js','kit-ep039.js','kit-ep040.js','kit-ep041.js','kit-ep042.js','kit-ep043.js','kit-ep044.js','kit-ep045.js','kit-ep046.js','kit-ep047.js','kit-ep048.js','kit-ep050.js','kit-ep051.js','kit-ep052.js','kit-ep059.js','kit-ep053.js','kit-news27.js','kit-news29.js','kit-news31.js','kit-ep061.js','kit-ep055.js']) { try { const m = await import('/engine/props/' + f); Object.assign(EXTRA, m.KITX || {}); } catch (e) { console.log('skip ' + f + ': ' + e.message); } }
const KIT = {...EXTRA, ...KIT0, ...KITPRO, ...KITTLV, ...KITPOOL, ...KITFARM, ...KITCABIN, ...KITWINDOW, ...KITNEWS, ...KITBITI, ...KITHOME26, ...KITCHORES, ...KIT028, ...KITSHOW, ...KIT031, ...KIT029, ...KIT030, ...KITFAB};
window.exportAll = async (filter) => {
  const out = {};
  for (const [k, fn] of Object.entries(KIT)) {
    if (filter && !k.includes(filter)) continue;
    let o = fn(); if (BAKE[k]) bake(o, BAKE[k]);
    const ab = await new GLTFExporter().parseAsync(o, {binary: true});
    let s = ''; const u = new Uint8Array(ab); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    out[k] = btoa(s);
  }
  return out;
};
window.ready = true;
</script>"""

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith("/__props.html"):
            b = PAGE.encode(); self.send_response(200); self.send_header("Content-Type", "text/html"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        return super().do_GET()

def main():
    flt = sys.argv[1] if len(sys.argv) > 1 else ""
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = b.new_page(); pg.on("pageerror", lambda e: print("pageerror:", e)); pg.on("console", lambda m: print("console:", m.text))
        pg.goto("http://127.0.0.1:%d/" % PORT + "__props.html"); pg.wait_for_function("window.ready===true", timeout=60000)
        res = pg.evaluate("f => exportAll(f)", flt)
        for k, v in res.items():
            path = os.path.join(REPO, "engine/assets/models", k + ".glb"); os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, "wb").write(base64.b64decode(v)); print(f"{k}.glb  {os.path.getsize(path)//1024} KB")
        b.close()
    srv.shutdown()

if __name__ == "__main__":
    main()
