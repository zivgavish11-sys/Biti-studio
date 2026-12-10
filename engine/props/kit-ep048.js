// Media pro 2026-12-10 run 26 — kit for ep048-blooddraw ("לפני שהיא דוקרת, המכונה הזאת רואה לכם את הווריד מתחת לעור."). Fresh world: an outpatient blood-draw room
// (pale sea-green walls, speckled vinyl floor, white counter with tube racks, a generic sharps bin and glove boxes, daylight window with horizontal blinds, an exam lamp on an arm, staff desk).
//  buildings/drawClinic48 · robots/veinBot48 (ORIGINAL tabletop blood-draw machine: padded arm cradle + cuff, a head over the inner elbow with a near-infrared bar, an ultrasound probe and an angled needle carriage,
//  tube rack, patient button, status screen — not a copy of any product) · people/patientArm48 (forearm + upper arm, palm up, x-ray skin with a vein near the surface and a deeper artery).
// Pairs with people/mannequin-sit (patient, fx seatPatient hides its own left arm) + people/mannequin-walk (staff). FX: fx-ep048.js. Our own work → CC0. Export: PORT=8804 python3 tools/make_props.py 48
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const K = { vinyl: R(0xffffff, .6, 0, {map: tex((c, w, h) => { c.fillStyle = '#c9cdca'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = ['#b3b8b5', '#dfe2df', '#9fa5a2'][i % 3]; c.fillRect((i * 97) % w, (i * 53 + i * i) % h, 2, 2); } }, 256, 256, [4, 4])}),
  wall: R(0xc4d4cb, .92), wallW: R(0xf1f1ee, .92), lam: R(0xf4f4f2, .45), lamD: R(0xd9dcdc, .45), top: R(0xe4e6e4, .35), steel: R(0xc4c8cc, .25, .8), handle: R(0x9aa0a6, .3, .7),
  sharps: R(0xe8c23a, .55), sharpsLid: R(0xc8432f, .5), glove: R(0x7fa6c9, .7), rack: R(0xf2f2f0, .5), capR: R(0x8a2c2f, .5), capP: R(0x7f6aa8, .5), capG: R(0x9aa0a6, .5), capY: R(0xd9b13b, .5),
  frame: R(0xe9e9e6, .4), glass: R(0xc8dbe6, .05, 0, {transparent: true, opacity: .15}), slat: R(0xf0efea, .6), chairF: R(0x8a9096, .35, .6), pad: R(0x46637a, .75), padL: R(0x5a7790, .75),
  desk: R(0xe9e6df, .5), mon: R(0x141518, .3, .3), monScr: R(0x1d2530, .4), lampArm: R(0xdedfdc, .4, .3), shade: R(0xf2f2ef, .6), bulb: R(0xfff6e6, .4), plant: R(0x557a4f, .85), pot: R(0xf0efea, .6),
  dev: R(0xf3f3f1, .35), devD: R(0x2c2f34, .4), cradle: R(0x5d6b78, .8), cuffM: R(0x4f6fe0, .7), nir: R(0x2b2240, .3), acc: R(0x8ea6ff, .45), probe: R(0xdcdfe3, .35), gel: R(0xbcd3e6, .1),
  needle: R(0xd7dbe0, .15, .9), hub: R(0x8ea6ff, .45), tubeC: R(0xe3ebf0, .05, 0, {transparent: true, opacity: .45}), blood: R(0x7a1f24, .55), line: R(0xd9dee3, .1, 0, {transparent: true, opacity: .5}),
  btn: R(0x8ea6ff, .45), scr: R(0x16202b, .3), skin: R(0xb5b0ab, .7), vein: R(0x3f5a8c, .6), artery: R(0x8a2c2f, .6) };

