// Media pro 2026-12-10 run 26 — kit for ep046-qtrobot ("אם יש לכם ילד עם אוטיזם, אל תעבירו את הסרטון הזה."). Fresh world: a child-development clinic therapy room
// (soft foam floor, low round table, kid chair + therapist chair, emotion-card felt board, cube shelf, sensory swing, daylight window with a roller blind, pendant over the table)
// + a second small set for the home study: an English terraced-house front room at dusk (bay window, painted fireplace, sofa, coffee table, floor lamp).
//  buildings/therapyRoom46 · buildings/homeNook46 · robots/screenBuddy46 (ORIGINAL ~65 cm table robot: egg body, screen face, depth-camera bar on the head, two arms — not a copy of any product).
// Pairs with people/mannequin-child (fx-ep046 childSit), people/mannequin-childKneel, people/mannequin-sit (therapist / parent). FX: fx-ep046.js. Our own work → CC0. Export: PORT=8802 python3 tools/make_props.py 46
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const K = { foam: R(0xffffff, .95, 0, {map: tiles('#c7d1bd', '#e2dac8', [5, 4], '#aeb0a2', 4)}), wall: R(0xeee7dc, .92), wallL: R(0xc9d4c4, .92), wood: R(0xc49a6c, .6), woodD: R(0x8a6440, .55),
  frame: R(0xf4f2ee, .5), glass: R(0xcfe0ea, .05, 0, {transparent: true, opacity: .18}), blind: R(0xf1ebde, .95), felt: R(0x6f7f8f, .98), card: R(0xf6f3ec, .8), tableTop: R(0xe9dfcf, .55),
  kidChair: R(0x7f9fb8, .6), adultChair: R(0x5e6b62, .8), bin: [R(0xd9b27a, .8), R(0x9db2a1, .8), R(0xc98f7d, .8), R(0x9aa6c4, .8)], lycra: R(0x6f9c98, .9, 0, {side: THREE.DoubleSide}),
  bean: R(0xd8a35f, .95), shade: R(0xeae2d2, .85), bulb: R(0xfff2d8, .4), rope: R(0xb9a98e, .9),
  carpet: R(0xffffff, .98, 0, {map: tiles('#9d8f80', '#a39584', [2, 2], '#978a7b', 2)}), brick: R(0xb06a4f, .9), paint: R(0xe8e0d2, .9), mantel: R(0xf2eee6, .6), hearth: R(0x3a3836, .8),
  sofa: R(0x4f5d6e, .95), sofaD: R(0x435061, .95), net: R(0xf5f2ea, .98, 0, {transparent: true, opacity: .55, side: THREE.DoubleSide}), cTable: R(0x6b4a30, .55), lampPole: R(0x2a2a2c, .4, .5),
  body: R(0xeeeeea, .45), joint: R(0xb9bcc2, .5), bezel: R(0x1a1d22, .3), screen: R(0x16202b, .35), lens: R(0x07080a, .1, .3), acc: R(0x8ea6ff, .45) };

const sky = (top, bot, trees = '#4e6b45') => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = trees; for (let i = 0; i < 14; i++) { c.globalAlpha = .55 + (i % 3) * .15; c.beginPath(); c.arc((i * 53) % w, h * (.72 + (i % 4) * .05), 26 + (i % 5) * 9, 0, 7); c.fill(); } c.globalAlpha = 1; }, 256, 256);

/** wall with one rectangular hole (window): wall along x at z, from x0..x1, hole hx0..hx1 × hy0..hy1. */
function holeWall(g, m, x0, x1, z, H, hx0, hx1, hy0, hy1, t = .1) { const w = x1 - x0; g.add(B(w, hy0, t, m, x0 + w / 2, hy0 / 2, z), B(w, H - hy1, t, m, x0 + w / 2, (H + hy1) / 2, z),
  B(hx0 - x0, hy1 - hy0, t, m, (x0 + hx0) / 2, (hy0 + hy1) / 2, z), B(x1 - hx1, hy1 - hy0, t, m, (hx1 + x1) / 2, (hy0 + hy1) / 2, z)); }

