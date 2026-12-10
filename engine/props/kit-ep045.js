// Media pro 2026-12-10 — kit for ep045-massage ("שתי זרועות רובוטיות, והגב שלכם באמצע."). Fresh world: a calm modern SPA treatment room (oak slat wall, warm cove + sconce light,
// a padded massage bed with a face hole, an overhead sensor bridge with two depth cameras) — warm practical light, dark corners.
//  buildings/spaRoom45 · robots/massageArm45 (ORIGINAL white massage arm on a pedestal: yaw + shoulder + elbow + wrist pitch + tool roll, force-sensor ring, a tool head with three soft contact shapes
//  'palm' / 'forearm' / 'elbow' — no fingers; not a copy of any product). Two arms = one each side of the bed.
// Pairs with people/mannequin-walk (posed prone with fx-ep045 prone()) + pro/smartphone (app slider). FX: fx-ep045.js (+ fx-ep041 bodyCloud for the 3D scan). Our own work → CC0. Export: PORT=8801 python3 tools/make_props.py 45
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const K = { floor: R(0xffffff, .55, 0, {map: planks('#8a6a4e', '#4a3424', [4, 4])}), wall: R(0xd9cdbd, .92), slat: R(0xa47b52, .6), cove: R(0xfff0d8, .4), sconce: R(0xe9dfcc, .7), stone: R(0x7c7770, .8),
  bed: R(0xe9e2d6, .9), bedLeg: R(0x6d4b2e, .5), towel: R(0xf4f2ee, .98), towel2: R(0x8a9a8a, .98), cab: R(0x5a3c26, .55), plant: R(0x4f7a52, .8), pot: R(0xd8cfc2, .7), candle: R(0xf2ecdf, .6),
  bridge: R(0x2b2e33, .45, .4), cam: R(0x15171a, .3, .3), lens: R(0x07080a, .1, .3), acc: R(0x8ea6ff, .45),
  arm: R(0xf2f0ec, .35), armJ: R(0xd9d6d0, .4), armD: R(0x3a3d42, .45, .3), pad: R(0xcfc8bd, .85), padD: R(0xb5ada0, .85), ring: R(0x8ea6ff, .45) };

/** **buildings/spaRoom45** — treatment room 4.6 × 4.0 m, 2.8 m high (cutaway back + left). Massage **'bed'** (1.95 × .72 m, top .72, face hole at +z end, towel) centred at spot **bedSpot** (top centre, head toward +z),
 * overhead sensor **'bridge'** (two posts + beam at 2.35 m over the bed) with depth cameras **'depthCam0/1'** (spots **camSpot0/1**, look down), robot pedestals spots **armSpotL** (x −.75) / **armSpotR** (x +.75) beside the bed,
 * oak slat back wall with a warm **'cove'** strip (spot coveSpot), two wall **'sconce0/1'** (spots sconceSpot0/1 = practical lights), stone side wall, 'cabinet' with rolled towels + candles, plant, a phone stand spot **phoneSpot**.
 * Spots: eyeSpot (standing 1.5 m, foot end), highSpot (above the head end), lowSpot (bed level side), wideSpot. */
export function spaRoom45() {
  const g = grp('spaRoom45'), W = 4.6, D = 4.0, H = 2.8, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); wb.add(B(W, H, .1, K.wall, 0, H / 2, z0 - .05)); for (let i = 0; i < 30; i++) wb.add(B(.06, H - .3, .04, K.slat, x0 + .1 + i * (W - .2) / 29, (H - .3) / 2 + .15, z0 + .02));
  wb.add(B(W - .2, .03, .06, K.cove, 0, H - .12, z0 + .06, 'cove')); g.add(spot('coveSpot', 0, H - .2, z0 + .3));
  g.add(B(.12, H, D, K.stone, x0 - .06, H / 2, 0, 'wallLeft'));
  for (let i = 0; i < 2; i++) { const sc_ = grp('sconce' + i); at(sc_, x0 + .02, 1.7, -1.0 + i * 2.0); g.add(sc_); sc_.add(at(cyl(.07, .09, .22, K.sconce, null, 24), .1, 0, 0), B(.03, .1, .06, K.bedLeg, .02, 0, 0)); g.add(spot('sconceSpot' + i, x0 + .25, 1.72, -1.0 + i * 2.0)); }
  // bed
  const bd = grp('bed'); at(bd, .1, 0, .1); g.add(bd); const L = 1.95, Wb = .72, T = .72;
  bd.add(RB(Wb, .12, L - .18, .05, K.bed, 0, T - .06, -.09, 'bedTop'), RB(Wb * .9, .12, .22, .05, K.bed, 0, T - .06, L / 2 - .1, 'headRest'), at(mesh(new THREE.TorusGeometry(.07, .02, 8, 24), K.bedLeg, 'faceHole'), 0, T, L / 2 - .1, Math.PI / 2));
  for (const x of [-.3, .3]) for (const z of [-.85, .85]) bd.add(B(.06, T - .12, .06, K.bedLeg, x, (T - .12) / 2, z)); bd.add(B(Wb - .1, .03, L - .3, K.bedLeg, 0, .2, 0));
  bd.add(B(Wb + .02, .02, .55, K.towel2, 0, T + .005, -.6, 'towel'));
  bd.add(spot('bedSpot', 0, T, 0));
  // sensor bridge
  const br = grp('bridge'); at(br, .1, 0, .1); g.add(br); for (const z of [-1.3, 1.3]) br.add(B(.08, 2.35, .08, K.bridge, -1.45, 1.175, z), B(.08, 2.35, .08, K.bridge, 1.45, 1.175, z), B(2.98, .08, .08, K.bridge, 0, 2.35, z));
  br.add(B(.08, .08, 2.68, K.bridge, 0, 2.35, 0, 'beam'));
  for (let i = 0; i < 2; i++) { const c = grp('depthCam' + i); at(c, 0, 2.28, -.45 + i * .9); br.add(c); c.add(RB(.18, .05, .05, .01, K.cam), at(cyl(.012, .012, .01, K.lens, null, 12), -.05, -.028, 0), at(cyl(.012, .012, .01, K.lens, null, 12), .05, -.028, 0), B(.02, .006, .006, K.acc, 0, -.026, .02));
    br.add(spot('camSpot' + i, 0, 2.24, -.45 + i * .9)); }
  // cabinet + towels + candles + plant
  const cb = grp('cabinet'); at(cb, x0 + .45, 0, -1.4); g.add(cb); cb.add(B(.5, .85, 1.0, K.cab, 0, .425, 0)); for (let i = 0; i < 4; i++) cb.add(at(cyl(.07, .07, .3, K.towel, null, 20), 0, .92, -.3 + i * .16, 0, 0, Math.PI / 2));
  for (let i = 0; i < 3; i++) cb.add(at(cyl(.035, .035, .08 + i * .03, K.candle, 'candle' + i, 16), .12, .89 + i * .015, .35 + i * .07));
  g.add(at(cyl(.18, .14, .4, K.pot), W / 2 - .5, .2, z0 + .5)); for (let i = 0; i < 9; i++) g.add(at(sc(sph(.14, K.plant), .5, 1.9, .5), W / 2 - .5 + Math.sin(i * 2.4) * .1, .6 + (i % 3) * .14, z0 + .5 + Math.cos(i * 2.4) * .1, Math.sin(i) * .5, 0, Math.cos(i) * .5));
  g.add(spot('armSpotL', .1 - .78, 0, .1 - .05, Math.PI / 2), spot('armSpotR', .1 + .78, 0, .1 - .05, -Math.PI / 2), spot('phoneSpot', .1 + .45, .95, .1 + 1.2));
  g.add(spot('eyeSpot', .1, 1.5, 2.7), spot('highSpot', .1, 2.1, 1.6), spot('lowSpot', 1.6, .95, .6), spot('wideSpot', 2.4, 2.2, 3.6));
  return g;
}

