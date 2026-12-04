// Media pro 2026-12-04 run 23 — kit for the ep038 ideas round (batch 3.12), built before Ziv picks so the reel can start at once:
//  (1) robotic litter box + cat: an Israeli service balcony ("מרפסת שירות"), an ORIGINAL self-cleaning litter drum (horizontal barrel on a cradle — not a Litter-Robot look-alike: no tall globe/hood),
//      with load cells, an IR light curtain at the entry and a marked pinch zone; a matte tabby cat with posable legs/tail.
//  (2) "company closed — is my robot dead?": a generic tabletop companion robot with a face screen and a see-through shell (local chip vs Wi-Fi module).
//  (3) guide robot for a blind pedestrian: a low wheeled guide robot with a rigid handle, lidar and stereo cameras (pairs with the ep037 Tel-Aviv street kit).
// Our own work → CC0. Real metres, y-up, front = +z. REAL colours (userData.real). No glow (status LEDs = matte colours).
// Export: PORT=8793 python3 tools/make_props.py 38
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
function tex(draw, w = 256, h = 256, rep = [1, 1]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
const tiles = (a, b, rep) => tex((c, w, h) => { c.fillStyle = '#9a968f'; c.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = ((x * 7 + y * 3) % 5) / 40; c.fillStyle = (x + y) % 2 ? a : b; c.globalAlpha = 1 - v; c.fillRect(x * w / 4 + 2, y * h / 4 + 2, w / 4 - 4, h / 4 - 4); } c.globalAlpha = 1; }, 256, 256, rep);
const litterTex = () => tex((c, w, h) => { c.fillStyle = '#cfc6b4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 150 + ((i * 53) % 80); c.fillStyle = `rgb(${v},${v - 8},${v - 22})`; c.fillRect((i * 97) % w, (i * 61 + (i >> 3)) % h, 2, 2); } }, 256, 256, [2, 2]);
const tabby = () => tex((c, w, h) => { c.fillStyle = '#a08c76'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(70,56,44,.55)'; for (let i = 0; i < 9; i++) { c.beginPath(); const x = i * w / 9 + 6; c.moveTo(x, 0); c.bezierCurveTo(x + 14, h * .3, x - 10, h * .6, x + 8, h); c.lineWidth = 7; c.strokeStyle = 'rgba(70,56,44,.55)'; c.stroke(); } }, 256, 128, [1, 1]);
const K = { wallT: R(0xffffff, .35, 0, {map: tiles('#e8e6e1', '#dedbd4', [6, 3])}), wall: R(0xe4dfd5, .9), floor: R(0xffffff, .55, 0, {map: tiles('#8f8a83', '#a39e96', [5, 3])}),
  alu: R(0xc9cdd1, .35, .7), glass: R(0xa8bccb, .05, .1, {transparent: true, opacity: .18, depthWrite: false}), shutter: R(0xd6d2c8, .6), sky: R(0xc7dbea, 1), bldg: R(0xd9cfbd, .9), bldgW: R(0x5d6670, .5),
  white: R(0xf2f0ec, .35), whiteM: R(0xe9e7e2, .5), steel: R(0xb8bdc2, .3, .8), dark: R(0x2a2d31, .5), rubber: R(0x1d1f22, .9), drumGlass: R(0x5a6470, .2, .1, {transparent: true, opacity: .55}),
  boiler: R(0xf4f2ee, .4), pipe: R(0xb07a4a, .4, .6), rack: R(0xdfe3e7, .3, .6), cloth1: R(0x8ea6ff, .95, 0, {side: THREE.DoubleSide}), cloth2: R(0xe7d9c3, .95, 0, {side: THREE.DoubleSide}), cloth3: R(0x6c7a8c, .95, 0, {side: THREE.DoubleSide}),
  basket: R(0xcfc3ad, .9), bottle: R(0x4f6fe0, .4), bottle2: R(0xf2f0ec, .4), bowl: R(0xc9cfd6, .3, .6), food: R(0x8a5a36, .9), mat: R(0x6f7f73, 1),
  shell: R(0xeeebe6, .35), shellD: R(0xcfcac2, .4), cradle: R(0x3b3f45, .45), drum: R(0xf3f1ed, .3), drumIn: R(0xdcd8d0, .6, 0, {side: THREE.DoubleSide}), litter: R(0xffffff, .95, 0, {map: litterTex()}),
  sift: R(0x9aa1a8, .4, .6, {side: THREE.DoubleSide}), drawer: R(0x3b3f45, .5), cell: R(0x9aa1a8, .3, .8), ir: R(0x26292e, .3), irLens: R(0x5b1f2a, .2), ledOff: R(0x4a4e55, .5), acc: R(0x8ea6ff, .45), deep: R(0x4f6fe0, .5), warn: R(0xe6b03a, .5),
  fur: R(0xffffff, .95, 0, {map: tabby()}), furL: R(0xd9cbb6, .95), furD: R(0x6b5a49, .95), eye: R(0xc9a23a, .25), pupil: R(0x111111, .3), nose: R(0xc48a80, .6), inner: R(0xc9a59a, .9),
  cbody: R(0xf4f2ee, .3), cface: R(0x0c0e12, .25, .2), cring: R(0x8ea6ff, .45), cshell: R(0xf4f2ee, .3, 0, {transparent: true, opacity: 1}), chip: R(0x2c3a2e, .4), chipTop: R(0x1b1d20, .3, .4), pcb: R(0x2f5d3a, .6), gold: R(0xc9a64a, .3, .8), batt: R(0x3a3f46, .5),
  gbody: R(0xf0eee9, .35), gdark: R(0x2b2e33, .45), gyellow: R(0xe8c23a, .5), tyre: R(0x1d1f22, .85), hub: R(0xb8bdc2, .35, .7), lidar: R(0x1a1c20, .25, .3), lens: R(0x0b0c0e, .1, .2) };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name, seg = 3) => at(mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const sph = (r, m, name, ws = 24, hs = 16) => mesh(new THREE.SphereGeometry(r, ws, hs), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const sc = (o, x, y, z) => (o.scale.set(x, y, z), o);
const tube = (pts, r, m, name, seg = 24) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, name);
const cloth = (w, h, m, name, sag = .03) => { const g = new THREE.PlaneGeometry(w, h, 12, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, sag * Math.sin(p.getX(i) * 9) * (.5 - p.getY(i) / h)); g.computeVertexNormals(); return mesh(g, m, name); };

// ---------------------------------------------------------------------------------------------
/** **buildings/serviceBalcony38** — an Israeli enclosed service balcony, 3.2 × 1.9 m, 2.6 m high, cutaway (back + right wall, open front/left).
 * Back wall: aluminium sliding window with a half-lowered roller shutter ('trisim' .position.y) and the neighbour block outside; white wall tiles to 1.3 m; grey floor tiles.
 * Right wall: front-loading 'washer' (door 'washerDoor' hinge, .rotation.y) + a shelf with detergents, a wall water heater 'boiler' (dud) with copper pipes. A folding drying rack 'rack' with clothes, a laundry 'basket'.
 * Left side open → doorway to the kitchen (spot 'doorSpot'). Spots: **'litterSpot'** (floor, back-left — robots/litterDrum38, front facing +z), **'bowlSpot'** (cat bowls on a mat), 'catStart' (doorway floor),
 * 'windowSpot' (daylight source outside), 'eyeSpot' (eye level 1.5 m at the open front), 'lowSpot' (cat-eye height .25 m). */
export function serviceBalcony38() {
  const g = grp('serviceBalcony38'), W = 3.2, D = 1.9, H = 2.6, z0 = -D / 2, x1 = W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); const wx = -.2, ww = 1.9, wy0 = 1.0, wy1 = 2.3;
  wb.add(B(wx - ww / 2 + W / 2, H, .12, K.wall, (-W / 2 + wx - ww / 2) / 2, H / 2, z0 - .06), B(x1 - wx - ww / 2, H, .12, K.wall, (x1 + wx + ww / 2) / 2, H / 2, z0 - .06),
    B(ww, wy0, .12, K.wall, wx, wy0 / 2, z0 - .06), B(ww, H - wy1, .12, K.wall, wx, (H + wy1) / 2, z0 - .06));
  wb.add(B(W, 1.0, .01, K.wallT, 0, .5, z0 + .005, 'tilesBack'));
  const win = grp('window'); at(win, wx, wy0, z0 - .04); wb.add(win); const wh = wy1 - wy0;
  win.add(B(ww, .05, .1, K.alu, 0, 0, 0), B(ww, .05, .1, K.alu, 0, wh, 0), B(.05, wh, .1, K.alu, -ww / 2, wh / 2, 0), B(.05, wh, .1, K.alu, ww / 2, wh / 2, 0));
  win.add(B(.04, wh, .04, K.alu, -.05, wh / 2, .025), B(.04, wh, .04, K.alu, .05, wh / 2, -.025));
  win.add(at(mesh(new THREE.PlaneGeometry(ww / 2, wh), K.glass, 'glassL'), -ww / 4, wh / 2, .02), at(mesh(new THREE.PlaneGeometry(ww / 2, wh), K.glass, 'glassR'), ww / 4 + .2, wh / 2, -.02));
  win.add(B(ww + .1, .2, .22, K.shutter, 0, wh + .1, .02, 'shutterBox'));
  const tr = grp('trisim'); at(tr, 0, wh - .45, -.06); win.add(tr); for (let i = 0; i < 11; i++) tr.add(B(ww - .04, .038, .015, K.shutter, 0, .45 - i * .041, 0));
  const out = grp('outside'); at(out, 0, -1, -3); win.add(out); out.add(at(mesh(new THREE.PlaneGeometry(12, 8), K.sky, 'outSky'), 0, 2, -4));
  [[-2.2, 6, 3], [1.4, 5, 3.4]].forEach(([x, h, w], i) => { const b = grp('block' + i); at(b, x, -2, -1.5); out.add(b); b.add(B(w, h, .5, K.bldg, 0, h / 2, 0));
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) b.add(B(.55, .5, .02, K.bldgW, (c - 1) * w / 3, .8 + r * .9, .26)); b.add(B(w, .08, .4, K.alu, 0, 2.6, .45)); });
  g.add(spot('windowSpot', wx, 1.8, z0 - 1.5));
  const wr = grp('wallRight'); g.add(wr); wr.add(B(.12, H, D, K.wall, x1 + .06, H / 2, 0), B(.01, 1.0, D, K.wallT, x1 - .005, .5, 0, 'tilesRight'));
  // washer
  const wa = grp('washer'); at(wa, x1 - .32, 0, -.25, 0, -Math.PI / 2); wr.add(wa);
  wa.add(RB(.6, .85, .58, .03, K.white, 0, .425, 0)); wa.add(B(.58, .1, .02, K.whiteM, 0, .79, .29, 'washerPanel')); wa.add(at(cyl(.025, .025, .02, K.steel, 'washerKnob'), .18, .79, .3, Math.PI / 2));
  const dr = grp('washerDoor'); at(dr, -.2, .42, .3); wa.add(dr); dr.add(at(mesh(new THREE.TorusGeometry(.17, .03, 12, 40), K.steel), .2, 0, 0), at(mesh(new THREE.CircleGeometry(.16, 40), K.drumGlass), .2, 0, .005));
  wa.add(B(.5, .05, .02, K.whiteM, 0, .08, .29, 'washerKick'));
  // shelf + detergents + boiler
  wr.add(B(.3, .025, 1.0, K.whiteM, x1 - .15, 1.45, -.2, 'shelf'));
  [[-.55, K.bottle, .26], [-.42, K.bottle2, .22], [-.3, K.bottle, .2], [.05, K.bottle2, .28]].forEach(([z, m, h], i) => wr.add(at(RB(.1, h, .08, .02, m, 0, 0, 0, 'detergent' + i), x1 - .15, 1.46 + h / 2, z)));
  const bo = grp('boiler'); at(bo, x1 - .3, 2.0, .45); wr.add(bo); bo.add(at(cyl(.25, .25, .7, K.boiler, 'boilerTank'), 0, 0, 0, 0, 0, Math.PI / 2)); bo.add(at(cyl(.255, .255, .04, K.steel), -.35, 0, 0, 0, 0, Math.PI / 2), at(cyl(.255, .255, .04, K.steel), .35, 0, 0, 0, 0, Math.PI / 2));
  bo.add(tube([[.1, -.25, .1], [.1, -.5, .1], [.2, -.7, .2]], .012, K.pipe, 'pipeA'), tube([[-.1, -.25, .1], [-.1, -.55, .15], [-.2, -.8, .2]], .012, K.pipe, 'pipeB'));
  // drying rack (folding A-frame) with clothes
  const rk = grp('rack'); at(rk, .45, 0, .2, 0, .15); g.add(rk);
  for (const s of [-1, 1]) { rk.add(at(cyl(.008, .008, 1.0, K.rack, null, 8), s * .4, .48, 0, .3, 0, 0), at(cyl(.008, .008, 1.0, K.rack, null, 8), s * .4, .48, 0, -.3, 0, 0)); }
  for (let i = 0; i < 7; i++) rk.add(at(cyl(.005, .005, .8, K.rack, null, 6), 0, .95, -.12 + i * .04, 0, 0, Math.PI / 2));
  rk.add(at(cloth(.38, .5, K.cloth1, 'shirt0'), -.18, .72, -.08), at(cloth(.3, .4, K.cloth2, 'towel0'), .2, .76, .02), at(cloth(.22, .3, K.cloth3, 'sock0', .015), -.05, .82, .1));
  const bk = grp('basket'); at(bk, -.1, 0, .55); g.add(bk); bk.add(at(cyl(.24, .2, .32, K.basket, 'basketBody', 24), 0, .16, 0)); bk.add(at(cloth(.3, .2, K.cloth2, 'basketCloth'), 0, .33, 0, -Math.PI / 2));
  // bowls + mat
  g.add(B(.55, .01, .32, K.mat, .2, .005, -.6, 'catMat'));
  [[.05, K.food], [.32, null]].forEach(([x, f], i) => { g.add(at(cyl(.08, .06, .05, K.bowl, 'bowl' + i), x, .035, -.6)); if (f) g.add(at(cyl(.065, .065, .01, f, 'food'), x, .055, -.6)); else g.add(at(cyl(.066, .066, .005, R(0x9fc3d8, .1, 0, {transparent: true, opacity: .6}), 'water'), x, .05, -.6)); });
  g.add(spot('litterSpot', -1.05, 0, -.45), spot('bowlSpot', .2, 0, -.6), spot('catStart', -1.45, 0, .55, Math.PI / 2), spot('doorSpot', -1.6, 0, .3), spot('eyeSpot', .2, 1.5, 2.2), spot('lowSpot', -.6, .25, .9));
  return g;
}

/** **robots/litterDrum38** — ORIGINAL self-cleaning litter box (0.62 × 0.58 m, 0.72 m high): a dark 'cradle' base on 4 feet with **load cells** ('cell0..3' + spot 'scaleSpot'),
 * a horizontal white **'drum'** (axis along z, entry ring at the front; rotate .rotation.z — 0 = use position, ±2.4 = dump) holding 'litterBed' (sand, turns with the drum), a 'sifter' screen and a 'wastePort' slot,
 * a sliding **'drawer'** under the drum (.position.z +0.25 = pulled out) with 'waste' clumps, a front **light curtain**: posts 'irL'/'irR' with lens rows; beam spots 'beam0..4' on the left post (beams go along +x to the right post, width = userData.span),
 * a **pinch zone** — the gap between drum edge and cradle lip ('pinchL'/'pinchR' yellow edge marks + spot 'pinchSpot'), a top 'panel' with 'btn' and status LED 'led' (matte; recolour .material).
 * Spots: 'catSpot' (inside the drum on the litter, cat faces +z), 'entrySpot' (in front of the entry, floor), 'drumAxis', 'screenSpot' (above, for a floating weight screen). */
export function litterDrum38() {
  const g = grp('litterDrum38'), r = .27, L = .52, cy = .44;
  const cr = grp('cradle'); g.add(cr);
  cr.add(RB(.62, .1, .58, .03, K.cradle, 0, .1, 0, 'cradleBase'));
  for (let i = 0; i < 4; i++) { const x = (i % 2 ? 1 : -1) * .26, z = (i < 2 ? -1 : 1) * .24; cr.add(at(cyl(.025, .03, .04, K.rubber, 'foot' + i, 16), x, .02, z)); cr.add(at(cyl(.022, .022, .015, K.cell, 'cell' + i, 16), x, .045, z)); }
  // side cheeks cradling the drum
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-.29, 0); sh.lineTo(.29, 0); sh.lineTo(.29, .2); sh.absarc(0, cy - .05, r + .04, -.25, Math.PI + .25, true); sh.lineTo(-.29, .2); sh.lineTo(-.29, 0);
    const geo = new THREE.ExtrudeGeometry(sh, {depth: .05, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2}); const m = mesh(geo, K.cradle, s < 0 ? 'cheekBack' : 'cheekFront');
    at(m, 0, .05, s < 0 ? -L / 2 - .02 : L / 2 - .03, 0, 0, 0); cr.add(m); }
  // pinch marks on the front cheek lip (where drum edge passes the cradle)
  for (const s of [-1, 1]) { const a = s < 0 ? Math.PI + .25 : -.25; cr.add(at(B(.06, .012, .056, K.warn, s < 0 ? 'pinchL' : 'pinchR'), Math.cos(a) * (r + .04), .05 + cy - .05 + Math.sin(a) * (r + .04) + .006, L / 2 - .005)); }
  cr.add(spot('pinchSpot', -(r + .04) * Math.cos(.25), .05 + cy - .05 - (r + .04) * Math.sin(.25) + .02, L / 2 + .03));
  // drum
  const dr = grp('drum'); at(dr, 0, cy, 0); g.add(dr); g.add(spot('drumAxis', 0, cy, 0));
  const shellG = new THREE.CylinderGeometry(r, r, L, 48, 1, true, 0, Math.PI * 2); dr.add(at(mesh(shellG, K.drum, 'drumShell'), 0, 0, 0, Math.PI / 2));
  dr.add(at(mesh(new THREE.CylinderGeometry(r - .006, r - .006, L - .01, 48, 1, true), K.drumIn, 'drumInner'), 0, 0, 0, Math.PI / 2));
  dr.add(at(mesh(new THREE.CircleGeometry(r, 48), K.drum, 'drumBack'), 0, 0, -L / 2, 0, Math.PI));
  const ring = new THREE.Shape(); ring.absarc(0, 0, r, 0, Math.PI * 2, false); const hole = new THREE.Path(); hole.absarc(0, -.03, .17, 0, Math.PI * 2, true); ring.holes.push(hole);
  dr.add(at(mesh(new THREE.ExtrudeGeometry(ring, {depth: .02, bevelEnabled: false, curveSegments: 40}), K.drum, 'drumFront'), 0, 0, L / 2 - .02));
  dr.add(at(mesh(new THREE.TorusGeometry(.17, .012, 10, 48), K.acc, 'entryRing'), 0, -.03, L / 2 + .002));
  // litter bed: a circular segment filling the bottom of the drum
  const h0 = -r + .1, seg2 = new THREE.Shape(); { const a0 = -Math.PI / 2 - (Math.PI / 2 - Math.asin(-h0 / (r - .008)) ) , a1 = -Math.PI / 2 + (Math.PI / 2 - Math.asin(-h0 / (r - .008))); const rr = r - .008;
    seg2.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); seg2.absarc(0, 0, rr, a0, a1, false); seg2.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); }
  const bed = mesh(new THREE.ExtrudeGeometry(seg2, {depth: L - .06, bevelEnabled: false, curveSegments: 32}), K.litter, 'litterBed'); at(bed, 0, 0, -L / 2 + .02); dr.add(bed);
  // sifter screen (perforated plate across the drum, rides with it) + waste port slot in the wall
  const sf = mesh(new THREE.PlaneGeometry(L - .06, .2, 1, 1), K.sift, 'sifter'); at(sf, 0, r - .07, 0, Math.PI / 2, 0, Math.PI / 2); sf.scale.set(1, 1, 1); dr.add(sf);
  dr.add(at(B(.04, .14, .3, K.dark, 'wastePort'), r - .004, .05, -.05));
  dr.add(spot('catSpot', 0, h0 + .005, 0));
  // drawer under the drum
  const dw = grp('drawer'); at(dw, 0, .1, .1); g.add(dw); dw.add(RB(.42, .07, .4, .015, K.drawer, 0, 0, 0, 'drawerBox')); dw.add(RB(.18, .025, .02, .008, K.shellD, 0, .0, .205, 'drawerHandle'));
  for (let i = 0; i < 4; i++) dw.add(at(sph(.022, K.food, 'waste' + i, 10, 8), -.1 + i * .06, .04, -.05 + (i % 2) * .08));
  // light curtain posts at the entry
  const span = .44;
  for (const s of [-1, 1]) { const p = grp(s < 0 ? 'irL' : 'irR'); at(p, s * span / 2, .28, L / 2 + .045); g.add(p); p.add(RB(.035, .34, .035, .01, K.ir, 0, .17, 0));
    for (let i = 0; i < 5; i++) p.add(at(B(.006, .018, .022, K.irLens, null), -s * .018, .04 + i * .065, 0)); }
  for (let i = 0; i < 5; i++) { const b = spot('beam' + i, -span / 2 + .02, .28 + .04 + i * .065, L / 2 + .045); b.userData.span = span - .04; g.add(b); }
  // top panel
  const pn = grp('panel'); at(pn, 0, .19, L / 2 + .05); g.add(pn); pn.add(RB(.16, .045, .05, .012, K.shellD, 0, 0, 0)); pn.add(at(cyl(.011, .011, .01, K.white, 'btn', 20), -.035, .0, .026, Math.PI / 2));
  pn.add(at(cyl(.007, .007, .006, own(K.acc), 'led', 16), .035, 0, .026, Math.PI / 2));
  g.add(spot('entrySpot', 0, 0, L / 2 + .3), spot('screenSpot', .45, .95, .1));
  return g;
}

