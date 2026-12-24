// Media pro 2026-12-24 run 31 — kit for ep059-rth ("איך רחפן יודע לחזור הביתה?").
// Fresh world: an Israeli neighbourhood park + sports lawn at late afternoon (no real place): mowed lawn with field lines, a paved path, bench, eucalyptus + ficus trees,
// a playground edge, a TALL 12-floor residential tower (balconies, trisim shutters, solar heaters on the roof) between the takeoff spot and the far end of the field,
// a lower 4-floor row + a street on the other side. Our own work → CC0. The drone + remote are generic consumer shapes (NOT any brand's design).
//  outdoor/park59 · drone/camDrone59 · everyday/remote59. FX: fx-ep059.js. Export: PORT=8812 python3 tools/make_props.py 59
import {THREE, R, tex, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane} from './kitlib.js';

const facade = (base, win, shut, rep) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.05)'; c.fillRect((i * 97) % w, (i * 61 + i * i) % h, 3, 3); }
  // one floor × two windows per tile: frame, glass, half-down trisim (shutter)
  for (const x of [.12, .58]) { c.fillStyle = '#d9d6cf'; c.fillRect(x * w - 4, .22 * h - 4, .3 * w + 8, .56 * h + 8); c.fillStyle = win; c.fillRect(x * w, .22 * h, .3 * w, .56 * h);
    const s = (x > .5 ? .55 : .3) * .56 * h; c.fillStyle = shut; c.fillRect(x * w, .22 * h, .3 * w, s); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < s; y += 6) c.fillRect(x * w, .22 * h + y, .3 * w, 1.5); }
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, h - 4, w, 4); }, 256, 256, rep);
const K = {
  lawn: R(0xffffff, .95, 0, {map: tex((c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#5f8a3c' : '#6a9443'; c.fillRect(0, i * h / 8, w, h / 8); }
    for (let i = 0; i < 2600; i++) { c.fillStyle = ['#557d35', '#76a04d', '#4f7431', '#7fa955'][i % 4]; c.fillRect((i * 83) % w, (i * 47 + i * i * 3) % h, 2, 3); } }, 256, 256, [14, 18])}),
  paver: R(0xffffff, .85, 0, {map: tex((c, w, h) => { c.fillStyle = '#a9a296'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { c.fillStyle = ['#bdb6aa', '#b3ac9f', '#c6bfb3'][(x + y * 2) % 3];
    c.fillRect(x * w / 4 + (y % 2) * w / 8 + 2, y * h / 8 + 2, w / 4 - 4, h / 8 - 4); } }, 256, 256, [1, 30])}),
  asphalt: R(0x3d3f43, .9), curb: R(0xc9c6bf, .85), curbR: R(0xc0413a, .8), line: R(0xf2f2ee, .8),
  plot: R(0xb7b0a3, .9),
  towerF: R(0xffffff, .85, 0, {map: facade('#ece7dc', '#5b6b7a', '#d8d2c4', [5, 12])}), towerS: R(0xffffff, .85, 0, {map: facade('#e6e0d4', '#5b6b7a', '#cfc8b8', [3, 12])}),
  rowF: R(0xffffff, .85, 0, {map: facade('#e9dcc3', '#56687a', '#d3c7ad', [6, 4])}), rowF2: R(0xffffff, .85, 0, {map: facade('#dfe3e2', '#56687a', '#cdd3d2', [6, 4])}),
  slab: R(0xf1eee8, .8), rail: R(0x8f989f, .45, .5), glass: R(0x9fb3c0, .2, .1, {transparent: true, opacity: .55}), roof: R(0xc8c3b8, .9),
  solar: R(0x1f2b44, .35, .3), solarF: R(0xb9bec4, .4, .6), tank: R(0xe9e9e6, .5, .2), base: R(0xb5b0a6, .9),
  euc: R(0xc9c3b6, .8), eucL: R(0x7d8f6a, .85), eucL2: R(0x6e8160, .85), ficus: R(0x3f6a36, .85), ficus2: R(0x35602f, .85), trunk: R(0x6b5a48, .9),
  bench: R(0x8a6a48, .7), steel: R(0x4a4f57, .4, .6), rubber: R(0x3f7f86, .95), slide: R(0xe6a23a, .5), play: R(0xc94b3c, .55), goal: R(0xf4f4f0, .5),
  pad: R(0xef7d2d, .7), padIn: R(0x2b2e34, .8), acc: R(0x8ea6ff, .5), lamp: R(0x5a6068, .5, .5),
  // drone + remote (generic): warm light grey shell, graphite parts
  dShell: R(0xd7d9dc, .42, .1), dDark: R(0x2d3036, .5, .3), dArm: R(0x3a3d44, .45, .3), dGlass: R(0x0d1016, .1, .3), dMotor: R(0x55595f, .35, .7), dBatt: R(0x3e434b, .5, .2), dCell: R(0x6d7480, .4, .4),
  ledF: R(0x8ea6ff, .4), ledB: R(0xf0502a, .4), gps: R(0xeceef0, .4),
  rc: R(0x2f3238, .55, .15), rcGrip: R(0x23252a, .85), rcStick: R(0x5a5e66, .4, .5), screen: R(0x101218, .3),
};
const own = m => { const c = m.clone(); c.userData.real = true; return c; };

