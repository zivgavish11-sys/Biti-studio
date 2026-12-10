// Media pro 2026-12-10 — kit for ep039-dogpinch ("הכלב הרובוטי הזה יכול לתפוס אצבע של ילד. בברך."). Fresh world: an Israeli family living room in the evening
// (not the ep032 playroom / ep033 elder flat), lit by things you can SEE (arc floor lamp, pendant, TV glow off → matte), warm inside / cool night outside (lighting test ep037–040).
//  buildings/lounge39 · robots/homeDog39 (ORIGINAL small home robot dog — not a Go2/Spot replica: flat-top body, round side 'cheeks', top lidar puck, no handles) ·
//  people/kidArm39 (child forearm + hand, poses point/fist via fx) · everyday/manual39 (open quick-start booklet, page → st.screen).
// Our own work → CC0. Export: PORT=8795 python3 tools/make_props.py 39
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const rugTex = () => tex((c, w, h) => { c.fillStyle = '#b8643f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e3c07a'; for (let i = 1; i < 6; i++) { c.lineWidth = 3 + (i % 2) * 3; c.beginPath(); c.arc(w / 2, h / 2, i * w / 13, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(60,30,20,.12)'; for (let i = 0; i < 1800; i++) c.fillRect((i * 97) % w, (i * 61) % h, 2, 2); }, 256, 256);
const nightCity = () => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1630'); g.addColorStop(1, '#2a3558'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let b = 0; b < 9; b++) { const x = b * w / 9, bh = h * (.35 + ((b * 37) % 5) / 12); c.fillStyle = '#121a30'; c.fillRect(x + 3, h - bh, w / 9 - 6, bh);
    for (let r = 0; r < 14; r++) for (let k = 0; k < 3; k++) if ((b * 13 + r * 7 + k * 5) % 4 === 0) { c.fillStyle = (r + k) % 3 ? '#d9b36a' : '#9fb4d8'; c.fillRect(x + 8 + k * (w / 9 - 16) / 3, h - bh + 8 + r * 12, 5, 6); } } }, 512, 256);
const K = { floor: R(0xffffff, .5, 0, {map: planks('#a87a4f', '#5a3a22', [3, 3])}), wall: R(0xe9e3d8, .92), wallAcc: R(0x6f7d74, .9), skirting: R(0xf3efe8, .5), rug: R(0xffffff, .98, 0, {map: rugTex()}),
  sofa: R(0xb9b6ae, .95), sofaD: R(0xa29f97, .95), pillowA: R(0x4f6fe0, .95), pillowB: R(0xd9a24a, .95), leg: R(0x2b2b2b, .4, .5), oak: R(0x9b7048, .55), oakD: R(0x6d4b2e, .6),
  alu: R(0x3a3d42, .35, .7), glass: R(0x9fb6c9, .05, .1, {transparent: true, opacity: .16, depthWrite: false}), sky: R(0xffffff, 1, 0, {map: nightCity()}),
  brass: R(0xc5a46a, .3, .8), shade: R(0xf1e6d0, .8), bulb: R(0xfff1d6, .4, 0, {emissive: 0x000000}), tv: R(0x0b0c0f, .2, .3), plant: R(0x3f6a45, .8), pot: R(0xd8cfc2, .7),
  toy1: R(0xe0533c, .6), toy2: R(0x4f6fe0, .6), toy3: R(0xe8c23a, .6), toy4: R(0x5aa36a, .6), basket: R(0xcbb38c, .9), book: R(0xeeeae2, .7), mat: R(0x3b3f45, .9),
  // dog
  shell: R(0xd9dcdf, .38, .15), shellD: R(0x2a2d32, .45, .2), alloy: R(0x8d949c, .35, .8), joint: R(0x1f2226, .5, .3), rubber: R(0x18191b, .9), lens: R(0x07080a, .1, .3), acc: R(0x8ea6ff, .45),
  motorC: R(0x4f6fe0, .45, .3), coil: R(0xb07a4a, .4, .7), warn: R(0xe6b03a, .5), stop: R(0xf0502a, .5), ghost: R(0xd9dcdf, .3, .1, {transparent: true, opacity: 1}),
  skin: R(0xc9c4bc, .8), paper: R(0xf7f5f0, .9), cover: R(0x23262b, .5) };

/** **buildings/lounge39** — Israeli family living room at night, 5.2 × 4.2 m, 2.7 m high, cutaway (back + left wall, open front/right).
 * Herringbone-look oak floor, round terracotta rug (centre), light-grey 3-seat sofa against the back wall (pillows), oak coffee table, TV console + dark 'tv' (st.screen 16:9) on the left wall,
 * full-height aluminium balcony slider at the back-right with a night city outside ('balcony'), **arc floor lamp** ('floorLamp', spot **lampSpot** = put a warm PointLight there),
 * rattan pendant over the table (spot **pendantSpot**), toy basket + blocks, plant, and the dog's charging mat ('dogMat', spot **dockSpot**).
 * Spots: **dogSpot** (rug centre, dog faces +z), **childSpot** (child kneels at the dog's left, x −.75), eyeSpot (1.4 m at the open front), lowSpot (.45 m, dog's eye level), wideSpot. */
export function lounge39() {
  const g = grp('lounge39'), W = 5.2, D = 4.2, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb);
  wb.add(B(3.2, H, .12, K.wall, x0 + 1.6, H / 2, z0 - .06), B(W - 3.2 - 1.7, H, .12, K.wall, W / 2 - (W - 3.2 - 1.7) / 2, H / 2, z0 - .06), B(1.7, .3, .12, K.wall, x0 + 3.2 + .85, H - .15, z0 - .06));
  wb.add(B(2.4, H, .01, K.wallAcc, x0 + 1.5, H / 2, z0 + .005, 'accentWall'));
  g.add(B(.12, H, D, K.wall, x0 - .06, H / 2, 0, 'wallLeft'));
  [[W, z0 + .01, 0], [D, x0 + .01, 1]].forEach(([L, p, s]) => g.add(s ? B(.02, .08, L, K.skirting, p, .04, 0) : B(L, .08, .02, K.skirting, 0, .04, p)));
  // balcony slider
  const bal = grp('balcony'); at(bal, x0 + 3.2 + .85, 0, z0 - .04); g.add(bal); const bw = 1.7, bh = H - .3;
  bal.add(B(bw, .05, .1, K.alu, 0, .025, 0), B(bw, .05, .1, K.alu, 0, bh, 0), B(.05, bh, .1, K.alu, -bw / 2, bh / 2, 0), B(.05, bh, .1, K.alu, bw / 2, bh / 2, 0), B(.05, bh, .05, K.alu, .1, bh / 2, .02));
  bal.add(at(plane(bw / 2, bh, K.glass, 'glassL'), -bw / 4, bh / 2, .03), at(plane(bw / 2, bh, K.glass, 'glassR'), bw / 4, bh / 2, -.02));
  const out = grp('outside'); at(out, 0, 0, -1.4); bal.add(out); out.add(B(2.4, .06, 1.3, R(0x8f8a83, .8), 0, -.03, .65, 'balconyFloor'), B(2.4, 1.0, .06, R(0xdcd5c8, .8), 0, .5, 0, 'parapet'));
  out.add(at(plane(14, 7, K.sky, 'nightSky'), 0, 2.2, -6));
  // sofa
  const so = grp('sofa'); at(so, x0 + 1.5, 0, z0 + .5); g.add(so);
  so.add(RB(2.3, .42, .9, .06, K.sofa, 0, .29, 0), RB(2.3, .5, .22, .08, K.sofa, 0, .64, -.36), RB(.2, .58, .9, .07, K.sofaD, -1.15, .42, 0), RB(.2, .58, .9, .07, K.sofaD, 1.15, .42, 0));
  for (let i = 0; i < 3; i++) so.add(RB(.7, .12, .66, .05, K.sofaD, (i - 1) * .72, .55, .08, 'cushion' + i));
  [[-.7, K.pillowA, -.2], [.75, K.pillowB, .25], [-.25, K.sofaD, .1]].forEach(([x, m, r], i) => so.add(at(RB(.42, .4, .12, .06, m, 0, 0, 0, 'pillow' + i), x, .78, -.22, -.25, r, 0)));
  for (const x of [-1.1, 1.1]) for (const z of [-.38, .38]) so.add(B(.04, .1, .04, K.leg, x, .05, z));
  // rug + coffee table
  g.add(at(mesh(new THREE.CircleGeometry(1.25, 64), K.rug, 'rug'), .15, .006, .35, -Math.PI / 2));
  const ct = grp('coffeeTable'); at(ct, x0 + 1.5, 0, z0 + 1.55); g.add(ct); ct.add(at(cyl(.38, .38, .04, K.oak, 'top', 48), 0, .4, 0), at(cyl(.05, .09, .38, K.oakD, 'stem'), 0, .19, 0));
  ct.add(at(cyl(.05, .04, .09, R(0xe9e4dc, .4), 'mug'), -.2, .465, -.12));   // table top kept clear for everyday/manual39
  // TV wall (left)
  const tvw = grp('tvWall'); at(tvw, x0 + .02, 0, .3); g.add(tvw);
  tvw.add(B(.42, .45, 2.0, K.oak, .21, .225, 0, 'console'), B(.43, .02, 2.0, K.oakD, .215, .45, 0));
  const tv = B(.04, .82, 1.45, K.tv, .03, 1.35, 0, 'tvBody'); tvw.add(tv); tvw.add(at(plane(1.39, .78, R(0x101216, .3), 'tv'), .055, 1.35, 0, 0, Math.PI / 2, 0));
  tvw.add(at(cyl(.12, .09, .26, K.pot, 'plantPot'), .25, .58, .8)); for (let i = 0; i < 7; i++) tvw.add(at(sc(sph(.11, K.plant), .6, 1.6, .6), .25 + Math.sin(i * 2.1) * .07, .82 + (i % 3) * .07, .8 + Math.cos(i * 2.1) * .07, Math.sin(i) * .4, 0, Math.cos(i) * .4));
  // arc floor lamp (practical) by the sofa's right end
  const fl = grp('floorLamp'); at(fl, x0 + 2.95, 0, z0 + .55); g.add(fl);
  fl.add(at(cyl(.17, .17, .03, R(0xe7e3dc, .3, 0), 'base'), 0, .015, 0), tube([[0, .03, 0], [0, 1.3, 0], [-.25, 1.95, .25], [-.75, 2.05, .75], [-1.05, 1.85, 1.05]], .012, K.brass, 'arc', 40));
  const sh = lampShade('arcShade', .07, .22, .22, K.shade, K.bulb); at(sh, -1.05, 1.62, 1.05); fl.add(sh); fl.add(spot('lampSpot', -1.05, 1.66, 1.05));
  // pendant over coffee table
  const pd = grp('pendant'); at(pd, x0 + 1.5, 0, z0 + 1.55); g.add(pd); pd.add(at(cyl(.004, .004, .75, K.alu), 0, H - .375, 0));
  const ps = lampShade('pendantShade', .06, .26, .2, R(0xcbb38c, .95), K.bulb); at(ps, 0, H - .95, 0); pd.add(ps); pd.add(spot('pendantSpot', 0, H - .9, 0));
  // toy basket + blocks, dog mat + dock
  const tb = grp('toyBasket'); at(tb, x0 + .55, 0, z0 + 1.75); g.add(tb); tb.add(at(cyl(.22, .19, .3, K.basket, 'basket', 28), 0, .15, 0));
  [K.toy1, K.toy2, K.toy3, K.toy4].forEach((m, i) => tb.add(at(RB(.08, .08, .08, .01, m), Math.cos(i * 1.7) * .1, .31 + (i % 2) * .04, Math.sin(i * 1.7) * .1, i * .4, i, 0)));
  [[.9, K.toy1], [1.05, K.toy3], [.97, K.toy2]].forEach(([x, m], i) => g.add(RB(.07, .07, .07, .01, m, x - .2 + i * .02, .035 + (i === 2 ? .07 : 0), 1.4 - i * .01, 'block' + i)));
  const mat = grp('dogMat'); at(mat, W / 2 - .9, 0, z0 + 1.2); g.add(mat); mat.add(RB(.9, .012, .65, .01, K.mat, 0, .006, 0), RB(.5, .22, .08, .02, K.shell, 0, .11, -.3, 'dock'), RB(.12, .012, .04, .004, K.acc, 0, .19, -.255, 'dockLed'));
  mat.add(spot('dockSpot', 0, 0, .05));
  g.add(spot('dogSpot', .15, 0, .35), spot('childSpot', -.6, 0, .55, Math.PI / 2), spot('eyeSpot', .4, 1.4, 2.6), spot('lowSpot', .5, .45, 1.6), spot('wideSpot', 1.6, 2.1, 3.4));
  return g;
}

