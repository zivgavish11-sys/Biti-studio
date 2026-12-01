// Media pro 2026-12-02 run 22 — ep032-poweroff kit: a NEW Israeli kids' playroom at dusk (not home2056 / livingRoom / kitchenLiving / apartment31 / tlvWindowRoom),
// a wooden block tower, a single toy block, and the knee joint-brake cutaway (spring-applied, power-released). Robot = pro/humanoidSoft (+ fx-ep032.js collapse / sit / sway).
// Generic, no brand/logo, our own work → CC0. Real metres, y-up, front = +z (open cutaway). REAL colours (userData.real). No glow (window sky + lamp = soft matte emissive only).
// Export: PORT=8791 python3 tools/make_props.py playroom32  ·  everyday/blockTower  ·  everyday/toyBlock  ·  pro/kneeBrake
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const tex = (w, h, draw, rep = [1, 1]) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- textures ----------
const oakTex = () => tex(512, 512, (c, W, H) => { const n = 8, ph = H / n; c.fillStyle = 'rgb(170,133,94)'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) { const off = (i * 197) % W; for (let k = -3; k < 3; k++) { const x0 = off + k * W * .62;
    const l = 168 + ((i * 37 + k * 53) % 22) - 8; c.fillStyle = `rgb(${l},${l * .78 | 0},${l * .55 | 0})`; c.fillRect(x0, i * ph, W * .62, ph);
    c.strokeStyle = 'rgba(90,60,35,.18)'; c.lineWidth = 1; for (let g = 0; g < 7; g++) { c.beginPath(); const y = i * ph + 5 + g * ph / 7; c.moveTo(x0, y); c.bezierCurveTo(x0 + 90, y + 3, x0 + 200, y - 3, x0 + W * .62, y + 1); c.stroke(); }
    c.fillStyle = 'rgba(60,40,25,.55)'; c.fillRect(x0, i * ph, 2, ph); }
    c.fillStyle = 'rgba(60,40,25,.5)'; c.fillRect(0, i * ph, W, 2); } }, [3, 3]);
// kids' rug: deep teal field, mustard + terracotta + cream stripes, a soft woven grain
const rugTex = () => tex(512, 360, (c, W, H) => { c.fillStyle = '#2f5d62'; c.fillRect(0, 0, W, H);
  const band = (y, h, col) => { c.fillStyle = col; c.fillRect(0, y, W, h); };
  band(26, 14, '#e2b04a'); band(48, 6, '#efe6d2'); band(H - 40, 14, '#e2b04a'); band(H - 54, 6, '#efe6d2');
  for (let i = 0; i < 9; i++) { const x = 40 + i * 54; c.fillStyle = i % 2 ? '#c8673f' : '#efe6d2'; c.beginPath(); c.moveTo(x, H / 2 - 34); c.lineTo(x + 20, H / 2); c.lineTo(x, H / 2 + 34); c.lineTo(x - 20, H / 2); c.closePath(); c.fill(); }
  c.globalAlpha = .12; for (let y = 0; y < H; y += 3) { c.fillStyle = y % 6 ? '#000' : '#fff'; c.fillRect(0, y, W, 1); } c.globalAlpha = 1; });
// dusk sky + far Israeli blocks (solar heaters on the roofs, a few warm windows) — painted, matte
const duskTex = () => tex(512, 400, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#26385e'); g.addColorStop(.45, '#5c5f86'); g.addColorStop(.75, '#d08a62'); g.addColorStop(1, '#e6a46a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const bl = [[0, 250, 90], [80, 215, 110], [180, 260, 70], [240, 200, 120], [350, 240, 80], [420, 225, 100]];
  for (const [x, y, w] of bl) { c.fillStyle = '#3a3b4d'; c.fillRect(x, y, w, H - y); c.fillStyle = '#2e2f40'; c.fillRect(x + w * .2, y - 14, w * .25, 14); c.fillRect(x + w * .55, y - 10, w * .2, 10);
    for (let yy = y + 14; yy < H - 10; yy += 26) for (let xx = x + 8; xx < x + w - 14; xx += 22) { const on = ((xx * 7 + yy * 3) % 5) === 0; c.fillStyle = on ? '#f1c27c' : '#45475b'; c.fillRect(xx, yy, 10, 13); } } });
