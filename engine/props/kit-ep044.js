// Media pro 2026-12-10 — kit for ep044-humanwash ("ביפן בנו מכונת כביסה. לבני אדם."). Ziv 9.12: OUR OWN 3D pod — never the company's footage/design.
// Fresh world: a bright EXPO pavilion stage (white curved walls, timber slat ceiling, a low round platform, visitor rope line) — cool daylight + warm stage spots.
//  buildings/expoStage44 · robots/washPod44 (ORIGINAL bathing pod: a clear capsule on a white base, hinged canopy, moulded seat, water jets, bubble ring, dryer vents, pulse pads in the armrests,
//  a small screen inside the canopy at eye level) · everyday/retroBath44 (an invented 1970-style automatic bath cabinet for the history beat — chunky orange/cream, dials).
// Pairs with people/mannequin-sit (seated user). FX: fx-ep044.js. Our own work → CC0. Export: PORT=8800 python3 tools/make_props.py 44
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe} from './kitlib.js';

const K = { floor: R(0xd9d6d0, .45, .05), wall: R(0xf3f2ef, .7), slat: R(0xc9a678, .6), plat: R(0xeeedea, .35), platEdge: R(0x8ea6ff, .45), rope: R(0x4f6fe0, .8), post: R(0xb8bdc2, .3, .8),
  glass: R(0xd7e6ee, .04, .1, {transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide}), base: R(0xf4f2ee, .3), baseD: R(0xd9d6d0, .4), seat: R(0xe9e7e2, .45), pad: R(0x8ea6ff, .45),
  jet: R(0x9aa1a8, .3, .7), vent: R(0x3a3d42, .5), screen: R(0x0f1115, .25), hinge: R(0xb8bdc2, .3, .8), ledStrip: R(0xdfe8f5, .4),
  orange: R(0xd9772e, .45), cream: R(0xeee3cc, .5), chrome: R(0xd5d9dd, .15, .95), dial: R(0x2b2e33, .4), bakelite: R(0x5a3a22, .5), sign: R(0xf4f2ee, .5) };

/** **buildings/expoStage44** — exhibition pavilion 12 × 9 m, 5 m high (cutaway back + left). Curved white back wall ('wallCurve'), timber slat ceiling ('slats'), polished concrete floor,
 * a low round **'platform'** (Ø 4 m, .18 m, light-blue edge) with spot **podSpot** (centre; robots/washPod44 faces +z), a side plinth **'plinth'** (spot **retroSpot** for everyday/retroBath44),
 * a big blank **'signBoard'** on the back wall (plane 'signScreen', aspect 2.4 → st.screen 'אקספו 2025 · אוסקה'), visitor rope line (posts + rope) and 3 stage spot fixtures 'stageLight0..2' (spots **stageSpot0..2**).
 * Spots: eyeSpot (visitor eye level, front), highSpot (high 3/4), wideSpot, crowdSpot0..3 (standing visitors behind the rope). */
