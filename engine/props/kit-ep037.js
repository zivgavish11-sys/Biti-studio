// Media pro 2026-12-02 — ep037-rewalk kit: a NEW Israeli street (Tel-Aviv Bauhaus blocks from kit-tlv with fresh seeds, recoloured to REAL colours, shops on the ground floor,
// grey concrete sidewalk tiles, ficus trees, red-white kerb, zebra crossing), a man in a generic ORIGINAL lower-body exoskeleton (hip + knee motors, backpack battery/computer, forearm crutches,
// wrist remote, torso tilt sensor), and an empty manual wheelchair. Not a replica of any product (no brand, our own design) → CC0. Real metres, y-up. REAL colours. No glow.
// Export: PORT=8793 python3 tools/make_props.py rewalkStreet  ·  mannequin-exo  ·  wheelchair
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mannequin} from './kit.js';
import {tlvBlock, ficus, TM, bake} from './kit-tlv.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const tor = (r, t, m, name, arc = Math.PI * 2, seg = 28) => mesh(new THREE.TorusGeometry(r, t, 8, seg, arc), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function TB(w, h, d, m, x, y, z, name, tile = [1, 1]) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, [tu, tv] = tile;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, uv.getY(i) * dims[f][1] / tv); }
  return at(mesh(g, m, name), x, y, z); }

// kit-tlv hero palette → REAL colours (pro-v3)
const REALTM = { plaster: 0xeeeae2, plaster2: 0xe8e1d3, plaster3: 0xd6cfc2, shade: 0x8f8a82, trim: 0xf4f2ec, glass: 0x2b343d, glass2: 0x36414b, frame: 0x8d9196, dark: 0x2a2c30, roof: 0xb8b3a8, roof2: 0xa9a49a,
  deck: 0x8a6a4a, deck2: 0x9a7a58, metal: 0xb9bdc2, panel: 0x1f2a3a, tank: 0xe9e9e6, leaf: 0x4f6b3e, leaf2: 0x5e7a45, leaf3: 0x3e5a33, trunk: 0x6b5a48, palm: 0x6d8a4a, palmTrunk: 0x8a7a62,
  asphalt: 0x45474b, walk: 0x9a948b, walk2: 0x8a857d, curb: 0xb8b2a8, line: 0xeeeeea, path: 0xc9b99a, sand: 0xd8c8a6, sand2: 0xcbb995, wet: 0xa89a7c, acc: 0x8ea6ff, fabric: 0xe8e4da, fabric2: 0x8ea6ff,
  shell: 0xe8e8e6, shell2: 0xc9ccd0, arm: 0x2f3238, rubber: 0x151618, steel: 0xb9bdc2, parcel: 0xd9c9a8, tower: 0xb0ada6, tower2: 0x9f9c95, towerGlass: 0x3a4652 };
function realify(root) { const map = new Map(); for (const [k, m] of Object.entries(TM)) map.set(m, R(REALTM[k] ?? 0xcccccc, m.roughness, m.metalness));
  root.traverse(o => { if (o.isMesh && map.has(o.material)) o.material = map.get(o.material); }); return root; }