// kids' drawing on paper (sun, house, stick robot) for the wall frames
const drawing = (seed) => tex(256, 192, (c, W, H) => { c.fillStyle = '#f4efe3'; c.fillRect(0, 0, W, H); c.lineWidth = 6; c.lineCap = 'round';
  c.strokeStyle = '#e0a33a'; c.beginPath(); c.arc(seed ? 200 : 54, 48, 24, 0, 7); c.stroke();
  if (seed) { c.strokeStyle = '#c8673f'; c.strokeRect(40, 90, 90, 70); c.beginPath(); c.moveTo(30, 92); c.lineTo(85, 50); c.lineTo(140, 92); c.stroke(); c.strokeStyle = '#2f5d62'; c.beginPath(); c.moveTo(0, 170); c.lineTo(W, 170); c.stroke(); }
  else { c.strokeStyle = '#4f6fe0'; c.strokeRect(130, 60, 50, 46); c.strokeRect(120, 106, 70, 52); c.beginPath(); c.moveTo(140, 160); c.lineTo(140, 185); c.moveTo(170, 160); c.lineTo(170, 185); c.moveTo(120, 120); c.lineTo(95, 140); c.moveTo(190, 120); c.lineTo(215, 100); c.stroke();
    c.fillStyle = '#4f6fe0'; c.fillRect(143, 76, 8, 8); c.fillRect(160, 76, 8, 8); } });

const K = {
  wallG: R(0x9fb3a0, .92), wallW: R(0xeeeae2, .92), skirt: R(0xf3f1ec, .5), alu: R(0xc9ccd0, .32, .75), aluD: R(0x8d9196, .4, .6),
  glass: R(0xa9c0cc, .05, .1, {transparent: true, opacity: .18, depthWrite: false}), shutter: R(0xe3ded3, .55), shutBox: R(0xebe7df, .6),
  birch: R(0xd8bd92, .55), birchD: R(0xb99a6c, .6), white: R(0xf4f2ee, .45), teal: R(0x2f5d62, .9), mustard: R(0xd9a440, .85), terra: R(0xbf6440, .85), navy: R(0x2c3550, .85), cream: R(0xece3cf, .95),
  rubber: R(0x2a2c30, .85), graph: R(0x3a3d44, .45, .35), dock: R(0xe7e8ea, .35), contact: R(0xb9a06a, .25, .9), accent: R(0x8ea6ff, .45, 0, {emissive: 0x8ea6ff, emissiveIntensity: .25}),
  cushion: R(0x6f8f9a, .95), lampW: R(0xfff1d8, .5, 0, {emissive: 0xffe2b5, emissiveIntensity: .7}), shade: R(0xf1e4cc, .9), ball: R(0xc8473b, .45), red: R(0xc0473a, .6), blue: R(0x3d6fb0, .6), yellow: R(0xe7b84a, .6), green: R(0x5d8f5a, .6),
  plush: R(0xb58a62, 1), paper: R(0xf4efe3, .9) };

const blockMats = [K.birch, R(0xc0473a, .62), K.birch, R(0x3d6fb0, .62), R(0xe7b84a, .62), K.birch, R(0x5d8f5a, .62)];

/** **everyday/toyBlock** — one wooden toy block (6 × 6 × 6 cm, softly rounded, natural beech or a painted colour). Origin = bottom centre. Name 'block'. (The block the robot hands the child.) */
export function toyBlock(col = 1) { const g = grp('toyBlock'); g.add(RB(.06, .06, .06, .006, blockMats[col % blockMats.length], 0, .03, 0, 'block')); return g; }