/** **robots/massageArm45** — ORIGINAL white massage arm on a .55 m pedestal (faces +z = toward the bed; place at spaRoom45 armSpotL/R, which already turn it to face the bed).
 * Joints: **'j1'** (yaw .y) → **'j2'** shoulder (.x, + = reaches forward/down) → upper arm .5 m → **'j3'** elbow (.x) → forearm .45 m → **'j4'** wrist pitch (.x) → light-blue **'forceRing'** (force sensor)
 * → **'j5'** tool roll (.y) → **'toolHead'** with three soft contact shapes: **'palm'** (flat oval pad, default pointing down), **'forearmPad'** (long rounded bar), **'elbowTip'** (rounded knob).
 * fx-ep045 reach() aims the arm; tool(arm, 'palm'|'forearm'|'elbow') turns the chosen shape to the skin. Spots 'tcp' (contact point of the active tool), 'baseTop'. */
export function massageArm45() {
  const g = grp('massageArm45'); g.add(RB(.34, .55, .34, .06, K.arm, 0, .275, 0, 'pedestal'), RB(.4, .04, .4, .03, K.armD, 0, .02, 0, 'foot')); g.add(spot('baseTop', 0, .55, 0));
  const j1 = grp('j1'); at(j1, 0, .55, 0); g.add(j1); j1.add(at(cyl(.12, .13, .14, K.armJ, 'turret', 32), 0, .07, 0));
  const j2 = grp('j2'); at(j2, 0, .2, 0); j1.add(j2); j2.add(at(cyl(.09, .09, .2, K.arm, 'shoulder', 32), 0, 0, 0, 0, 0, Math.PI / 2));
  j2.add(at(RB(.12, .12, .5, .05, K.arm, 0, 0, 0, 'upperArm'), 0, 0, .25));
  const j3 = grp('j3'); at(j3, 0, 0, .5); j2.add(j3); j3.add(at(cyl(.075, .075, .17, K.armJ, 'elbow', 28), 0, 0, 0, 0, 0, Math.PI / 2), at(RB(.1, .1, .45, .045, K.arm, 0, 0, 0, 'forearm'), 0, 0, .225));
  const j4 = grp('j4'); at(j4, 0, 0, .45); j3.add(j4); j4.add(at(cyl(.06, .06, .13, K.armJ, 'wrist', 24), 0, 0, 0, 0, 0, Math.PI / 2));
  j4.add(at(cyl(.058, .058, .03, K.ring, 'forceRing', 28), 0, -.07, 0));
  const j5 = grp('j5'); at(j5, 0, -.09, 0); j4.add(j5); const th = grp('toolHead'); j5.add(th);
  th.add(at(cyl(.05, .05, .06, K.armD, 'toolHub', 24), 0, -.03, 0));
  th.add(at(sc(sph(.07, K.pad, 'palm', 28, 18), 1, .32, 1.35), 0, -.08, 0));                                // flat oval 'palm' pad, down
  th.add(at(mesh(new THREE.CapsuleGeometry(.04, .2, 6, 16), K.padD, 'forearmPad'), 0, -.03, .0, 0, 0, Math.PI / 2)); th.getObjectByName('forearmPad').position.set(0, -.02, -.09);  // bar behind
  th.add(at(sph(.035, K.padD, 'elbowTip', 20, 14), 0, -.02, .1));                                            // knob in front
  th.add(spot('tcp', 0, -.105, 0));
  return g;
}

export const KITX = {'buildings/spaRoom45': spaRoom45, 'robots/massageArm45': massageArm45};
