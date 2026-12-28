// Media pro 2026-12-28 run 32 — kit for ep055-bombbot ("תיק נשכח בתחנה. לפעמים, הראשון שמתקרב אליו, הוא בכלל לא שוטר.").
// Fresh world: a generic Israeli-style train platform in daylight (no operator logos, no real station): long platform with a yellow tactile edge, a canopy on columns,
// benches, a blank info screen, rails + ballast, a glass back wall; a police cordon (tape on posts) at the far end; a forgotten travel backpack under a bench.
// A generic tracked bomb-disposal robot (NOT a replica of any maker's model) with a 4-joint arm, cameras and a water disrupter tube; a portable x-ray (generator + imaging plate);
// the technician's rugged control case. Contents of the bag are harmless (clothes, a bottle, a book, a charger) — the script's ending ("סתם תיק שמישהו שכח").
// High level only, no tactics (factcheck 16.12). Our own work → CC0.
//  buildings/station55 · everyday/bag55 · robots/eod55 · everyday/xray55 · everyday/eodControl55. Pairs with fx-ep055.js.
// Export: PORT=8816 python3 tools/make_props.py 55
import {THREE, R, tex, mesh, at, grp, RB, B, cyl, sph, spot, sc, plane, tiles} from './kitlib.js';

const noise = (base, cols, n = 1600, s = 3, rep = [6, 6]) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect((i * 97) % w, (i * 53 + i * i) % h, s, s); } }, 256, 256, rep);
const K = {
  pave: R(0xffffff, .85, 0, {map: tiles('#b9b3a8', '#aea89d', [14, 3], '#8f8a82', 4)}), tactile: R(0xe9c23a, .7), edge: R(0xd8d4cc, .7),
  conc: R(0xa29d94, .9), concD: R(0x85807a, .92), ballast: R(0xffffff, .95, 0, {map: noise('#77726b', ['#68635d', '#86817a', '#5d5953', '#8f8a83'], 2600, 4, [10, 2])}),
  rail: R(0x8a8d91, .4, .7), sleeper: R(0x8f8a82, .85), steel: R(0x9aa0a6, .45, .6), steelD: R(0x5d636a, .5, .5),
  glass: R(0x9fb4c2, .1, .1, {transparent: true, opacity: .35}), frame: R(0x3a3f46, .5, .4), canopy: R(0xe6e4df, .7), canopyU: R(0xcfccc5, .8),
  bench: R(0x8d6a49, .7), benchLeg: R(0x3a3f46, .5, .4), screen: R(0x111318, .3), bin: R(0x5d636a, .6, .3),
  tape: R(0xf2c230, .6), tapeR: R(0xe0402a, .6), post: R(0x3a3e45, .5, .4), cone: R(0xe8742a, .6), white: R(0xf2f2ef, .6),
  // bag
  bag: R(0x3e5a78, .85), bagD: R(0x2f4560, .85), strap: R(0x23262b, .8), zip: R(0x8a8d91, .4, .6),
  shirt: R(0xd9534f, .9), shirt2: R(0xe8e4da, .9), bottle: R(0x7fb7d8, .15, 0, {transparent: true, opacity: .7}), cap: R(0x2b6cb0, .5), book: R(0x2f7d5b, .8), pages: R(0xf1ece0, .9), cable: R(0xf2f2ef, .6),
  // robot
  body: R(0x4a4f45, .6, .2), bodyD: R(0x33372f, .6, .2), track: R(0x1d1f22, .85), wheel: R(0x2b2e34, .6, .3), arm: R(0x55594f, .55, .25), joint: R(0x2b2e34, .5, .4),
  acc: R(0x8ea6ff, .45), lens: R(0x0d0f14, .15, .3), orange: R(0xe8742a, .6), barrel: R(0x2a2d32, .4, .6),
  led: R(0xf4f6ff, .3, 0, {emissive: 0x9aa4c0, emissiveIntensity: .35}), case: R(0x2f3338, .55, .2), plate: R(0xd9dcdf, .5, .1)
};
const own = m => { const c = m.clone(); c.userData.real = true; return c; };