export function expoStage44() {
  const g = grp('expoStage44'), W = 12, D = 9, H = 5, z0 = -D / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const cw = grp('wallCurve'); g.add(cw); for (let i = 0; i < 40; i++) { const a = -1.1 + i / 39 * 2.2, x = Math.sin(a) * 7, z = z0 + 2.2 - Math.cos(a) * 3.6; cw.add(at(B(.4, H, .12, K.wall), x, H / 2, z, 0, -a * .55, 0)); }
  g.add(B(.2, H, D, K.wall, -W / 2 - .1, H / 2, 0, 'wallLeft'));
  const sl = grp('slats'); g.add(sl); for (let i = 0; i < 40; i++) sl.add(B(W, .12, .05, K.slat, 0, H - .1, z0 + i * D / 40));
  const pl = grp('platform'); g.add(pl); pl.add(at(cyl(2, 2, .18, K.plat, 'platTop', 64), 0, .09, 0), at(mesh(new THREE.TorusGeometry(2, .012, 6, 96), K.platEdge, 'platEdge'), 0, .165, 0, Math.PI / 2)); pl.add(spot('podSpot', 0, .18, 0));
  const pi = grp('plinth'); at(pi, -4.2, 0, -1.2); g.add(pi); pi.add(B(1.4, .5, 1.1, K.plat, 0, .25, 0)); pi.add(spot('retroSpot', 0, .5, 0));
  const sb = grp('signBoard'); at(sb, 0, 3.3, z0 - .9); g.add(sb); sb.add(B(4.4, 1.9, .06, K.sign, 0, 0, 0), at(plane(4.2, 1.75, K.sign, 'signScreen'), 0, 0, .035));
  for (let i = 0; i < 6; i++) { const x = -3 + i * 1.2; g.add(at(cyl(.025, .03, .95, K.post, 'post' + i, 16), x, .475, 3.0), at(cyl(.12, .12, .03, K.post), x, .015, 3.0)); if (i < 5) g.add(tube([[x, .9, 3], [x + .6, .78, 3], [x + 1.2, .9, 3]], .02, K.rope, 'rope' + i, 12)); }
  for (let i = 0; i < 3; i++) { const a = -.7 + i * .7, x = Math.sin(a) * 4, z = 2.5 + Math.cos(a) * .5; const L = grp('stageLight' + i); at(L, x, H - .35, z); g.add(L); L.add(at(cyl(.12, .16, .35, K.dial, null, 20), 0, 0, 0, -.9, 0, 0)); g.add(spot('stageSpot' + i, x, H - .45, z)); }
  [[-1.6, 3.6], [-.5, 3.8], [.7, 3.6], [1.8, 3.9]].forEach(([x, z], i) => g.add(spot('crowdSpot' + i, x, 0, z, Math.PI)));
  g.add(spot('eyeSpot', 1.0, 1.55, 4.2), spot('highSpot', 2.8, 3.2, 3.6), spot('wideSpot', 4.5, 3.0, 7.5));
  return g;
}

/** **robots/washPod44** — ORIGINAL bathing pod (1.7 m long, 1.5 m tall, faces +z; person sits facing +z): white 'base' (rounded tub plinth) with a clear lower **'tub'** shell and a clear hinged **'canopy'** (hinge at the back: .rotation.x −1.2 = open),
 * moulded **'seat'** (seat top .62; spot **seatSpot** = origin for people/mannequin-sit or elderPose 'sit' with seat .46), armrests with light-blue **'pulseL/pulseR'** pads (pulse sensors), water **'jet0..7'** nozzles in the tub walls, a 'bubbleRing' in the floor,
 * dryer **'vent0..3'** along the canopy rim, a small **'innerScreen'** inside the canopy at eye level (st.screen, aspect 1.6 — calming images), soft 'ledStrip' line. Spots: **waterBase** (tub floor y), **waterTop** (half-full level), eyeSpot (person's eye), bubbleSpot. */
