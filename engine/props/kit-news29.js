// Media pro 2026-12-16 run 29 — props for the 20.12 myths carousel ("שוברים סטיגמות #1") + general use.
//  pro/batteryDock         — generic humanoid battery-swap / charging station (1.9 m column, charge plate, 3-slot battery rack,
//                            icon-only charge bars, no text, no brand). 'battery0..2' (slot 2 empty-able), 'swapBattery' = the pack
//                            in hand (hide when not needed), 'bar0..4' (charge level: hide bars to show low), spots dockSpot (where the
//                            robot backs in), handSpot (pack height). Pair: pro/humanoid at z 0.9, ry π (back to the dock).
//  buildings/theatreStage  — 1920s theatre stage (7×4.5 m opening): proscenium arch with gold moulding, red velvet curtains half open
//                            ('curtainL/R', .position.x / .scale.x to open/close), wooden boards, matte footlight hoods (no glow), back drop
//                            of a brick factory wall + gear relief (fits R.U.R.). Spots stageSpot (centre), audienceSpot (camera, 9 m out).
//  everyday/typewriter     — 1920s manual typewriter (.42 m) with a sheet of paper ('paper', blank); 'carriage' (.position.x slides).
// Our own work → CC0. Real metres, y-up, front = +z. REAL colours (userData.real). No glow, no text.
// Export: PORT=8796 python3 tools/make_props.py pro/batteryDock (…/theatreStage, …/typewriter)
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = name => { const g = new THREE.Group(); g.name = name; return g; };
const RB = (w, h, d, r, m, name) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name);
const CY = (r1, r2, h, m, name, s = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), m, name);

// ---------- pro/batteryDock ----------
function pack(name) {   // humanoid battery pack .26×.36×.09 with a grip handle + contact strip
  const p = grp(name);
  p.add(RB(.26, .36, .09, .02, R(0x2b3140, .45, .2), 'shell'));
  p.add(at(RB(.27, .05, .095, .012, R(0x8ea6ff, .5), 'band'), 0, .12, 0));              // light-blue band (brand accent, solid)
  p.add(at(mesh(new THREE.TorusGeometry(.045, .011, 10, 24, Math.PI), R(0x1a1e27, .5)), 0, .18, 0, 0, 0, 0));
  p.add(at(RB(.16, .012, .05, .004, R(0xb9a66a, .35, .8), 'contacts'), 0, -.183, 0));
  return p;
}
export function batteryDock() {
  const g = grp('batteryDock');
  const body = R(0xdfe3ea, .4, .1), dark = R(0x22262f, .55), steel = R(0x9aa3ad, .35, .7), floorM = R(0x3a3f49, .8);
  g.add(at(RB(1.5, .04, 1.1, .02, floorM, 'base'), 0, .02, .2));                         // floor plate
  g.add(at(RB(.08, .006, 1.0, .003, R(0xf0c03a, .6), 'stripeL'), -.7, .043, .25), at(RB(.08, .006, 1.0, .003, R(0xf0c03a, .6), 'stripeR'), .7, .043, .25));
  // column
  g.add(at(RB(.7, 1.9, .42, .06, body, 'column'), 0, .99, -.2));
  g.add(at(RB(.6, 1.78, .02, .02, dark, 'face'), 0, .99, .015));
  // charge plate at robot back height (pro/humanoid back ~1.1–1.3 m)
  const plate = grp('chargePlate'); plate.add(RB(.34, .44, .06, .02, steel, 'plate'));
  for (let i = 0; i < 4; i++) plate.add(at(CY(.012, .012, .03, R(0xb9a66a, .35, .8), 'pin' + i, 12), -.09 + i * .06, .12, .04, Math.PI / 2));
  at(plate, 0, 1.2, .05); g.add(plate);
  // icon-only charge level: 5 bars (no text)
  const bars = grp('bars'); for (let i = 0; i < 5; i++) bars.add(at(RB(.18, .045, .01, .006, R(i < 4 ? 0x2ee6ff : 0x3a4150, .5), 'bar' + i), 0, i * .06, 0));
  bars.add(at(RB(.24, .34, .008, .02, R(0x10141b, .7), 'barBg'), 0, .12, -.008));
  at(bars, 0, 1.55, .03); g.add(bars);
  // side rack with 3 packs (slot 2 can be emptied)
  const rack = grp('rack'); rack.add(at(RB(.42, 1.1, .32, .03, body, 'rackBody'), 0, .55, 0));
  for (let i = 0; i < 3; i++) { rack.add(at(RB(.34, .3, .02, .01, dark, 'slot' + i), 0, .2 + i * .34, .15));
    const b = pack('battery' + i); at(b, 0, .2 + i * .34, .16, -Math.PI / 2 * 0, 0, Math.PI / 2); b.scale.setScalar(.82); rack.add(b);
    rack.add(at(CY(.015, .015, .01, R(i === 2 ? 0x2ee6ff : 0x7fd18b, .5), 'led' + i, 12), .17, .2 + i * .34 + .1, .165, Math.PI / 2)); }
  at(rack, .62, 0, -.15, 0, -.25); g.add(rack);
  // the pack being swapped (held in front of the plate)
  const sw = pack('swapBattery'); at(sw, 0, 1.2, .32); g.add(sw);
  // cable to the wall
  const cable = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.3, .1, -.35), new THREE.Vector3(-.5, .03, -.6), new THREE.Vector3(-.9, .02, -.7)]), 20, .018, 8), dark, 'cable');
  g.add(cable);
  g.add(at(grp('dockSpot'), 0, 0, .9), at(grp('handSpot'), 0, 1.2, .32));
  return g;
}