/** **everyday/blockTower** — child's wooden block tower, 11 blocks (~0.5 m), slightly irregular (real hand-stacked look): cubes, long bricks, a cylinder and a triangle roof.
 * Origin = floor centre. Nodes **block0..block10** (bottom → top; each its own group with its origin at its own centre → tumble them one by one), spot 'topSpot' (top of the tower). */
export function blockTower() {
  const g = grp('blockTower'); let y = 0, i = 0;
  const put = (o, h, dx = 0, dz = 0, ry = 0) => { const b = grp('block' + i); at(b, dx, y + h / 2, dz, 0, ry, 0); o.position.set(0, 0, 0); b.add(o); g.add(b); y += h; i++; };
  const M = n => blockMats[n % blockMats.length];
  put(RB(.18, .045, .06, .005, M(0)), .045, 0, 0, .05);
  put(RB(.06, .06, .06, .006, M(1)), .06, -.05, .0, .1); y -= .06; put(RB(.06, .06, .06, .006, M(3)), .06, .05, .005, -.08);
  put(RB(.18, .045, .06, .005, M(2)), .045, .004, 0, -.12);
  put(cyl(.03, .03, .07, M(4), null, 28), .07, -.01, .005);
  put(RB(.06, .06, .06, .006, M(6)), .06, .006, -.004, .3);
  put(RB(.12, .04, .06, .005, M(5)), .04, -.006, .002, .55);
  put(RB(.06, .06, .06, .006, M(1)), .06, .01, 0, .2);
  put(RB(.06, .06, .06, .006, M(3)), .06, .002, .004, -.25);
  put(RB(.06, .06, .06, .006, M(4)), .06, -.004, 0, .1);
  const tri = new THREE.Shape(); tri.moveTo(-.035, 0); tri.lineTo(.035, 0); tri.lineTo(0, .045); tri.closePath();
  const tg = new THREE.ExtrudeGeometry(tri, {depth: .055, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2}); tg.translate(0, -.0225, -.0275);
  put(mesh(tg, M(1)), .045, 0, 0, .1);
  g.add(spot('topSpot', 0, y, 0));
  return g;
}

/** **pro/kneeBrake** — a robot knee's spring-applied, power-released safety brake, CUT AWAY (one quarter removed so the inside reads). Real size Ø 9 cm × 7 cm — scale it up (×8–12) for the big zoom.
 * Axis = x (same as the humanoid knee motors). Origin = axis centre of the flange face. The removed quarter faces +z/+y (toward a camera in front and above).
 * Parts along +x: 'flange' (fixed plate, alloy) · **'disc'** (friction disc on the splined shaft — turns with the joint; brown linings both sides, radial marks so spin reads) ·
 * **'armature'** (steel pressure plate; slides along x) · 'magnetBody' (dark steel cup) holding **'coil'** (copper winding ring, own material — fx tints it light blue when powered) and
 * **'spring'** (group of 6 compression springs spring0..5, each scaled along x by fx so they stretch/compress with the armature) · 'shaft' (through the middle, spins with 'disc') · 'field' (light-blue magnetic loops, hidden; fx shows them when powered).
 * Use fx-ep032.js brake(b).set(power 0..1, t): powered → coil pulls the armature back (gap opens, springs compress, disc spins free); power off → springs push the armature onto the disc → disc clamped, stops. */