/** **buildings/station55** — train platform (32 × 6 m, top y .95) along x, rails on the −z side, glass back wall on +z. Origin = platform top centre at ground level (platform top y = .95).
 * 'platform' (paving + **'tactile'** yellow strip + white 'edge' at z −2.85), 'track' (ballast + 'rail0/1' + sleepers, y 0 at −z), **'canopy'** (short roof over x −15.5…−5.5, y 4.2, on 'col0..2' — the bag area stays in open daylight for real shadows), **'bench0..3'** (seats .45 above the platform),
 * 'bin0/1', **'infoScreen'** (hanging, plane aspect 2.4 → st.screen), 'backWall' (glass panels + mullions), **'cordon'** (tape on posts across the platform at x 10 + 'cone0..2').
 * Spots: **bagSpot** (on the floor just in front of bench1 — the forgotten bag), **robotStart** (x 9, the robot enters past the cordon), **techSpot** (technician + control case, x 13.5 behind the cordon), **policeSpot0/1**,
 * **wideSpot**, **lowSpot** (robot-height camera near the bag). y of every spot = platform top. */
export function station55() {
  const g = grp('station55'); const PY = .95, Lx = 32, D = 6;
  const pf = grp('platform'); g.add(pf);
  pf.add(B(Lx, PY, D, K.conc, 0, PY / 2 - .002, 0, 'body'));
  const top = mesh(new THREE.PlaneGeometry(Lx, D - .9), own(K.pave), 'pave'); top.rotation.x = -Math.PI / 2; top.position.set(0, PY + .002, .45); pf.add(top);
  pf.add(B(Lx, .012, .55, K.tactile, 0, PY + .006, -2.32, 'tactile'), B(Lx, .014, .3, K.edge, 0, PY + .007, -2.85, 'edge'));
  pf.add(B(Lx, .1, .12, K.concD, 0, PY - .05, -3.04, 'lip'));
  const tr = grp('track'); g.add(tr); const bl = mesh(new THREE.PlaneGeometry(Lx + 20, 4.6), own(K.ballast), 'ballast'); bl.rotation.x = -Math.PI / 2; bl.position.set(0, .01, -5.4); tr.add(bl);
  for (let x = -Lx / 2 - 9; x < Lx / 2 + 9; x += .65) tr.add(B(.26, .14, 2.6, K.sleeper, x, .08, -5.4));
  for (const [i, z] of [[0, -6.12], [1, -4.68]]) tr.add(B(Lx + 20, .15, .07, K.rail, 0, .22, z, 'rail' + i));
  // canopy on columns
  const cn = grp('canopy'); g.add(cn); cn.add(B(10, .18, 4.6, K.canopy, -10.5, PY + 3.3, .2, 'roof'), B(10, .04, 4.4, K.canopyU, -10.5, PY + 3.2, .2, 'roofUnder'));
  for (let i = 0; i < 3; i++) { const x = -14.5 + i * 4; cn.add(at(cyl(.11, .13, 3.25, K.steelD, 'col' + i, 20), x, PY + 1.62, 1.2)); cn.add(B(.08, .3, 4.2, K.steelD, x, PY + 3.05, .2)); }
  // info screen hanging from the canopy
  { const s = grp('screenBox'); at(s, -9, PY + 2.55, -.6); cn.add(s); s.add(RB(1.5, .66, .1, .02, K.frame, 0, 0, 0)); const sc_ = plane(1.4, .58, K.screen, 'infoScreen'); at(sc_, 0, 0, -.052, 0, Math.PI, 0); s.add(sc_);
    for (const x of [-.6, .6]) s.add(at(cyl(.012, .012, .6, K.steelD, null, 8), x, .62, 0)); }
  // back wall: glass panels with mullions
  { const bw = grp('backWall'); g.add(bw); for (let i = 0; i < 16; i++) { const x = -15 + i * 2; bw.add(B(1.96, 2.6, .03, K.glass, x, PY + 1.3, 2.95)); bw.add(B(.06, 2.7, .08, K.frame, x - 1, PY + 1.35, 2.95)); }
    bw.add(B(Lx, .08, .1, K.frame, 0, PY + 2.65, 2.95), B(Lx, .08, .1, K.frame, 0, PY + .02, 2.95)); }
  // benches + bins
  [[-9, 0], [-2, 1], [5, 2], [-14, 3]].forEach(([x, i]) => { const b = grp('bench' + i); at(b, x, PY, 1.9); g.add(b);
    for (let k = 0; k < 4; k++) b.add(RB(1.8, .035, .09, .01, K.bench, 0, .45, -.18 + k * .11)); for (let k = 0; k < 3; k++) b.add(at(RB(1.8, .035, .09, .01, K.bench, 0, .62 + k * .11, .24), 0, 0, 0, -.12));
    for (const sx of [-.75, .75]) b.add(B(.05, .45, .5, K.benchLeg, sx, .225, 0), B(.05, .4, .05, K.benchLeg, sx, .65, .26)); });
  for (const [i, x] of [[0, -5.5], [1, 8]]) g.add(at(cyl(.22, .2, .75, K.bin, 'bin' + i, 20), x, PY + .375, 2.2));
  // cordon: tape across the platform on posts + cones
  { const co = grp('cordon'); at(co, 10, PY, 0); g.add(co); const zs = [-2.4, -.8, .8, 2.4];
    zs.forEach((z, i) => { co.add(at(cyl(.025, .03, 1.0, K.post, 'post' + i, 10), 0, .5, z), at(cyl(.16, .16, .03, K.post, null, 16), 0, .015, z)); });
    for (let i = 0; i < zs.length - 1; i++) { const n = 10, L = zs[i + 1] - zs[i]; for (let k = 0; k < n; k++) co.add(B(.004, .07, L / n + .002, k % 2 ? K.tape : K.white, 0, .92 - .03 * Math.sin(Math.PI * (k + .5) / n), zs[i] + L * (k + .5) / n)); }
    for (let i = 0; i < 3; i++) { const c = grp('cone' + i); at(c, -.6 + i * .1, 0, -1.6 + i * 1.6); co.add(c); c.add(at(mesh(new THREE.ConeGeometry(.15, .5, 20), K.cone), 0, .27, 0), B(.36, .03, .36, K.cone, 0, .015, 0), at(cyl(.1, .12, .07, K.white, null, 20), 0, .3, 0)); } }
  g.add(spot('bagSpot', -2.1, PY, 1.05), spot('robotStart', 9, PY, -.6, -Math.PI / 2), spot('techSpot', 13.5, PY, -.4, -Math.PI / 2), spot('policeSpot0', 11.2, PY, 1.6, -Math.PI / 2), spot('policeSpot1', 11.8, PY, -1.9, -Math.PI / 2),
    spot('wideSpot', 10, PY + 5, 11), spot('lowSpot', -.4, PY + .5, .1));
  return g;
}