// ---------- park ----------
function tower(g, x, z) {           // 12 floors × 3 m, footprint 22 × 13 m, long side faces the field (+z)
  const t = grp('tower'); at(t, x, 0, z); g.add(t); const W = 22, D = 13, F = 12, H = F * 3;
  t.add(B(W + 4, .12, D + 4, K.plot, 0, .06, 0, 'towerPlot'));
  const body = grp('towerBody'); t.add(body); body.add(B(W, H, D, K.towerS, 0, H / 2 + .12, 0, 'towerCore'));
  const front = plane(W, H - 3, K.towerF, 'towerFront'); at(front, 0, (H + 3) / 2 + .12, D / 2 + .02); body.add(front);
  const back = plane(W, H - 3, K.towerF, 'towerBack'); at(back, 0, (H + 3) / 2 + .12, -D / 2 - .02, 0, Math.PI); body.add(back);
  body.add(B(W + .3, 3, D + .3, K.slab, 0, 1.62, 0, 'lobby'), B(6, 2.6, .3, K.glass, 0, 1.45, D / 2 + .2, 'lobbyGlass'));
  // balconies on the front + back: slab + glass rail, two per floor per side
  const bal = grp('balconies'); body.add(bal);
  for (let f = 1; f < F; f++) for (const bx of [-6.5, 6.5]) for (const s of [1, -1]) { const y = f * 3 + .12, zz = s * (D / 2 + .7);
    bal.add(B(5, .18, 1.4, K.slab, bx, y, zz), B(5, 1, .04, K.glass, bx, y + .6, zz + s * .68), B(5, .05, .07, K.rail, bx, y + 1.1, zz + s * .68)); }
  // roof: parapet, stair/lift room, a row of solar water heaters (panel + tank)
  const rf = grp('roof'); at(rf, 0, H + .12, 0); body.add(rf);
  rf.add(B(W, .9, .2, K.slab, 0, .45, D / 2 - .1), B(W, .9, .2, K.slab, 0, .45, -D / 2 + .1), B(.2, .9, D, K.slab, W / 2 - .1, .45, 0), B(.2, .9, D, K.slab, -W / 2 + .1, .45, 0));
  rf.add(B(4.5, 2.6, 4, K.roof, -6, 1.3, -2, 'liftRoom'));
  const sol = grp('solarHeaters'); rf.add(sol);
  for (let i = 0; i < 9; i++) { const sx = -1 + i * 1.25 - 2, sz = 2.6; const h = grp('heater' + i); at(h, sx, 0, sz); sol.add(h);
    const p = at(B(1, .04, 1.9, K.solar, 0, .75, 0), 0, .75, 0, -.55, 0, 0); h.add(p, at(B(1.04, .02, 1.94, K.solarF), 0, .73, -.02, -.55, 0, 0));
    h.add(at(cyl(.28, .28, 1.1, K.tank, null, 16), 0, 1.45, -1.05, 0, 0, Math.PI / 2), B(.05, 1.4, .05, K.solarF, -.45, .7, -1.05), B(.05, 1.4, .05, K.solarF, .45, .7, -1.05)); }
  // antennas
  rf.add(at(cyl(.03, .03, 3, K.rail, null, 8), 3, 1.5, -4), at(cyl(.03, .03, 2.2, K.rail, null, 8), 3.6, 1.1, -4.4));
  return {top: H + .12, W, D};
}
function rowBlock(g, x, z, w, m, i) { const b = grp('rowBlock' + i); at(b, x, 0, z); g.add(b); const H = 12.6;
  b.add(B(12, H, w, m, 0, H / 2, 0, 'block' + i), B(12.4, .4, w + .4, K.slab, 0, H + .2, 0));
  for (let f = 1; f < 4; f++) b.add(B(1.2, .16, w * .7, K.slab, -6.6, f * 3.15, 0), B(.04, .9, w * .7, K.glass, -7.15, f * 3.15 + .5, 0));
  for (let k = 0; k < 3; k++) b.add(at(B(.9, .04, 1.6, K.solar), -2 + k * 1.6, H + .9, w * .25, -.5, 0, 0), at(cyl(.22, .22, .9, K.tank, null, 12), -2 + k * 1.6, H + 1.25, w * .25 - .9, 0, 0, Math.PI / 2));
}
function eucalyptus(g, x, z, h, i) { const e = grp('euc' + i); at(e, x, 0, z); g.add(e);
  e.add(tube([[0, 0, 0], [.4, h * .35, .1], [.1, h * .6, -.2], [.5, h * .78, 0]], .22 * h / 14, K.euc, null, 14));
  for (let k = 0; k < 6; k++) e.add(at(sc(sph(h * .14, k % 2 ? K.eucL : K.eucL2, null, 12, 8), 1.3, .75, 1.1), Math.sin(k * 2.1) * h * .14 + .4, h * (.7 + (k % 3) * .09), Math.cos(k * 2.1) * h * .13)); }
