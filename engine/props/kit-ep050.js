// Media pro 2026-12-20 run 30 — kit for ep050-bionichand ("הוא איבד את כף היד בקרב. אז איך היד החדשה שלו יודעת מתי הוא רוצה לסגור אגרוף?").
// Fresh world: a bright occupational-therapy room (light oak floor, warm-grey walls, big daylight window, wall mirror, task table with an egg, a paper cup, wooden blocks
// and a peg board, parallel bars at the back, cube shelf). Our own work → CC0, no product replica (generic multi-grip hand, not any brand's design).
//  buildings/rehabRoom50 · robots/bionicArm50 (residual forearm with flexor/extensor muscles under fade-able skin, socket with 2 EMG electrodes, board, battery,
//  wrist rotator, 5-finger motorised hand with a motor per finger + grip-mode button) · everyday/egg50 · everyday/paperCup50.
// Pairs with people/mannequin-sit (+ engine/lib/people.js dressPerson). FX: fx-bionic50.js. Export: PORT=8805 python3 tools/make_props.py 50
import {THREE, R, tex, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe} from './kitlib.js';

const K = { oak: R(0xffffff, .62, 0, {map: planks('#c9a77c', '#8d6d48', [3, 3])}), wall: R(0xd8d2c8, .92), wallW: R(0xeeebe5, .92), skirt: R(0xbfb6a8, .6),
  frame: R(0xe9e7e2, .4), glass: R(0xc8dbe6, .05, 0, {transparent: true, opacity: .15}), mirror: R(0xb9c4cc, .08, .9), mirrorF: R(0x8d7a62, .5),
  table: R(0xece7de, .45), tableEdge: R(0xb39a76, .5), steel: R(0xc4c8cc, .28, .8), chair: R(0x5d6f84, .75), chairF: R(0x8a9096, .35, .6),
  bin0: R(0x8ea6ff, .7), bin1: R(0xd9cbb2, .7), bin2: R(0x9fb59a, .7), shelf: R(0xe2dccf, .55), mat: R(0x6f8aa6, .85), bar: R(0xd8dade, .25, .7),
  wood0: R(0xd8b47e, .7), wood1: R(0xb98a55, .7), wood2: R(0xe6cfa2, .7), peg: R(0xe9e3d6, .6), pegR: R(0xc8573f, .6), pegB: R(0x4f6fb0, .6), pegY: R(0xd9b13b, .6),
  plant: R(0x557a4f, .85), pot: R(0xd9cbb2, .7), poster: R(0xf4f2ee, .8),
  egg: R(0xf2e6d4, .55), eggCup: R(0x8ea6ff, .5), cup: R(0xf4f2ee, .7), cupBand: R(0x8ea6ff, .6), coffee: R(0x3b2a1e, .3),
  skin: R(0xc8946c, .7), muscle: R(0xa8473f, .6), tendon: R(0xe8dcc8, .5), sock: R(0x22262d, .55, .15), sockIn: R(0x5b6470, .8), liner: R(0x3a3f47, .85),
  shell: R(0xe9ebee, .35), dark: R(0x24272d, .45, .25), joint: R(0x33373f, .4, .5), motor: R(0xb9bfc7, .3, .8), coil: R(0xb87333, .35, .6),
  board: R(0x1f5a46, .5), chip: R(0x1a1c20, .4), acc: R(0x8ea6ff, .45), elec: R(0xc9ced6, .25, .8), wire: R(0x8ea6ff, .5), batt: R(0x2c2f34, .5), pad: R(0x3a3f47, .9) };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };

/** **buildings/rehabRoom50** — occupational-therapy room 5 × 4.2 m, 2.8 m high (cutaway back + left). Back wall: big framed **'mirror'** + 'poster' (blank), cube **'shelf'**
 * with fabric bins, **'bars'** (parallel bars, back right) on a blue 'mat'. Left wall: big daylight **'window'** (windowSpot). Centre: task **'table'** (top .76) → spot **tableSpot**
 * (where bionicArm50's hand works), items on it: **'egg'** in a light-blue egg cup (eggSpot), paper **'cup'** (cupSpot), wooden **'block0..5'**, **'pegBoard'** with pegs.
 * **'patientChair'** → spot **patientSpot** (people/mannequin-sit origin, faces −z toward the table — ry π); therapist stool → spot **therapistSpot** (faces the patient).
 * Spots eyeSpot (seated eye level over the table), highSpot, closeSpot (hand on the table), wideSpot, sideSpot. */