/** **buildings/drawClinic48** — outpatient blood-draw room 4.6 × 3.8 m, 2.7 m high (cutaway back + left). Back wall: white **'counter'** (top .92) with drawers, steel 'sink', 'tubeRacks' with coloured caps, generic yellow **'sharps'** bin, 'gloveBox0..2'.
 * Left wall: daylight **'window'** with horizontal **'blinds'** (windowSpot). Centre: **'deviceTable'** (top .74) → spot **deviceSpot** (veinBot48 origin, arm axis = +x), blood-draw chair **'drawChair'** (padded seat + armrests) → spot **patientSpot**
 * (people/mannequin-sit origin, faces +z; fx seatPatient puts it there), exam **'examLamp'** on a wall arm (lampSpot = practical), staff **'desk'** + monitor ('monScreen') at the right. Spots **staffSpot** (standing staff, faces the machine),
 * eyeSpot (seated eye level), highSpot, closeSpot (inner elbow close-up), wideSpot. */
export function drawClinic48() {
  const g = grp('drawClinic48'), W = 4.6, D = 3.8, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.vinyl, 0, -.02, 0, 'floor'), B(W, H, .1, K.wall, 0, H / 2, z0 - .05, 'wallBack'), B(W, .12, .02, K.lamD, 0, .06, z0 + .01));
  const ct = grp('counter'); g.add(ct); const cx0 = x0 + .1, cx1 = .9, cw = cx1 - cx0;
  ct.add(B(cw, .88, .6, K.lam, (cx0 + cx1) / 2, .44, z0 + .3)); for (let i = 0; i < 5; i++) { const x = cx0 + .04 + i * (cw - .08) / 5 + (cw - .08) / 10; ct.add(B((cw - .08) / 5 - .02, .2, .015, K.lamD, x, .76, z0 + .605), B((cw - .08) / 5 - .02, .52, .015, K.lamD, x, .36, z0 + .605), B(.12, .012, .02, K.handle, x, .78, z0 + .615)); }
  ct.add(B(cw + .02, .04, .62, K.top, (cx0 + cx1) / 2, .9, z0 + .31, 'counterTop'), B(.42, .02, .34, K.steel, -1.6, .925, z0 + .3, 'sink'), tube([[-1.6, .92, z0 + .05], [-1.6, 1.15, z0 + .05], [-1.6, 1.17, z0 + .2]], .011, K.steel, 'tap'));
  for (let r = 0; r < 2; r++) { const rk = grp('tubeRack' + r); at(rk, -.8 + r * .35, .92, z0 + .3); ct.add(rk); rk.add(B(.26, .05, .08, K.rack, 0, .025, 0)); for (let i = 0; i < 6; i++) rk.add(at(cyl(.007, .007, .09, K.tubeC, null, 10), -.1 + i * .04, .06, 0), at(cyl(.008, .008, .018, [K.capR, K.capP, K.capG, K.capY][(i + r) % 4], null, 10), -.1 + i * .04, .11, 0)); }
  const sp = grp('sharps'); at(sp, .55, .92, z0 + .25); ct.add(sp); sp.add(RB(.2, .22, .16, .02, K.sharps, 0, .11, 0), B(.21, .03, .17, K.sharpsLid, 0, .23, 0));
  for (let i = 0; i < 3; i++) g.add(B(.25, .12, .12, K.glove, -.6 + i * .3, 1.62, z0 + .07, 'gloveBox' + i)); g.add(B(1.0, .02, .16, K.lam, -.3, 1.55, z0 + .08));
  // left wall + window + blinds
  const X = x0 - .05, wz0 = -.9, wz1 = .5, wy0 = .95, wy1 = 2.2; const wl = grp('wallLeft'); g.add(wl);
  wl.add(B(.1, wy0, D, K.wallW, X, wy0 / 2, 0), B(.1, H - wy1, D, K.wallW, X, (H + wy1) / 2, 0), B(.1, wy1 - wy0, wz0 - z0, K.wallW, X, (wy0 + wy1) / 2, (z0 + wz0) / 2), B(.1, wy1 - wy0, D / 2 - wz1, K.wallW, X, (wy0 + wy1) / 2, (wz1 + D / 2) / 2));
  const wn = grp('window'); g.add(wn); wn.add(at(plane(wz1 - wz0, wy1 - wy0, K.glass, 'glass'), X, (wy0 + wy1) / 2, (wz0 + wz1) / 2, 0, Math.PI / 2), B(.12, .05, wz1 - wz0, K.frame, X, wy0, (wz0 + wz1) / 2), B(.12, .05, wz1 - wz0, K.frame, X, wy1, (wz0 + wz1) / 2));
  wn.add(at(plane(5, 3, R(0xffffff, 1, 0, {map: tex((c, w, h) => { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#b9d2e6'); gg.addColorStop(1, '#e8eef0'); c.fillStyle = gg; c.fillRect(0, 0, w, h); c.fillStyle = '#d9d4c8'; c.fillRect(0, h * .55, w * .45, h * .45); c.fillStyle = '#cfc9bb'; c.fillRect(w * .5, h * .45, w * .5, h * .55); }, 256, 256)}), 'outside'), X - 1.5, 1.5, (wz0 + wz1) / 2, 0, Math.PI / 2));
  const bl = grp('blinds'); g.add(bl); for (let i = 0; i < 22; i++) bl.add(at(B(.05, .004, wz1 - wz0 - .04, K.slat), X + .07, wy1 - .04 - i * .045, (wz0 + wz1) / 2, 0, 0, -.6)); g.add(spot('windowSpot', X + .5, 1.6, (wz0 + wz1) / 2));
  // device table + chair
  const tb = grp('deviceTable'); at(tb, .5, 0, .05); g.add(tb); tb.add(RB(.9, .04, .55, .015, K.desk, 0, .72, 0)); for (const x of [-.4, .4]) for (const z of [-.23, .23]) tb.add(at(cyl(.018, .018, .7, K.chairF, null, 10), x, .35, z));
  g.add(spot('deviceSpot', .5, .74, .02));
  const ch = grp('drawChair'); at(ch, -.25, 0, -.12); g.add(ch); ch.add(RB(.55, .1, .5, .04, K.pad, 0, .47, 0), RB(.55, .65, .1, .04, K.pad, 0, .85, -.23), RB(.12, .05, .5, .02, K.padL, -.33, .68, .02, 'armrestR'), RB(.12, .05, .5, .02, K.padL, .33, .68, .02, 'armrestL'));
  for (const x of [-.24, .24]) for (const z of [-.2, .2]) ch.add(at(cyl(.016, .016, .42, K.chairF, null, 10), x, .21, z)); for (const x of [-.33, .33]) ch.add(at(cyl(.014, .014, .22, K.chairF, null, 10), x, .56, .15));
  g.add(spot('patientSpot', -.25, 0, .23));
  // exam lamp, staff desk, plant
  const el = grp('examLamp'); at(el, x0 + .05, 1.75, 1.0); g.add(el); el.add(B(.04, .14, .1, K.lampArm, 0, 0, 0), tube([[0, 0, 0], [.45, .1, -.1], [.75, -.05, -.2]], .012, K.lampArm, 'arm')); const ls = lampShade('lampHead', .05, .1, .1, K.shade, K.bulb); at(ls, .75, -.15, -.2); el.add(ls);
  g.add(spot('lampSpot', x0 + .8, 1.55, .8));
  const dk = grp('desk'); at(dk, 1.75, 0, 1.0, 0, -Math.PI / 2); g.add(dk); dk.add(B(1.1, .035, .6, K.desk, 0, .74, 0), B(.03, .72, .55, K.chairF, -.52, .36, 0), B(.03, .72, .55, K.chairF, .52, .36, 0));
  dk.add(B(.5, .3, .02, K.mon, 0, 1.0, -.18), at(plane(.47, .27, K.monScr, 'monScreen'), 0, 1.0, -.169), B(.04, .12, .03, K.mon, 0, .82, -.19)); dk.getObjectByName('monScreen').userData.aspect = .47 / .27;
  g.add(at(cyl(.13, .11, .3, K.pot, null, 16), 2.0, .15, z0 + .4)); for (let i = 0; i < 8; i++) g.add(at(sc(sph(.12, K.plant), .5, 2, .5), 2.0 + Math.sin(i * 2.4) * .08, .55 + (i % 3) * .12, z0 + .4 + Math.cos(i * 2.4) * .08, Math.sin(i) * .5, 0, Math.cos(i) * .5));
  g.add(spot('staffSpot', 1.3, 0, -.45, -Math.PI * .7), spot('eyeSpot', .3, 1.15, 1.6), spot('highSpot', .9, 1.9, 1.3), spot('closeSpot', .55, 1.05, .45), spot('wideSpot', 2.2, 2.1, 3.2));
  return g;
}

/** **robots/veinBot48** — ORIGINAL tabletop blood-draw machine, .72 (x) × .38 (z) × .46 m. ARM AXIS = local +x (hand toward +x, shoulder toward −x); the inner elbow sits at spot **creaseSpot** (local (0, .115, 0)).
 * 'base' slab, padded **'cradle'** (trough along x) + 'handRest', blue **'cuff'** ring around the upper arm (fx cuff squeeze), rear **'tower'** with the angled **'screen'** (aspect 1.6 → drawStatus),
 * overhead **'head'** (over the crease): **'nirBar'** (near-infrared emitter, dark violet strip facing down), **'usProbe'** group (slides down .position.y; 'probeTip'), **'needleCarriage'** (from the hand side, tilted 20°, pointing at the crease)
 * → **'needleSlide'** (moves along the carriage's local −x; fx needle()) with 'needle' + light-blue 'hub'. **'tubeRack'** with **'tube0..2'** + **'blood0..2'** (scale.y = fill) and a clear 'line' from the hub, patient **'button'** (front, +z).
 * Spots creaseSpot, shoulderSpot (where the patient's shoulder joint goes, for fx seatPatient), handSpot. */
export function veinBot48() {
  const g = grp('veinBot48'); g.add(RB(.72, .05, .38, .02, K.dev, 0, .025, 0, 'base'));
  const cr = grp('cradle'); g.add(cr); cr.add(RB(.62, .05, .13, .025, K.cradle, .03, .075, 0, 'cradlePad'), RB(.62, .05, .02, .01, K.dev, .03, .1, -.065), RB(.62, .05, .02, .01, K.dev, .03, .1, .065), RB(.12, .04, .14, .02, K.cradle, .3, .085, 0, 'handRest'));
  const cf = grp('cuff'); at(cf, -.2, .235 - .005, -.05); g.add(cf); cf.add(mesh(new THREE.TorusGeometry(.058, .02, 12, 32), K.cuffM, 'cuffBand')); cf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-.12, .09, -.04).normalize());
  g.add(spot('creaseSpot', 0, .115, 0), spot('shoulderSpot', -.31, .34, -.09), spot('handSpot', .3, .12, 0));
  const tw = grp('tower'); at(tw, -.02, 0, -.15); g.add(tw); tw.add(RB(.26, .42, .08, .03, K.dev, 0, .25, 0, 'towerBody'), RB(.18, .03, .3, .015, K.dev, 0, .44, .12, 'boom'));
  const sc_ = at(plane(.16, .1, K.scr, 'screen'), 0, .3, .0415); sc_.userData.aspect = 1.6; tw.add(sc_);
  const hd = grp('head'); at(hd, 0, .41, 0); g.add(hd); hd.add(RB(.2, .06, .1, .02, K.dev, 0, 0, 0, 'headBody'), B(.16, .008, .03, K.nir, 0, -.033, -.02, 'nirBar'), B(.16, .002, .004, K.acc, 0, -.03, .005));
  const us = grp('usProbe'); at(us, 0, -.03, .025); hd.add(us); us.add(RB(.035, .12, .025, .01, K.probe, 0, -.06, 0, 'probeBody'), at(cyl(.016, .016, .006, K.gel, 'probeTip', 16), 0, -.123, 0));
  const nc = grp('needleCarriage'); at(nc, .16, .2, 0, 0, 0, .35); g.add(nc); nc.add(RB(.24, .025, .035, .01, K.dev, -.01, -.022, 0, 'rail'), at(cyl(.005, .005, .08, K.devD, null, 8), .1, .04, 0));
  const ns = grp('needleSlide'); nc.add(ns); ns.add(at(cyl(.012, .012, .03, K.hub, 'hub', 16), .0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.0015, .0015, .05, K.needle, 'needle', 8), -.04, 0, 0, 0, 0, Math.PI / 2));
  const rk = grp('tubeRack'); at(rk, .2, .05, -.14); g.add(rk); rk.add(B(.14, .04, .05, K.dev, 0, .02, 0)); for (let i = 0; i < 3; i++) { rk.add(at(cyl(.008, .008, .09, K.tubeC, 'tube' + i, 12), -.045 + i * .045, .085, 0), at(cyl(.009, .009, .016, [K.capR, K.capP, K.capY][i], null, 12), -.045 + i * .045, .136, 0));
    const b = at(cyl(.0068, .0068, .086, K.blood, 'blood' + i, 10), -.045 + i * .045, .042, 0); b.geometry.translate(0, .043, 0); b.scale.y = .001; rk.add(b); }
  g.add(tube([[.22, .21, 0], [.26, .24, -.06], [.2, .2, -.13], [.155, .18, -.14]], .003, K.line, 'line', 20));
  g.add(at(cyl(.03, .03, .02, K.btn, 'button', 28), .22, .06, .16, Math.PI / 2), at(cyl(.04, .04, .012, K.dev, null, 28), .22, .06, .152, Math.PI / 2));
  return g;
}

/** **people/patientArm48** — an adult left arm, palm up, origin = the inner-elbow crease (place at veinBot48 creaseSpot; same rotation). Forearm + hand along +x, upper arm rises back toward the shoulder (−x, up).
 * **'skin'** group (grey mannequin tone; fade it for the x-ray, fx skinX), **'vein'** (dark blue-grey tube 4–5 mm under the skin, crossing the crease), **'artery'** (deeper, dark red, offset), 'veinTarget' spot (where the needle aims). */
export function patientArm48() {
  const g = grp('patientArm48'), sk = grp('skin'); g.add(sk);
  sk.add(tube([[-.31, .225, -.09], [-.2, .12, -.05], [-.08, .03, -.01], [0, 0, 0]], .042, K.skin, 'upperArm', 24), sph(.046, K.skin, 'elbowBall', 20, 14), tube([[0, 0, 0], [.12, -.005, 0], [.25, -.008, 0]], .036, K.skin, 'foreArm', 24));
  sk.getObjectByName('foreArm').scale.set(1, .85, 1.18); sk.add(at(RB(.1, .025, .08, .012, K.skin, 'hand'), .3, -.012, 0), at(sph(.046, K.skin, 'shoulderCap', 20, 14), -.31, .225, -.09));
  g.add(tube([[-.2, .14, -.012], [-.1, .055, -.006], [0, .03, 0], [.1, .02, .008], [.24, .018, .014]], .0055, K.vein, 'vein', 40), tube([[-.2, .1, -.05], [-.08, .015, -.03], [.02, -.008, -.02], [.24, -.012, -.025]], .005, K.artery, 'artery', 40));
  g.add(spot('veinTarget', .015, .028, .001));
  return g;
}

export const KITX = {'buildings/drawClinic48': drawClinic48, 'robots/veinBot48': veinBot48, 'people/patientArm48': patientArm48};