export function kneeBrake() {
  const root = grp('kneeBrake'), g = grp('axisY'); g.rotation.z = -Math.PI / 2; root.add(g);   // build along local +y, turned so +y → world +x
  const P0 = 0, PL = Math.PI * 1.5;
  const cut = (prof, m, name, capM) => { // prof = closed list of [r, y]; lathe 270° + two flat cut caps
    const o = grp(name); const pts = prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y));
    const lg = new THREE.LatheGeometry(pts, 72, P0, PL); const lm = mesh(lg, m); lm.material = m.clone(); lm.material.side = THREE.DoubleSide; lm.material.userData.real = true; o.add(lm);
    const sh = new THREE.Shape(); prof.forEach(([r, y], i) => i ? sh.lineTo(r, y) : sh.moveTo(r, y)); sh.closePath();
    for (const a of [P0, P0 + PL]) { const cg = new THREE.ShapeGeometry(sh); const c = mesh(cg, capM || m); c.material = (capM || m).clone(); c.material.side = THREE.DoubleSide; c.material.userData.real = true; c.rotation.y = a - Math.PI / 2; o.add(c); }
    return o; };
  const A = R(0xc4c8ce, .38, .35), Acut = R(0xe6e8eb, .55, .15), Dk = R(0x6b717b, .5, .3), Dcut = R(0x9aa0aa, .55, .15), Lin = R(0x7a4a2e, .9), St = R(0xa9b0ba, .4, .35), Cu = R(0xc07a40, .4, .35), Cu2 = R(0xa0602e, .55, .2);   // low metalness: reads as metal in the dark studio without going black
  Cu.userData.base = 0xb8743d;
  // fixed flange plate
  g.add(cut([[.012, 0], [.046, 0], [.046, .006], [.012, .006]], A, 'flange', Acut));
  // friction disc (rotor): steel core + linings + splined hub
  const disc = grp('disc'); g.add(disc);
  disc.add(cut([[.011, .0075], [.042, .0075], [.042, .0145], [.011, .0145]], St, 'discCore', Acut));
  disc.add(cut([[.024, .0068], [.042, .0068], [.042, .0078], [.024, .0078]], Lin, 'liningA', Lin), cut([[.024, .0142], [.042, .0142], [.042, .0152], [.024, .0152]], Lin, 'liningB', Lin));
  // armature plate (slides) — origin at its rest (clamped) position
  const arm = grp('armature'); g.add(arm); arm.add(cut([[.013, .0155], [.045, .0155], [.045, .0215], [.013, .0215]], St, 'armaturePlate', Acut));
  // magnet body: cup with a coil groove (inner) and spring pockets (outer pitch circle)
  const body = grp('magnetBody'); g.add(body);
  body.add(cut([[.012, .026], [.016, .026], [.016, .055], [.0325, .055], [.0325, .026], [.0345, .026], [.0345, .055], [.045, .055], [.045, .026], [.047, .026], [.047, .062], [.012, .062]], Dk, 'bodyBack', Dcut));   // cup: hub · coil pocket · separator wall · spring channel · outer wall
  // groove look: a slim dark recess ring in front of the coil (coil sits in it)
  const coil = grp('coil'); g.add(coil);
  const cprof = [[.017, .0265]]; for (let k = 0; k <= 12; k++) cprof.push([.031 + (k % 2) * .0012, .0265 + k * .0024]); cprof.push([.017, .0265 + 12 * .0024]);
  const cm = Cu; coil.add(cut(cprof, cm, 'coilWinding', Cu2));
  coil.add(cut([[.0165, .0258], [.0175, .0258], [.0175, .0565], [.0165, .0565]], R(0x222428, .6), 'coilBobbin'));
  // springs between the body and the armature on the outer pitch circle (r .039); cut quarter removed
  const spr = grp('spring'); g.add(spr);
  for (let k = 0, n = 0; k < 8; k++) { const a = P0 + k / 8 * Math.PI * 2; if (a > P0 + PL + .01) continue;   // springs at 0 and 270° sit right in the cut planes (half shown in the open quarter)
    const s = grp('spring' + n++); at(s, Math.sin(a) * .0397, .055, Math.cos(a) * .0397); spr.add(s);   // origin at the bottom of the spring channel, grows toward −y (onto the armature)
    const pts = []; const turns = 9, L = .0335; for (let i = 0; i <= turns * 24; i++) { const u = i / (turns * 24), th = u * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(th) * .0045, -u * L, Math.sin(th) * .0045)); }
    s.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, .0011, 8), R(0xd7dce2, .35, .4), 'coilSpring'));
    s.userData.L = L; }
  // shaft (spins with the disc)
  const shaft = grp('shaft'); g.add(shaft); shaft.add(cut([[0, -.02], [.0105, -.02], [.0105, .075], [0, .075]], A, 'shaftBody', Acut));
  for (let k = 0; k < 10; k++) { const a = P0 + k / 10 * PL; shaft.add(at(B(.0025, .012, .0025, Dk), Math.sin(a) * .0108, .011, Math.cos(a) * .0108, 0, a, 0)); }   // splines
  // magnetic field loops (hidden) around the coil cross-section in the cut planes
  const field = grp('field'); g.add(field); const fm = R(0x8ea6ff, .45, 0, {emissive: 0x8ea6ff, emissiveIntensity: .35});
  for (const a of [P0 + .02, P0 + PL - .02]) for (const s of [1, 1.35, 1.7]) { const cx = .025, cy = .035, rx = .012 * s, ry = .016 * s;
    const pts = []; for (let i = 0; i <= 64; i++) { const th = i / 64 * Math.PI * 2; pts.push([cx + Math.cos(th) * rx, cy + Math.sin(th) * ry]); }
    const loop = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), true), 96, .0006, 6, true), fm, 'fieldLoop'); loop.rotation.y = a - Math.PI / 2; field.add(loop); }
  root.add(spot('brakeSpot', .04, .06, .06));
  return root;
}