export function rehabRoom50() {
  const g = grp('rehabRoom50'), W = 5, D = 4.2, H = 2.8, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.oak, 0, -.02, 0, 'floor'), B(W, H, .1, K.wall, 0, H / 2, z0 - .05, 'wallBack'), B(W, .1, .02, K.skirt, 0, .05, z0 + .01));
  // mirror + poster
  const mr = grp('mirror'); at(mr, -.6, 1.3, z0 + .03); g.add(mr); mr.add(B(1.7, 1.5, .03, K.mirrorF, 0, 0, 0), B(1.6, 1.4, .01, K.mirror, 0, 0, .02, 'mirrorGlass'));
  g.add(B(.6, .8, .01, K.poster, .9, 1.55, z0 + .01, 'poster'));
  // cube shelf with bins
  const sh = grp('shelf'); at(sh, -1.85, 0, z0 + .22); g.add(sh); sh.add(B(.9, .9, .4, K.shelf, 0, .45, 0));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) sh.add(RB(.36, .34, .34, .03, [K.bin0, K.bin1, K.bin2, K.bin1][r * 2 + c], -.21 + c * .42, .23 + r * .43, .04));
  // parallel bars on a mat
  const br = grp('bars'); at(br, 1.55, 0, z0 + .75); g.add(br); br.add(B(1.0, .015, 2.6, K.mat, 0, .0075, .4, 'mat'));
  for (const x of [-.32, .32]) { br.add(at(cyl(.02, .02, 2.5, K.bar, null, 14), x, .92, .4, Math.PI / 2)); for (const z of [-.75, .4, 1.55]) br.add(at(cyl(.025, .025, .92, K.bar, null, 14), x, .46, z)); }
  // left wall + big window
  const X = x0 - .05, wz0 = -1.3, wz1 = .9, wy0 = .8, wy1 = 2.3; const wl = grp('wallLeft'); g.add(wl);
  wl.add(B(.1, wy0, D, K.wallW, X, wy0 / 2, 0), B(.1, H - wy1, D, K.wallW, X, (H + wy1) / 2, 0), B(.1, wy1 - wy0, wz0 - z0, K.wallW, X, (wy0 + wy1) / 2, (z0 + wz0) / 2), B(.1, wy1 - wy0, D / 2 - wz1, K.wallW, X, (wy0 + wy1) / 2, (wz1 + D / 2) / 2));
  const wn = grp('window'); g.add(wn); wn.add(at(plane(wz1 - wz0, wy1 - wy0, K.glass, 'glass'), X, (wy0 + wy1) / 2, (wz0 + wz1) / 2, 0, Math.PI / 2));
  for (const y of [wy0, wy1]) wn.add(B(.12, .05, wz1 - wz0, K.frame, X, y, (wz0 + wz1) / 2)); for (const z of [wz0, (wz0 + wz1) / 2, wz1]) wn.add(B(.12, wy1 - wy0, .05, K.frame, X, (wy0 + wy1) / 2, z));
  wn.add(at(plane(6, 3.4, R(0xffffff, 1, 0, {map: tex((c, w, h) => { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#a9c8e3'); gg.addColorStop(1, '#e6eef2'); c.fillStyle = gg; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7f9f78'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * w / 8, h * .62, w * .09, 0, 7); c.fill(); } c.fillStyle = '#d6cfc0'; c.fillRect(w * .55, h * .4, w * .3, h * .3); c.fillStyle = '#9aa5a0'; c.fillRect(0, h * .72, w, h * .28); }, 256, 256)}), 'outside'), X - 1.6, 1.5, (wz0 + wz1) / 2, 0, Math.PI / 2));
  g.add(spot('windowSpot', X + .6, 1.7, (wz0 + wz1) / 2));
  // task table + items
  const tb = grp('table'); at(tb, -.35, 0, -.25); g.add(tb); tb.add(RB(1.3, .04, .75, .015, K.table, 0, .74, 0, 'tableTop'), B(1.3, .02, .012, K.tableEdge, 0, .74, .38));
  for (const x of [-.6, .6]) for (const z of [-.32, .32]) tb.add(at(cyl(.02, .02, .72, K.chairF, null, 12), x, .36, z));
  const T = .76; g.add(spot('tableSpot', -.35, T, -.05));
  const ec = grp('eggSet'); at(ec, -.12, T, -.18); g.add(ec); ec.add(lathe([[.0, 0], [.024, 0], [.026, .008], [.02, .03], [.026, .045], [0, .045]], K.eggCup, 'eggCup', 24)); const eg = egg50(); eg.name = 'egg'; at(eg, 0, .035, 0); ec.add(eg);
  g.add(spot('eggSpot', -.12, T + .07, -.18));
  const cp = paperCup50(); cp.name = 'cup'; at(cp, -.6, T, -.12); g.add(cp); g.add(spot('cupSpot', -.6, T + .05, -.12));
  const WB = [K.wood0, K.wood1, K.wood2]; for (let i = 0; i < 6; i++) g.add(B(.05, .05, .05, WB[i % 3], -.9 + (i % 3) * .06, T + .025 + Math.floor(i / 3) * .05, -.42 + (i % 2) * .01, 'block' + i));
  const pb = grp('pegBoard'); at(pb, .05, T, -.45); g.add(pb); pb.add(RB(.3, .025, .2, .008, K.peg, 0, .0125, 0));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const has = (r * 5 + c) % 3 !== 1; if (has) pb.add(at(cyl(.007, .007, .05, [K.pegR, K.pegB, K.pegY][(r + c) % 3], null, 10), -.12 + c * .06, .045, -.06 + r * .06)); }
  // patient chair (faces −z toward the table) + therapist stool
  const ch = grp('patientChair'); at(ch, -.35, 0, .55, 0, Math.PI, 0); g.add(ch); ch.add(RB(.48, .07, .46, .03, K.chair, 0, .46, 0), RB(.48, .5, .06, .03, K.chair, 0, .78, -.22));
  for (const x of [-.21, .21]) for (const z of [-.19, .19]) ch.add(at(cyl(.014, .014, .44, K.chairF, null, 10), x, .22, z));
  g.add(spot('patientSpot', -.35, 0, .55, Math.PI));
  const stl = grp('stool'); at(stl, .55, 0, .05); g.add(stl); stl.add(at(cyl(.18, .18, .07, K.chair, null, 28), 0, .55, 0), at(cyl(.025, .025, .5, K.chairF, null, 12), 0, .28, 0), at(cyl(.24, .24, .02, K.chairF, null, 5), 0, .03, 0));
  g.add(spot('therapistSpot', .55, 0, .05, -Math.PI * .6));
  // plant
  const pl = grp('plant'); at(pl, -2.1, 0, 1.5); g.add(pl); pl.add(lathe([[.0, 0], [.14, 0], [.17, .34], [0, .34]], K.pot, null, 24)); for (let i = 0; i < 7; i++) pl.add(at(sc(sph(.13, K.plant, null, 12, 8), .7, 1.4, .5), Math.sin(i * 2.1) * .08, .62 + (i % 3) * .1, Math.cos(i * 2.1) * .08, 0, i, (i % 2 ? .3 : -.3)));
  g.add(spot('eyeSpot', -.35, 1.25, 1.05), spot('highSpot', .6, 2.2, 1.4), spot('closeSpot', -.25, .98, .3), spot('wideSpot', 2.0, 1.8, 2.6), spot('sideSpot', .7, 1.1, -.1));
  return g;
}

/** **everyday/egg50** — a hen's egg, 5.7 cm (origin = bottom). */
export function egg50() { const g = grp('egg50'); g.add(lathe(Array.from({length: 17}, (_, i) => { const a = i / 16 * Math.PI; const y = (1 - Math.cos(a)) / 2; return [Math.sin(a) * .021 * (1 - .18 * y), y * .057]; }), own(K.egg), 'eggShell', 28)); return g; }
/** **everyday/paperCup50** — white paper cup with a light-blue band, coffee inside (origin = bottom, 9 cm). */
export function paperCup50() { const g = grp('paperCup50'); const s = lathe([[.0, .0], [.026, 0], [.036, .09], [.034, .09], [.025, .003], [0, .003]], K.cup, 'cupBody', 32); s.material.side = THREE.DoubleSide; g.add(s);
  g.add(lathe([[.0303, .03], [.0336, .065], [.0336, .065]], K.cupBand, 'band', 32), at(mesh(new THREE.CircleGeometry(.033, 28), K.coffee, 'coffee'), 0, .078, 0, -Math.PI / 2), spot('gripSpot', 0, .05, 0)); return g; }

/** **robots/bionicArm50** — LEFT residual forearm + EMG socket + generic multi-grip bionic hand (ORIGINAL design). Origin = the elbow; forearm along +z, back of the hand = +y (palm down).
 *  **'skin'** group (forearm + elbow, own materials — fade with fx xray; recolour with fx fitArm to the person's skin), **'muscleFlex'** (palm side, y−) and **'muscleExt'** (back side, y+) with tendons
 *  — each muscle has its OWN material (fx muscle()). **'socket'** (dark carbon shell, own material, fade-able) + inner 'liner', **'emgA'** (under the flexor) and **'emgB'** (over the extensor): steel discs with a light-blue ring,
 *  wires **'wireA'/'wireB'** (userData.path) to the **'board'** (small computer, chip) at the wrist; 'battery' on the side. **'wrist'** (rotator ring; rotate .z for wrist turn) → **'hand'**:
 *  **'palmShell'** (white, fade-able) over 'palmCore' with **'motor0..4'** (one per finger, light-blue band) + 'gearbox'; fingers **'f1..f4'** (index..little) with joints **'f{i}_0'** (knuckle) and **'f{i}_1'** (.rotation.x, + = curl);
 *  thumb **'thumbRot'** (opposition, .rotation.z/.y) → **'thumb_0'** → **'thumb_1'**; **'gripBtn'** (grip-mode button on the back of the hand). Spots **gripSpot** (in the hand group: centre of a Ø7 cm cup held in 'grip'), **pinchSpot** (in the hand group: where thumb + index meet in 'pinch'), emgSpotA/B, boardSpot. */
export function bionicArm50() {
  const g = grp('bionicArm50');
  const skin = grp('skin'); g.add(skin);
  skin.add(sph(.043, own(K.skin), 'elbowBall', 20, 14));
  const fa = mesh(new THREE.CylinderGeometry(.032, .041, .24, 32), own(K.skin), 'foreArm'); sc(fa, 1.12, 1, .9); at(fa, 0, 0, .12, Math.PI / 2); skin.add(fa);
  const ms = grp('muscles'); g.add(ms);
  const mf = sph(.024, own(K.muscle), 'muscleFlex', 20, 14); sc(mf, 1.1, .55, 4.2); at(mf, 0, -.015, .1); ms.add(mf);
  const me = sph(.022, own(K.muscle), 'muscleExt', 20, 14); sc(me, 1.05, .5, 4.0); at(me, 0, .016, .1); ms.add(me);
  for (const [y, n] of [[-.016, 'tendonFlex'], [.017, 'tendonExt']]) ms.add(tube([[0, y, .18], [0, y * .9, .2], [0, y * .8, .222]], .0035, K.tendon, n, 10));
  // socket (from z .06 to the wrist .245)
  const so = grp('socket'); g.add(so);
  const shell = mesh(new THREE.CylinderGeometry(.039, .047, .19, 36, 1, true), own(K.sock), 'socketShell'); shell.material.side = THREE.DoubleSide; sc(shell, 1.12, 1, .92); at(shell, 0, 0, .155, Math.PI / 2); so.add(shell);
  so.add(at(mesh(new THREE.TorusGeometry(.046, .004, 8, 36), own(K.dark), 'socketRim'), 0, 0, .061), at(sc(cyl(.04, .04, .012, K.dark, 'endCap', 32), 1.12, 1, .92), 0, 0, .245, Math.PI / 2));
  const ln = mesh(new THREE.CylinderGeometry(.036, .044, .18, 32, 1, true), K.liner, 'liner'); ln.material = own(K.liner); ln.material.side = THREE.BackSide; sc(ln, 1.12, 1, .92); at(ln, 0, 0, .155, Math.PI / 2); so.add(ln);
  const E = (name, y) => { const e = grp(name); at(e, 0, y, .13, y < 0 ? Math.PI / 2 : -Math.PI / 2); e.add(cyl(.009, .009, .004, K.elec, name + 'Disc', 20), at(mesh(new THREE.TorusGeometry(.0105, .0016, 8, 24), own(K.acc), name + 'Ring'), 0, 0, 0, Math.PI / 2)); return e; };
  so.add(E('emgA', -.0345), E('emgB', .0355)); g.add(spot('emgSpotA', 0, -.034, .13), spot('emgSpotB', 0, .035, .13));
  const bd = grp('board'); at(bd, .031, 0, .21, 0, Math.PI / 2, 0); so.add(bd); bd.add(B(.04, .028, .003, K.board, 0, 0, 0, 'pcb'), B(.012, .012, .003, K.chip, -.006, .002, .003, 'chip'), B(.006, .004, .003, K.acc, .012, -.008, .003));
  g.add(spot('boardSpot', .033, 0, .21));
  so.add(at(RB(.012, .04, .07, .005, K.batt, 'battery'), -.034, 0, .15));
  const wA = [[0, -.036, .13], [.018, -.036, .16], [.03, -.022, .2], [.031, -.008, .21]], wB = [[0, .037, .13], [.02, .036, .16], [.03, .022, .2], [.031, .008, .21]];
  for (const [n, p] of [['wireA', wA], ['wireB', wB]]) { const w = tube(p, .0013, own(K.wire), n, 16); w.userData.path = p.flat(); so.add(w); }
  // wrist + hand
  const wr = grp('wrist'); at(wr, 0, 0, .252); g.add(wr); wr.add(at(cyl(.03, .032, .018, K.joint, 'rotator', 28), 0, 0, .009, Math.PI / 2), at(mesh(new THREE.TorusGeometry(.031, .0015, 6, 28), K.acc), 0, 0, .018));
  const hd = grp('hand'); at(hd, 0, 0, .018); wr.add(hd);
  hd.add(RB(.07, .024, .084, .01, K.dark, 0, -.001, .045, 'palmCore'));
  const ps = RB(.082, .03, .092, .013, own(K.shell), 0, .0, .047, 'palmShell'); hd.add(ps);
  hd.add(RB(.05, .004, .05, .002, R(0xd3d7dc, .4), -.004, .0152, .05, 'backPlate'), at(cyl(.007, .007, .004, own(K.acc), 'gripBtn', 20), .02, .0165, .03));
  const gb = grp('gearbox'); hd.add(gb); gb.add(B(.06, .012, .016, K.motor, 0, 0, .085));
  const FX = [-.026, -.009, .009, .025], L0 = [.042, .046, .043, .034], L1 = [.034, .037, .035, .028], FR = [.0085, .0088, .0084, .0074];
  for (let i = 0; i < 4; i++) {
    const m = grp('motor' + (i + 1)); at(m, FX[i], 0, .045); hd.add(m); m.add(at(cyl(.0055, .0055, .05, K.motor, null, 14), 0, 0, 0, Math.PI / 2), at(cyl(.0058, .0058, .01, own(K.acc), 'motorBand' + (i + 1), 14), 0, 0, .012, Math.PI / 2));
    const f = grp('f' + (i + 1)); at(f, FX[i], 0, .093); hd.add(f);
    const j0 = grp(`f${i + 1}_0`); f.add(j0); j0.add(at(cyl(.0095, .0095, .018, K.joint, null, 16), 0, 0, 0, 0, 0, Math.PI / 2), at(RB(FR[i] * 2.1, FR[i] * 1.9, L0[i], .006, K.shell), 0, 0, L0[i] / 2 + .004));
    const j1 = grp(`f${i + 1}_1`); at(j1, 0, 0, L0[i] + .006); j0.add(j1); j1.add(at(cyl(.0085, .0085, .016, K.joint, null, 16), 0, 0, 0, 0, 0, Math.PI / 2), at(RB(FR[i] * 1.95, FR[i] * 1.75, L1[i], .007, K.shell), 0, 0, L1[i] / 2 + .003), at(RB(FR[i] * 1.6, .003, L1[i] * .55, .0015, K.pad), 0, -FR[i] * .9, L1[i] * .6));
    if (i === 0) j1.add(spot('indexTip', 0, -.004, L1[0] + .004));
  }
  const m0 = grp('motor0'); at(m0, -.03, -.004, .03, 0, -.6, 0); hd.add(m0); m0.add(at(cyl(.0055, .0055, .034, K.motor, null, 14), 0, 0, 0, Math.PI / 2), at(cyl(.0058, .0058, .008, own(K.acc), 'motorBand0', 14), 0, 0, .008, Math.PI / 2));
  const tr = grp('thumbRot'); at(tr, -.038, -.008, .028, 0, -.75, -.35); hd.add(tr); tr.add(at(sc(sph(.013, K.joint, null, 14, 10), 1, .9, 1.2), 0, 0, .005));
  const t0 = grp('thumb_0'); at(t0, 0, 0, .012); tr.add(t0); t0.add(at(RB(.019, .017, .04, .007, K.shell), 0, 0, .02));
  const t1 = grp('thumb_1'); at(t1, 0, 0, .042); t0.add(t1); t1.add(at(cyl(.008, .008, .016, K.joint, null, 14), 0, 0, 0, 0, 0, Math.PI / 2), at(RB(.017, .015, .03, .007, K.shell), 0, 0, .016), at(RB(.013, .003, .016, .0015, K.pad), 0, -.008, .018), spot('thumbTip', 0, -.003, .032));
  hd.add(spot('gripSpot', 0, -.045, .075), spot('pinchSpot', -.016, -.03, .118));
  return g;
}

export const KITX = {'buildings/rehabRoom50': rehabRoom50, 'robots/bionicArm50': bionicArm50, 'everyday/egg50': egg50, 'everyday/paperCup50': paperCup50};