/** **animals/cat38** — a matte tabby house cat (body ~0.46 m, shoulder 0.26 m), front = +z, origin = floor under the belly.
 * Pivots (rotate .rotation.x): hipFL/hipFR/hipBL/hipBR → kneeFL.. ; 'neck' → 'head' (earL/earR, eyeL/eyeR with 'pupilL/R' (.scale.x slit), 'nose', whiskers), tail chain 'tail0'→'tail1'…'tail5' (.rotation.x up, .rotation.y sway).
 * 'body' (.rotation.x = crouch/sit pitch). Spots: 'headSpot', 'pawSpot' (front-left paw), 'tailTip'. */
export function cat38() {
  const g = grp('cat38'), legH = .17;
  const bd = grp('body'); at(bd, 0, legH + .02, 0); g.add(bd);
  bd.add(sc(at(sph(.1, K.fur, 'torso', 28, 18), 0, .02, 0), .95, .92, 2.25));
  bd.add(sc(at(sph(.08, K.furL, 'belly', 20, 12), 0, -.03, .02), .9, .7, 2.0));
  bd.add(sc(at(sph(.085, K.fur, 'chest', 20, 14), 0, .02, .15), 1, 1.05, 1));
  bd.add(sc(at(sph(.09, K.fur, 'hips', 20, 14), 0, .02, -.15), 1.05, 1, 1));
  const leg = (name, x, z, back) => { const hp = grp('hip' + name); at(hp, x, back ? .0 : -.01, z); bd.add(hp);
    hp.add(sc(at(sph(.04, K.fur, null, 14, 10), 0, -.04, back ? -.01 : 0), 1, 1.8, 1.2));
    const kn = grp('knee' + name); at(kn, 0, -.1, back ? -.02 : 0); hp.add(kn); kn.add(at(cyl(.02, .017, .1, K.fur, null, 12), 0, -.045, 0));
    kn.add(sc(at(sph(.024, K.furL, 'paw' + name, 12, 8), 0, -.095, .012), 1, .6, 1.4)); return kn; };
  const fl = leg('FL', .055, .16, false); leg('FR', -.055, .16, false); leg('BL', .06, -.16, true); leg('BR', -.06, -.16, true);
  fl.add(spot('pawSpot', 0, -.11, .02));
  const nk = grp('neck'); at(nk, 0, .07, .2); bd.add(nk); nk.add(sc(at(sph(.05, K.fur, null, 14, 10), 0, .02, .01), 1, 1.2, 1));
  const hd = grp('head'); at(hd, 0, .08, .05); nk.add(hd);
  hd.add(sc(sph(.07, K.fur, 'skull', 28, 18), 1.08, .95, 1));
  hd.add(sc(at(sph(.04, K.furL, 'muzzle', 18, 12), 0, -.03, .05), 1.3, .75, .9));
  hd.add(at(mesh(new THREE.ConeGeometry(.012, .012, 3), K.nose, 'nose'), 0, -.012, .084, Math.PI / 2 + .3, 0, Math.PI));
  for (const s of [-1, 1]) { const n = s > 0 ? 'L' : 'R'; const ear = grp('ear' + n); at(ear, s * .042, .05, -.005, 0, 0, -s * .25); hd.add(ear);
    ear.add(at(mesh(new THREE.ConeGeometry(.03, .06, 4), K.fur), 0, .03, 0, 0, Math.PI / 4)); ear.add(at(mesh(new THREE.ConeGeometry(.02, .045, 4), K.inner), 0, .025, .008, 0, Math.PI / 4));
    const e = sc(at(sph(.017, K.eye, 'eye' + n, 16, 12), s * .03, .012, .058), 1, 1, .6); hd.add(e); hd.add(sc(at(sph(.012, K.pupil, 'pupil' + n, 12, 8), s * .031, .012, .066), .45, 1, .4));
    for (let k = 0; k < 3; k++) hd.add(tube([[s * .02, -.025, .075], [s * .07, -.02 + (k - 1) * .012, .07], [s * .11, -.025 + (k - 1) * .02, .055]], .0012, K.whiteM, null, 8)); }
  hd.add(spot('headSpot', 0, .02, .07));
  let par = bd; let prev = grp('tail0'); at(prev, 0, .05, -.24, .5); par.add(prev); prev.add(at(cyl(.018, .02, .06, K.fur, null, 10), 0, 0, -.03, Math.PI / 2));
  for (let i = 1; i <= 5; i++) { const t = grp('tail' + i); at(t, 0, 0, -.06, .2); prev.add(t); t.add(at(cyl(.016 - i * .0015, .018 - i * .0015, .062, i === 5 ? K.furD : K.fur, null, 10), 0, 0, -.03, Math.PI / 2)); prev = t; }
  prev.add(spot('tailTip', 0, 0, -.065));
  return g;
}

