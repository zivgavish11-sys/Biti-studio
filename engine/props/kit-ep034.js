// Media pro 2026-12-02 run 22 — ep034-kitchenarm kit (pro-v3): a FRESH home kitchen (ink-blue fronts, concrete counter, clay zellige splash — not kitchenLiving/apartment31),
// a home 6-axis cobot holding a kitchen knife, cutting board + vegetables, a mannequin forearm/hand, a joint-motor x-ray, a current meter, a clear cutting guard,
// a safety camera, and the pain-threshold test rig. Generic, no brand/logo, our own work → CC0. Real metres, y-up, front = +z. REAL colours. No glow.
// Export: PORT=8792 python3 tools/make_props.py 34
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
function tex(draw, w = 256, h = 256, rep = [1, 1]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const zellige = () => tex((c, w, h) => { c.fillStyle = '#8f5a44'; c.fillRect(0, 0, w, h); const tw = w / 4, th = h / 8;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const v = 0.82 + rnd() * .3, r = Math.round(196 * v), g = Math.round(128 * v), b = Math.round(100 * v);
    c.fillStyle = `rgb(${r},${g},${b})`; c.fillRect(i * tw + 2, j * th + 2, tw - 4, th - 4); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(i * tw + 4, j * th + 4, tw * .5, 3); } }, 256, 256, [6, 2]);
const terrazzo = () => tex((c, w, h) => { c.fillStyle = '#cdc6bb'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const s = 1 + rnd() * 4; c.fillStyle = ['#9a9288', '#e8e2d8', '#7d746a', '#b5a08a', '#efe9df'][i % 5]; c.fillRect(rnd() * w, rnd() * h, s, s * (.6 + rnd())); }
  c.strokeStyle = '#b3ab9f'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); }, 256, 256, [5, 4]);
const K = { plaster: R(0xefe9df, .92), plasterL: R(0xe4ddd1, .92), ink: R(0x2c3747, .5), inkD: R(0x232c39, .55), brass: R(0xb8955a, .32, .85), concrete: R(0xcfcac2, .55), concreteE: R(0xbdb7ae, .6),
  oak: R(0xb98f60, .55), oakD: R(0x8d6a45, .6), steel: R(0xc8ccd0, .25, .9), black: R(0x141518, .45, .2), glassBlk: R(0x0e0f12, .12, .3), glass: R(0xb9d2de, .05, .1, {transparent: true, opacity: .22, depthWrite: false}),
  white: R(0xf4f2ee, .45), jarG: R(0xd8e4e0, .08, 0, {transparent: true, opacity: .45, depthWrite: false}), lentil: R(0xb36a3a, .9), rice: R(0xf1ead8, .9), pasta: R(0xe0b866, .8),
  plate: R(0xf3f0ea, .35), plateB: R(0x6f8796, .4), green: R(0x4e6b47, .75), pot: R(0xb46c4a, .8), skyD: R(0x9fc2d9, 1), tree: R(0x6a8a4c, .9), balc: R(0xdcd6cc, .85),
  board: R(0xc49a68, .55), boardE: R(0xa77c4c, .6), cuke: R(0x3d6b2e, .5), cukeIn: R(0xc9dfa0, .6), cukeSeed: R(0xe8efcf, .7), tomato: R(0xc8382a, .3), stem: R(0x4d6b2c, .8),
  carrot: R(0xe0782a, .6), pepper: R(0xe7b52c, .3), onion: R(0xc99a6a, .6), knifeH: R(0x1c1d20, .5), blade: R(0xe4e8ec, .28, .55),
  robW: Object.assign(R(0xf2f3f4, .38, .05), {name: 'cobotShell'}), robG: R(0x3b3f46, .45, .3), robD: R(0x1e2026, .5, .3), acc: R(0x8ea6ff, .45), rubber: R(0x2a2b2e, .85),
  skin: R(0x8a8f96, .7), sleeve: R(0x3f4f63, .95), pc: R(0xd6ecf4, .04, 0, {transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide}),
  copper: R(0xb8733e, .35, .85), magN: R(0x5d6b9e, .4, .5), magS: R(0x9aa3b8, .4, .5), pcb: R(0x1f3a52, .6), chip: R(0x101114, .4), shellX: R(0xdfe6f2, .2, 0, {transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide}),
  alu: R(0xb9bec4, .35, .8), alu2: R(0x8e949c, .4, .7), yellowTape: R(0xe2c04a, .6), padSheet: R(0x2b2f36, .8), table: R(0xd7d3cb, .6), gaugeY: R(0xe6c13a, .5), screenOff: R(0x0b0d12, .3) };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const sc = (o, x, y, z) => (o.scale.set(x, y, z), o);
const tube = (pts, r, m, name, seg = 32) => { const o = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, name); o.userData.path = pts.flat(); return o; };
const sph = (r, m, name, ws = 24, hs = 16) => mesh(new THREE.SphereGeometry(r, ws, hs), m, name);

// ---------------------------------------------------------------------------------------------
/** **buildings/kitchen34** — a fresh Israeli home kitchen, 4.2 × 3.2 m, corner cutaway (back wall + left wall, open front/right). Ink-blue lower fronts with brass pulls, light concrete counter (0.92 m),
 * clay-red zellige splash, open oak shelves with jars + plates, black induction cooktop + slim steel hood, sink under a window (balcony + tree outside), tall fridge column on the left wall, terrazzo floor.
 * Origin = floor centre, front = +z. Spots: **'armSpot'** (counter top, back — mount robots/kitchenCobot34 here), **'boardSpot'** (counter top in front of the arm — everyday/cuttingBoard34),
 * **'standSpot'** (floor where a person stands at the board, facing −z), **'camSpot'** (under the shelf, already turned toward the board — copy its rotation to everyday/safetyCam34), 'sinkSpot', 'cookSpot', 'eyeSpot' (frame-0 eye level 1.6 m, 1.6 m in front). */