/** **everyday/bag55** — forgotten travel backpack (~.48 × .3 × .22 m), lying on its back side, front = +z. Two halves so the fx can 'tear' it open: **'halfL'** / **'halfR'** (pivot at the bottom edge),
 * 'straps', 'zip'. Inside **'contents'**: 'shirt' (folded), 'shirt2', 'bottle' (+ 'cap'), 'book', 'charger' (cable coil) — harmless everyday things. Spots **topSpot** (top centre), **xraySpot** (centre of mass). */
export function bag55() {
  const g = grp('bag55'), W = .48, H = .3, Dp = .22;
  for (const [n, s] of [['halfL', -1], ['halfR', 1]]) { const h = grp(n); at(h, s * .005, 0, 0); g.add(h); const m = s < 0 ? own(K.bag) : own(K.bag);
    h.add(RB(W / 2, H, Dp, .05, m, s * W / 4, H / 2, 0, n + 'Body')); h.add(RB(W / 2 - .04, H * .5, .05, .02, K.bagD, s * W / 4, H * .35, Dp / 2 + .015, n + 'Pocket'));
    h.add(B(.012, H * .9, Dp * .9, K.zip, s * -.002, H / 2, 0)); h.add(RB(.06, .03, .04, .01, K.strap, s * W / 4, H + .005, -.02)); }
  const st = grp('straps'); g.add(st); for (const x of [-.09, .09]) st.add(RB(.05, H * .9, .015, .006, K.strap, x, H / 2, -Dp / 2 - .01));
  const ct = grp('contents'); g.add(ct);
  ct.add(RB(.2, .045, .16, .02, own(K.shirt), -.08, .06, 0, 'shirt'), RB(.18, .04, .15, .02, own(K.shirt2), -.06, .11, .01, 'shirt2'));
  const bt = grp('bottle'); at(bt, .12, .05, 0, 0, 0, Math.PI / 2); ct.add(bt); bt.add(at(cyl(.032, .032, .2, own(K.bottle), 'bottleBody', 20), 0, 0, 0), at(cyl(.018, .018, .03, K.cap, 'cap', 14), 0, .11, 0));
  ct.add(RB(.15, .03, .2, .005, own(K.book), .1, .13, 0, 'book'), B(.142, .022, .19, K.pages, .103, .13, 0));
  ct.add(at(mesh(new THREE.TorusGeometry(.04, .006, 6, 24), own(K.cable), 'charger'), -.14, .16, .05, Math.PI / 2));
  g.add(spot('topSpot', 0, H + .02, 0), spot('xraySpot', 0, H / 2, 0));
  return g;
}