/** **robots/companion38** — a generic tabletop companion robot (0.34 m): 'base' puck, 'body' (rounded), 'head' (.rotation.y look, .rotation.x nod) with a black **'faceScreen'** (aspect 1.4 → st.screen, eyes/sleep/"no connection"),
 * a status **'ring'** on the base (matte; recolour: light blue = online, red = offline), stubby arms 'armL'/'armR' (.rotation.z wave).
 * X-ray: hide/fade **'shell'** + **'headShell'** (all white covers) → insides: 'localChip' (light blue = what runs IN the robot), 'wifiModule' + 'antenna' (deep blue = what needs the company's cloud), 'battery', 'speaker', 'mics'.
 * Spots: chipSpot, wifiSpot (start of a cloud link), faceSpot, topSpot. */
export function companion38() {
  const g = grp('companion38'); const sh = grp('shell'); g.add(sh);
  g.add(at(cyl(.11, .12, .04, K.cbody, 'base', 48), 0, .02, 0)); g.add(at(mesh(new THREE.TorusGeometry(.115, .006, 8, 48), own(K.cring), 'ring'), 0, .04, 0, Math.PI / 2));
  sh.add(sc(at(sph(.09, K.cshell, 'bodyShell', 32, 20), 0, .12, 0), 1, 1.1, .9));
  const hd = grp('head'); at(hd, 0, .22, 0); g.add(hd);
  const hs = grp('headShell'); hd.add(hs); hs.add(RB(.2, .15, .14, .05, K.cshell, 0, .06, 0, 'headCover', 5));
  hd.add(at(RB(.165, .11, .01, .035, K.cface, 0, 0, 0, 'faceScreen', 4), 0, .06, .068));
  hd.add(spot('faceSpot', 0, .06, .08));
  for (const s of [-1, 1]) { const a = grp(s > 0 ? 'armL' : 'armR'); at(a, s * .085, .14, 0); g.add(a); a.add(sc(at(sph(.03, K.cshell, null, 16, 10), s * .025, -.02, 0), .7, 1.4, .7)); }
  // insides (visible when shells are hidden)
  const ins = grp('insides'); g.add(ins);
  ins.add(B(.08, .006, .07, K.pcb, 0, .13, 0, 'board'));
  const ch = grp('localChip'); at(ch, 0, .136, 0); ins.add(ch); ch.add(B(.03, .006, .03, own(K.acc), 0, 0, 0, 'chipBody')); for (let i = 0; i < 6; i++) ch.add(B(.002, .002, .036, K.gold, -.0125 + i * .005, -.002, 0));
  const wf = grp('wifiModule'); at(wf, .028, .136, -.02); ins.add(wf); wf.add(B(.018, .004, .022, own(K.deep), 0, 0, 0)); wf.add(at(tube([[0, 0, -.01], [0, .05, -.03], [0, .11, -.035]], .0018, K.deep, 'antenna', 10), 0, 0, 0));
  ins.add(at(RB(.07, .025, .045, .006, K.batt, 0, .08, 0, 'battery')));
  ins.add(at(cyl(.022, .022, .012, K.dark, 'speaker', 20), 0, .17, .03, Math.PI / 2));
  ins.add(at(B(.12, .004, .004, K.dark, 'mics'), 0, .29, .02));
  g.add(spot('chipSpot', 0, .14, 0), spot('wifiSpot', .028, .26, -.05), spot('topSpot', 0, .4, 0));
  return g;
}