export function kitchen34() {
  const g = grp('kitchen34'), W = 4.2, D = 3.2, H = 2.7, CH = .92, CD = .64, z0 = -D / 2;
  const fl = mesh(new THREE.BoxGeometry(W, .04, D), R(0xffffff, .5, 0, {map: terrazzo()}), 'floor'); at(fl, 0, -.02, 0); g.add(fl);
  const wb = grp('wallBack'); g.add(wb); const wx = -1.05, ww = 1.1, wy0 = 1.12, wy1 = 2.12;
  wb.add(B((W / 2 + wx - ww / 2), H, .12, K.plaster, (-W / 2 + (wx - ww / 2)) / 2, H / 2, z0 - .06), B(W / 2 - (wx + ww / 2), H, .12, K.plaster, (W / 2 + wx + ww / 2) / 2, H / 2, z0 - .06),
    B(ww, wy0, .12, K.plaster, wx, wy0 / 2, z0 - .06), B(ww, H - wy1, .12, K.plaster, wx, (H + wy1) / 2, z0 - .06));
  const win = grp('window'); at(win, wx, wy0, z0 - .06); wb.add(win);
  win.add(B(ww, .04, .14, K.white, 0, 0, 0), B(ww, .04, .14, K.white, 0, wy1 - wy0, 0), B(.04, wy1 - wy0, .14, K.white, -ww / 2, (wy1 - wy0) / 2, 0), B(.04, wy1 - wy0, .14, K.white, ww / 2, (wy1 - wy0) / 2, 0), B(.03, wy1 - wy0, .06, K.white, 0, (wy1 - wy0) / 2, 0));
  win.add(at(mesh(new THREE.PlaneGeometry(ww, wy1 - wy0), K.glass, 'windowGlass'), 0, (wy1 - wy0) / 2, .02));
  const out = grp('outside'); at(out, 0, 0, -1.6); win.add(out); out.add(at(mesh(new THREE.PlaneGeometry(6, 4), K.skyD, 'outSky'), 0, 1, -1.5));
  out.add(B(3, .9, .1, K.balc, 0, -.25, .2, 'balcony')); for (let i = 0; i < 5; i++) out.add(at(sc(sph(.6, K.tree), 1, .8, .6), -1 + i * .5 + (i % 2) * .2, .9 + (i % 3) * .25, -.6));
  out.add(at(cyl(.06, .08, 1.6, K.oakD, 'trunk', 10), -.1, -.2, -.6));
  wb.add(B(W, 1.1 - CH + .5, .012, R(0xffffff, .3, 0, {map: zellige()}), .35, CH + (1.1 - CH + .5) / 2, z0 + .006, 'splash'));    // clay zellige band (behind the window gap it is hidden by the sill)
  wb.add(B(ww + .1, .04, .2, K.concrete, wx, wy0 - .01, z0 + .06, 'sill'));
  const wl = grp('wallLeft'); g.add(wl); wl.add(B(.12, H, D, K.plasterL, -W / 2 - .06, H / 2, 0));
  // lower cabinets along the back wall (x from −W/2+.7 [after the fridge] to W/2)
  const lx0 = -W / 2 + .72, lx1 = W / 2 - .02, lw = lx1 - lx0, lcx = (lx0 + lx1) / 2;
  g.add(B(lw, .1, CD - .06, K.inkD, lcx, .05, z0 + (CD - .06) / 2, 'plinth'));
  const n = 6, fw = lw / n; for (let i = 0; i < n; i++) { const x = lx0 + fw * (i + .5);
    g.add(RB(fw - .008, CH - .14, .02, .004, K.ink, x, .1 + (CH - .14) / 2, z0 + CD - .05, 'front' + i));
    g.add(RB(.18, .012, .018, .005, K.brass, x, CH - .1, z0 + CD - .03)); }
  g.add(B(lw + .02, .04, CD, K.concrete, lcx, CH - .02, z0 + CD / 2, 'counter'), B(lw + .02, .04, .006, K.concreteE, lcx, CH - .02, z0 + CD + .003));
  // sink (under the window)
  const sk = grp('sink'); at(sk, wx, CH, z0 + .33); g.add(sk); sk.add(B(.56, .005, .4, K.steel, 0, .001, 0), B(.5, .18, .34, K.black, 0, -.09, 0));
  sk.add(tube([[.0, 0, -.2], [0, .3, -.2], [0, .36, -.12], [0, .3, -.02]], .012, K.steel, 'tap', 24));
  // cooktop + hood (right)
  const cx = 1.45; g.add(RB(.6, .008, .5, .004, K.glassBlk, cx, CH + .004, z0 + .32, 'cooktop'));
  for (const [dx, dz, r] of [[-.15, -.1, .09], [.15, -.1, .07], [-.15, .12, .07], [.15, .12, .09]]) g.add(at(mesh(new THREE.RingGeometry(r - .004, r, 40), R(0x3b3e44, .6)), cx + dx, CH + .009, z0 + .32 + dz, -Math.PI / 2));
  g.add(RB(.6, .5, .32, .01, K.steel, cx, 2.05, z0 + .17, 'hood'), RB(.2, .4, .16, .01, K.steel, cx, 2.5, z0 + .09));
  // open oak shelves (middle) with jars, plates, a plant
  const sh = grp('shelves'); g.add(sh); for (const y of [1.55, 1.95]) sh.add(B(1.6, .035, .26, K.oak, .25, y, z0 + .13));
  for (let i = 0; i < 4; i++) { const x = -.35 + i * .13, h = .16 + (i % 2) * .05, j = grp('jar' + i); at(j, x, 1.5675, z0 + .13); sh.add(j);
    j.add(at(cyl(.045, .045, h, K.jarG, null, 24), 0, h / 2, 0), at(cyl(.042, .042, h * .62, [K.lentil, K.rice, K.pasta, K.lentil][i], null, 20), 0, h * .31, 0), at(cyl(.047, .047, .02, K.oak, null, 24), 0, h + .01, 0)); }
  for (let i = 0; i < 6; i++) sh.add(at(cyl(.12, .1, .012, i % 3 ? K.plate : K.plateB, null, 32), .55, 1.975 + i * .013, z0 + .13));
  for (let i = 0; i < 3; i++) sh.add(at(cyl(.05, .04, .09, K.plate, null, 20), .2 + i * .12, 2.012, z0 + .12));
  const pl = grp('plant'); at(pl, .95, 1.5675, z0 + .13); sh.add(pl); pl.add(at(cyl(.06, .05, .11, K.pot, null, 20), 0, .055, 0));
  for (let i = 0; i < 7; i++) { const a = i * 2.3, l = sph(.06, K.green, null, 10, 8); sc(l, .5, 1.4, .25); pl.add(at(l, Math.cos(a) * .03, .15 + (i % 3) * .03, Math.sin(a) * .03, .3 * Math.sin(a), a, .5 * Math.cos(a))); }
  // tall fridge column + pantry on the left
  g.add(RB(.7, 2.2, .66, .01, K.ink, -W / 2 + .36, 1.1, z0 + .34, 'fridgeColumn'), B(.004, 2.1, .01, K.inkD, -W / 2 + .36, 1.1, z0 + .675));
  g.add(RB(.015, .9, .025, .006, K.brass, -W / 2 + .4, 1.15, z0 + .69), RB(.015, .9, .025, .006, K.brass, -W / 2 + .32, 1.15, z0 + .69));
  // counter clutter (small, real): salt mill, oil bottle, utensil crock
  g.add(at(cyl(.025, .03, .16, K.oakD, 'mill', 16), 1.0, CH + .08, z0 + .12), at(cyl(.03, .03, .2, R(0x6b7a3a, .1, 0, {transparent: true, opacity: .7}), 'oil', 16), 1.08, CH + .1, z0 + .1));
  const cr = grp('crock'); at(cr, -.32, CH, z0 + .12); g.add(cr); cr.add(at(cyl(.06, .055, .15, K.white, null, 24), 0, .075, 0)); for (let i = 0; i < 4; i++) cr.add(at(cyl(.008, .008, .3, K.oakD, null, 8), Math.cos(i * 1.6) * .02, .2, Math.sin(i * 1.6) * .02, Math.cos(i) * .15, 0, Math.sin(i) * .15));
  g.add(spot('armSpot', .25, CH, z0 + .17), spot('boardSpot', .12, CH, z0 + .44), spot('standSpot', .12, 0, z0 + CD + .35, Math.PI), spot('camSpot', .45, 1.53, z0 + .2, -.94),
    spot('sinkSpot', wx, CH, z0 + .33), spot('cookSpot', cx, CH, z0 + .32), spot('eyeSpot', .1, 1.6, z0 + CD + 1.6));
  return g;
}