/** **robots/eod55** — generic tracked bomb-disposal robot (~1.0 m long, .6 m wide), front = +z, origin on the ground.
 * Chassis 'chassis' + tracks **'trackL/R'** (tread plates 'treadL0..' / 'treadR0..' in groups; fx scrolls them) with road wheels 'wheelL0..3/R0..3' (.rotation.x), front **'flipperL/R'** (.rotation.x, raise for stairs),
 * deck: **'turret'** (.y) → **'shoulder'** (.x) → **'elbow'** (.x) → **'wrist'** (.x) → **'wristRoll'** (.z) → 'gripper' (**'jawA'/'jawB'** .position.x ±), **'armCam'** on the wrist (camSpot 'armCamSpot'),
 * **'disrupter'** (dark tube along the forearm, 'muzzleSpot' at its tip, aims where the gripper points), **'mast'** (~1.05 m) → **'mastCam'** (pan .y; 'mastCamSpot' — the POV camera: sees the arm below it reaching to the bag), front **'driveCam'** ('driveCamSpot'), solid 'lampL/R', 'antenna' whip,
 * light-blue joint rings 'ring*' (brand accent). Rest pose = arm folded back over the deck. */
export function eod55() {
  const g = grp('eod55'); const cz = .5;
  const ch = grp('chassis'); g.add(ch); ch.add(RB(.42, .2, .86, .03, own(K.body), 0, .24, 0, 'hull'), RB(.44, .05, .7, .02, K.bodyD, 0, .36, -.02, 'deck'));
  ch.add(RB(.3, .08, .16, .02, K.bodyD, 0, .3, .43, 'nose'));
  for (const [s, n] of [[-1, 'L'], [1, 'R']]) { const t = grp('track' + n); at(t, s * .27, 0, 0); g.add(t);
    t.add(RB(.1, .22, .96, .1, K.track, 0, .14, 0, 'belt' + n)); for (let i = 0; i < 4; i++) t.add(at(cyl(.075, .075, .085, K.wheel, 'wheel' + n + i, 20), s * .002, .12, -.33 + i * .22, 0, 0, Math.PI / 2));
    const tg = grp('tread' + n); t.add(tg); for (let i = 0; i < 22; i++) tg.add(B(.104, .012, .025, K.joint, 0, .018, -.46 + i * .044, 'tread' + n + i));
    const fl = grp('flipper' + n); at(fl, s * .07, .14, .44); g.add(fl); fl.add(RB(.07, .12, .4, .05, K.track, 0, 0, .16), at(cyl(.06, .06, .075, K.wheel, null, 20), 0, 0, .34, 0, 0, Math.PI / 2)); }
  // cameras + lamps
  ch.add(RB(.1, .06, .05, .015, K.bodyD, 0, .3, .52, 'driveCam'), at(cyl(.018, .018, .01, K.lens, null, 16), 0, .3, .546, Math.PI / 2)); g.add(spot('driveCamSpot', 0, .3, .56));
  for (const [x, n] of [[-.13, 'L'], [.13, 'R']]) ch.add(at(cyl(.025, .025, .02, K.led, 'lamp' + n, 16), x, .3, .52, Math.PI / 2));
  const ms = grp('mast'); at(ms, -.15, .39, -.34); g.add(ms); ms.add(at(cyl(.02, .02, .66, K.steelD, null, 10), 0, .33, 0)); const mc = grp('mastCam'); at(mc, 0, .68, 0); ms.add(mc);
  mc.add(RB(.09, .07, .1, .015, K.bodyD, 0, 0, 0, 'mastCamBody'), at(cyl(.022, .022, .01, K.lens, null, 16), 0, 0, .052, Math.PI / 2), spot('mastCamSpot', 0, 0, .07));
  g.add(at(cyl(.004, .003, .5, K.joint, 'antenna', 6), .17, .62, -.38));
  // arm
  const tu = grp('turret'); at(tu, .02, .385, .08); g.add(tu); tu.add(at(cyl(.1, .11, .07, K.joint, 'turretBase', 24), 0, .035, 0), at(mesh(new THREE.TorusGeometry(.105, .008, 6, 28), own(K.acc), 'ringT'), 0, .07, 0, Math.PI / 2));
  const sh = grp('shoulder'); at(sh, 0, .12, 0); tu.add(sh); sh.add(at(cyl(.055, .055, .14, K.joint, null, 20), 0, 0, 0, 0, 0, Math.PI / 2), at(mesh(new THREE.TorusGeometry(.056, .006, 6, 24), own(K.acc), 'ringS'), .075, 0, 0, 0, Math.PI / 2, 0));
  sh.add(RB(.07, .07, .55, .02, own(K.arm), 0, 0, .27, 'upperArm'));
  const el = grp('elbow'); at(el, 0, 0, .55); sh.add(el); el.add(at(cyl(.045, .045, .12, K.joint, null, 20), 0, 0, 0, 0, 0, Math.PI / 2), at(mesh(new THREE.TorusGeometry(.046, .006, 6, 24), own(K.acc), 'ringE'), .065, 0, 0, 0, Math.PI / 2, 0));
  el.add(RB(.06, .06, .5, .02, own(K.arm), 0, 0, .25, 'foreArm'));
  // disrupter tube along the forearm (above it), muzzle a bit behind the jaws
  const di = grp('disrupter'); at(di, 0, .065, .08); el.add(di); di.add(at(cyl(.022, .022, .46, K.barrel, 'barrel', 16), 0, 0, .23, Math.PI / 2), at(cyl(.028, .028, .04, K.joint, null, 16), 0, 0, .02, Math.PI / 2), at(cyl(.026, .022, .03, K.orange, 'muzzleRing', 16), 0, 0, .45, Math.PI / 2));
  for (const z of [.1, .34]) di.add(B(.02, .05, .025, K.joint, 0, -.035, z)); di.add(spot('muzzleSpot', 0, 0, .48));
  const wr = grp('wrist'); at(wr, 0, 0, .5); el.add(wr); wr.add(at(cyl(.04, .04, .1, K.joint, null, 20), 0, 0, 0, 0, 0, Math.PI / 2));
  const rl = grp('wristRoll'); at(rl, 0, 0, .06); wr.add(rl); rl.add(at(cyl(.04, .04, .06, K.joint, null, 20), 0, 0, 0, Math.PI / 2), at(mesh(new THREE.TorusGeometry(.041, .005, 6, 24), own(K.acc), 'ringW'), 0, 0, .032));
  const gr = grp('gripper'); at(gr, 0, 0, .05); rl.add(gr); gr.add(RB(.14, .04, .05, .01, K.bodyD, 0, 0, 0, 'palm'));
  for (const [n, s] of [['jawA', -1], ['jawB', 1]]) { const j = grp(n); at(j, s * .04, 0, .02); gr.add(j); j.add(RB(.016, .05, .14, .006, K.steelD, 0, 0, .07), RB(.02, .055, .03, .006, K.track, -s * .006, 0, .13)); }
  gr.add(spot('gripSpot', 0, 0, .14));
  const ac = grp('armCam'); at(ac, 0, -.045, .02); wr.add(ac); ac.add(RB(.05, .035, .05, .01, K.bodyD, 0, 0, 0), at(cyl(.012, .012, .008, K.lens, null, 14), 0, 0, .027, Math.PI / 2), spot('armCamSpot', 0, 0, .04));
  // rest pose: arm folded back
  sh.rotation.x = -2.55; el.rotation.x = 2.6; wr.rotation.x = .3;
  return g;
}