// ---------- everyday/typewriter ----------
export function typewriter() {
  const g = grp('typewriter'); const enamel = R(0x2a2d33, .28, .25), chrome = R(0xc8ccd2, .25, .85), keyM = R(0xf0ece2, .4), ring = R(0x8a8f97, .3, .8);
  // body: sloped shell
  const sh = new THREE.Shape(); sh.moveTo(-.16, 0); sh.lineTo(.16, 0); sh.lineTo(.16, .05); sh.lineTo(.04, .14); sh.lineTo(-.14, .15); sh.lineTo(-.16, .1); sh.closePath();
  const body = mesh(new THREE.ExtrudeGeometry(sh, {depth: .38, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 3}), enamel, 'body');
  at(body, .19, 0, 0, 0, -Math.PI / 2); g.add(body);    // profile along z (front = +z, keys low at the front)
  // keyboard: 4 stepped rows of round keys
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10 - (r === 3 ? 1 : 0); k++) {
    const x = -.15 + k * .033 + (r % 2) * .012, z = .15 - r * .028, y = .05 + r * .02;
    g.add(at(CY(.011, .011, .006, keyM, null, 16), x, y + .012, z), at(CY(.012, .012, .004, ring, null, 16), x, y + .009, z), at(CY(.002, .002, .02, chrome, null, 6), x, y, z));
  }
  g.add(at(RB(.2, .014, .03, .006, keyM, 'spacebar'), 0, .045, .17));
  // type-bar basket (half ring) + carriage with platen and paper
  g.add(at(mesh(new THREE.TorusGeometry(.1, .008, 8, 30, Math.PI), chrome, 'basket'), 0, .13, -.02, -Math.PI / 2 + .3));
  const car = grp('carriage');
  car.add(at(CY(.03, .03, .44, R(0x14161a, .6), 'platen'), 0, 0, 0, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) car.add(at(CY(.036, .036, .02, chrome, null, 20), s * .23, 0, 0, 0, 0, Math.PI / 2));
  car.add(at(RB(.48, .012, .05, .004, chrome, 'rail'), 0, -.03, -.03));
  car.add(at(mesh(new THREE.CylinderGeometry(.006, .006, .09, 8), chrome, 'returnLever'), -.27, .04, .02, 0, 0, .9));
  const paper = mesh(new THREE.PlaneGeometry(.21, .26), R(0xf4f1e8, .9, 0, {side: THREE.DoubleSide}), 'paper'); at(paper, 0, .14, -.02, -.25); car.add(paper);
  at(car, 0, .19, -.1); g.add(car);
  return g;
}

// ---------- buildings/theatreStage ----------
function velvet() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 8; const c = cv.getContext('2d');
  for (let x = 0; x < 256; x++) { const v = .7 + .3 * Math.cos(x / 256 * Math.PI * 2 * 9); c.fillStyle = `rgb(${Math.round(110 + 50 * v)},${Math.round(18 + 10 * v)},${Math.round(28 + 10 * v)})`; c.fillRect(x, 0, 1, 8); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function brick() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#5e4a40'; c.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) { const x = k * 32 + (r % 2) * 16, y = r * 16, n = ((r * 7 + k * 13) % 9) / 9;
    c.fillStyle = `rgb(${Math.round(140 + 30 * n)},${Math.round(82 + 18 * n)},${Math.round(66 + 12 * n)})`; c.fillRect(x + 1, y + 1, 30, 14); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2.6); t.colorSpace = THREE.SRGBColorSpace; return t; }
function curtain(name, w, h, side) {   // pleated hanging curtain, gathered toward its outer edge
  const geo = new THREE.PlaneGeometry(w, h, 72, 12); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = (x / w + .5); const v = (h / 2 - y) / h;
    p.setZ(i, Math.sin(u * Math.PI * 18) * (.07 + .05 * v)); if (side) p.setX(i, x + side * Math.pow(v, 2) * .25 * (side > 0 ? 1 - u : u)); }
  geo.computeVertexNormals(); return mesh(geo, R(0xffffff, .85, 0, {map: velvet(), side: THREE.DoubleSide}), name); }