/** **robots/homeDog39** — ORIGINAL small home robot dog (body .62 × .30 m, stands ~.40 m at the back, ~15 kg class). Front = +z.
 * Body: flat light-grey top shell **'shell'** (fade it for the x-ray), dark belly 'belly', front sensor face **'face'** (two stereo lenses camL/camR + matte light-blue 'eyeBar'), top lidar puck **'lidar'** at the back,
 * power button 'powerBtn' + status **'led'** on the back. No handles.
 * Legs FL/FR/BL/BR: **'hip{L}'** (abduction, .rotation.z) → **'thigh{L}'** (hip pitch, .rotation.x; + = foot back) → **'knee{L}'** (.rotation.x; more NEGATIVE = folds, the scissor closes; knees point backward) → shin + rubber 'foot{L}'.
 * Motors (x-ray): 'motorAb{L}', 'motorHip{L}', 'motorKnee{L}' (deep-blue cans with copper 'coil' rings; the knee motor sits at the hip and drives the knee through a 'rod{L}').
 * **Pinch zone** per leg: 'pinch{L}' = spot in the thigh–shin gap (the finger goes here) + yellow 'pinchMark{L}' stripes on both inner faces (hidden; show for the warning shot).
 * Spots: 'headSpot', 'backSpot' (top, for labels), 'lidarSpot'. Rest pose = standing (thigh +.55, knee −1.1). Use fx-ep039 dogPose(). */
