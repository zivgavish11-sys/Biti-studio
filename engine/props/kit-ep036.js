// Media pro 2026-12-02 — ep036-gate kit: an Israeli apartment building behind an ELECTRIC SWING GATE (Jerusalem-stone fence + pillars, steel picket leaf, linear ram motor,
// photocell posts, rubber safety edge, hinge-side gap that NARROWS as the gate opens), a sliding-gate variant, and a school kid with a school bag.
// NOT buildings/aptEntrance: stone-clad block (no pilotis), front garden + driveway, bougainvillea on the fence, red-white kerb at the driveway.
// Generic, no brand/logo, our own work → CC0. Real metres, y-up, street = +z, property = −z. REAL colours (userData.real). No glow (lamps = low matte emissive).
// Export: PORT=8793 python3 tools/make_props.py gateEntrance  ·  slidingGate  ·  mannequin-schoolkid
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {childMannequin} from './kit.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);

// ---- textures (small canvases, shared images) ----
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let TX = null;
function tex() { if (TX) return TX; const r = rnd(7);
  // Jerusalem stone: 4 courses × 4 blocks per 1.6 × 1.0 m tile, warm cream, each block a slightly different tone, light chisel speckle, recessed joints
  const stone = cv(512, 320, (x, W, H) => { x.fillStyle = '#b9ab90'; x.fillRect(0, 0, W, H); const ch = H / 4;
    for (let j = 0; j < 4; j++) { const off = (j % 2) * W / 8; for (let i = -1; i < 5; i++) { const bw = W / 4, x0 = i * bw + off; const l = 70 + r() * 9, hu = 36 + r() * 7;
      x.fillStyle = `hsl(${hu},${34 + r() * 12}%,${l}%)`; x.fillRect(x0 + 3, j * ch + 3, bw - 6, ch - 6);
      for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(${r() < .5 ? '120,100,70' : '255,250,235'},${.08 + r() * .12})`; x.fillRect(x0 + 3 + r() * (bw - 8), j * ch + 3 + r() * (ch - 8), 2 + r() * 3, 1 + r() * 2); } } } });
  // interlocking pavers (driveway, grey + a red band) and sidewalk squares
  const pav = cv(256, 256, (x, W) => { x.fillStyle = '#7d7a75'; x.fillRect(0, 0, W, W); const n = 8, s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const l = 46 + r() * 8; x.fillStyle = `hsl(28,7%,${l}%)`;
    if ((i + j) % 2) x.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s * 2 - 3 > s - 3 ? s - 3 : s - 3); else x.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); } });
  const walk = cv(256, 256, (x, W) => { x.fillStyle = '#6e6a64'; x.fillRect(0, 0, W, W); const n = 4, s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const l = 52 + r() * 6; x.fillStyle = `hsl(32,7%,${l}%)`; x.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
    for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(${r() < .5 ? '40,38,35' : '200,195,188'},.15)`; x.fillRect(i * s + r() * s, j * s + r() * s, 1.5, 1.5); } } });
  const asph = cv(256, 256, (x, W) => { x.fillStyle = '#4a4c50'; x.fillRect(0, 0, W, W); for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${r() < .5 ? '20,20,22' : '140,140,140'},${.15 + r() * .2})`; x.fillRect(r() * W, r() * W, 1.5, 1.5); } });
  const grass = cv(256, 256, (x, W) => { x.fillStyle = '#4e6b35'; x.fillRect(0, 0, W, W); for (let k = 0; k < 2500; k++) { x.fillStyle = `hsla(${85 + r() * 25},${35 + r() * 20}%,${28 + r() * 18}%,.6)`; x.fillRect(r() * W, r() * W, 1.5, 4); } });
  return TX = {stone, pav, walk, asph, grass}; }
let MT = null;
function mats() { if (MT) return MT; const T = tex();
  return MT = { stone: R(0xffffff, .85, 0, {map: T.stone}), stoneCap: R(0xd9cbae, .7), pav: R(0xffffff, .85, 0, {map: T.pav}), walk: R(0xffffff, .85, 0, {map: T.walk}), asph: R(0xffffff, .92, 0, {map: T.asph}),
    grass: R(0xffffff, .95, 0, {map: T.grass}), soil: R(0x5b4632, 1), plaster: R(0xefebe3, .9), plasterD: R(0xd8d1c4, .9),
    steel: R(0x33363b, .45, .55), steelL: R(0x4a4e55, .45, .55), galv: R(0xa9adb1, .4, .7), alu: R(0xc4c8cc, .3, .8), aluD: R(0x3a3d42, .35, .6),
    rubber: R(0x141517, .9), rubberStripe: R(0xd8b13a, .7), glass: R(0x2f3a44, .1, .4), glassL: R(0x9fb7c3, .05, .1, {transparent: true, opacity: .3, depthWrite: false}),
    shutter: R(0xd9d5cc, .6, .1), white: R(0xf4f3ef, .45), black: R(0x18191c, .5, .2), lens: R(0x1d2530, .15, .3), lampAmb: R(0xe8962e, .5, 0, {emissive: 0xc86a10, emissiveIntensity: .25}),
    redK: R(0xb3322b, .7), whiteK: R(0xeeeeea, .7), line: R(0xeeeeea, .7), green: R(0x4f6b3e, .8), green2: R(0x3e5a33, .8), bouga: R(0xc2307a, .8), bouga2: R(0xa82466, .8),
    trunk: R(0x6b5a48, .9), wood: R(0x8a6a4a, .6), dark: R(0x222428, .5, .3), screen: R(0x1a1d22, .3, .2), btn: R(0xc9ccd0, .3, .8), lampPole: R(0x5c6066, .5, .6),
    door: R(0x2e3136, .35, .5), sign: R(0xf2f2ee, .4), ac: R(0xf1f1ee, .4), tank: R(0xe9e9e6, .45), solar: R(0x1f2a3a, .2, .5) }; }
// box with world-scaled UVs (texture tile = tile metres), for stone / pavers
function TB(w, h, d, m, x, y, z, name, tile = [1.6, 1.0]) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, [tu, tv] = tile;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, uv.getY(i) * dims[f][1] / tv); }
  return at(mesh(g, m, name), x, y, z); }
const bush = (m, s = 1, x = 0, y = 0, z = 0) => { const g = grp('bush'); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.IcosahedronGeometry(.32 * s, 1), m); b.scale.set(1, .8, 1); at(b, x + Math.cos(i * 1.3) * .25 * s, y + .25 * s + (i % 2) * .12 * s, z + Math.sin(i * 1.3) * .2 * s); g.add(b); } return g; };

// ---- the swing gate (shared by the entrance) ----
// Hinge geometry (the twist): the pivot is 16 cm in from the hinge pillar face and the leaf spine sits 12 cm on the STREET side of the pivot →
// closed: gap pillar↔spine = 160 mm; open 25° → ~110 mm; open 70° → ~50 mm (it NARROWS while the gate opens; HSE case). Use fx-ep036 gapMeter().
export const GATE = { W: 3.86, H: 1.75, PIV: [-1.84, .12], OFF: -.12, FACE: -2.0, OPEN: 1.25 };
function swingLeaf(K) {
  const L = grp('leaf'), W = GATE.W, H = GATE.H, y0 = .08, z = GATE.OFF;
  L.add(B(.06, H, .06, K.steel, .03, y0 + H / 2, z, 'spine'));                       // hinge-side post (spine)
  L.add(B(.06, H, .06, K.steel, W - .03, y0 + H / 2, z, 'nose'));                     // leading post
  for (const yy of [y0 + .03, y0 + H - .03, y0 + H * .72]) L.add(B(W, .05, .05, K.steel, W / 2, yy, z));
  for (let x = .16; x < W - .08; x += .11) L.add(B(.022, H - .06, .022, K.steelL, x, y0 + H / 2, z));
  L.add(B(W - .1, .006, .004, K.steel, W / 2, y0 + H * .72 + .05, z + .03));
  for (const yy of [.38, 1.45]) { L.add(B(.1, .06, .1, K.galv, .0, yy, z + .03), cyl(.018, .018, .16, K.galv, 'hingePin', 12)); L.children[L.children.length - 1].position.set(0, yy, 0);
    L.add(B(.16, .03, .03, K.galv, 0, yy, z / 2)); L.children[L.children.length - 1].rotation.y = Math.PI / 2; }   // offset hinge straps pivot → spine
  // rubber safety edge on the leading edge (full height, black profile + a thin yellow line = the sensor strip)
  const se = grp('safetyEdge'); at(se, W + .025, y0 + H / 2, z); L.add(se);
  se.add(RB(.05, H - .04, .07, .02, K.rubber, 0, 0, 0, 'edgeRubber'), B(.004, H - .1, .012, K.rubberStripe, .026, 0, 0, 'edgeLine'));
  // support wheel under the nose + ram bracket (property side) + spots
  L.add(at(cyl(.07, .07, .04, K.rubber, 'wheel', 20), W - .25, .07, z, 0, 0, Math.PI / 2), B(.06, .12, .06, K.steel, W - .25, .13, z));
  L.add(B(.1, .1, .1, K.galv, .8, .95, z - .07, 'ramMount'));
  L.add(spot('ramBracket', .8, .95, z - .12), spot('spineEdge', 0, 1.0, z), spot('edgeSpot', W + .06, 1.0, z));
  return L;
}
function photocellPost(name, K, ry) { const p = grp(name); p.rotation.y = ry;
  p.add(RB(.09, 1.0, .09, .01, K.alu, 0, .5, 0, 'post'), B(.16, .03, .16, K.galv, 0, .015, 0));
  const h = grp('cellHead' + name.slice(-1)); at(h, 0, .5, 0); p.add(h);                    // slide .position.y (beam height) — default 0.5 m
  h.add(RB(.07, .11, .06, .01, K.dark, 0, 0, .045, 'cellBox'), at(cyl(.016, .016, .01, K.lens, 'lens', 16), 0, .015, .077, Math.PI / 2), spot('beamOut', 0, .015, .085));
  return p; }

/** **buildings/gateEntrance** — Israeli 4-floor apartment block clad in Jerusalem stone, set back behind a front garden; stone fence (0.75 m wall + steel pickets to 1.65 m) with a 4 m DRIVEWAY
 * opening closed by an electric SWING GATE (one 3.86 m steel picket leaf, opens INTO the property), a small pedestrian gate, bougainvillea, street tree, red-white kerb, road. ~26 × 30 m, origin = ground at the
 * centre of the gate opening on the fence line; street = +z. Nodes:
 *  'pillarHinge' (x −2.25) / 'pillarLatch' (x +2.25) stone pillars 0.5 × 1.95 m (+ 'lamp' amber warning lamp on the latch pillar, low emissive) ·
 *  **'leaf'** (pivot = hinge axis, x −1.84 z .12; open = .rotation.y + up to GATE.OPEN 1.25 rad, inward/−z) with 'spine', 'nose', pickets, **'safetyEdge'** (black rubber + yellow strip on the leading edge; squash .scale.x .5 when pressed), 'wheel',
 *    spots 'spineEdge' (hinge gap, street-side edge of the spine), 'edgeSpot' (leading edge), 'ramBracket' ·
 *  **'motorArm'** (linear ram on the hinge-side fence, pivot spot 'ramPivot'; children 'ramBody' (fixed 0.62 m) + 'ramRod' (.scale.z = stroke); aim it each frame with fx-ep036 gateRig()) ·
 *  **'cellA'** / **'cellB'** photocell posts (street side, x ∓2.12 z +.45), heads 'cellHeadA/B' (.position.y = beam height, default .5), lens spots **'beamA'/'beamB'** (= 'beamOut' inside each head; fx beam() draws the dashed beam) ·
 *  'intercom' on the latch pillar street face ('intercomScreen' st.screen aspect .75, 'callBtn0..3') · **'exitButton'** on the hinge pillar, PROPERTY side, right next to the gap (the HSE case: a child reached through the gap to press it) ·
 *  'pedGate' (1 m pedestrian gate at x +3.3, own 'pedLeaf' hinge) · 'building' (stone block, 'lobbyDoor', 'shutter{i}', balconies with glass rails, 'acUnit{i}', roof 'solar{i}') · 'driveway' pavers, 'garden', 'bouga*' bougainvillea, 'tree', 'streetLamp', 'kerb', 'road'.
 * Spots: **childSpot** (in the opening, 1 m from the latch), **carSpot** (car on the road apron facing −z), **eyeSpot** (frame0: street, 1.6 m, looking at the gate), **wideSpot**, **gapSpot** (hinge gap, 1 m high), **cellSpot** (mid beam), lobbySpot. */
export function gateEntrance() {
  const K = mats(), g = grp('gateEntrance');
  // street: road, kerb (red-white at the driveway mouth), sidewalk, tree, lamp
  g.add(TB(40, .06, 8, K.asph, 0, -.17, 11, 'road', [3, 3]));
  for (let x = -19.5; x < 19.5; x += 3) g.add(B(1.6, .012, .12, K.line, x, -.135, 11));
  const kb = grp('kerb'); g.add(kb); for (let i = 0; i < 40; i++) { const x = -19.5 + i, red = Math.abs(x) < 4.5 && i % 2; kb.add(B(.99, .2, .16, red ? K.redK : (Math.abs(x) < 4.5 ? K.whiteK : K.plasterD), x, -.1, 6.92)); }
  g.add(TB(40, .16, 6.8, K.walk, 0, -.08, 3.55, 'sidewalk', [1.2, 1.2]));
  g.add(TB(4.4, .17, 3, K.pav, 0, -.075, 5.4, 'apron', [1, 1]));                      // lowered driveway apron
  const tr = grp('tree'); at(tr, -7.5, 0, 5.2); g.add(tr); tr.add(B(1.2, .02, 1.2, K.soil, 0, .01, 0), at(cyl(.13, .18, 3.2, K.trunk, 'trunk', 10), 0, 1.6, 0));
  for (let i = 0; i < 9; i++) { const c = mesh(new THREE.IcosahedronGeometry(1.1 + (i % 3) * .25, 1), i % 2 ? K.green : K.green2); at(c, Math.cos(i * 2.1) * 1.3, 3.6 + (i % 3) * .5, Math.sin(i * 2.1) * 1.1); tr.add(c); }
  const lp = grp('streetLamp'); at(lp, 7.8, 0, 6.4); g.add(lp); lp.add(at(cyl(.06, .08, 6, K.lampPole, 'pole', 12), 0, 3, 0), B(.06, .06, 1.3, K.lampPole, 0, 5.95, -.6), RB(.5, .1, .25, .03, K.lampPole, 0, 5.9, -1.25, 'head'));
  // property ground: garden (grass), driveway pavers, path to the lobby
  g.add(TB(30, .1, 14, K.grass, 0, -.05, -7, 'garden', [2, 2]));
  g.add(TB(4.2, .12, 10, K.pav, 0, -.04, -5, 'driveway', [1, 1]));
  g.add(TB(1.4, .12, 6, K.walk, 3.3, -.04, -3, 'path', [1.2, 1.2]));
  // fence line z = 0: hinge pillar −2.25, latch pillar +2.25; walls + pickets to x ±13; pedestrian gate at x 3.3
  const fence = grp('fence'); g.add(fence);
  const wall = (x0, x1) => { const w = x1 - x0, cx = (x0 + x1) / 2; fence.add(TB(w, .75, .3, K.stone, cx, .375, 0, null, [1.6, 1.0]), B(w + .04, .06, .36, K.stoneCap, cx, .78, 0));
    for (let x = x0 + .07; x < x1 - .04; x += .12) fence.add(B(.02, .85, .02, K.steelL, x, 1.23, 0)); fence.add(B(w, .04, .04, K.steel, cx, 1.64, 0), B(w, .03, .03, K.steel, cx, .86, 0)); };
  wall(-13, -2.5); wall(2.5, 2.8); wall(3.85, 13);
  const pil = (name, x) => { const p = grp(name); at(p, x, 0, 0); fence.add(p); p.add(TB(.5, 1.9, .5, K.stone, 0, .95, 0, 'stone', [1.6, 1.0]), B(.58, .07, .58, K.stoneCap, 0, 1.935, 0)); return p; };
  const ph = pil('pillarHinge', -2.25), pl = pil('pillarLatch', 2.25); pil('pillarPed', 3.9).scale.set(.6, 1, .6);
  pl.add(at(cyl(.07, .08, .14, K.lampAmb, 'lamp', 20), 0, 2.04, 0), at(cyl(.08, .08, .02, K.dark, null, 20), 0, 1.98, 0));
  // intercom (street face of the latch pillar) + exit button (property side of the hinge pillar, beside the gap)
  const ic = grp('intercom'); at(ic, 0, 1.25, .255); pl.add(ic); ic.add(RB(.16, .3, .03, .01, K.alu, 0, 0, 0, 'icBody'));
  const sc = mesh(new THREE.PlaneGeometry(.09, .12), K.screen, 'intercomScreen'); sc.userData.aspect = .75; sc.castShadow = false; at(sc, 0, .06, .016); ic.add(sc);
  for (let i = 0; i < 4; i++) ic.add(at(cyl(.009, .009, .008, K.btn, 'callBtn' + i, 14), -.045 + i * .03, -.08, .017, Math.PI / 2)); ic.add(at(cyl(.025, .025, .004, K.black, 'speaker', 20), 0, -.115, .016, Math.PI / 2));
  const eb = grp('exitButton'); at(eb, .2, 1.15, -.255); ph.add(eb); eb.add(RB(.08, .08, .03, .01, K.white, 0, 0, -.015), at(cyl(.022, .022, .015, R(0x3f8a4f, .5), 'exitBtnFace', 18), 0, 0, -.035, Math.PI / 2));
  // pedestrian gate (closed)
  const pg = grp('pedGate'); g.add(pg); const pLeaf = grp('pedLeaf'); at(pLeaf, 2.85, 0, 0); pg.add(pLeaf);
  pLeaf.add(B(.04, 1.6, .04, K.steel, .02, .9, 0), B(.04, 1.6, .04, K.steel, .93, .9, 0), B(.95, .04, .04, K.steel, .48, .12, 0), B(.95, .04, .04, K.steel, .48, 1.68, 0));
  for (let x = .12; x < .9; x += .11) pLeaf.add(B(.02, 1.52, .02, K.steelL, x, .9, 0)); pLeaf.add(B(.03, .12, .05, K.alu, .86, 1.05, .04, 'pedHandle'));
  // THE SWING GATE
  const leaf = swingLeaf(K); at(leaf, GATE.PIV[0], 0, GATE.PIV[1]); g.add(leaf);
  ph.add(B(.08, .05, .2, K.galv, .25 + .0, .38, .02), B(.08, .05, .2, K.galv, .25, 1.45, .02));        // hinge brackets on the pillar face
  // linear ram: pivot on a bracket on the fence wall behind the hinge pillar (property side)
  const ram = grp('motorArm'); g.add(ram); const PIV = new THREE.Vector3(-2.7, .95, -.32); ram.position.copy(PIV);
  fence.add(B(.12, .14, .2, K.galv, -2.7, .95, -.22, 'ramPost'));
  const body = grp('ramBody'); ram.add(body); body.add(at(cyl(.045, .045, .62, K.white, 'ramTube', 20), 0, 0, .31, Math.PI / 2), RB(.13, .15, .2, .03, K.white, 0, 0, .1, 'ramMotor'), at(cyl(.047, .047, .03, K.aluD, null, 20), 0, 0, .6, Math.PI / 2));
  const rod = grp('ramRod'); at(rod, 0, 0, .62); ram.add(rod); const rg = new THREE.CylinderGeometry(.015, .015, 1, 14); rg.rotateX(Math.PI / 2); rg.translate(0, 0, .5); rod.add(mesh(rg, K.galv, 'rodMesh'));
  g.add(spot('ramPivot', PIV.x, PIV.y, PIV.z));
  { const br = new THREE.Vector3(GATE.PIV[0] + .8, .95, GATE.PIV[1] + GATE.OFF - .12); ram.lookAt(br); rod.scale.z = Math.max(.05, br.distanceTo(PIV) - .62); }
  // photocells (street side, just outside the pillars, facing each other)
  const cA = photocellPost('cellA', K, Math.PI / 2), cB = photocellPost('cellB', K, -Math.PI / 2); at(cA, -2.12, 0, .45, 0, Math.PI / 2, 0); at(cB, 2.12, 0, .45, 0, -Math.PI / 2, 0); g.add(cA, cB);
  cA.getObjectByName('beamOut').name = 'beamA'; cB.getObjectByName('beamOut').name = 'beamB';
  // bougainvillea over the fence (left) + hedge (right), garden bushes
  for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry(.45 + (i % 3) * .12, 1), i % 2 ? K.bouga : K.bouga2, 'bouga' + i); b.scale.set(1.3, .75, .8); at(b, -11.8 + i * 1.15, 1.55 + (i % 2) * .25, -.15); fence.add(b);
    const lv = mesh(new THREE.IcosahedronGeometry(.42, 1), K.green2); lv.scale.set(1.3, .8, .7); at(lv, -11.4 + i * 1.15, 1.3, -.35); fence.add(lv); }
  for (let i = 0; i < 6; i++) g.add(bush(K.green, 1.1, 5 + i * 1.3, 0, -.7), bush(K.green2, 1, -12 + i * 1.6, 0, -1.2));
  // the building: Jerusalem-stone block 18 × 11 m, 4 floors × 3 m (+ ground lobby), front face z −9
  const bd = grp('building'); g.add(bd); const W = 18, D = 11, F = 3, NF = 5, zf = -9;
  bd.add(TB(W, NF * F, D, K.stone, 0, NF * F / 2, zf - D / 2, 'mass', [1.6, 1.0]));
  for (let f = 1; f < NF; f++) bd.add(B(W + .06, .08, .06, K.stoneCap, 0, f * F, zf + .03));
  let si = 0, ai = 0;
  for (let f = 0; f < NF; f++) { const y = f * F;
    for (let k = 0; k < 5; k++) { const x = -7.2 + k * 3.6; if (f === 0 && Math.abs(x) < 1) continue;
      bd.add(B(1.5, 1.45, .03, K.alu, x, y + 1.55, zf + .005), B(1.4, 1.35, .04, K.glass, x, y + 1.55, zf + .015), B(.04, 1.35, .05, K.alu, x, y + 1.55, zf + .03), B(1.5, .06, .1, K.stoneCap, x, y + .85, zf + .05), B(1.46, .22, .2, K.shutter, x, y + 2.35, zf + .1, 'shutter' + si++));
      if (f > 0 && (k === 1 || k === 3)) { bd.add(B(3.2, .14, 1.3, K.plasterD, x, y + .07, zf + .65)); bd.add(B(3.2, .95, .015, K.glassL, x, y + .62, zf + 1.28)); bd.add(B(3.2, .04, .05, K.alu, x, y + 1.1, zf + 1.28));
        for (const s of [-1, 1]) bd.add(B(.04, 1.0, .04, K.alu, x + s * 1.58, y + .6, zf + 1.28)); }
      if (f > 0 && (k === 0 || k === 4) && f % 2) bd.add(RB(.8, .55, .3, .03, K.ac, x + 1.1, y + .55, zf + .2, 'acUnit' + ai++)); } }
  // lobby: dark aluminium door + canopy + house number plate (blank, st.screen)
  bd.add(B(2.4, 2.6, .1, K.door, 0, 1.3, zf + .05, 'lobbyFrame'), B(1.0, 2.2, .04, K.glassL, -.5, 1.15, zf + .12, 'lobbyDoor'), B(1.0, 2.2, .04, K.glassL, .5, 1.15, zf + .12));
  bd.add(B(3.2, .12, 1.6, K.aluD, 0, 2.75, zf + .8, 'canopy'), B(1.4, .1, 1.2, K.stoneCap, 0, .05, zf + .6, 'step'));
  const num = mesh(new THREE.PlaneGeometry(.4, .25), K.sign, 'numberSign'); num.userData.aspect = 1.6; at(num, 1.6, 2.2, zf + .02); bd.add(num);
  // roof: parapet + solar water heaters (Israeli 'dud shemesh') + tanks
  bd.add(B(W, .5, .15, K.stoneCap, 0, NF * F + .25, zf - .07));
  for (let i = 0; i < 4; i++) { const s = grp('solar' + i); at(s, -6 + i * 3.4, NF * F, zf - 4); bd.add(s); s.add(at(B(1.0, .05, 2.0, K.solar, 0, 0, 0), 0, .9, 0, -.6), at(cyl(.28, .28, 1.4, K.tank, null, 16), 0, 1.6, -.95, 0, 0, Math.PI / 2), B(1.1, .06, .06, K.galv, 0, .3, .6)); }
  // spots
  g.add(spot('childSpot', 1.0, 0, 0), spot('carSpot', 0, -.14, 9.2, Math.PI), spot('eyeSpot', 3.4, 1.6, 6.2), spot('wideSpot', -6, 7, 14), spot('gapSpot', -1.92, 1.0, .05), spot('cellSpot', 0, .5, .45), spot('lobbySpot', 0, 0, zf + 2));
  return g;
}

/** **outdoor/slidingGate** — electric SLIDING gate variant (5 m opening, 5.6 m steel picket leaf on a ground track, rack + motor box, two photocell posts, rubber safety edge, stone pillars + short fence).
 * Origin = ground at the centre of the opening, street = +z. **'leaf'** slides along x: .position.x 0 (closed) → −5.2 (open, it runs behind the left fence). Nodes: 'leaf' ('safetyEdge' on its leading edge x +2.75, 'rack', rollers 'roller0/1'),
 * 'track', **'motorBox'** (with 'pinion' — spin .rotation.y with the slide), 'cellA'/'cellB' (heads 'cellHeadA/B', spots 'beamA'/'beamB'), 'pillarL'/'pillarR', 'lamp'. Spots: childSpot, eyeSpot, edgeSpot (closed leading edge). */
export function slidingGate() {
  const K = mats(), g = grp('slidingGate'), W = 5.6, H = 1.75;
  g.add(TB(16, .1, 6, K.walk, 0, -.05, 3, 'ground', [1.2, 1.2]), TB(16, .1, 6, K.pav, 0, -.05, -3, 'groundIn', [1, 1]));
  g.add(B(13, .02, .06, K.galv, -3.5, .01, 0, 'track'));
  const pil = (name, x) => { const p = grp(name); at(p, x, 0, 0); g.add(p); p.add(TB(.5, 1.9, .5, K.stone, 0, .95, 0, null), B(.58, .07, .58, K.stoneCap, 0, 1.935, 0)); return p; };
  pil('pillarL', -2.75); const pR = pil('pillarR', 2.75); pR.add(at(cyl(.07, .08, .14, K.lampAmb, 'lamp', 20), 0, 2.04, 0));
  for (const [x0, x1] of [[-9, -3], [3, 8]]) { const w = x1 - x0, cx = (x0 + x1) / 2; g.add(TB(w, .75, .3, K.stone, cx, .375, -.32), B(w + .04, .06, .36, K.stoneCap, cx, .78, -.32)); for (let x = x0 + .07; x < x1; x += .12) g.add(B(.02, .85, .02, K.steelL, x, 1.23, -.32)); g.add(B(w, .04, .04, K.steel, cx, 1.64, -.32)); }
  const L = grp('leaf'); g.add(L); const y0 = .1;
  for (const yy of [y0 + .03, y0 + H - .03]) L.add(B(W, .06, .06, K.steel, -W / 2 + 2.75, yy, 0));
  for (const x of [-W + 2.78, 2.72]) L.add(B(.06, H, .06, K.steel, x, y0 + H / 2, 0));
  for (let x = -W + 2.9; x < 2.68; x += .11) L.add(B(.022, H - .06, .022, K.steelL, x, y0 + H / 2, 0));
  L.add(B(W - .2, .03, .02, K.galv, -W / 2 + 2.75, .3, -.05, 'rack'));
  for (const [i, x] of [[0, -2.2], [1, 2.2]]) L.add(at(cyl(.06, .06, .05, K.galv, 'roller' + i, 20), x, .07, 0, 0, 0, Math.PI / 2));
  const se = grp('safetyEdge'); at(se, 2.775 + .025, y0 + H / 2, 0); L.add(se); se.add(RB(.05, H - .04, .07, .02, K.rubber, 0, 0, 0, 'edgeRubber'), B(.012, H - .1, .004, K.rubberStripe, 0, 0, .036, 'edgeLine'));
  const mb = grp('motorBox'); at(mb, -1.6, 0, -.42); g.add(mb); mb.add(RB(.3, .4, .25, .04, K.white, 0, .2, 0, 'motorCase'), B(.4, .04, .35, K.galv, 0, .02, 0));
  const pn = grp('pinion'); at(pn, 0, .3, .14); mb.add(pn); pn.add(cyl(.04, .04, .03, K.galv, 'pinionGear', 14));
  const cA = photocellPost('cellA', K, 0), cB = photocellPost('cellB', K, 0); at(cA, -2.5, 0, .55, 0, Math.PI / 2, 0); at(cB, 2.5, 0, .55, 0, -Math.PI / 2, 0); g.add(cA, cB);
  cA.getObjectByName('beamOut').name = 'beamA'; cB.getObjectByName('beamOut').name = 'beamB';
  g.add(spot('childSpot', .8, 0, 0), spot('eyeSpot', 3, 1.6, 5.5), spot('edgeSpot', 2.85, 1.0, 0));
  return g;
}

/** **people/mannequin-schoolkid** — 9-year-old school kid (1.32 m), smooth faceless grey mannequin (REAL grey, NOT for proLook people: — the bag keeps its colours), with a school bag
 * (navy + orange zips, shoulder straps) on the back. Same joints as people/mannequin-* inside ('pelvis','torso','head','shoulderL/R','elbowL/R','hipL/R','kneeL/R'; .rotation.x fwd/back) — pose with fx-ep036 kidPose().
 * Nodes: **'bag'** (on the torso; 'bagFront' pocket, 'zip'), 'strapL/R', spot 'handR' tip 'fingertipR' (for the reach-into-the-gap pose). Origin = between the feet, faces +z. */
export function mannequinSchoolkid() {
  const out = childMannequin('stand'); out.name = 'mannequinSchoolkid'; const g = out.children[0]; g.scale.setScalar(1.32 / 1.72);
  const S = R(0x6c717c, .75), bagM = R(0x2c3f6b, .7), bagO = R(0xe0782f, .6), strap = R(0x1d2333, .8);
  g.traverse(o => { if (o.isMesh) o.material = S; });
  const P = (n, x, y = 0, z = 0) => g.getObjectByName(n).rotation.set(x, y, z);
  P('shoulderR', .05, 0, -.08); P('shoulderL', .05, 0, .08); P('elbowR', -.25); P('elbowL', -.25);
  const tor = g.getObjectByName('torso'), bag = grp('bag'); at(bag, 0, .28, -.24); tor.add(bag);
  bag.add(RB(.44, .56, .22, .07, bagM, 0, 0, 0, 'bagBody'), RB(.34, .24, .07, .04, bagM, 0, -.12, -.13, 'bagFront'), B(.3, .012, .012, bagO, 0, -.005, -.167, 'zip'), B(.4, .012, .012, bagO, 0, .22, -.11));
  bag.add(RB(.12, .04, .05, .015, strap, 0, .3, -.02, 'handle'));
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) { const st = mesh(new THREE.TorusGeometry(.2, .022, 6, 20, Math.PI * 1.05), strap, 'strap' + k); at(st, s * .12, .14, .14, 0, Math.PI / 2, Math.PI / 2 + .1); st.scale.set(1, 1.35, .9); bag.add(st); }
  return out;
}

export const KITX = { 'buildings/gateEntrance': gateEntrance, 'outdoor/slidingGate': slidingGate, 'people/mannequin-schoolkid': mannequinSchoolkid };