export function theatreStage() {
  const g = grp('theatreStage'); const W = 7, H = 4.5, D = 5;
  const wood = R(0x9a6b42, .6), woodD = R(0x7d5534, .65), gold = R(0xc9a44a, .35, .75), wall = R(0x2a1d1f, .85), cream = R(0xe8dcc0, .7);
  // stage floor (boards) + apron front
  const floor = grp('floor'); for (let i = 0; i < 28; i++) floor.add(at(mesh(new THREE.BoxGeometry(W + 1.6, .05, D / 28 - .004), i % 3 ? wood : woodD), 0, .95, -D / 2 + (i + .5) * D / 28));
  g.add(floor); g.add(at(RB(W + 1.6, .95, .08, .01, woodD, 'apron'), 0, .475, D / 2));
  // footlight hoods along the apron (matte, no glow)
  for (let i = 0; i < 9; i++) g.add(at(RB(.34, .1, .14, .03, R(0x2b2b2e, .5, .4), 'footlight' + i), -W / 2 + .4 + i * (W - .8) / 8, 1.02, D / 2 - .15));
  // proscenium: two pillars + header with gold moulding, in front of the stage
  const pros = grp('proscenium'); const PW = 1.0;
  for (const s of [-1, 1]) { pros.add(at(RB(PW, H + 1.6, .6, .02, cream, s < 0 ? 'pillarL' : 'pillarR'), s * (W / 2 + PW / 2), .95 + (H + 1.6) / 2, D / 2 - .1));
    for (const dx of [-.38, .38]) pros.add(at(CY(.05, .05, H + 1.5, gold, null, 12), s * (W / 2 + PW / 2) + dx, .95 + (H + 1.5) / 2, D / 2 + .22)); }
  pros.add(at(RB(W + 2 * PW, 1.4, .6, .02, cream, 'header'), 0, .95 + H + .7, D / 2 - .1));
  pros.add(at(RB(W + .2, .12, .1, .02, gold, 'moulding'), 0, .95 + H + .02, D / 2 + .22), at(RB(W + 2 * PW, .12, .1, .02, gold), 0, .95 + H + 1.34, D / 2 + .22));
  // arched valance under the header
  const ar = new THREE.Shape(); ar.moveTo(-W / 2, 0); ar.lineTo(W / 2, 0); ar.lineTo(W / 2, -.7); ar.quadraticCurveTo(0, .1, -W / 2, -.7); ar.closePath();
  pros.add(at(mesh(new THREE.ExtrudeGeometry(ar, {depth: .1, bevelEnabled: false}), R(0x8a1420, .85), 'valance'), 0, .95 + H, D / 2 - .2));
  g.add(pros);
  // red curtains half open
  const cl = curtain('curtainL', 2.2, H, -1), cr = curtain('curtainR', 2.2, H, 1);
  at(cl, -W / 2 + 1.1, .95 + H / 2, D / 2 - .45); at(cr, W / 2 - 1.1, .95 + H / 2, D / 2 - .45); g.add(cl, cr);
  for (const s of [-1, 1]) g.add(at(mesh(new THREE.TorusGeometry(.18, .03, 8, 20), gold, s < 0 ? 'tieL' : 'tieR'), s * (W / 2 - .45), .95 + 1.6, D / 2 - .38, 0, Math.PI / 2));
  // backdrop: painted factory wall (brick tone, tall windows, a big gear relief) — fits R.U.R.
  const back = grp('backdrop'); back.add(at(RB(W + 1, H + .6, .1, .01, R(0xffffff, .9, 0, {map: brick()}), 'backWall'), 0, .95 + (H + .6) / 2, -D / 2));
  const gear = grp('gear'); gear.add(mesh(new THREE.TorusGeometry(.42, .1, 10, 32), R(0x6e5a48, .6, .3)));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; gear.add(at(mesh(new THREE.BoxGeometry(.14, .16, .12), R(0x6e5a48, .6, .3)), Math.cos(a) * .55, Math.sin(a) * .55, 0, 0, 0, a)); }
  at(gear, 2.6, .95 + 3.7, -D / 2 + .12); back.add(gear); g.add(back);
  // side walls (dark) so wide shots don't see out
  for (const s of [-1, 1]) g.add(at(RB(.1, H + .6, D, .01, wall), s * (W / 2 + .5), .95 + (H + .6) / 2, 0));
  g.add(at(grp('stageSpot'), 0, .975, 0), at(grp('audienceSpot'), 0, 1.7, D / 2 + 9));
  return g;
}

export const KITX = { 'pro/batteryDock': batteryDock, 'buildings/theatreStage': theatreStage, 'everyday/typewriter': typewriter };