// ---------------------------------------------------------------------------------------------
/** **everyday/cuttingBoard34** — oak end-grain cutting board 0.42 × 0.28 × 0.03 m with a cucumber half-sliced (8 slices fanned), a tomato, a carrot, a yellow pepper and half an onion. Origin = board bottom centre.
 * Nodes: 'board', **'cucumber'** (the uncut part, its end at local x −.02 — slide it with each cut), **'slices'** (slice0..7 — hide/show one per cut), 'tomato', 'carrot', 'pepper', 'onion'.
 * Spots: **'cutSpot'** (where the blade meets the cucumber, on the board top), **'fingerSpot'** (where the left fingertips hold the cucumber, 5 cm behind the cut). */
export function cuttingBoard34() {
  const g = grp('cuttingBoard34'), T = .03;
  g.add(RB(.42, T, .28, .008, K.board, 0, T / 2, 0, 'board')); g.add(B(.3, .003, .004, K.boardE, 0, T, .12));
  const ck = grp('cucumber'); at(ck, -.02, T + .02, .02); g.add(ck); const body = cyl(.02, .02, .16, K.cuke, 'cukeBody', 24); at(body, -.08, 0, 0, 0, 0, Math.PI / 2); ck.add(body);
  ck.add(at(sc(sph(.02, K.cuke), .7, 1, 1), -.16, 0, 0), at(cyl(.0195, .0195, .002, K.cukeIn, 'cutFace', 24), .0005, 0, 0, 0, 0, Math.PI / 2));
  const sl = grp('slices'); g.add(sl); for (let i = 0; i < 8; i++) { const s = grp('slice' + i); at(s, .02 + i * .011, T + .018, .02 + i * .004, 0, 0, Math.PI / 2 - .16 - i * .02); sl.add(s);
    s.add(cyl(.0198, .0198, .006, K.cuke, null, 24), at(cyl(.0175, .0175, .0062, K.cukeIn, null, 24), 0, 0, 0), at(cyl(.006, .006, .0064, K.cukeSeed, null, 12), 0, 0, 0)); }
  const tm = grp('tomato'); at(tm, .13, T + .032, -.07); g.add(tm); tm.add(sc(sph(.034, K.tomato), 1, .86, 1)); for (let i = 0; i < 5; i++) tm.add(at(B(.022, .002, .005, K.stem), Math.cos(i * 1.26) * .008, .03, Math.sin(i * 1.26) * .008, 0, i * 1.26, 0));
  const cr = grp('carrot'); at(cr, -.12, T + .016, -.09, 0, .25, 0); g.add(cr); const cb = cyl(.016, .004, .17, K.carrot, 'carrotBody', 16); at(cb, 0, 0, 0, 0, 0, Math.PI / 2); cr.add(cb);
  for (let i = 0; i < 3; i++) cr.add(at(cyl(.002, .002, .07, K.stem, null, 6), -.11, .01 * (i - 1), 0, 0, 0, Math.PI / 2 + (i - 1) * .3));
  const pp = grp('pepper'); at(pp, .27, .028, -.02); g.add(pp); pp.add(sc(sph(.038, K.pepper), 1, 1.05, 1), at(cyl(.005, .006, .025, K.stem, null, 8), 0, .045, 0));
  const on = grp('onion'); at(on, .1, T, .1); g.add(on); const oh = sph(.03, K.onion, null, 24, 12); oh.geometry = new THREE.SphereGeometry(.03, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); on.add(oh);
  on.add(at(mesh(new THREE.CircleGeometry(.029, 24), R(0xf1e6d6, .6)), 0, .0005, 0, -Math.PI / 2)); for (const r of [.01, .018, .025]) on.add(at(mesh(new THREE.RingGeometry(r, r + .0012, 32), R(0xd9c6ae, .7)), 0, .0012, 0, -Math.PI / 2));
  g.add(spot('cutSpot', .0, T, .02), spot('fingerSpot', -.06, T + .03, .02));
  return g;
}