/** **buildings/therapyRoom46** — clinic therapy room 5 × 4.2 m, 2.8 m high (cutaway back + left walls; open front/right for the 3/4 camera).
 * Low round **'table'** (r .45, top .52) at the centre: spot **robotSpot** (table top, robot faces +z = the child), kid chair **'kidChair'** (seat .32) → spot **childSpot** (seat front-centre, ry π = faces the robot),
 * therapist chair **'adultChair'** (seat .46) at the left → spot **therapistSpot** (people/mannequin-sit origin on the floor, ry π/2 = faces the table). Back wall: daylight **'window'** (glass + frame, roller **'blind'** half down, 'outside' = sky + trees) → spot windowSpot (light),
 * wood wainscot. Left wall: felt **'cardBoard'** with six emotion cards **'card0..5'** (planes → st.screen drawFace light), low cube shelf with fabric bins. Corner sensory **'swing'** (lycra pod on a rope), bean bag,
 * **'pendant'** lamp over the table (spot pendantSpot = practical light). Spots: eyeSpot (child eye level behind the child), highSpot (3/4 above), sideSpot (therapist side), wideSpot. */
export function therapyRoom46() {
  const g = grp('therapyRoom46'), W = 5, D = 4.2, H = 2.8, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.foam, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); holeWall(wb, K.wall, x0, W / 2, z0 - .05, H, .5, 2.0, .9, 2.2); wb.add(B(W, .9, .02, K.wood, 0, .45, z0 + .01, 'wainscot'), B(W, .04, .04, K.woodD, 0, .9, z0 + .02));
  const wn = grp('window'); g.add(wn); wn.add(at(plane(1.5, 1.3, K.glass, 'glass'), 1.25, 1.55, z0 - .05), B(1.56, .06, .14, K.frame, 1.25, .9, z0 - .03), B(1.56, .06, .14, K.frame, 1.25, 2.2, z0 - .03),
    B(.06, 1.3, .14, K.frame, .5, 1.55, z0 - .03), B(.06, 1.3, .14, K.frame, 2.0, 1.55, z0 - .03), B(.04, 1.3, .1, K.frame, 1.25, 1.55, z0 - .05));
  wn.add(at(plane(5, 3.2, R(0xffffff, 1, 0, {map: sky('#a9c6dc', '#dfe8e6')}), 'outside'), 1.25, 1.5, z0 - 1.6), B(1.48, .55, .02, K.blind, 1.25, 1.93, z0 + .04, 'blind'), at(cyl(.025, .025, 1.5, K.frame, 'blindRoll', 16), 1.25, 2.22, z0 + .05, 0, 0, Math.PI / 2));
  g.add(spot('windowSpot', 1.25, 1.6, z0 + .4));
  g.add(B(.1, H, D, K.wallL, x0 - .05, H / 2, 0, 'wallLeft'), B(.02, .9, D, K.wood, x0 + .01, .45, 0));
  const cb = grp('cardBoard'); at(cb, x0 + .02, 1.45, -.6, 0, Math.PI / 2); g.add(cb); cb.add(RB(1.5, .8, .03, .02, K.felt, 0, 0, 0));
  for (let i = 0; i < 6; i++) { const c = at(plane(.3, .3, K.card.clone(), 'card' + i), -.5 + (i % 3) * .5, .19 - Math.floor(i / 3) * .38, .02); c.userData.aspect = 1; cb.add(c); }
  const sh = grp('cubeShelf'); at(sh, x0 + .25, 0, 1.0, 0, Math.PI / 2); g.add(sh); for (let i = 0; i < 4; i++) sh.add(B(.04, .74, .36, K.wood, -.62 + i * .413, .37, 0)); for (let j = 0; j < 3; j++) sh.add(B(1.28, .03, .36, K.wood, 0, .015 + j * .355, 0));
  for (let i = 0; i < 6; i++) sh.add(RB(.34, .28, .3, .04, K.bin[i % 4], -.41 + (i % 3) * .413, .17 + Math.floor(i / 3) * .355, .02));
  // table + chairs
  const tb = grp('table'); g.add(tb); tb.add(at(cyl(.45, .45, .04, K.tableTop, 'tableTop', 48), 0, .5, 0), at(cyl(.05, .07, .48, K.woodD, null, 16), 0, .24, 0), at(cyl(.25, .25, .02, K.woodD, null, 32), 0, .01, 0));
  g.add(spot('robotSpot', 0, .52, -.14));
  const kc = grp('kidChair'); at(kc, 0, 0, .78); g.add(kc); kc.add(RB(.34, .04, .32, .02, K.kidChair, 0, .3, 0), RB(.34, .3, .04, .02, K.kidChair, 0, .48, .16)); for (const x of [-.14, .14]) for (const z of [-.13, .13]) kc.add(at(cyl(.015, .015, .3, K.woodD, null, 10), x, .15, z));
  g.add(spot('childSpot', 0, .32, .72, Math.PI));
  const ac = grp('adultChair'); at(ac, -.95, 0, .15, 0, Math.PI / 2); g.add(ac); ac.add(RB(.46, .08, .44, .03, K.adultChair, 0, .44, 0), RB(.46, .48, .06, .03, K.adultChair, 0, .7, -.2)); for (const x of [-.2, .2]) for (const z of [-.18, .18]) ac.add(at(cyl(.015, .015, .42, K.lampPole, null, 10), x, .21, z));
  g.add(spot('therapistSpot', -.6, 0, .15, Math.PI / 2));   // people/mannequin-sit origin (floor; its pelvis lands on the seat)
  // swing + bean bag + pendant
  const sw = grp('swing'); at(sw, 1.7, 0, -1.2); g.add(sw); sw.add(at(cyl(.008, .008, 1.4, K.rope, 'rope', 6), 0, 2.1, 0), at(sc(sph(.42, K.lycra, 'pod', 28, 14), 1, 1.1, .8), 0, 1.0, 0));
  sw.getObjectByName('pod').geometry = new THREE.SphereGeometry(.42, 28, 14, 0, Math.PI * 2, Math.PI * .35, Math.PI * .65);
  g.add(at(sc(sph(.42, K.bean, 'beanBag', 24, 14), 1, .55, 1), 1.75, .22, .95));
  const pd = lampShade('pendant', .06, .22, .18, K.shade, K.bulb); at(pd, 0, 2.05, 0); g.add(pd, at(cyl(.005, .005, .75, K.lampPole, null, 6), 0, 2.43, 0)); g.add(spot('pendantSpot', 0, 1.98, 0));
  g.add(spot('eyeSpot', .25, .85, 1.75), spot('highSpot', 1.4, 1.9, 1.9), spot('sideSpot', -1.6, 1.25, 1.2), spot('wideSpot', 2.4, 2.3, 3.4));
  return g;
}