function ficus(g, x, z, h, i) { const f = grp('ficus' + i); at(f, x, 0, z); g.add(f); f.add(at(cyl(.22, .3, h * .45, K.trunk, null, 10), 0, h * .22, 0));
  for (let k = 0; k < 5; k++) f.add(at(sc(sph(h * .3, k % 2 ? K.ficus : K.ficus2, null, 14, 10), 1.1, .8, 1.1), Math.sin(k * 1.9) * h * .2, h * (.62 + (k % 2) * .12), Math.cos(k * 1.9) * h * .2)); }

/** **outdoor/park59** — 120 × 170 m neighbourhood park (the field runs along −z, away from the camera at the takeoff spot):
 * **'lawn'** (mowed stripes) + white **'fieldLines'** + a **'goal'**, paved **'path'** (x −9), **'bench'**, eucalyptus **'euc0..N'** + ficus **'ficus0..N'**, **'playground'** (rubber patch, slide, swings) at the near-right,
 * the **'tower'** (12 floors, 36 m + roof at y≈36.1; footprint 22 × 13 m centred at z −62) with **'balconies'**, **'roof'** → **'solarHeaters'** (heater0..8) + liftRoom; a lower **'rowBlock0..3'** (4 floors) + **'street'** along x +34,
 * small folded landing **'pad'** (orange disc + dark centre + thin light-blue ring) on the grass at the origin. Lamps 'lamp0..3'.
 * Spots **homeSpot** (pad centre, y .02) · **pilotSpot** (1.4 m to the side, faces −z) · **behindSpot** (behind the tower, 18 m up) · **rthAltSpot** (above the tower roof +10 m) · **towerTop** (roof centre) ·
 * eyeSpot (1.6 m behind the pilot) · highSpot · wideSpot · lowSpot (grass level near the pad). userData.towerBox = [minX,minY,minZ,maxX,maxY,maxZ] (for fx rthPath collision). */