/** **everyday/xray55** — portable x-ray: **'source'** (generator box .32 × .2 × .18 on a short tripod, 'beamSpot' at its window, faces +z) + **'panel'** (imaging plate .4 × .5 on a foot, 'panelFace' faces −z toward the source,
 * 'panelSpot'). Place the bag between them: source at z −.5, panel at z +.4 (default spacing in the model). */
export function xray55() {
  const g = grp('xray55');
  const so = grp('source'); at(so, 0, 0, -.5); g.add(so); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; so.add(at(cyl(.008, .008, .32, K.steelD, null, 6), Math.cos(a) * .1, .14, Math.sin(a) * .1, Math.sin(a) * .35, 0, -Math.cos(a) * .35)); }
  so.add(RB(.32, .2, .18, .02, own(K.plate), 0, .38, 0, 'genBox'), RB(.12, .1, .01, .01, K.lens, 0, .38, .092, 'window'), RB(.16, .025, .025, .01, K.joint, 0, .495, 0, 'handle'), at(cyl(.008, .008, .005, own(K.acc), 'genLed', 10), .11, .44, .092, Math.PI / 2));
  so.add(spot('beamSpot', 0, .38, .1));
  const pn = grp('panel'); at(pn, 0, 0, .4); g.add(pn); pn.add(RB(.4, .5, .03, .015, own(K.plate), 0, .3, 0, 'plate'), B(.36, .44, .004, K.case, 0, .3, -.016, 'panelFace'), B(.3, .03, .2, K.joint, 0, .015, 0, 'foot'));
  pn.add(spot('panelSpot', 0, .3, -.02));
  return g;
}