// ---------------------------------------------------------------------------------------------
function knife() { const k = grp('knife');
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.17, 0); sh.quadraticCurveTo(.2, .0, .215, .012); sh.quadraticCurveTo(.15, .04, .0, .044); sh.lineTo(0, 0);   // edge = y 0, spine = y .044, tip at +x
  const bg = new THREE.ExtrudeGeometry(sh, {depth: .0016, bevelEnabled: true, bevelThickness: .0004, bevelSize: .0004, bevelSegments: 1}); bg.translate(0, 0, -.0008);
  const bl = mesh(bg, K.blade, 'blade'); bl.rotation.y = -Math.PI / 2; k.add(bl);              // blade along +z, edge at y 0 (down), spine up
  k.add(at(RB(.022, .028, .12, .008, K.knifeH, 0, .026, -.065, 'handle')));
  k.add(at(cyl(.0025, .0025, .023, K.steel, null, 8), 0, .026, -.03, 0, 0, Math.PI / 2), at(cyl(.0025, .0025, .023, K.steel, null, 8), 0, .026, -.09, 0, 0, Math.PI / 2));
  k.add(spot('bladeTip', 0, .012, .215), spot('bladeMid', 0, 0, .1)); return k; }
/** **robots/kitchenCobot34** — a home 6-axis cobot (reach ~1 m: upper arm .42 + forearm .38 + wrist), satin white links, graphite joint caps with a thin light-blue status ring each (matte, no glow), rubber-padded edges.
 * Origin = base flange bottom (bolt it to the counter at armSpot), front = +z. Joint groups (rotate them): **j1** .y base yaw · **j2** .x shoulder (+ tips forward toward +z) · **j3** .x elbow · **j4** .x wrist pitch · **j5** .z wrist tilt · **j6** .y tool roll.
 * Each joint has 'ring1..ring6' (OWN material, light blue 0x8ea6ff → set red 0xf0502a for the stop) and 'motor1..motor6' (the drive inside the cap — x-ray: fade the white shell 'link*'/'cap*', show robots/jointXray34 there).
 * Tool: 'gripper' with 'fingerL'/'fingerR' (.position.x ±.018 closed on the handle) holding **'knife'** (blade along tool z, edge facing the tool axis direction = down when the tool points down; spots 'bladeTip', 'bladeMid'), spot **'tcp'**.
 * Default pose = poised over a board ~.3 m in front of the base (tool pointing straight down). Pose helper: fx-ep034.js armPose(). */