export function park59() {
  const g = grp('park59');
  const lg = new THREE.PlaneGeometry(120, 170); lg.rotateX(-Math.PI / 2); lg.translate(0, 0, -55); g.add(mesh(lg, K.lawn, 'lawn'));
  // field lines (lifted 1 cm) + goal at the far end of the near field
  const fl = grp('fieldLines'); g.add(fl); const L = (w, d, x, z) => fl.add(B(w, .012, d, K.line, x, .01, z));
  L(30, .12, 6, -8); L(30, .12, 6, -40); L(.12, 32, -9, -24); L(.12, 32, 21, -24); L(30, .12, 6, -24);
  const ci = mesh(new THREE.RingGeometry(4.4, 4.55, 48), K.line); at(ci, 6, .011, -24, -Math.PI / 2); fl.add(ci);
  const go = grp('goal'); at(go, 6, 0, -39.4); g.add(go); for (const x of [-2.5, 2.5]) go.add(at(cyl(.06, .06, 2.2, K.goal, null, 10), x, 1.1, 0)); go.add(at(cyl(.06, .06, 5.1, K.goal, null, 10), 0, 2.2, 0, 0, 0, Math.PI / 2));
  // paved path + curb, street on the right
  g.add(B(3, .03, 150, K.paver, -12, .015, -50, 'path'));
  const strt = grp('street'); g.add(strt); strt.add(B(9, .02, 170, K.asphalt, 34, .01, -55, 'road'), B(.25, .15, 170, K.curb, 29.4, .075, -55), B(4, .04, 170, K.paver, 27.3, .02, -55, 'sidewalk'));
  for (let i = 0; i < 17; i++) strt.add(B(.15, .022, 3, K.line, 34, .022, 20 - i * 10));
  for (let i = 0; i < 34; i++) strt.add(B(.27, .16, 2.5, i % 2 ? K.curbR : K.curb, 38.6, .08, 30 - i * 5 - 2.5));
  // lower 4-floor row across the street
  [[-5, 18], [-30, 20], [-58, 18], [-84, 22]].forEach(([z, w], i) => rowBlock(g, 46, z, w, i % 2 ? K.rowF2 : K.rowF, i));
  // the tall tower between the takeoff spot and the far end
  const T = tower(g, 2, -62);
  g.userData.towerBox = [2 - T.W / 2 - 1.4, 0, -62 - T.D / 2 - 1.4, 2 + T.W / 2 + 1.4, T.top + 3, -62 + T.D / 2 + 1.4];
  // second, lower building behind (depth) + far skyline blocks
  const fb = grp('farBlocks'); g.add(fb); [[-30, -120, 16, 20], [12, -128, 14, 26], [40, -118, 12, 16], [-55, -100, 12, 14]].forEach(([x, z, w, h], i) => fb.add(B(w, h, 12, i % 2 ? K.rowF : K.towerS, x, h / 2, z)));
  // trees: eucalyptus along the path + left edge, ficus near the playground + street
  [[-16, 6, 15], [-17, -14, 17], [-15.5, -32, 14], [-18, -50, 16], [-16, -78, 15], [-22, -2, 13], [-24, -26, 16]].forEach(([x, z, h], i) => eucalyptus(g, x, z, h, i));
  [[24, 10, 7], [25, -14, 8], [24.5, -46, 7.5], [25, -80, 8], [-6, 16, 6.5]].forEach(([x, z, h], i) => ficus(g, x, z, h, i));
  // bench at the path, lamps
  const bn = grp('bench'); at(bn, -9.8, 0, 3, 0, Math.PI / 2, 0); g.add(bn); bn.add(B(1.6, .05, .42, K.bench, 0, .45, 0), B(1.6, .35, .04, K.bench, 0, .7, -.21)); for (const x of [-.7, .7]) bn.add(B(.05, .45, .42, K.steel, x, .225, 0));
  [[-10.2, 10], [-10.2, -20], [-10.2, -45], [27, 0]].forEach(([x, z], i) => { const l = grp('lamp' + i); at(l, x, 0, z); g.add(l); l.add(at(cyl(.06, .08, 5, K.lamp, null, 10), 0, 2.5, 0), RB(.5, .12, .25, .05, K.lamp, .2, 5, 0)); });
  // playground edge (near right): rubber patch (lifted 2 cm), slide, swing frame
  const pg = grp('playground'); at(pg, 15, 0, 12); g.add(pg); pg.add(B(10, .04, 8, K.rubber, 0, .02, 0, 'rubberPatch'));
  const sl = grp('slide'); at(sl, -2, 0, 0); pg.add(sl); sl.add(B(1.2, .1, 1.2, K.play, 0, 1.5, 0), at(B(.6, .05, 3, K.slide), 1.5, .8, 0, 0, 0, -.5));
  for (const [x, z] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) sl.add(at(cyl(.05, .05, 1.5, K.steel, null, 8), x, .75, z));
  const sw = grp('swings'); at(sw, 2.5, 0, 0); pg.add(sw); for (const x of [-1.6, 1.6]) { sw.add(at(cyl(.05, .05, 2.6, K.play, null, 8), x, 1.25, .6, .25), at(cyl(.05, .05, 2.6, K.play, null, 8), x, 1.25, -.6, -.25)); }
  sw.add(at(cyl(.05, .05, 3.3, K.play, null, 8), 0, 2.45, 0, 0, 0, Math.PI / 2)); for (const x of [-.7, .7]) { sw.add(B(.03, 1.9, .03, K.steel, x, 1.5, 0), B(.45, .04, .18, K.padIn, x, .55, 0)); }
  // folded landing pad (~.55 m) at the home spot
  const pad = grp('pad'); g.add(pad); pad.add(at(cyl(.28, .28, .012, K.pad, 'padDisc', 40), 0, .008, 0), at(cyl(.2, .2, .004, K.padIn, null, 40), 0, .016, 0),
    at(mesh(new THREE.TorusGeometry(.17, .004, 6, 40), own(K.acc), 'padRing'), 0, .019, 0, Math.PI / 2));
  g.add(spot('homeSpot', 0, .02, 0), spot('pilotSpot', 1.4, 0, .6, 0), spot('behindSpot', 2, 18, -86), spot('rthAltSpot', 2, T.top + 10, -62), spot('towerTop', 2, T.top, -62),
    spot('eyeSpot', 2.2, 1.6, 3.2), spot('highSpot', 14, 22, 18), spot('wideSpot', -26, 9, 22), spot('lowSpot', .9, .25, 1.2));
  return g;
}