/** **robots/guideBot38** — a low wheeled guide robot for a blind pedestrian (0.62 × 0.38 m body, handle grip at 0.92 m), front = +z.
 * 'chassis' (white top + dark skirt, yellow side stripe = visibility), 4 wheels 'wheel0..3' (spin .rotation.x), front 'bumper', **'lidar'** puck on a short mast (spin .rotation.y), stereo cameras 'camL'/'camR' + spot 'eyeSpot',
 * a rigid **'handle'** (hinge at the rear, .rotation.x tilt) ending in a horizontal 'grip' with a 'haptic' pad (light blue; buzz = small .position jitter / recolour) + spot **'gripSpot'** for the person's hand.
 * Spots: 'senseSpot' (origin for waveFan / view cone), 'groundSpot'. */
export function guideBot38() {
  const g = grp('guideBot38'); const ch = grp('chassis'); at(ch, 0, .16, 0); g.add(ch);
  ch.add(RB(.38, .14, .62, .06, K.gbody, 0, .06, 0, 'top', 4)); ch.add(RB(.4, .1, .64, .04, K.gdark, 0, -.03, 0, 'skirt'));
  for (const s of [-1, 1]) ch.add(B(.005, .025, .5, K.gyellow, s * .201, .0, 0, s > 0 ? 'stripeL' : 'stripeR'));
  ch.add(RB(.36, .06, .05, .02, K.gdark, 0, -.01, .33, 'bumper'));
  for (let i = 0; i < 4; i++) { const w = grp('wheel' + i); at(w, (i % 2 ? 1 : -1) * .19, -.07, (i < 2 ? 1 : -1) * .21); ch.add(w); w.add(at(cyl(.09, .09, .05, K.tyre, null, 28), 0, 0, 0, 0, 0, Math.PI / 2)); w.add(at(cyl(.05, .05, .052, K.hub, null, 20), 0, 0, 0, 0, 0, Math.PI / 2)); }
  ch.add(at(cyl(.02, .02, .08, K.gdark, 'mast', 12), 0, .17, .18)); const ld = grp('lidar'); at(ld, 0, .23, .18); ch.add(ld); ld.add(cyl(.05, .05, .045, K.lidar, 'lidarBody', 32)); ld.add(at(cyl(.051, .051, .012, K.gdark, null, 32), 0, .0, 0));
  for (const s of [-1, 1]) { const c = grp(s > 0 ? 'camL' : 'camR'); at(c, s * .07, .08, .31); ch.add(c); c.add(RB(.05, .035, .025, .008, K.gdark)); c.add(at(cyl(.011, .011, .01, K.lens, null, 16), 0, 0, .014, Math.PI / 2)); }
  ch.add(spot('eyeSpot', 0, .08, .33), spot('senseSpot', 0, .23, .24));
  const hd = grp('handle'); at(hd, 0, .14, -.26, -.42); ch.add(hd);
  for (const s of [-1, 1]) hd.add(at(cyl(.011, .011, .78, K.gdark, null, 12), s * .07, .39, 0));
  const gp = grp('grip'); at(gp, 0, .78, 0, .42); hd.add(gp); gp.add(at(cyl(.02, .02, .2, K.gdark, null, 16), 0, 0, 0, 0, 0, Math.PI / 2));
  gp.add(at(RB(.08, .012, .03, .005, own(K.acc), 0, .02, 0, 'haptic'))); gp.add(spot('gripSpot', 0, .01, -.02));
  g.add(spot('groundSpot', 0, 0, .9));
  return g;
}

export const KITX = { 'buildings/serviceBalcony38': serviceBalcony38, 'robots/litterDrum38': litterDrum38, 'animals/cat38': cat38, 'robots/companion38': companion38, 'robots/guideBot38': guideBot38 };