export function homeDog39() {
  const root = grp('homeDog39'), body = grp('body'); at(body, 0, .36, 0); root.add(body);
  body.add(RB(.3, .12, .62, .05, K.shell, 0, .035, 0, 'shell'), RB(.27, .07, .58, .03, K.shellD, 0, -.055, 0, 'belly'));
  for (const s of [-1, 1]) body.add(at(cyl(.055, .055, .03, K.shellD, 'cheek' + (s < 0 ? 'L' : 'R'), 28), s * .15, -.01, .2, 0, 0, Math.PI / 2), at(cyl(.055, .055, .03, K.shellD, null, 28), s * .15, -.01, -.2, 0, 0, Math.PI / 2));
  const face = grp('face'); at(face, 0, .0, .31); body.add(face);
  face.add(RB(.22, .09, .06, .03, K.shellD, 0, 0, 0), at(cyl(.016, .016, .02, K.lens, 'camL', 20), -.05, .005, .03, Math.PI / 2), at(cyl(.016, .016, .02, K.lens, 'camR', 20), .05, .005, .03, Math.PI / 2));
  face.add(RB(.13, .012, .01, .005, K.acc, 0, -.03, .031, 'eyeBar'));
  body.add(spot('headSpot', 0, .02, .36));
  const li = grp('lidar'); at(li, 0, .115, -.18); body.add(li); li.add(at(cyl(.045, .05, .05, K.shellD, 'lidarBody', 28), 0, .025, 0), at(cyl(.046, .046, .015, K.lens, 'lidarWin', 28), 0, .03, 0)); body.add(spot('lidarSpot', 0, .17, -.18));
  body.add(at(cyl(.012, .012, .01, K.alloy, 'powerBtn', 16), .06, .1, -.27), at(cyl(.008, .008, .012, K.acc, 'led', 12), .09, .1, -.27), spot('backSpot', 0, .2, 0));
  // x-ray insides: battery + board
  const ins = grp('insides'); body.add(ins); ins.add(RB(.16, .05, .3, .01, R(0x3a3f46, .5), 0, -.03, -.05, 'battery'), RB(.14, .01, .14, .004, R(0x2f5d3a, .6), 0, .02, .12, 'board'));
  const legs = {FL: [-1, 1], FR: [1, 1], BL: [-1, -1], BR: [1, -1]};
  for (const [L, [s, f]] of Object.entries(legs)) {
    const hip = grp('hip' + L); at(hip, s * .1, -.0, f * .23); body.add(hip);
    hip.add(at(cyl(.045, .045, .06, K.joint, 'motorAb' + L, 24), 0, 0, -f * .02, Math.PI / 2));
    const th = grp('thigh' + L); at(th, s * .075, 0, 0); hip.add(th); th.rotation.x = .55;
    th.add(at(cyl(.05, .05, .055, K.shellD, 'motorHip' + L, 28), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.051, .051, .012, K.coil, 'coilHip' + L, 28), s * .02, 0, 0, 0, 0, Math.PI / 2));
    th.add(at(cyl(.04, .04, .05, K.motorC, 'motorKnee' + L, 24), s * .045, 0, 0, 0, 0, Math.PI / 2));
    th.add(RB(.045, .2, .06, .018, K.shell, 0, -.1, 0, 'thighShell' + L), at(B(.008, .17, .01, K.alloy, 0, 0, 0, 'rod' + L), s * .03, -.1, .015));
    th.add(at(B(.002, .07, .03, K.warn, 0, 0, 0, 'pinchMark' + L + 'a'), s * -.0, -.17, .031));
    const kn = grp('knee' + L); at(kn, 0, -.2, 0); th.add(kn); kn.rotation.x = -1.1;
    kn.add(at(cyl(.028, .028, .05, K.joint, 'kneeJoint' + L, 20), 0, 0, 0, 0, 0, Math.PI / 2));
    kn.add(RB(.03, .2, .035, .012, K.alloy, 0, -.1, 0, 'shin' + L), at(sph(.025, K.rubber, 'foot' + L), 0, -.205, 0));
    kn.add(at(B(.002, .07, .025, K.warn, 0, 0, 0, 'pinchMark' + L + 'b'), 0, -.04, .019));
    th.add(spot('pinch' + L, 0, -.15, .045));
    th.getObjectByName('pinchMark' + L + 'a').visible = false; kn.getObjectByName('pinchMark' + L + 'b').visible = false;
  }
  return root;
}