let MT = null;
function mats() { if (MT) return MT; const r = rnd(11);
  const walk = cv(256, 256, (x, W) => { x.fillStyle = '#5f5c57'; x.fillRect(0, 0, W, W); const n = 4, s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const l = 55 + r() * 7; x.fillStyle = `hsl(30,6%,${l}%)`; x.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
    x.fillStyle = `hsla(30,6%,${l - 6}%,.6)`; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) x.fillRect(i * s + 6 + a * s / 4.4, j * s + 6 + b * s / 4.4, s / 7, s / 7); } });   // 40 cm 'mishtalot' tiles with the pressed squares
  const tact = cv(128, 128, (x, W) => { x.fillStyle = '#c9b46a'; x.fillRect(0, 0, W, W); x.fillStyle = '#b29d55'; for (let i = 0; i < 8; i++) x.fillRect(4 + i * 16, 0, 8, W); });   // tactile guide strip
  const asph = cv(256, 256, (x, W) => { x.fillStyle = '#47494d'; x.fillRect(0, 0, W, W); for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${r() < .5 ? '25,25,27' : '130,130,130'},${.15 + r() * .2})`; x.fillRect(r() * W, r() * W, 1.5, 1.5); } });
  return MT = { walk: R(0xffffff, .85, 0, {map: walk}), tact: R(0xffffff, .8, 0, {map: tact}), asph: R(0xffffff, .92, 0, {map: asph}), redK: R(0xb3322b, .7), whiteK: R(0xeeeeea, .7), greyK: R(0xb8b2a8, .8),
    line: R(0xeeeeea, .7), soil: R(0x5b4632, 1), pole: R(0x5c6066, .5, .6), dark: R(0x26282c, .5, .3), wood: R(0x8a6a4a, .6), green: R(0x5a7a3e, .8), bike: R(0x2f3238, .4, .5),
    sign: R(0xf2f0ea, .5), awn: [R(0x3f6f6a, .8), R(0xb8743a, .8), R(0x6b6f78, .8)], plasters: [R(0xefeae0, .9), R(0xe9dcc6, .9), R(0xe6d6cf, .9)] }; }

/** **street/rewalkStreet** — Israeli city street (Tel-Aviv feel, generic), 52 m along x. Our side: three Bauhaus blocks (fresh seeds 21/23/27, white / cream / pale-peach plaster, rounded corners,
 * shop fronts on the ground floor with awnings) facing +z, a 4.4 m sidewalk of grey 40 cm tiles + a yellow tactile strip, ficus trees in pits, lamps, a bench, a bike rack; kerb (red-white by the crossing),
 * a 7 m road with a zebra crossing at x +14, and the opposite sidewalk + two blocks facing −z for reverse shots. Origin = ground on the walking line in the middle of our sidewalk; street = +z.
 * Nodes: 'blocks' (baked), 'sidewalk', 'tactile', 'kerb', 'road', 'zebra', 'tree0..3', 'lamp0..2', 'bench', 'bikeRack', 'farSide'. Spots: **walkStart** (x −7), **walkEnd** (x +7) on the walking line (z 0),
 * **wheelchairSpot** (x −9, by the bench), **eyeSpot** (frame0: across the sidewalk 1.6 m, looking along it), **sideSpot** (in the road, side view of the walker), **crossSpot** (zebra), **wideSpot**. */
export function rewalkStreet() {
  const K = mats(), g = grp('rewalkStreet'), zF = -2.4, zK = 2.0;           // building fronts at z −2.4, kerb at z +2.0
  // our side buildings (baked per block to keep the file small)
  const bl = grp('blocks'); g.add(bl);
  [[-17, 21, 'L', 0], [0, 23, null, 1], [17, 27, 'R', 2]].forEach(([x, seed, round, pi]) => { const b = realify(tlvBlock({w: 15, d: 12, floors: 4, round, seed, heaters: 3, plaster: K.plasters[pi]})); bake(b); at(b, x, 0, zF - 6); bl.add(b);
    // awnings + blank shop signs over the shop glass
    for (const ox of [-4.5, 0, 4.5]) { const aw = mesh(new THREE.BoxGeometry(3.4, .06, 1.2), K.awn[(pi + Math.round(ox)) % 3]); at(aw, x + ox, 2.75, zF + .55, .25); bl.add(aw);
      bl.add(B(2.6, .45, .05, K.sign, x + ox, 3.2, zF + .04)); } });
  // sidewalk (z −2.4 … 2.0), tactile strip, tree pits
  g.add(TB(52, .16, zK - zF, K.walk, 0, -.08, (zK + zF) / 2, 'sidewalk', [1.6, 1.6]));
  g.add(TB(52, .005, .4, K.tact, 0, .003, -1.2, 'tactile', [.4, .4]));
  [-14, -5, 5, 14].forEach((x, i) => { const p = grp('tree' + i); at(p, x, 0, 1.25); g.add(p); p.add(B(1.1, .02, 1.1, K.soil, 0, .005, 0)); const f = realify(ficus(31 + i, 6.5)); p.add(f); });
  [-10, 0, 10].forEach((x, i) => { const l = grp('lamp' + i); at(l, x, 0, 1.75); g.add(l); l.add(at(cyl(.06, .08, 6, K.pole, 'pole', 12), 0, 3, 0), B(.06, .06, 1.4, K.pole, 0, 5.95, .65), RB(.5, .1, .25, .03, K.pole, 0, 5.9, 1.3, 'head')); });
  const bn = grp('bench'); at(bn, -10.8, 0, -1.7); g.add(bn); for (let i = 0; i < 4; i++) bn.add(B(1.8, .04, .1, K.wood, 0, .45, -.18 + i * .12)); for (let i = 0; i < 3; i++) bn.add(at(B(1.8, .04, .1, K.wood, 0, 0, 0), 0, .62 + i * .12, -.27, -.25));
  for (const s of [-1, 1]) bn.add(B(.05, .45, .45, K.dark, s * .8, .225, 0), B(.05, .5, .05, K.dark, s * .8, .65, -.28));
  const bk = grp('bikeRack'); at(bk, 8, 0, 1.3); g.add(bk); for (let i = 0; i < 4; i++) bk.add(at(tor(.32, .02, K.bike, null, Math.PI, 16), i * .6, 0, 0, 0, Math.PI / 2, 0));
  // kerb + road + zebra + centre line
  const kb = grp('kerb'); g.add(kb); for (let i = 0; i < 52; i++) { const x = -25.5 + i, rw = x > 9 && x < 19; kb.add(B(.99, .2, .16, rw ? (i % 2 ? K.redK : K.whiteK) : K.greyK, x, -.06, zK + .08)); }
  g.add(TB(52, .06, 7, K.asph, 0, -.19, zK + 3.66, 'road', [3, 3]));
  for (let x = -25; x < 25; x += 3) if (Math.abs(x - 14) > 3) g.add(B(1.6, .01, .12, K.line, x + .8, -.155, zK + 3.66));
  const zb = grp('zebra'); g.add(zb); for (let i = 0; i < 7; i++) zb.add(B(3, .01, .5, K.line, 14, -.155, zK + .6 + i * 1.0));
  // far side
  const fs = grp('farSide'); g.add(fs); fs.add(TB(52, .16, 4, K.walk, 0, -.08, zK + 9.3, null, [1.6, 1.6]));
  for (let i = 0; i < 52; i++) fs.add(B(.99, .2, .16, K.greyK, -25.5 + i, -.06, zK + 7.24));
  [[-9, 25, 'R', 1], [9, 29, null, 0]].forEach(([x, seed, round, pi]) => { const b = realify(tlvBlock({w: 15, d: 12, floors: 5, round, seed, heaters: 2, plaster: K.plasters[pi]})); bake(b); at(b, x, 0, zK + 11.3 + 6, 0, Math.PI, 0); fs.add(b); });
  g.add(spot('walkStart', -7, 0, 0, Math.PI / 2), spot('walkEnd', 7, 0, 0, Math.PI / 2), spot('wheelchairSpot', -9, 0, -.9), spot('eyeSpot', 6.5, 1.6, 1.6), spot('sideSpot', 0, 1.3, 6),
    spot('crossSpot', 14, 0, zK + 3.6), spot('wideSpot', -12, 9, 14));
  return g;
}

/** **people/mannequin-exo** — a man (1.78 m, smooth faceless grey mannequin, REAL grey — not for proLook people:) wearing a generic ORIGINAL powered lower-body exoskeleton + forearm crutches. Faces +z, origin = between the feet.
 * Same body joints as people/mannequin-*: pelvis, torso (.x + = lean forward), head, shoulderL/R, elbowL/R, hipL/R (.x − = leg forward), kneeL/R (.x + = bend). Exo nodes (graphite frame, silver motor covers, light-blue rings):
 *  **'motorHipL/R'** (on the pelvis, outside the hip joint) · **'motorKneeL/R'** (on the knee joint) · 'thighBarL/R', 'shinBarL/R', cuffs, 'footPlateL/R' · 'pelvisBand' ·
 *  **'backpack'** on the torso: 'packShell' (ghost it for the x-ray) with **'battery'** (cells 'cell0..3') + **'computer'** ('board', 'chip') inside · **'tiltSensor'** (small box on the lower back of the torso + light-blue dot 'tiltDot'; it tilts with the torso) ·
 *  **'crutchL/R'** (forearm crutches on the elbows: 'crutchShaftL/R' .scale.y sets the length; fx-ep037 keeps them on the ground) · **'remote'** on the LEFT wrist with **'screen'** (st.screen, aspect 1.25) and 'remoteBtn0..2'.
 * Animate with fx-ep037.js exoWalk(). */
export function mannequinExo() {
  const g = mannequin('stand'); g.name = 'mannequinExo'; const ph = g.getObjectByName('phone'); ph.parent.remove(ph);
  const S = R(0x737884, .75), C = R(0x2e3137, .45, .35), AL = R(0xc5c9ce, .3, .75), ACC = R(0x8ea6ff, .5), ST = R(0x17181b, .85), BAT = R(0x3c4f8f, .5, .2), PCB = R(0x2f5a46, .5, .2), CHIP = R(0x1b1c1f, .3, .3);
  g.traverse(o => { if (o.isMesh) o.material = S; });
  const J = n => g.getObjectByName(n);
  const s0 = 1.78 / 1.72, root = grp('mannequinExo'); g.name = 'body'; g.scale.setScalar(s0); root.add(g);
  // pelvis band (belt) + hip motors
  const pel = J('pelvis'); const pb = grp('pelvisBand'); pel.add(pb);
  pb.add(RB(.38, .11, .04, .015, C, 0, -.01, -.135), RB(.04, .11, .2, .015, C, -.195, -.01, -.03), RB(.04, .11, .2, .015, C, .195, -.01, -.03), B(.34, .04, .015, ST, 0, -.01, .12));
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) {
    const mh = grp('motorHip' + k); at(mh, s * .215, -.04, 0); pel.add(mh);
    mh.add(at(cyl(.07, .07, .06, AL, 'motorHipCan' + k, 32), 0, 0, 0, 0, 0, Math.PI / 2), at(tor(.055, .007, ACC, 'motorHipRing' + k), s * .031, 0, 0, 0, Math.PI / 2, 0), at(cyl(.025, .025, .065, C, null, 16), 0, 0, 0, 0, 0, Math.PI / 2));
    // thigh bar + cuffs on the hip joint
    const hp = J('hip' + k); hp.add(B(.032, .4, .05, C, s * .125, -.24, 0, 'thighBar' + k));
    for (const y of [-.12, -.34]) { const cf = tor(.088, .012, ST, null); at(cf, 0, y, 0, Math.PI / 2); hp.add(cf); }
    // knee motor + shin bar + cuff + foot plate on the knee joint
    const kn = J('knee' + k); const mk = grp('motorKnee' + k); at(mk, s * .11, 0, 0); kn.add(mk);
    mk.add(at(cyl(.058, .058, .05, AL, 'motorKneeCan' + k, 32), 0, 0, 0, 0, 0, Math.PI / 2), at(tor(.046, .006, ACC, 'motorKneeRing' + k), s * .026, 0, 0, 0, Math.PI / 2, 0));
    kn.add(B(.03, .4, .045, C, s * .105, -.23, 0, 'shinBar' + k)); { const cf = tor(.07, .011, ST, null); at(cf, 0, -.16, 0, Math.PI / 2); kn.add(cf); }
    kn.add(B(.025, .07, .03, C, s * .095, -.45, .0), RB(.13, .02, .28, .008, C, 0, -.505, .05, 'footPlate' + k));
  }
  // backpack (battery + computer) on the torso, straps, tilt sensor
  const tr = J('torso'); const bp = grp('backpack'); at(bp, 0, .28, -.19); tr.add(bp);
  const shellM = R(0x2b2e34, .55, .2); bp.add(RB(.32, .42, .14, .04, shellM, 0, 0, 0, 'packShell'));
  const bat = grp('battery'); at(bat, 0, -.1, 0); bp.add(bat); bat.add(RB(.26, .14, .09, .01, BAT, 0, 0, 0, 'batteryCase')); for (let i = 0; i < 4; i++) bat.add(at(cyl(.02, .02, .12, R(0xc9ccd0, .3, .7), 'cell' + i, 14), -.09 + i * .06, 0, .03, 0, 0, Math.PI / 2));
  const cp = grp('computer'); at(cp, 0, .1, 0); bp.add(cp); cp.add(B(.24, .14, .01, PCB, 0, 0, .02, 'board'), B(.05, .05, .01, CHIP, -.04, .01, .03, 'chip'), B(.03, .03, .01, CHIP, .06, -.02, .03), B(.02, .02, .01, ACC, .08, .04, .03, 'led'));
  for (const s of [-1, 1]) { tr.add(B(.05, .02, .27, ST, s * .11, .5, -.01, 'strapTop'), at(B(.05, .3, .02, ST, s * .11, .34, .118, 'strapFront'), s * .11, .34, .118, -.05)); }
  tr.add(B(.34, .05, .02, ST, 0, .2, .125, 'chestStrap'));
  const ts = grp('tiltSensor'); at(ts, .0, .02, -.1); tr.add(ts); ts.add(RB(.07, .05, .025, .008, AL, 0, 0, 0, 'tiltBox'), at(cyl(.011, .011, .006, ACC, 'tiltDot', 16), 0, 0, -.014, Math.PI / 2));
  // forearm crutches on the elbows (shaft from the hand down; cuff behind the forearm)
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) { const el = J('elbow' + k), c = grp('crutch' + k); at(c, 0, -.32, 0); el.add(c);
    c.add(B(.03, .025, .13, ST, 0, 0, .035, 'grip' + k));
    const sh = grp('crutchShaft' + k); c.add(sh); const sg = new THREE.CylinderGeometry(.013, .013, 1, 12); sg.translate(0, -.5, 0); sh.add(mesh(sg, AL, 'shaft' + k)); sh.add(at(cyl(.02, .018, .05, ST, 'tip' + k, 12), 0, -1.0, 0)); sh.scale.y = .9;
    c.add(at(cyl(.011, .011, .2, AL, null, 10), 0, .1, -.035), at(tor(.04, .008, C, 'cuff' + k, Math.PI * 1.2, 16), 0, .2, -.005, Math.PI / 2, 0, Math.PI * .9)); }
  // wrist remote on the LEFT forearm
  const rm = grp('remote'); at(rm, .0, -.23, .045); J('elbowL').add(rm); rm.add(RB(.06, .075, .02, .008, C, 0, 0, 0, 'remoteBody'), tor(.045, .006, ST, null));
  rm.children[1].rotation.x = Math.PI / 2; rm.children[1].scale.set(1, 1.2, 1);
  const sc = mesh(new THREE.PlaneGeometry(.045, .036), R(0x16181c, .3, .2), 'screen'); sc.userData.aspect = 1.25; sc.castShadow = false; at(sc, 0, .012, .011); rm.add(sc);
  for (let i = 0; i < 3; i++) rm.add(at(cyl(.005, .005, .004, i === 1 ? ACC : AL, 'remoteBtn' + i, 12), -.015 + i * .015, -.024, .011, Math.PI / 2));
  // natural standing pose with the crutches planted a little forward
  const P = (n, x, y = 0, z = 0) => J(n).rotation.set(x, y, z);
  P('shoulderR', -.22, 0, -.12); P('shoulderL', -.22, 0, .12); P('elbowR', -.35); P('elbowL', -.35); P('torso', .05);
  root.add(spot('chestSpot', 0, 1.35, .15), spot('hipSpot', .25, .98, 0), spot('kneeSpot', .25, .55, .05));
  return root;
}

/** **everyday/wheelchair** — empty manual wheelchair (generic): 0.66 w × 1.0 d × 0.92 m, aluminium frame, black sling seat + backrest, Ø 0.6 m rear wheels with push rims and spokes, Ø 0.15 m front casters, footrests, armrests.
 * Origin = ground under the seat centre, faces +z. Nodes: **'wheelL/R'** (spin .rotation.x; axle at y .3 z −.15), **'casterL/R'** (swivel .rotation.y) with 'casterWheelL/R' (spin .x), 'seat', 'backrest', 'footrestL/R', 'handleL/R'. Spots: seatSpot, pushSpot. */
export function wheelchair() {
  const g = grp('wheelchair'), A = R(0xb9bdc2, .3, .8), K = R(0x1a1b1e, .8), T = R(0x202124, .85), RIM = R(0xd3d6da, .25, .85), H = R(0x2c2e33, .6);
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) { const x = s * .25;
    g.add(B(.025, .025, .55, A, x, .5, -.02), B(.025, .45, .025, A, x, .72, -.27), B(.025, .025, .42, A, x, .17, .3), B(.025, .36, .025, A, x, .33, .12));
    const ar = B(.03, .02, .28, H, x, .73, -.08, 'arm' + k); g.add(ar, B(.02, .22, .02, A, x, .62, .04));
    const hd = grp('handle' + k); at(hd, x, .95, -.29); g.add(hd); hd.add(at(cyl(.016, .016, .12, H, null, 12), 0, 0, -.05, Math.PI / 2));
    const fr = grp('footrest' + k); at(fr, s * .14, .12, .42); g.add(fr); fr.add(B(.16, .015, .12, K, 0, 0, 0));
    const w = grp('wheel' + k); at(w, s * .33, .3, -.15); g.add(w);
    w.add(at(tor(.285, .022, T, 'tyre' + k, Math.PI * 2, 48), 0, 0, 0, 0, Math.PI / 2, 0), at(tor(.268, .008, RIM, null, Math.PI * 2, 48), 0, 0, 0, 0, Math.PI / 2, 0), at(tor(.25, .007, A, 'pushRim' + k, Math.PI * 2, 48), s * .035, 0, 0, 0, Math.PI / 2, 0));
    for (let i = 0; i < 12; i++) { const sp = cyl(.002, .002, .52, RIM, null, 4); at(sp, 0, 0, 0, i * Math.PI / 12); w.add(sp); }
    w.add(at(cyl(.035, .035, .06, A, null, 16), 0, 0, 0, 0, 0, Math.PI / 2));
    const c = grp('caster' + k); at(c, s * .24, .17, .33); g.add(c); c.add(B(.02, .1, .03, A, 0, -.04, -.02));
    const cw = grp('casterWheel' + k); at(cw, 0, -.095, -.03); c.add(cw); cw.add(at(cyl(.075, .075, .03, T, null, 20), 0, 0, 0, 0, 0, Math.PI / 2)); }
  const seat = mesh(new THREE.BoxGeometry(.5, .02, .44), K, 'seat'); at(seat, 0, .5, -.02); g.add(seat);
  const back = mesh(new THREE.BoxGeometry(.5, .38, .015), K, 'backrest'); at(back, 0, .75, -.27, -.08); g.add(back);
  g.add(B(.52, .02, .02, A, 0, .5, .2), B(.52, .02, .02, A, 0, .5, -.24));
  g.add(spot('seatSpot', 0, .51, -.02), spot('pushSpot', 0, 0, -.7));
  return g;
}

export const KITX = { 'street/rewalkStreet': rewalkStreet, 'people/mannequin-exo': mannequinExo, 'everyday/wheelchair': wheelchair };