/** **buildings/playroom32** — an Israeli kids' playroom at dusk, 5.2 × 4.4 m, 2.7 m high, corner cutaway (back wall + left wall; front/right open for the camera). Front = +z.
 * Oak floor, sage-green back wall with an aluminium sliding window + half-down tris shutter and a painted dusk view of Israeli blocks; white left wall with kids' drawings + a book ledge.
 * Teal/mustard/terracotta rug, a low birch cube shelf with fabric bins + toys (left wall), a beanbag, a floor lamp ('lampBulb' — add a warm PointLight there), a toy truck, ball, a plush bear,
 * the robot's corner **charging dock** ('dock': floor pad with 'contacts' + wall column with **'dockLight'** status bar (own material — set its colour) and 'dockScreen' (→ st.screen)) and a low birch **bench** with a cushion.
 * Spots: **'childSpot'** (on the rug, child kneels here facing −z), **'robotSpot'** (behind/over the child, faces +z), 'towerSpot' (for everyday/blockTower), **'dockSpot'** (robot stands on the pad, faces +z),
 * **'benchSpot'** (seat centre, seat top y .40 — sit the robot here, facing +z), 'windowSpot' (window centre, Biti flies in from here), **'doorEye'** (camera position for frame 0: doorway eye level 1.6 m), 'lampSpot'. */