export function kitchenCobot34() {
  const g = grp('kitchenCobot34'); const ring = (i, r, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = own(K.acc); const o = mesh(new THREE.TorusGeometry(r, .0035, 8, 48), m, 'ring' + i); return at(o, x, y, z, rx, 0, rz); };
  const capX = (i, r, len, x = 0) => { const c = grp('cap' + i); c.position.x = x; c.add(at(cyl(r, r, len, K.robW, 'capBody' + i, 48), 0, 0, 0, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) c.add(at(cyl(r * .92, r * .92, .012, K.robG, null, 48), s * (len / 2 + .005), 0, 0, 0, 0, Math.PI / 2)); c.add(ring(i, r * .78, len / 2 + .012, 0, 0, 0, Math.PI / 2));
    c.add(at(grp('motor' + i), 0, 0, 0)); return c; };
  // base
  g.add(at(cyl(.085, .09, .018, K.robG, 'flange', 48), 0, .009, 0)); for (let i = 0; i < 6; i++) g.add(at(cyl(.006, .006, .006, K.steel, null, 10), Math.cos(i * 1.047) * .075, .02, Math.sin(i * 1.047) * .075));
  g.add(at(cyl(.065, .07, .11, K.robW, 'linkBase', 48), 0, .073, 0)); g.add(ring(1, .066, 0, .128, 0, Math.PI / 2)); g.add(at(grp('motor1'), 0, .08, 0));
  const j1 = grp('j1'); at(j1, 0, .13, 0); g.add(j1);
  j1.add(at(cyl(.062, .062, .05, K.robW, 'linkJ1', 48), 0, .025, 0));
  j1.add(capX(2, .068, .15, -.0)); j1.children.at(-1).position.y = .11;
  const j2 = grp('j2'); at(j2, 0, .11, 0); j1.add(j2);
  // upper arm (offset to the side like real cobots, so the elbow can fold past the shoulder)
  j2.add(at(cyl(.048, .052, .34, K.robW, 'linkUpper', 40), -.1, .21, 0), at(B(.1, .07, .09, K.robW), -.06, .02, 0), at(B(.1, .07, .09, K.robW), -.06, .4, 0));
  j2.add(at(cyl(.049, .049, .05, K.rubber, 'padUpper', 40), -.1, .23, 0));
  const c3 = capX(3, .055, .13, 0); c3.position.y = .42; j2.add(c3);
  const j3 = grp('j3'); at(j3, 0, .42, 0); j2.add(j3);
  j3.add(at(cyl(.038, .042, .3, K.robW, 'linkFore', 40), .08, .19, 0), at(B(.09, .06, .075, K.robW), .045, .02, 0), at(B(.09, .06, .075, K.robW), .045, .37, 0));
  j3.add(at(cyl(.039, .039, .045, K.rubber, 'padFore', 40), .08, .2, 0));
  const c4 = capX(4, .042, .1, .0); c4.position.y = .38; j3.add(c4);
  const j4 = grp('j4'); at(j4, 0, .38, 0); j3.add(j4);
  j4.add(at(cyl(.036, .036, .08, K.robW, 'linkWrist1', 40), -.06, .05, 0), at(B(.07, .05, .06, K.robW), -.03, .0, 0));
  const c5 = grp('cap5'); at(c5, -.06, .1, 0); j4.add(c5); c5.add(at(cyl(.038, .038, .085, K.robW, 'capBody5', 40), 0, 0, 0, Math.PI / 2), at(cyl(.035, .035, .012, K.robG, null, 40), 0, 0, .048, Math.PI / 2));
  c5.add(ring(5, .03, 0, 0, .056)); c5.add(grp('motor5'));
  const j5 = grp('j5'); at(j5, -.06, .1, 0); j4.add(j5);
  j5.add(at(cyl(.034, .034, .06, K.robW, 'linkWrist2', 40), 0, .06, 0)); j5.add(ring(6, .034, 0, .093, 0, Math.PI / 2)); j5.add(at(grp('motor6'), 0, .07, 0));
  const j6 = grp('j6'); at(j6, 0, .095, 0); j5.add(j6);
  j6.add(at(cyl(.032, .032, .01, K.robG, 'toolFlange', 40), 0, .005, 0));
  const gr = grp('gripper'); at(gr, 0, .01, 0); j6.add(gr);
  gr.add(RB(.075, .045, .05, .01, K.robG, 0, .025, 0, 'gripBody'), at(B(.07, .006, .03, K.acc), 0, .045, .0));
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) { const f = grp('finger' + k); at(f, s * .018, .05, 0); gr.add(f); f.add(RB(.012, .05, .03, .004, K.robD, s * .006, .022, 0), RB(.004, .034, .026, .002, K.rubber, -s * .0, .03, 0)); }
  const kn = knife(); at(kn, 0, .105, .065, 0, 0, Math.PI); gr.add(kn);   // handle clamped, blade along the tool z, edge facing +tool y
  j6.add(spot('tcp', 0, .13, 0));
  // default pose: poised over the board, tool straight down
  j2.rotation.x = .2; j3.rotation.x = 1.75; j4.rotation.x = 1.2;
  return g;
}