/** **buildings/homeNook46** — English terraced-house front room 4 × 3.4 m at dusk (the home study, with the parents). Cutaway back + left. Back wall: **'bay'** window (three panes, net curtains, dusk street outside),
 * left wall: painted brick **'fireplace'** with a white mantel. Carpet, **'sofa'** (seat .44) facing +z → spot **parentSpot** (people/mannequin-sit origin on the floor, faces +z), **'coffeeTable'** (top .42) → spot **robotSpot** (robot faces +z),
 * spot **childSpot** on the rug in front (faces −z, use people/mannequin-childKneel), **'floorLamp'** (spot lampSpot = practical warm light). Spots: eyeSpot, highSpot, wideSpot. */
export function homeNook46() {
  const g = grp('homeNook46'), W = 4, D = 3.4, H = 2.6, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.carpet, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); holeWall(wb, K.paint, x0, W / 2, z0 - .05, H, -.9, .9, .75, 2.1);
  const bay = grp('bay'); g.add(bay); [-.6, 0, .6].forEach((x, i) => { bay.add(at(plane(.56, 1.33, K.glass, 'pane' + i), x, 1.425, z0 - .2 + Math.abs(x) * .25, 0, -x * .6), at(plane(.5, 1.0, K.net, 'net' + i), x, 1.3, z0 - .14 + Math.abs(x) * .25, 0, -x * .6)); });
  bay.add(B(1.9, .06, .45, K.mantel, 0, .73, z0 - .1), B(1.9, .08, .45, K.mantel, 0, 2.12, z0 - .1), at(plane(6, 3, R(0xffffff, 1, 0, {map: sky('#3d4f78', '#c79a7c', '#2c3439')}), 'outside'), 0, 1.4, z0 - 1.8));
  g.add(B(.1, H, D, K.paint, x0 - .05, H / 2, 0, 'wallLeft'));
  const fp = grp('fireplace'); at(fp, x0 + .02, 0, -.2, 0, Math.PI / 2); g.add(fp); fp.add(B(1.3, 1.15, .18, K.brick, 0, .575, .09), B(.6, .55, .1, K.hearth, 0, .3, .19, 'hearth'), B(1.5, .06, .26, K.mantel, 0, 1.18, .13, 'mantel'), B(1.4, .03, .5, K.hearth, 0, .015, .3));
  for (let i = 0; i < 3; i++) fp.add(RB(.14, .18 - i * .03, .03, .01, K.woodD, -.45 + i * .3, 1.3, .1, 'photo' + i));
  const sf = grp('sofa'); at(sf, .2, 0, -1.05); g.add(sf); sf.add(RB(1.9, .42, .85, .08, K.sofa, 0, .21, 0), RB(1.9, .5, .2, .08, K.sofaD, 0, .62, -.34), RB(.2, .58, .85, .08, K.sofaD, -.95, .29, 0), RB(.2, .58, .85, .08, K.sofaD, .95, .29, 0));
  for (const x of [-.45, .45]) sf.add(RB(.85, .12, .62, .05, K.sofa, x, .47, .06));
  g.add(spot('parentSpot', -.25, 0, -.64));   // people/mannequin-sit origin (floor)
  const ct = grp('coffeeTable'); at(ct, .2, 0, .05); g.add(ct); ct.add(RB(1.0, .05, .55, .02, K.cTable, 0, .4, 0)); for (const x of [-.44, .44]) for (const z of [-.22, .22]) ct.add(B(.04, .38, .04, K.cTable, x, .19, z));
  g.add(spot('robotSpot', .2, .425, .05), spot('childSpot', .2, 0, .75, Math.PI));
  const fl = grp('floorLamp'); at(fl, 1.45, 0, -1.2); g.add(fl); fl.add(at(cyl(.15, .15, .02, K.lampPole, null, 24), 0, .01, 0), at(cyl(.012, .012, 1.45, K.lampPole, null, 8), 0, .73, 0)); const sh = lampShade('lampShade', .14, .22, .26, K.shade, K.bulb); at(sh, 0, 1.42, 0); fl.add(sh);
  g.add(spot('lampSpot', 1.45, 1.38, -1.2), spot('eyeSpot', .3, .8, 1.9), spot('highSpot', 1.3, 1.8, 1.6), spot('wideSpot', 2.2, 2.0, 2.9));
  return g;
}