/** **people/kidArm39** — a child's forearm + hand (~6 years, hand 12 cm), grey matte silhouette style, for the finger-in-the-knee shot. Origin = elbow, hand toward +z.
 * Nodes: 'forearm', 'wrist' (.rotation.x/.z), 'palm', fingers **'f{0..3}_{0..2}'** (index..pinky, curl .rotation.x +), thumb 't_0','t_1' (curl .rotation.z), spot **'tipIndex'** (index fingertip).
 * fx-ep039 handPose(arm,'point'|'fist'|'open'). */
export function kidArm39() {
  const g = grp('kidArm39'), M = K.skin; g.add(at(cyl(.028, .033, .2, M, 'forearm', 20), 0, 0, .1, Math.PI / 2));
  const wr = grp('wrist'); at(wr, 0, 0, .2); g.add(wr); wr.add(at(sc(sph(.03, M), 1.2, .8, 1), 0, 0, 0));
  const palm = RB(.06, .022, .065, .01, M, 0, 0, .035, 'palm'); wr.add(palm);
  const lens = [[.024, .02, .016], [.026, .022, .017], [.024, .02, .016], [.019, .016, .013]];
  lens.forEach((ls, i) => { let par = wr, z = .068; const x = -.021 + i * .014; ls.forEach((l, j) => { const jn = grp(`f${i}_${j}`); at(jn, j ? 0 : x, 0, j ? par.userData.l : z); par.add(jn); jn.userData.l = l;
    jn.add(at(mesh(new THREE.CapsuleGeometry(.0065 - j * .0006, l - .01, 4, 10), M), 0, 0, l / 2, Math.PI / 2)); par = jn; });
    if (i === 0) par.add(spot('tipIndex', 0, 0, ls[2] + .004)); });
  const t0 = grp('t_0'); at(t0, -.032, -.004, .02); t0.rotation.y = -.6; wr.add(t0); t0.add(at(mesh(new THREE.CapsuleGeometry(.0075, .018, 4, 10), M), 0, 0, .014, Math.PI / 2));
  const t1 = grp('t_1'); at(t1, 0, 0, .028); t0.add(t1); t1.add(at(mesh(new THREE.CapsuleGeometry(.0068, .014, 4, 10), M), 0, 0, .011, Math.PI / 2));
  return g;
}

/** **everyday/manual39** — open quick-start booklet (A5, .30 × .21 m open), dark cover, two white pages; **'pageR'** = right page plane (aspect .7, st.screen with fx-ep039 drawManual),
 * 'pageL' (plain, small diagram lines). Lies flat; origin = spine bottom. */
export function manual39() {
  const g = grp('manual39'); g.add(B(.31, .006, .215, K.cover, 0, .003, 0, 'cover'));
  const pl = at(plane(.148, .205, K.paper, 'pageL'), -.077, .008, 0, -Math.PI / 2 + 0, 0, 0); pl.rotation.set(-Math.PI / 2, 0, .04); g.add(pl);
  const pr = at(plane(.148, .205, K.paper, 'pageR'), .077, .008, 0); pr.rotation.set(-Math.PI / 2, 0, -.04); g.add(pr);
  for (let i = 0; i < 6; i++) g.add(B(.1, .0005, .004, R(0x8a8f96, .9), -.08, .0085, -.07 + i * .025));
  return g;
}

export const KITX = {'buildings/lounge39': lounge39, 'robots/homeDog39': homeDog39, 'people/kidArm39': kidArm39, 'everyday/manual39': manual39};