// ---------------------------------------------------------------------------------------------
/** hand + forearm builder (grey mannequin skin, faceless/neutral). Origin = sleeve end (elbow side), forearm along +z, palm DOWN (−y). Finger groups f{1..4}_{0..2} (index→pinky), thumb_0..1 — rotate .x to curl. */
export function forearmRig(name = 'forearm', sleeve = true) {
  const g = grp(name), S = K.skin;
  if (sleeve) { g.add(at(cyl(.05, .046, .14, K.sleeve, 'sleeve', 32), 0, 0, -.04, Math.PI / 2)); g.add(at(mesh(new THREE.TorusGeometry(.047, .006, 8, 32), K.sleeve, 'cuff'), 0, 0, .03)); }
  const fa = mesh(new THREE.CylinderGeometry(.027, .037, .25, 32), S, 'forearmMesh'); sc(fa, 1.15, 1, .85); at(fa, 0, 0, .1, Math.PI / 2); g.add(fa);
  const wr = grp('wrist'); at(wr, 0, -.003, .225); g.add(wr);
  const palm = RB(.082, .024, .09, .011, S, 0, 0, .05, 'palm'); wr.add(palm); wr.add(at(sc(sph(.03, S), 1.3, .55, 1), 0, -.002, .0));
  const L = [[.046, .028, .022], [.05, .031, .023], [.047, .029, .022], [.038, .022, .019]], X = [.03, .01, -.01, -.03], Rr = [.0085, .0088, .0083, .0072];
  for (let i = 0; i < 4; i++) { let par = wr, z = .095 - (i === 3 ? .008 : 0) - (i === 0 ? .002 : 0);
    for (let k = 0; k < 3; k++) { const j = grp(`f${i + 1}_${k}`); at(j, k ? 0 : X[i], 0, k ? L[i][k - 1] : z, .1 + k * .12); par.add(j);
      const seg = mesh(new THREE.CapsuleGeometry(Rr[i] * (1 - k * .08), L[i][k] - Rr[i], 4, 10), S, `fseg${i + 1}_${k}`); at(seg, 0, 0, L[i][k] / 2, Math.PI / 2); j.add(seg); par = j; }
    if (i === 0) par.add(spot('fingertip', 0, -.002, L[0][2] + .006)); }
  let par = wr; for (let k = 0; k < 2; k++) { const j = grp('thumb_' + k); if (k === 0) at(j, .04, -.006, .02, .2, -.75, -.35); else at(j, 0, 0, .038, 0, .15, 0); par.add(j);
    const seg = mesh(new THREE.CapsuleGeometry(.0098, (k ? .028 : .038) - .01, 4, 10), S, 'thumbSeg' + k); at(seg, 0, 0, (k ? .028 : .038) / 2, Math.PI / 2); j.add(seg); par = j; }
  return g;
}
/** **people/mannequin-forearm34** — a person's hand + forearm (grey mannequin skin, slate shirt sleeve), palm down, fingers relaxed — the hand that enters the robot's path / holds the cucumber.
 * Origin = sleeve end (elbow side), forearm along +z (length to fingertips ~.42 m). Nodes 'wrist' (.x/.y bend), fingers **f1..f4_0..2** (index→pinky) + 'thumb_0..1' (curl .x), 'sleeve', spot **'fingertip'** (index tip). */
export function mannequinForearm34() { return forearmRig('mannequinForearm34', true); }

// ---------------------------------------------------------------------------------------------
/** **robots/jointXray34** — cutaway of one cobot joint (Ø 14 cm, 12 cm long, axis = z): see-through housing 'shell' (fade/keep), 12 copper stator coils 'coil0..11' (each OWN material — light the phase that pulls),
 * 'rotor' (magnets, spin .rotation.z), 'gear' (flex-spline ring with teeth, strain-wave gear, spin .z slowly), 'encoder' (slotted disc), 'output' ring flange (open, so the camera sees in from the output side), driver board 'driver' with the **'currentSensor'** chip (light-blue dot) and
 * wires **'wireA'/'wireB'** (userData.path = points, run pulses along them), spot **'meterSpot'** (above-right — put everyday/currentMeter34 / a floating graph here). Origin = joint centre. */