/** **robots/screenBuddy46** — ORIGINAL small table robot, ~.66 m tall, faces +z. Round 'base', two short 'leg' stubs, egg 'torso' with a light-blue 'chestBand'.
 * **'neck'** joint (yaw .y, nod .x) → 'head' (rounded box) with the **'face'** screen plane (aspect 1.4 → st.screen + fx-ep046 drawFace) and the **'depthCam'** bar on top (two lenses).
 * Arms: **'shoulderL/R'** (.x forward/back, .z out) → **'elbowL/R'** (.x) → 'handL/R'. Spots 'faceSpot' (face centre), 'camSpot'. */
export function screenBuddy46() {
  const g = grp('screenBuddy46'); g.add(at(cyl(.13, .14, .03, K.joint, 'base', 40), 0, .015, 0));
  for (const x of [-.055, .055]) g.add(RB(.07, .16, .08, .03, K.body, x, .1, 0, 'leg'));
  const tor = sc(sph(.13, K.body, 'torso', 32, 20), 1, 1.18, .82); at(tor, 0, .31, 0); g.add(tor); g.add(at(cyl(.118, .118, .03, K.acc, 'chestBand', 40), 0, .3, 0));
  g.getObjectByName('chestBand').scale.set(1, 1, .86);
  const nk = grp('neck'); at(nk, 0, .45, 0); g.add(nk); nk.add(at(cyl(.035, .04, .04, K.joint, 'neckCol', 20), 0, .01, 0));
  const hd = grp('head'); at(hd, 0, .13, 0); nk.add(hd); hd.add(RB(.27, .2, .17, .06, K.body, 0, 0, 0, 'headShell'), RB(.23, .165, .01, .03, K.bezel, 0, 0, .082, 'bezel'));
  const fc = at(plane(.21, .15, K.screen, 'face'), 0, 0, .0885); fc.userData.aspect = .21 / .15; hd.add(fc); hd.add(spot('faceSpot', 0, 0, .09));
  const dc = grp('depthCam'); at(dc, 0, .115, .03); hd.add(dc); dc.add(RB(.13, .03, .035, .012, K.bezel), at(cyl(.008, .008, .006, K.lens, null, 12), -.035, 0, .018, Math.PI / 2), at(cyl(.008, .008, .006, K.lens, null, 12), .035, 0, .018, Math.PI / 2), B(.012, .004, .002, K.acc, 0, 0, .0185));
  hd.add(spot('camSpot', 0, .115, .05));
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) { const so = grp('shoulder' + k); at(so, s * .145, .38, 0); g.add(so); so.add(sph(.035, K.joint, 'shoulderBall' + k, 16, 12), at(mesh(new THREE.CapsuleGeometry(.027, .09, 4, 12), K.body, 'upperArm' + k), 0, -.07, 0));
    const el = grp('elbow' + k); at(el, 0, -.13, 0); so.add(el); el.add(sph(.026, K.joint, null, 12, 10), at(mesh(new THREE.CapsuleGeometry(.024, .08, 4, 12), K.body, 'foreArm' + k), 0, -.06, 0), at(sph(.032, K.joint, 'hand' + k, 16, 12), 0, -.12, 0)); }
  return g;
}

export const KITX = {'buildings/therapyRoom46': therapyRoom46, 'buildings/homeNook46': homeNook46, 'robots/screenBuddy46': screenBuddy46};