export function washPod44() {
  const g = grp('washPod44');
  g.add(RB(1.7, .4, 1.15, .2, K.base, 0, .2, 0, 'base'), RB(1.74, .05, 1.19, .03, K.baseD, 0, .02, 0, 'plinthFoot'), B(1.5, .012, .02, K.ledStrip, 0, .3, .585, 'ledStrip'));
  // clear tub (lower half capsule) + canopy (upper half), as half-ellipsoid shells
  const shell = (name, up) => { const s = mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2), K.glass, name); s.scale.set(.6, up ? .78 : .42, .8); return s; };
  const tub = grp('tub'); at(tub, 0, .82, 0); g.add(tub); tub.add(shell('tubShell', false)); tub.add(at(mesh(new THREE.TorusGeometry(1, .012, 8, 64), K.hinge, 'rim'), 0, 0, 0, Math.PI / 2)); tub.children[1].scale.set(.6, .8, 1);
  const cn = grp('canopy'); at(cn, 0, .82, -.78); g.add(cn); const cs = shell('canopyShell', true); cs.position.z = .78; cn.add(cs);
  cn.add(at(cyl(.03, .03, .4, K.hinge, 'hinge', 16), 0, 0, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 4; i++) { const a = -1.0 + i * .66; cn.add(at(B(.12, .02, .05, K.vent, 0, 0, 0, 'vent' + i), Math.sin(a) * .58, .06, .78 + Math.cos(a) * .2 - .1)); }
  const sc_ = plane(.26, .16, K.screen, 'innerScreen'); at(sc_, 0, .52, .78 + .5, .35, Math.PI, 0); cn.add(sc_); sc_.rotation.set(-.35, Math.PI, 0); sc_.position.set(0, .5, .78 + .52);
  // seat + armrests + pulse pads
  const se = grp('seat'); at(se, 0, .45, -.05); g.add(se); se.add(RB(.46, .1, .5, .05, K.seat, 0, .12, .05), at(RB(.46, .6, .1, .05, K.seat, 0, 0, 0), 0, .45, -.24, -.35, 0, 0));
  for (const s of [-1, 1]) { se.add(RB(.08, .06, .4, .03, K.seat, s * .29, .3, .05)); se.add(RB(.06, .012, .12, .006, K.pad, s * .29, .335, .14, 'pulse' + (s < 0 ? 'L' : 'R'))); }
  se.add(spot('seatSpot', 0, -.29, .1));   // person origin for a .46 m-seat mannequin → sits on the .62 seat
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.cos(a) * .52, z = Math.sin(a) * .7; g.add(at(cyl(.018, .025, .03, K.jet, 'jet' + i, 12), x, .62, z, 0, 0, 0)); g.getObjectByName('jet' + i).lookAt(0, .7, 0); }
  g.add(at(mesh(new THREE.TorusGeometry(.32, .015, 6, 40), K.jet, 'bubbleRing'), 0, .44, .05, Math.PI / 2));
  g.add(spot('waterBase', 0, .44, 0), spot('waterTop', 0, .82, 0), spot('eyeSpot', 0, 1.25, .1), spot('bubbleSpot', 0, .46, .05));
  return g;
}

/** **everyday/retroBath44** — invented 1970-style automatic bath cabinet (1.3 × 1.2 × 1.0 m): orange/cream body, a round porthole lid **'lid'** (.rotation.x open), chrome trim,
 * a control panel with 3 dials 'dial0..2' + a toggle row, a seat inside. Not a replica of any real machine — a generic 'retro future' look for 'כבר בשנת 1970'. Spot 'labelSpot' (for a '1970' tag). */
export function retroBath44() {
  const g = grp('retroBath44'); g.add(RB(1.3, .9, 1.0, .18, K.orange, 0, .45, 0, 'body'), RB(1.32, .12, 1.02, .05, K.cream, 0, .06, 0, 'foot'), RB(1.32, .1, 1.02, .05, K.chrome, 0, .9, 0, 'trim'));
  const ld = grp('lid'); at(ld, 0, .95, -.45); g.add(ld); ld.add(at(sc(sph(.5, K.cream, 'lidDome', 40, 20), 1.2, .5, .85), 0, 0, .45), at(mesh(new THREE.TorusGeometry(.18, .025, 10, 40), K.chrome, 'porthole'), 0, .22, .55, -.5), at(mesh(new THREE.CircleGeometry(.17, 32), K.glass), 0, .22, .555, -.5));
  const pn = grp('panel'); at(pn, .45, .62, .505); g.add(pn); pn.add(RB(.32, .28, .03, .02, K.cream)); for (let i = 0; i < 3; i++) pn.add(at(cyl(.035, .035, .03, K.dial, 'dial' + i, 20), -.09 + i * .09, .05, .02, Math.PI / 2));
  for (let i = 0; i < 4; i++) pn.add(B(.025, .05, .02, K.bakelite, -.09 + i * .06, -.07, .02));
  g.add(spot('labelSpot', 0, 1.45, .2));
  return g;
}

export const KITX = {'buildings/expoStage44': expoStage44, 'robots/washPod44': washPod44, 'everyday/retroBath44': retroBath44};
