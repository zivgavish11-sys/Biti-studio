// Media pro 2026-12-08 run 24 — news upgrades for the subjects the carousel agent keeps building as quick prims (inbox 29.11–8.12):
//  pro/careDog       — generic pet-like four-legged companion robot (care homes / elderly; replaces prim/careDog). Not a copy of any product.
//  pro/truckUnloader — generic mobile truck-unloading robot: wheeled base, turntable, mast + arm, vacuum-cup gripper, front conveyor (Stretch-type stories).
//  pro/trailerBoxes  — open trailer rear with a wall of cardboard boxes (pairs with truckUnloader / industrialArm / amr).
//  pro/aircraftSection — a grey transport-aircraft fuselage section + wing root on hangar stands (inspection / maintenance robot stories).
//  outdoor/suburbYard — a suburban single-family house with lawn, driveway, low fence and trees (drone delivery stories; reels too).
// Our own work → CC0. Real metres, y-up, front = +z. REAL colours (userData.real). No glow.
// Export: PORT=8794 python3 tools/make_props.py news24   (all names carry the tag via KITX keys below)
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
function tex(draw, w = 256, h = 256, rep = [1, 1]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
const cardTex = () => tex((c, w, h) => { c.fillStyle = '#b68a5a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,55,30,.25)'; for (let i = 0; i < 40; i++) c.fillRect(0, i * h / 40, w, 1);
  c.fillStyle = '#c9a77c'; c.fillRect(w * .44, 0, w * .12, h); c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 3; c.strokeRect(w * .08, h * .62, w * .3, h * .2); });
const grassTex = () => tex((c, w, h) => { c.fillStyle = '#5f7f45'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const g = 100 + ((i * 37) % 60); c.fillStyle = `rgb(${g - 30},${g},${g - 55})`; c.fillRect((i * 97) % w, (i * 61 + (i >> 2)) % h, 1, 3); } }, 256, 256, [8, 8]);
const sidingTex = () => tex((c, w, h) => { c.fillStyle = '#e6e1d6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(90,80,65,.22)'; c.fillRect(0, i * h / 16, w, 2); } }, 128, 256, [6, 3]);
const shingleTex = () => tex((c, w, h) => { c.fillStyle = '#4a4d53'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = 62 + ((x * 13 + y * 7) % 18); c.fillStyle = `rgb(${v},${v + 2},${v + 6})`; c.fillRect(x * w / 8 + (y % 2) * w / 16, y * h / 16, w / 8 - 2, h / 16 - 2); } }, 256, 256, [6, 4]);
const faceTex = () => tex((c, w, h) => { c.fillStyle = '#0d1014'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfe0ff';
  for (const x of [w * .3, w * .7]) { c.beginPath(); c.ellipse(x, h * .48, w * .09, h * .14, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#0d1014'; for (const x of [w * .33, w * .73]) { c.beginPath(); c.arc(x, h * .42, w * .03, 0, Math.PI * 2); c.fill(); } }, 256, 192);
const K = { shell: R(0xf3f1ec, .35), shellG: R(0xc9ccd1, .45), joint: R(0x3a3e45, .45, .3), paw: R(0x24272b, .85), ear: R(0xe2ddd4, .5), collar: R(0x8ea6ff, .5),
  screen: R(0xffffff, .25, 0, {map: faceTex()}),
  yellow: R(0xe0b32e, .5), base: R(0x2d3137, .45, .2), steel: R(0xb7bcc2, .3, .8), tyre: R(0x1b1d20, .9), cup: R(0x1f2226, .7), belt: R(0x26292d, .8), rail: R(0x9aa0a6, .35, .7), warn: R(0xd9a52c, .5),
  trailer: R(0xd8dbdf, .45, .3), trailerIn: R(0x8f949a, .55, .4), floorW: R(0x6b5a46, .8), card: R(0xffffff, .85, 0, {map: cardTex()}), tape: R(0xd4c3a3, .6),
  fus: R(0x9aa1a9, .45, .35, {side: THREE.DoubleSide}), fusD: R(0x6f767e, .55, .35), rivet: R(0x5d636a, .4, .5), stand: R(0xd9a52c, .55, .2), hangar: R(0x3c4046, .8), win: R(0x1a1e24, .15, .3),
  grass: R(0xffffff, .95, 0, {map: grassTex()}), conc: R(0xb9b5ad, .9), siding: R(0xffffff, .8, 0, {map: sidingTex()}), roof: R(0xffffff, .8, 0, {map: shingleTex()}), trim: R(0xf6f5f2, .5),
  glass: R(0x2a3644, .12, .2), door: R(0x5a6b7c, .5), garage: R(0xeeece7, .55), wood: R(0x9c7b56, .8), trunk: R(0x5e4632, .9), leaf: R(0x4f6d3c, .9), leaf2: R(0x5f7d45, .9), mail: R(0x3b4047, .5, .4), brick: R(0x9b6a55, .85) };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const sph = (r, m, name) => mesh(new THREE.SphereGeometry(r, 28, 18), m, name);
const spot = (name, x, y, z) => at(grp(name), x, y, z);
const V = a => new THREE.Vector3(...a);
function seg(a, b, r, m, name) { const A = V(a), B_ = V(b), d = B_.clone().sub(A), L = d.length(); const o = mesh(new THREE.CapsuleGeometry(r, Math.max(L, 1e-3), 8, 20), m, name);
  o.position.copy(A).add(B_).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; }

// ---------------------------------------------------------------------------------------------
/** **pro/careDog** — generic pet-like companion quadruped, 0.52 m tall, 0.62 m long. Soft white shell, grey belly, face screen with calm eyes.
 *  Nodes: 'body', 'neck' → 'head' ('faceScreen', earL/earR), hipFL/FR/BL/BR (.rotation.x) → kneeXX (.rotation.x) → paw, 'tail' (.rotation.x), 'collar'. Spots: headSpot, petSpot (back, where a hand rests). */
export function careDog() {
  const g = grp('careDog'); const body = grp('body'); body.position.y = .32; g.add(body);
  const torso = mesh(new THREE.CapsuleGeometry(.12, .3, 10, 28), K.shell, 'torso'); torso.rotation.x = Math.PI / 2; body.add(torso);
  const belly = mesh(new THREE.CapsuleGeometry(.1, .26, 8, 24), K.shellG, 'belly'); belly.rotation.x = Math.PI / 2; belly.position.y = -.035; belly.scale.set(1.02, 1, 1); body.add(belly);
  body.add(at(mesh(new THREE.TorusGeometry(.085, .016, 10, 32), K.collar, 'collar'), 0, .05, .2, .25));
  const neck = grp('neck'); neck.position.set(0, .06, .22); neck.rotation.x = -.15; body.add(neck);
  neck.add(seg([0, 0, 0], [0, .09, .04], .06, K.shell));
  const head = grp('head'); head.position.set(0, .12, .06); neck.add(head);
  head.add(RB(.21, .17, .19, .07, K.shell, 0, 0, 0, 'skull'));
  head.add(at(mesh(new RoundedBoxGeometry(.15, .1, .02, 3, .03), K.screen, 'faceScreen'), 0, -.005, .094));
  head.add(RB(.09, .05, .06, .02, K.shellG, 0, -.06, .09, 'snout'));
  for (const s of [-1, 1]) { const e = mesh(new THREE.CapsuleGeometry(.03, .07, 6, 16), K.shellG, s < 0 ? 'earL' : 'earR'); e.scale.z = .5; at(e, s * .115, .02, -.01, 0, 0, s * .5); head.add(e); }  // soft floppy ears (dog, not cat)
  head.add(spot('headSpot', 0, .1, 0));
  for (const [n, x, z] of [['FL', -.085, .15], ['FR', .085, .15], ['BL', -.085, -.15], ['BR', .085, -.15]]) {
    const hip = grp('hip' + n); hip.position.set(x, -.04, z); body.add(hip);
    hip.add(at(sph(.055, K.shell), 0, 0, 0)); hip.add(seg([0, 0, 0], [0, -.12, z > 0 ? .015 : -.015], .038, K.shell));
    const knee = grp('knee' + n); knee.position.set(0, -.12, z > 0 ? .015 : -.015); hip.add(knee);
    knee.add(at(sph(.032, K.joint), 0, 0, 0)); knee.add(seg([0, 0, 0], [0, -.11, 0], .03, K.shell));
    knee.add(at(mesh(new THREE.SphereGeometry(.04, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), K.paw, 'paw' + n), 0, -.14, .012));
  }
  const tail = grp('tail'); tail.position.set(0, .06, -.24); tail.rotation.x = -.6; body.add(tail); tail.add(seg([0, 0, 0], [0, .1, -.03], .022, K.shell));
  body.add(spot('petSpot', 0, .13, -.04));
  return g;
}

/** **pro/truckUnloader** — generic mobile truck-unloading robot (~2.6 m to the top of the mast, base 1.4 × 1.1 m). Yellow/graphite, original design.
 *  Nodes: 'base' (wheels wheel0..3), 'conveyor' (front, tilts .rotation.x), 'turret' (.rotation.y), 'mast', 'shoulder' (.rotation.x) → 'elbow' (.rotation.x) → 'wrist' → 'gripper' (cup0..7), 'perception' (camera mast).
 *  Spots: gripSpot (box hold point), dropSpot (on the conveyor). */
export function truckUnloader() {
  const g = grp('truckUnloader'); const base = grp('base'); g.add(base);
  base.add(RB(1.1, .42, 1.4, .08, K.base, 0, .36, 0, 'chassis'));
  base.add(RB(1.12, .08, 1.42, .03, K.yellow, 0, .6, 0, 'deckBand'));
  for (const [i, x, z] of [[0, -.5, .48], [1, .5, .48], [2, -.5, -.48], [3, .5, -.48]]) { const w = at(cyl(.17, .17, .14, K.tyre, 'wheel' + i), x, .17, z, 0, 0, Math.PI / 2); base.add(w); base.add(at(cyl(.08, .08, .15, K.steel), x, .17, z, 0, 0, Math.PI / 2)); }
  for (const s of [-1, 1]) base.add(B(.02, .12, 1.0, K.warn, s * .56, .36, 0, 'stripe'));
  const conv = grp('conveyor'); conv.position.set(0, .55, .7); conv.rotation.x = .12; base.add(conv);
  conv.add(B(.95, .06, .9, K.belt, 0, 0, .45, 'belt')); for (const s of [-1, 1]) conv.add(B(.05, .1, .92, K.rail, s * .5, .02, .45));
  for (let i = 0; i < 6; i++) conv.add(at(cyl(.03, .03, .94, K.steel), 0, -.02, .08 + i * .15, 0, 0, Math.PI / 2));
  conv.add(spot('dropSpot', 0, .15, .5));
  const turret = grp('turret'); turret.position.set(0, .64, -.2); base.add(turret);
  turret.add(at(cyl(.42, .45, .14, K.yellow, 'turretRing'), 0, .07, 0));
  const mast = grp('mast'); turret.add(mast); mast.add(RB(.34, 1.5, .3, .05, K.yellow, 0, .89, 0, 'column'));
  mast.add(B(.36, .04, .32, K.base, 0, .2, 0)); const per = grp('perception'); per.position.set(0, 1.72, .05); mast.add(per);
  per.add(RB(.3, .12, .12, .03, K.base, 0, 0, 0)); for (const s of [-1, 1]) per.add(at(cyl(.025, .025, .02, K.win), s * .09, 0, .065, Math.PI / 2));
  const sh = grp('shoulder'); sh.position.set(0, 1.45, .17); sh.rotation.x = -.35; mast.add(sh);
  sh.add(at(cyl(.13, .13, .4, K.base), 0, 0, 0, 0, 0, Math.PI / 2)); sh.add(RB(.18, .18, .95, .06, K.yellow, 0, 0, .47, 'upperArm'));
  const el = grp('elbow'); el.position.set(0, 0, .95); el.rotation.x = .9; sh.add(el);
  el.add(at(cyl(.1, .1, .3, K.base), 0, 0, 0, 0, 0, Math.PI / 2)); el.add(RB(.14, .14, .75, .05, K.yellow, 0, 0, .37, 'foreArm'));
  const wr = grp('wrist'); wr.position.set(0, 0, .76); wr.rotation.x = -.55; el.add(wr); wr.add(at(cyl(.07, .07, .14, K.base), 0, 0, .05, Math.PI / 2));
  const gr = grp('gripper'); gr.position.set(0, 0, .14); wr.add(gr); gr.add(RB(.56, .34, .07, .03, K.base, 0, 0, .03, 'gripPlate'));
  let ci = 0; for (const y of [-.08, .08]) for (const x of [-.21, -.07, .07, .21]) gr.add(at(cyl(.045, .055, .05, K.cup, 'cup' + ci++), x, y, .09, Math.PI / 2));
  gr.add(spot('gripSpot', 0, 0, .25));
  return g;
}

/** **pro/trailerBoxes** — the open rear of a 2.5 m-wide trailer, 3.5 m deep section, full of a stacked cardboard-box wall. Origin = centre of the rear opening on the ground; trailer extends to −z.
 *  Nodes: 'trailer', 'boxes' (box0..N), 'dock' (dock plate), spot 'wallSpot' (face of the box wall). Hide boxes one by one to show progress. */
export function trailerBoxes() {
  const g = grp('trailerBoxes'); const t = grp('trailer'); g.add(t); const L = 3.5, W = 2.5, H = 2.7, F = 1.2;
  t.add(B(W + .1, .12, L, K.trailerIn, 0, F, -L / 2, 'floor')); t.add(B(W - .1, .02, L - .1, K.floorW, 0, F + .07, -L / 2));
  for (const s of [-1, 1]) { t.add(B(.06, H, L, K.trailer, s * (W / 2 + .02), F + H / 2, -L / 2, 'wall')); t.add(B(.14, H + .1, .1, K.rail, s * (W / 2 + .05), F + H / 2, 0)); }
  t.add(B(W + .2, .08, L, K.trailer, 0, F + H + .04, -L / 2, 'roof')); t.add(B(W + .2, .16, .1, K.rail, 0, F + H, 0));
  for (const s of [-1, 1]) { t.add(at(cyl(.5, .5, .3, K.tyre), s * .85, .5, -2.9, 0, 0, Math.PI / 2)); }
  t.add(B(W + .1, .1, .12, K.warn, 0, F - .15, .02, 'bumper'));
  const dock = B(2.0, .05, .5, K.rail, 0, F + .02, .3, 'dock'); dock.rotation.x = .2; g.add(dock);
  const bx = grp('boxes'); g.add(bx); let n = 0; const z0 = -.9;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const w = .55 + ((r * 3 + c) % 3) * .03, h = .48 + ((c + r) % 2) * .04;
    const b = B(w, h, .5, K.card, -.9 + c * .6 + ((r % 2) ? .03 : -.03), F + .1 + h / 2 + r * .52, z0 - ((r * 5 + c * 3) % 4) * .03, 'box' + n++); b.rotation.y = ((r + c) % 3 - 1) * .02; bx.add(b);
    if (r === 4 && c === 1) b.visible = false; }   // one gap at the top = work in progress
  for (let c = 0; c < 4; c++) for (let k = 0; k < 2; k++) bx.add(B(.55, .5, .5, K.card, -.9 + c * .6, F + .35 + k * .52, z0 - .6, 'box' + n++));
  g.add(spot('wallSpot', 0, F + 1.2, z0 + .3));
  return g;
}

/** **pro/aircraftSection** — a grey military-transport-type fuselage section (Ø 4 m, 7 m long) with a high wing root, on yellow hangar stands, panel lines + rivet rows. Generic, no markings.
 *  Nodes: 'fuselage', 'wingRoot', 'panel0..5' (inspection panels, recolourable), 'stands', 'floor'. Spots: inspectSpot (lower side, human height), wingSpot. */
export function aircraftSection() {
  const g = grp('aircraftSection'); const Rr = 2.0, L = 7, cy = 2.6;
  const f = grp('fuselage'); f.position.y = cy; g.add(f);
  f.add(at(mesh(new THREE.CylinderGeometry(Rr, Rr, L, 64, 1, true), K.fus, 'skin'), 0, 0, 0, Math.PI / 2, 0, 0));
  for (let i = 0; i <= 7; i++) f.add(at(mesh(new THREE.TorusGeometry(Rr + .004, .012, 6, 96), K.fusD, 'frameLine'), 0, 0, -L / 2 + i * L / 7));
  const ring = (a, o) => { const pv = grp(); pv.rotation.z = a; pv.add(o); f.add(pv); return o; };
  for (let k = 0; k < 10; k++) ring(-.25 + k * .33, B(.02, .03, L, K.rivet, Rr + .006, 0, 0, 'stringer'));
  for (let i = 0; i < 6; i++) ring(-.3 + (i % 3) * .32, B(.02, .62, .8, K.fusD, Rr + .008, 0, -2.2 + Math.floor(i / 3) * 2.6, 'panel' + i));
  for (let i = 0; i < 4; i++) ring(.62, B(.02, .36, .4, K.win, Rr + .01, 0, -2.4 + i * 1.6, 'window'));
  const wing = grp('wingRoot'); wing.position.set(Rr * .55, Rr * .92, .2); f.add(wing);
  const sh = new THREE.Shape(); sh.moveTo(-1.8, 0); sh.quadraticCurveTo(-1.6, .32, -.2, .34); sh.quadraticCurveTo(1.4, .26, 2.0, 0); sh.quadraticCurveTo(.2, -.12, -1.8, 0);
  const wg = new THREE.ExtrudeGeometry(sh, {depth: 6, bevelEnabled: false, curveSegments: 16}); const wm = mesh(wg, K.fus, 'wing'); wm.rotation.y = Math.PI / 2; wm.position.set(0, 0, 0); wing.add(wm); wing.rotation.z = -.04;
  const st = grp('stands'); g.add(st);
  for (const z of [-2.4, 2.4]) { st.add(B(4.2, .18, .5, K.stand, 0, .5, z)); for (const s of [-1, 1]) st.add(B(.18, .95, .3, K.stand, s * 1.6, .9, z)); st.add(B(3.4, .1, .4, K.stand, 0, 1.0, z)); }
  g.add(spot('inspectSpot', Rr * .8, 1.6, 0)); g.add(spot('wingSpot', Rr + 2.6, cy + Rr * .9, .2));
  return g;
}

/** **outdoor/suburbYard** — suburban single-family house (US/EU style) with front lawn, driveway, low wooden fence, two trees, mailbox. 16 × 14 m plot, house front at z = −3.
 *  Nodes: 'house' (garageDoor, frontDoor, porch), 'lawn', 'driveway', 'fence', 'tree0/1', 'mailbox'. Spots: dropSpot (lawn, where a tethered parcel lands), doorSpot, skySpot (12 m above dropSpot). */
export function suburbYard() {
  const g = grp('suburbYard');
  g.add(at(mesh(new THREE.PlaneGeometry(16, 14), K.grass, 'lawn'), 0, 0, 0, -Math.PI / 2));
  g.add(at(mesh(new THREE.PlaneGeometry(3.2, 8), K.conc, 'driveway'), 4.6, .01, 1, -Math.PI / 2));
  g.add(at(mesh(new THREE.PlaneGeometry(1.1, 4.5), K.conc, 'path'), -1.2, .012, -.6, -Math.PI / 2));
  const h = grp('house'); h.position.z = -6.5; g.add(h); const W = 12, D = 7, H = 3.0;
  h.add(B(W, .35, D, K.conc, 0, .17, 0)); h.add(B(W, H, D, K.siding, 0, .35 + H / 2, 0, 'walls'));
  const rs = new THREE.Shape(); rs.moveTo(-D / 2 - .5, 0); rs.lineTo(0, 2.3); rs.lineTo(D / 2 + .5, 0); rs.lineTo(-D / 2 - .5, 0);
  const roof = mesh(new THREE.ExtrudeGeometry(rs, {depth: W + .8, bevelEnabled: false}), K.roof, 'roof'); roof.rotation.y = Math.PI / 2; roof.position.set(-W / 2 - .4, .35 + H, 0); h.add(roof);
  h.add(B(.9, 1.8, .4, K.brick, -3.5, .35 + H + 1.5, -1.0, 'chimney'));
  const fz = D / 2 + .01;
  h.add(B(1.0, 2.15, .06, K.door, -1.2, .35 + 1.08, fz, 'frontDoor')); h.add(B(1.2, 2.3, .04, K.trim, -1.2, .35 + 1.15, fz - .02));
  const pr = grp('porch'); h.add(pr); pr.add(B(2.6, .2, 1.4, K.conc, -1.2, .1, fz + .7)); pr.add(B(2.8, .12, 1.6, K.trim, -1.2, 2.75, fz + .75)); for (const s of [-1, 1]) pr.add(at(cyl(.07, .07, 2.4, K.trim), -1.2 + s * 1.2, 1.4, fz + 1.4));
  const gd = B(3.0, 2.3, .06, K.garage, 4.6, .35 + 1.15, fz, 'garageDoor'); h.add(gd); for (let i = 1; i < 4; i++) h.add(B(3.0, .025, .07, K.shellG, 4.6, .35 + i * .575, fz + .005));
  for (const x of [-4.4, 1.2]) { h.add(B(1.5, 1.3, .05, K.glass, x, 1.9, fz, 'window')); h.add(B(1.7, 1.5, .03, K.trim, x, 1.9, fz - .01)); h.add(B(.04, 1.3, .07, K.trim, x, 1.9, fz + .01)); }
  g.add(spot('doorSpot', -1.2, 0, -6.5 + fz + 1.6));
  const fe = grp('fence'); g.add(fe); for (const s of [-1, 1]) { const x = s * 7.8; fe.add(B(.06, .9, 13, K.wood, x, .45, 0)); for (let k = 0; k < 14; k++) fe.add(B(.1, 1.05, .1, K.wood, x, .52, -6.5 + k)); fe.add(B(.05, .1, 13, K.wood, x, .8, 0)); }
  for (const [i, x, z, s] of [[0, -5.2, 1.5, 1], [1, 6.8, -2.0, .8]]) { const t = grp('tree' + i); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t);
    t.add(at(cyl(.15, .22, 3, K.trunk), 0, 1.5, 0)); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .5 + (k % 3) * .3; t.add(at(sph(.75 + (k % 4) * .12, k % 2 ? K.leaf : K.leaf2), Math.cos(a) * r, 3.0 + (k % 5) * .35, Math.sin(a) * r)); } }
  const mb = grp('mailbox'); mb.position.set(2.6, 0, 5.6); g.add(mb); mb.add(at(cyl(.05, .05, 1.1, K.wood), 0, .55, 0)); mb.add(RB(.24, .24, .5, .1, K.mail, 0, 1.2, 0));
  g.add(spot('dropSpot', -1.0, 0, 2.6)); g.add(spot('skySpot', -1.0, 12, 2.6));
  return g;
}

export const KITX = {'pro/careDog': careDog, 'pro/truckUnloader': truckUnloader, 'pro/trailerBoxes': trailerBoxes, 'pro/aircraftSection': aircraftSection, 'outdoor/suburbYard': suburbYard};