export function jointXray34() {
  const g = grp('jointXray34');
  g.add(mesh(new THREE.CylinderGeometry(.07, .07, .12, 64, 1, true), K.shellX, 'shell')); g.children[0].rotation.x = Math.PI / 2;
  g.add(at(mesh(new THREE.RingGeometry(.0, .07, 64), K.shellX, 'shellBack'), 0, 0, -.06));
  const st = grp('stator'); g.add(st); st.add(at(mesh(new THREE.CylinderGeometry(.058, .058, .04, 48, 1, true), K.alu2, 'statorRing'), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = own(K.copper); const c = grp('coil' + i); at(c, Math.cos(a) * .046, Math.sin(a) * .046, 0, 0, 0, a); st.add(c);
    c.add(RB(.018, .016, .036, .004, m, 0, 0, 0, 'coilBody' + i)); c.add(B(.006, .02, .04, K.alu2, .011, 0, 0)); }
  const ro = grp('rotor'); g.add(ro); ro.add(at(cyl(.032, .032, .04, K.alu2, 'rotorCore', 48), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ro.add(at(B(.008, .018, .038, i % 2 ? K.magN : K.magS), Math.cos(a) * .034, Math.sin(a) * .034, 0, 0, 0, a)); }
  g.add(at(cyl(.008, .008, .16, K.steel, 'shaft', 20), 0, 0, 0, Math.PI / 2));
  const ge = grp('gear'); at(ge, 0, 0, .04); g.add(ge); ge.add(at(mesh(new THREE.TorusGeometry(.05, .006, 10, 64), K.steel, 'flexspline'), 0, 0, 0));
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; ge.add(at(B(.004, .005, .01, K.alu), Math.cos(a) * .057, Math.sin(a) * .057, 0, 0, 0, a)); }
  const en = grp('encoder'); at(en, 0, 0, -.045); g.add(en); en.add(at(cyl(.03, .03, .002, K.robD, 'encoderDisc', 48), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; en.add(at(B(.002, .006, .0025, K.alu), Math.cos(a) * .025, Math.sin(a) * .025, 0, 0, 0, a)); }
  g.add(at(mesh(new THREE.TorusGeometry(.055, .007, 10, 64), K.robG, 'output'), 0, 0, .066)); for (let i = 0; i < 6; i++) g.add(at(cyl(.004, .004, .012, K.steel, null, 8), Math.cos(i * 1.047) * .055, Math.sin(i * 1.047) * .055, .072, Math.PI / 2));
  const dr = grp('driver'); at(dr, 0, -.08, -.02); g.add(dr); dr.add(RB(.1, .006, .07, .003, K.pcb, 0, 0, 0, 'board'));
  const cs = grp('currentSensor'); at(cs, .025, .006, .01); dr.add(cs); cs.add(RB(.016, .005, .016, .002, K.chip, 0, 0, 0), at(cyl(.003, .003, .001, own(K.acc), 'sensorDot', 12), 0, .003, 0));
  dr.add(RB(.022, .006, .022, .002, K.chip, -.025, .006, -.01, 'mcu'));
  for (let i = 0; i < 4; i++) dr.add(at(cyl(.004, .004, .012, R(0x3a3d44, .5), null, 10), -.04 + i * .01, .009, .025));
  g.add(tube([[.025, -.074, .0], [.035, -.065, .015], [.04, -.05, .02], [.04, -.036, .02]], .0022, own(K.acc), 'wireA', 24));
  g.add(tube([[.03, -.074, .005], [.0, -.07, .025], [-.035, -.055, .02], [-.04, -.036, .015]], .0022, own(K.acc), 'wireB', 24));
  g.add(spot('meterSpot', .16, .09, 0));
  return g;
}
/** **everyday/currentMeter34** — a small bench current meter 16 × 10 × 4 cm, graphite body, yellow rubber bumper corners, two probe jacks, a big landscape **'screen'** (aspect 1.6, → st.screen for the live current trace). Origin = bottom centre, screen faces +z (tilted back 12°). */
export function currentMeter34() {
  const g = grp('currentMeter34'); const body = grp('body'); at(body, 0, .05, 0, -.21, 0, 0); g.add(body);
  body.add(RB(.16, .1, .04, .01, K.robD, 0, 0, 0, 'case')); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) body.add(RB(.022, .022, .044, .006, K.gaugeY, x * .072, y * .042, 0));
  const s = mesh(new THREE.PlaneGeometry(.12, .075), K.screenOff, 'screen'); s.userData.aspect = 1.6; at(s, 0, .006, .0205); body.add(s);
  for (const [x, c] of [[-.03, 0xb8463a], [.03, 0x1e2026]]) body.add(at(cyl(.006, .006, .008, R(c, .5), null, 12), x, -.04, .022, Math.PI / 2));
  g.add(RB(.17, .012, .07, .004, K.robG, 0, .006, -.01, 'foot')); return g;
}

// ---------------------------------------------------------------------------------------------
/** **everyday/cutGuard34** — clear polycarbonate guard around the cutting zone: front panel (toward the person, 0.6 × 0.3 m) + two side panels (0.45 m deep), open at the back/top for the arm, thin light-blue matte frame edges.
 * Origin = the board centre on the counter (put it at boardSpot). Nodes 'panelFront', 'panelL', 'panelR' (see-through, keep depthWrite off), **'frame'** (edges, own material — flash it red when the camera trips). */
export function cutGuard34() {
  const g = grp('cutGuard34'), W = .62, H = .3, D = .46, fm = own(K.acc), fr = grp('frame');
  const pane = (w, h, name) => mesh(new THREE.PlaneGeometry(w, h), K.pc, name);
  g.add(at(pane(W, H, 'panelFront'), 0, H / 2, D / 2)); g.add(at(pane(D, H, 'panelL'), -W / 2, H / 2, 0, 0, Math.PI / 2)); g.add(at(pane(D, H, 'panelR'), W / 2, H / 2, 0, 0, Math.PI / 2)); g.add(fr);
  const e = (w, h, d, x, y, z) => fr.add(at(mesh(new THREE.BoxGeometry(w, h, d), fm), x, y, z));
  e(W, .008, .008, 0, H, D / 2); e(W, .008, .008, 0, .004, D / 2); for (const s of [-1, 1]) { e(.008, H, .008, s * W / 2, H / 2, D / 2); e(.008, .008, D, s * W / 2, H, 0); e(.008, .008, D, s * W / 2, .004, 0); e(.008, H, .008, s * W / 2, H / 2, -D / 2); }
  fr.name = 'frame'; return g;
}
/** **everyday/safetyCam34** — small depth/safety camera on a clamp stalk (0.22 m): clamp under a shelf, stalk, rounded head with a dark glass front, two lenses ('lens', 'lens2'), status dot **'led'** (own material).
 * Origin = top of the clamp (hang it under the shelf at camSpot, it hangs DOWN). The head looks along its local −y/+z diagonal (tilted 55° down toward +z); spot **'eye'** = lens centre, child 'aim' (0.5 m along the view axis — use eye→aim for a view cone). */
export function safetyCam34() {
  const g = grp('safetyCam34'); g.add(RB(.05, .02, .05, .005, K.robG, 0, -.01, 0, 'clamp')); g.add(at(cyl(.007, .007, .14, K.alu, 'stalk', 12), 0, -.09, 0));
  const hd = grp('head'); at(hd, 0, -.17, 0, .95, 0, 0); g.add(hd);
  hd.add(RB(.09, .035, .04, .012, K.robD, 0, 0, 0, 'camBody'), RB(.08, .026, .004, .008, K.glassBlk, 0, 0, .021, 'camGlass'));
  hd.add(at(cyl(.007, .007, .004, R(0x2a3550, .1, .5), 'lens', 20), -.022, 0, .024, Math.PI / 2), at(cyl(.007, .007, .004, R(0x2a3550, .1, .5), 'lens2', 20), .022, 0, .024, Math.PI / 2));
  hd.add(at(cyl(.0025, .0025, .003, own(K.acc), 'led', 10), 0, .0, .024, Math.PI / 2));
  const eye = spot('eye', 0, 0, .026); hd.add(eye); eye.add(spot('aim', 0, 0, .5)); return g;
}

// ---------------------------------------------------------------------------------------------
/** **lab/testRig34** — the pain-threshold test bench (Mainz-style study vignette): a light lab table 1.0 × 0.6 m, a mannequin forearm resting on a foam rest, a thin pressure-sensor pad wrapped on the forearm (6 × 4 cells
 * **'cell0..23'**, each OWN material — paint a heat spot), an aluminium press gantry with a vertical slide **'probe'** (round tip; move .position.y down ~.06 to press), a load cell 'loadCell', and a force gauge on a stand with a **'screen'** (aspect 1.4).
 * Origin = floor centre, front = +z. Spots **'pressSpot'** (probe contact point on the pad), 'gaugeSpot', 'eyeSpot' (a good 3/4 camera point). */
export function testRig34() {
  const g = grp('testRig34'), TH = .78;
  g.add(RB(1.0, .035, .6, .006, K.table, 0, TH - .0175, 0, 'top')); for (const [x, z] of [[-.46, -.26], [.46, -.26], [-.46, .26], [.46, .26]]) g.add(at(cyl(.018, .018, TH - .035, K.alu, null, 12), x, (TH - .035) / 2, z));
  g.add(B(.92, .02, .02, K.alu, 0, .12, -.26), B(.92, .02, .02, K.alu, 0, .12, .26));
  g.add(RB(.14, .05, .3, .02, R(0x3f4a5a, .95), -.06, TH + .025, .02, 'armRest'));
  const fa = forearmRig('arm', true); at(fa, -.06, TH + .085, -.2); fa.getObjectByName('wrist').rotation.x = .08; g.add(fa);
  const pad = grp('pad'); at(pad, -.06, TH + .085, .02); g.add(pad);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .27, z = (j - 1.5) * .024; const c = RB(.0095, .003, .021, .001, own(R(0x39404c, .7)), Math.sin(a) * .041, Math.cos(a) * .037, z, 'cell' + (j * 6 + i)); c.rotation.z = -a; pad.add(c); }
  pad.add(at(mesh(new THREE.CylinderGeometry(.039, .039, .11, 32, 1, true, -.9, 1.8), K.padSheet, 'padSheet'), 0, 0, 0, Math.PI / 2, Math.PI, 0)); pad.children.at(-1).scale.set(1, 1, .86);
  // gantry
  const gx = -.06, gz = .02; for (const s of [-1, 1]) g.add(B(.03, .38, .03, K.alu, gx + s * .15, TH + .19, gz - .08)); g.add(B(.33, .03, .05, K.alu, gx, TH + .38, gz - .08, 'beam'));
  g.add(B(.05, .2, .04, K.alu2, gx, TH + .3, gz - .045, 'rail'));
  const pr = grp('probe'); at(pr, gx, TH + .2, gz); g.add(pr); pr.add(RB(.05, .06, .05, .006, K.robG, 0, .1, -.02, 'carriage'), at(cyl(.018, .018, .03, own(K.acc), 'loadCell', 24), 0, .06, 0), at(cyl(.006, .006, .06, K.steel, 'rod', 12), 0, .03, 0), at(sph(.01, K.rubber, 'tip'), 0, 0, 0));
  g.add(B(.16, .004, .004, K.yellowTape, gx, TH + .002, gz + .16));
  // force gauge on a stand
  const gs = grp('gauge'); at(gs, .32, TH, -.05, 0, -.45, 0); g.add(gs); gs.add(at(cyl(.008, .01, .18, K.alu, null, 12), 0, .09, 0), RB(.08, .012, .06, .004, K.alu2, 0, .006, 0));
  const gb = grp('gaugeHead'); at(gb, 0, .22, 0, -.15, 0, 0); gs.add(gb); gb.add(RB(.15, .11, .04, .012, K.gaugeY, 0, 0, 0, 'gaugeBody'));
  const s = mesh(new THREE.PlaneGeometry(.12, .086), K.screenOff, 'screen'); s.userData.aspect = 1.4; at(s, 0, .004, .0205); gb.add(s);
  g.add(tube([[gx, TH + .3, gz - .02], [.1, TH + .32, -.1], [.3, TH + .2, -.08]], .003, K.robD, 'cable', 24));
  g.add(spot('pressSpot', gx, TH + .117, gz), spot('gaugeSpot', .32, TH + .22, -.05), spot('eyeSpot', .55, TH + .45, .75));
  return g;
}

export const KITX = { 'buildings/kitchen34': kitchen34, 'everyday/cuttingBoard34': cuttingBoard34, 'robots/kitchenCobot34': kitchenCobot34, 'people/mannequin-forearm34': mannequinForearm34,
  'robots/jointXray34': jointXray34, 'everyday/currentMeter34': currentMeter34, 'everyday/cutGuard34': cutGuard34, 'everyday/safetyCam34': safetyCam34, 'lab/testRig34': testRig34 };