// ---------- drone ----------
/** **drone/camDrone59** — generic folding consumer camera drone (~.25 m motor to motor, faces +z, NOT a replica): rounded **'body'** with a separate top **'shell'** (own material — fade for x-ray →
 * **'battery'** pack with 'cell0..2' + 'board' inside), **'arm0..3'** (front pair higher + wider, rear pair lower; folded look), **'motor0..3'**, **'prop0..3'** (spin .rotation.y; 0&2 one way, 1&3 the other) each with
 * **'disc{i}'** (soft see-through disc + thin light-blue rim, visible) + **'blades{i}'** (hidden; show only parked/slow), front **'gimbal'** → **'cam'** (lens 'camLens', tilt .rotation.x), belly **'groundCam'** (looks −y),
 * top **'gps'** puck, solid LEDs 'ledF0/1' (light blue, front) + 'ledB0/1' (red, back), 4 'leg' pads. Spots camSpot, groundCamSpot, gpsSpot, topSpot. */
export function camDrone59() {
  const g = grp('camDrone59'); const by = .055;
  const body = grp('body'); g.add(body); body.add(RB(.085, .042, .15, .018, K.dDark, 0, by, 0, 'chassis'));
  const shell = RB(.09, .03, .155, .015, own(K.dShell), 0, by + .03, -.005, 'shell'); body.add(shell);
  body.add(RB(.06, .012, .04, .006, own(K.dShell), 0, by + .02, .07, 'nose'));
  const bt = grp('battery'); at(bt, 0, by + .02, -.03); body.add(bt); bt.add(RB(.06, .022, .08, .005, K.dBatt, 0, 0, 0, 'battPack'));
  for (let i = 0; i < 3; i++) bt.add(at(cyl(.008, .008, .07, K.dCell, 'cell' + i, 12), -.018 + i * .018, .002, 0, Math.PI / 2));
  bt.add(B(.05, .003, .03, R(0x1f5a46, .5), 0, .013, .05, 'board'), B(.012, .004, .012, own(K.acc), 0, .016, .05, 'boardChip'));
  const gp = grp('gps'); at(gp, 0, by + .05, -.035); body.add(gp); gp.add(cyl(.016, .018, .008, own(K.gps), 'gpsPuck', 24), at(cyl(.008, .008, .002, own(K.acc), null, 16), 0, .005, 0));
  const gb = grp('gimbal'); at(gb, 0, by - .012, .085); body.add(gb); gb.add(RB(.03, .02, .02, .006, K.dDark, 0, 0, 0)); const cm = grp('cam'); at(cm, 0, -.018, .006); gb.add(cm);
  cm.add(RB(.032, .026, .028, .008, K.dDark, 0, 0, 0, 'camBody'), at(cyl(.009, .01, .006, K.dGlass, 'camLens', 20), 0, 0, .016, Math.PI / 2));
  const gc = grp('groundCam'); at(gc, 0, by - .022, -.02); body.add(gc); gc.add(at(cyl(.008, .008, .004, K.dGlass, 'groundLens', 16), 0, 0, 0), at(cyl(.011, .011, .003, K.dDark, null, 16), 0, .002, 0));
  g.add(spot('camSpot', 0, by - .03, .105), spot('groundCamSpot', 0, by - .026, -.02), spot('gpsSpot', 0, by + .055, -.035), spot('topSpot', 0, by + .07, 0));
  const M = [[1, 1, .125, .085, .012], [-1, 1, .125, .085, .012], [-1, -1, .11, .1, -.008], [1, -1, .11, .1, -.008]];   // x side, z side, |x|, |z|, dy
  M.forEach(([sx, sz, ax, az, dy], i) => {
    const a = [sx * .035, by + dy * .4, sz * .045], b = [sx * ax, by + dy, sz * az];
    g.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .004, (a[2] + b[2]) / 2], b], .006, K.dArm, 'arm' + i, 10));
    const m = grp('motor' + i); at(m, b[0], b[1] + .008, b[2]); g.add(m); m.add(cyl(.013, .014, .018, K.dMotor, null, 20), at(cyl(.009, .009, .004, K.dDark, null, 16), 0, .011, 0));
    const pr = grp('prop' + i); at(pr, b[0], b[1] + .022, b[2], 0, i * .7, 0); g.add(pr);
    const bl = grp('blades' + i); bl.visible = false; pr.add(bl); for (const k of [0, 1]) bl.add(at(RB(.062, .003, .014, .0015, K.dDark), (k ? -1 : 1) * .032, 0, 0, (k ? -1 : 1) * .1));
    const disc = grp('disc' + i, at(mesh(new THREE.CircleGeometry(.065, 40), Object.assign(own(R(0xdfe6f0, .6)), {transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide})), 0, 0, 0, -Math.PI / 2),
      at(mesh(new THREE.RingGeometry(.06, .065, 40), Object.assign(own(R(0x8ea6ff, .5)), {transparent: true, opacity: .6, side: THREE.DoubleSide})), 0, .001, 0, -Math.PI / 2));
    disc.children.forEach(c => c.castShadow = false); pr.add(disc);
    g.add(at(RB(.008, .006, .008, .002, own(sz > 0 ? K.ledF : K.ledB), (sz > 0 ? 'ledF' : 'ledB') + (sx > 0 ? 0 : 1)), b[0], b[1] - .004, b[2] + sz * .014));
    g.add(at(cyl(.004, .006, by - .012 + dy, K.dDark, 'leg' + i, 8), b[0] * .45, (by - .012 + dy) / 2, b[2] * .55));
  });
  return g;
}