/** **everyday/eodControl55** — technician's rugged control case (open): base with two sticks 'stickL/R' + buttons, lid with **'ctrlScreen'** (aspect 1.6 → st.screen), on a folding 'stand' (top .8). Front (user side) = +z. */
export function eodControl55() {
  const g = grp('eodControl55');
  const sd = grp('stand'); g.add(sd); sd.add(B(.62, .03, .42, K.frame, 0, .8, 0)); for (const [x, z] of [[-.27, -.17], [.27, -.17], [-.27, .17], [.27, .17]]) sd.add(at(cyl(.014, .014, .8, K.frame, null, 8), x, .4, z));
  const bs = grp('caseBase'); at(bs, 0, .815, 0); g.add(bs); bs.add(RB(.56, .1, .38, .02, own(K.case), 0, .05, 0, 'base'), B(.5, .01, .32, K.joint, 0, .1, 0));
  for (const [x, n] of [[-.17, 'L'], [.17, 'R']]) { bs.add(at(cyl(.03, .035, .02, K.joint, null, 16), x, .11, .06)); const s = grp('stick' + n); at(s, x, .12, .06); bs.add(s); s.add(at(cyl(.008, .008, .07, K.steelD, null, 8), 0, .035, 0), at(sph(.016, K.track, null, 12, 8), 0, .075, 0)); }
  for (let i = 0; i < 4; i++) bs.add(at(cyl(.01, .01, .01, i % 2 ? own(K.acc) : K.orange, null, 10), -.06 + i * .04, .108, .1));
  const lid = grp('lid'); at(lid, 0, .1, -.19, -.25); bs.add(lid); lid.add(RB(.56, .38, .04, .02, own(K.case), 0, .19, -.02, 'lidBody')); const s = plane(.46, .29, K.screen, 'ctrlScreen'); at(s, 0, .19, .002); lid.add(s);
  return g;
}

export const KITX = {'buildings/station55': station55, 'everyday/bag55': bag55, 'robots/eod55': eod55, 'everyday/xray55': xray55, 'everyday/eodControl55': eodControl55};