export function playroom32() {
  const g = grp('playroom32'), W = 5.2, D = 4.4, H = 2.7, T = .14;
  const fm = R(0xffffff, .62, 0, {map: oakTex()}); g.add(B(W, .02, D, fm, 0, -.006, 0, 'floor'));   // top at +4 mm (clears the studio ground plane — no z-fighting)
  // back wall with a window opening (x −.5, 1.7 wide, sill .85, 1.25 high)
  const wb = grp('wallBack'); g.add(wb); const wx = -.5, ww = 1.7, wy = .85, wh = 1.25, z0 = -D / 2 - T / 2;
  const left = wx - ww / 2 + W / 2, right = W / 2 - (wx + ww / 2);
  wb.add(B(left, H, T, K.wallG, -W / 2 + left / 2, H / 2, z0), B(right, H, T, K.wallG, W / 2 - right / 2, H / 2, z0));
  wb.add(B(ww, wy, T, K.wallG, wx, wy / 2, z0), B(ww, H - wy - wh, T, K.wallG, wx, H - (H - wy - wh) / 2, z0));
  wb.add(B(W, .08, .015, K.skirt, 0, .04, -D / 2 + .008));
  const win = grp('window'); at(win, wx, wy, z0); wb.add(win);
  const fr = (w, h, x, y, z = 0) => win.add(B(w, h, .07, K.alu, x, y, z));
  fr(ww, .05, 0, .025); fr(ww, .05, 0, wh - .025); fr(.05, wh, -ww / 2 + .025, wh / 2); fr(.05, wh, ww / 2 - .025, wh / 2); fr(.04, wh, -.02, wh / 2, .02);      // frame + sliding sash meeting rail
  win.add(B(ww / 2, wh - .1, .01, K.glass, -ww / 4, wh / 2, -.015), B(ww / 2, wh - .1, .01, K.glass, ww / 4, wh / 2, .02));
  win.add(B(ww + .14, .04, .26, K.white, 0, -.02, .1, 'sill'));
  const sh = grp('shutter'); at(sh, 0, wh, -.05); win.add(sh); const slats = 11;    // tris (roller shutter) half down
  for (let i = 0; i < slats; i++) sh.add(B(ww - .08, .042, .012, K.shutter, 0, -.025 - i * .045, 0));
  win.add(B(ww + .1, .2, .24, K.shutBox, 0, wh + .1, .04, 'shutterBox'));
  win.add(B(.012, .5, .012, K.aluD, ww / 2 - .08, wh - .35, .1, 'strap'));
  const sky = mesh(new THREE.PlaneGeometry(3.4, 2.4), R(0xffffff, 1, 0, {map: duskTex(), emissive: 0xffffff, emissiveMap: duskTex(), emissiveIntensity: .55}), 'duskView'); at(sky, 0, .55, -1.3); win.add(sky);
  // left wall (white) with drawings + a book ledge
  const wl = grp('wallLeft'); g.add(wl); wl.add(B(T, H, D + T, K.wallW, -W / 2 - T / 2, H / 2, -T / 2));
  wl.add(B(.015, .08, D, K.skirt, -W / 2 + .008, .04, 0));
  for (const [z, y, s] of [[-.9, 1.62, 1], [-.25, 1.48, 0]]) { const f = grp('drawing'); at(f, -W / 2 + .012, y, z, 0, Math.PI / 2, 0); wl.add(f);
    f.add(B(.46, .36, .02, K.birch, 0, 0, 0)); f.add(at(mesh(new THREE.PlaneGeometry(.4, .3), R(0xffffff, .9, 0, {map: drawing(s)})), 0, 0, .011)); }
  const ledge = grp('ledge'); at(ledge, -W / 2 + .06, 1.15, .65); wl.add(ledge); ledge.add(B(.1, .025, .9, K.birch, 0, 0, 0), B(.012, .06, .9, K.birch, .045, .03, 0));
  for (let i = 0; i < 5; i++) { const bk = B(.012, .24, .17, [K.mustard, K.teal, K.terra, K.navy, K.cream][i], .02 - i * .002, .13, -.32 + i * .16); bk.rotation.x = -.12; bk.rotation.y = Math.PI / 2 * 0; ledge.add(bk); }
  // rug
  const rug = RB(2.5, .014, 1.75, .006, R(0xffffff, 1, 0, {map: rugTex()}), .2, .007, .35, 'rug'); g.add(rug);
  // low cube shelf (2 × 4 cubbies) on the left wall, bins + toys
  const sf = grp('toyShelf'); at(sf, -W / 2 + .19, 0, .2, 0, Math.PI / 2, 0); g.add(sf); const SW = 1.36, SH = .7, SD = .34, tt = .02;
  sf.add(B(SW, tt, SD, K.birch, 0, SH - tt / 2, 0), B(SW, tt, SD, K.birch, 0, .05, 0), B(SW, tt, SD, K.birch, 0, .375, 0), B(SW, SH - .04, .01, K.birchD, 0, (SH + .04) / 2, -SD / 2 + .005));
  for (let i = 0; i <= 4; i++) sf.add(B(tt, SH - .04, SD, K.birch, -SW / 2 + tt / 2 + i * (SW - tt) / 4, (SH + .04) / 2, 0));
  sf.add(B(SW, .04, SD - .04, K.birchD, 0, .02, 0));
  const binC = [K.teal, K.mustard, K.terra, K.cream, K.navy, K.teal];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { if (i === 2 && j === 1) continue; const cx = -SW / 2 + (i + .5) * SW / 4; const y0 = j ? .385 : .06;
    if ((i + j) % 3 === 2) { sf.add(RB(.24, .02, .22, .01, K.birch, cx, y0 + .01, 0)); for (let k = 0; k < 3; k++) sf.add(RB(.06, .06, .06, .006, blockMats[k + i], cx - .07 + k * .07, y0 + .05, .02)); continue; }
    sf.add(RB(.29, .25, .29, .03, binC[(i + j * 2) % binC.length], cx, y0 + .135, .01, 'bin')); sf.add(B(.08, .02, .005, K.cream, cx, y0 + .22, .157)); }
  // toys on top: plush bear + truck
  const bear = grp('plushBear'); at(bear, -.4, SH, 0); sf.add(bear); const pb = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 20, 14), K.plush); m.scale.set(sx, sy, sz); bear.add(at(m, x, y, z)); };
  pb(.08, 0, .08, 0, 1, 1.1, .85); pb(.06, 0, .2, .01); pb(.022, -.045, .25, 0); pb(.022, .045, .25, 0); pb(.025, 0, .185, .055, 1, .8, .7); pb(.03, -.07, .03, .06, 1, .9, 1.4); pb(.03, .07, .03, .06, 1, .9, 1.4); pb(.025, -.085, .11, .02, 1, 1.5, 1); pb(.025, .085, .11, .02, 1, 1.5, 1);
  bear.add(at(mesh(new THREE.SphereGeometry(.007, 8, 6), K.rubber), -.02, .21, .055), at(mesh(new THREE.SphereGeometry(.007, 8, 6), K.rubber), .02, .21, .055));
  g.add(toyTruck(.9, 0, 1.25, -.5), toyTruck(-1.7, SH, .95, Math.PI / 2 + .3, .8));
  const ball = mesh(new THREE.SphereGeometry(.1, 32, 20), K.ball, 'ball'); at(ball, 1.55, .1, .95); g.add(ball);
  const stripe = mesh(new THREE.TorusGeometry(.1, .008, 8, 40), K.white); at(stripe, 1.55, .1, .95, .5, .3); g.add(stripe);
  // beanbag (soft) near the window
  const bb = mesh(new THREE.SphereGeometry(.42, 32, 20), R(0x6a7d8e, .98), 'beanbag'); bb.scale.set(1, .55, 1); at(bb, -1.55, .2, -1.45); g.add(bb);
  const bbt = mesh(new THREE.SphereGeometry(.3, 24, 16), R(0x6a7d8e, .98)); bbt.scale.set(1, .5, .7); at(bbt, -1.6, .38, -1.65, -.3); g.add(bbt);
  // floor lamp (back-left corner)
  const lp = grp('lamp'); at(lp, -2.25, 0, -1.8); g.add(lp); lp.add(at(cyl(.14, .16, .025, K.graph), 0, .012, 0), at(cyl(.012, .012, 1.45, K.graph), 0, .74, 0));
  lp.add(at(mesh(new THREE.CylinderGeometry(.17, .22, .26, 40, 1, true), Object.assign(K.shade.clone(), {side: THREE.DoubleSide}), 'lampShade'), 0, 1.5, 0)); lp.children.at(-1).material.userData.real = true;
  lp.add(at(mesh(new THREE.SphereGeometry(.05, 16, 10), K.lampW, 'lampBulb'), 0, 1.47, 0)); g.add(spot('lampSpot', -2.25, 1.47, -1.8));
  // charging dock (back-right corner): floor pad + wall column
  const dk = grp('dock'); at(dk, 1.85, 0, -1.9); g.add(dk);
  dk.add(RB(.72, .025, .62, .012, K.rubber, 0, .0125, .26, 'dockPad'));
  const ct = grp('contacts'); dk.add(ct); for (const s of [-1, 1]) ct.add(RB(.13, .006, .3, .003, K.contact, s * .12, .028, .3));
  for (const s of [-1, 1]) dk.add(RB(.2, .004, .26, .004, R(0x3e4148, .8), s * .12, .026, .3));    // foot outlines
  dk.add(RB(.3, 1.15, .12, .04, K.dock, 0, .575, -.02, 'dockColumn'));
  const dl = R(0x8ea6ff, .45, 0, {emissive: 0x8ea6ff, emissiveIntensity: .25}); dk.add(RB(.04, .5, .01, .005, dl, 0, .72, .045, 'dockLight'));
  const ds = mesh(new THREE.PlaneGeometry(.2, .12), R(0x14161c, .35), 'dockScreen'); ds.userData.aspect = .2 / .12; at(ds, 0, 1.03, .042); dk.add(ds);
  dk.add(B(.02, .02, .5, K.graph, 0, .02, -.05, 'cable'));
  // low bench beside the dock (back wall, right of the window)
  const bn = grp('bench'); at(bn, .85, 0, -1.95); g.add(bn); const BW = 1.25, BH = .36, BD = .42;
  bn.add(RB(BW, .04, BD, .012, K.birch, 0, BH - .02, 0)); for (const s of [-1, 1]) bn.add(RB(.04, BH - .04, BD - .04, .01, K.birch, s * (BW / 2 - .06), (BH - .04) / 2, 0));
  bn.add(RB(BW - .14, .02, .02, .006, K.birchD, 0, .12, -BD / 2 + .04));
  bn.add(RB(BW - .06, .05, BD - .04, .025, K.cushion, 0, BH + .025, 0, 'benchCushion'));
  bn.add(RB(.3, .18, .3, .05, K.mustard, -.38, BH + .14, -.04, 'pillow')); bn.children.at(-1).rotation.set(-.25, .2, .1);
  // a few loose blocks on the rug
  for (const [x, z, r, c] of [[.85, .7, .4, 3], [.95, .85, 1.1, 4], [-.35, .9, .2, 1], [.7, .45, .7, 0]]) { const b = toyBlock(c); at(b, x, .014, z, 0, r, 0); g.add(b); }
  // spots
  g.add(spot('childSpot', .25, .014, .55, Math.PI), spot('robotSpot', .1, .014, -.35), spot('towerSpot', .6, .014, .55), spot('dockSpot', 1.85, .028, -1.6),
    spot('benchSpot', .85, .41, -1.92), spot('windowSpot', wx, wy + wh / 2, -D / 2 + .3), spot('doorEye', 1.9, 1.6, 2.9));
  return g;
}
function toyTruck(x, y, z, ry, s = 1) { const g = grp('toyTruck'); at(g, x, y, z, 0, ry, 0); g.scale.setScalar(s);
  g.add(RB(.26, .07, .12, .015, K.mustard, -.03, .06, 0), RB(.09, .09, .11, .015, K.red, .13, .075, 0), RB(.03, .04, .1, .005, R(0x2a3440, .2), .17, .095, 0));
  for (const [wx, wz] of [[-.09, .065], [-.09, -.065], [.12, .065], [.12, -.065]]) g.add(at(cyl(.032, .032, .025, K.rubber, null, 20), wx, .032, wz, Math.PI / 2));
  return g; }

export const KITX = { 'buildings/playroom32': playroom32, 'everyday/blockTower': blockTower, 'everyday/toyBlock': () => toyBlock(1), 'pro/kneeBrake': kneeBrake };