// ---------- remote ----------
/** **everyday/remote59** — handheld drone remote with a built-in screen (~.19 × .11 m). Local: screen faces +z (toward the holder), up = +y. **'rcBody'** + grips 'gripL/R',
 * **'rcScreen'** plane (aspect 16:9 → st.screen + fx drawRC), sticks **'stickL'/'stickR'** (tilt .rotation.x/.z), antennas 'antL'/'antR' (fold .rotation.x), buttons. Spot screenSpot. fx holdRemote(man, rc) puts it in a mannequin's hands. */
export function remote59() {
  const g = grp('remote59');
  g.add(RB(.17, .085, .03, .02, K.rc, 0, 0, 0, 'rcBody'));
  for (const s of [-1, 1]) g.add(RB(.04, .07, .045, .018, K.rcGrip, s * .085, -.025, -.008, s > 0 ? 'gripR' : 'gripL'));
  g.add(RB(.118, .07, .006, .006, K.screen, 0, .045, .012, 'bezel'));
  const scr = plane(.108, .061, own(R(0x101218, .3)), 'rcScreen'); at(scr, 0, .045, .0155); scr.userData.aspect = 16 / 9; g.add(scr);
  for (const [s, n] of [[-1, 'stickL'], [1, 'stickR']]) { const st = grp(n); at(st, s * .06, -.022, .016); g.add(st); st.add(at(cyl(.012, .014, .004, K.rcGrip, null, 16), 0, 0, 0, Math.PI / 2), at(cyl(.004, .004, .016, K.rcStick, null, 8), 0, 0, .008, Math.PI / 2), at(cyl(.008, .008, .005, K.rcStick, null, 14), 0, 0, .017, Math.PI / 2)); }
  for (const x of [-.02, 0, .02]) g.add(at(cyl(.005, .005, .004, K.rcGrip, null, 12), x, -.03, .016, Math.PI / 2));
  for (const [s, n] of [[-1, 'antL'], [1, 'antR']]) { const a = grp(n); at(a, s * .07, .042, -.004, -.35); g.add(a); a.add(RB(.018, .075, .008, .004, K.rcGrip, 0, .037, 0)); }
  g.add(spot('screenSpot', 0, .045, .02));
  return g;
}

export const KITX = {'outdoor/park59': park59, 'drone/camDrone59': camDrone59, 'everyday/remote59': remote59};
