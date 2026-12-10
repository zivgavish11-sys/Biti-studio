// Media pro 2026-12-10 — kit for ep040-knees ("נסו ללכת ככה דקה אחת. הרבה רובוטים הולכים ככה כל היום."). Fresh world: a robotics GAIT LAB (walkway with force plates,
// overhead safety gantry + tether, motion-capture camera ring, padded walls), lit by sources you can SEE (ceiling LED panels warm-white + a cool daylight window wall).
//  buildings/gaitLab40 · robots/bigBiped40 (ORIGINAL large research biped, 1.85 m, with toe joints for the push-off — not an Atlas look-alike) ·
//  lab/legRig40 (bench test rig: one robot leg on a vertical rail — shows why a near-straight knee is hard to control).
// Pairs with pro/humanoid (bent-knee walker) + people/mannequin-walk (the person who tries it). FX: fx-ep040.js. Our own work → CC0. Export: PORT=8796 python3 tools/make_props.py 40
import {THREE, R, tex, tiles, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe} from './kitlib.js';

const epoxy = () => tex((c, w, h) => { c.fillStyle = '#4a4f57'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const v = 60 + ((i * 37) % 40); c.fillStyle = `rgba(${v},${v + 4},${v + 10},.35)`; c.fillRect((i * 97) % w, (i * 61 + (i >> 2)) % h, 2, 2); } }, 256, 256, [6, 4]);
const rubberT = () => tex((c, w, h) => { c.fillStyle = '#26292e'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f3339'; for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 * 8; x < w; x += 16) c.fillRect(x, y, 6, 6); }, 128, 128, [20, 3]);
const matT = () => tex((c, w, h) => { c.fillStyle = '#3d5a8a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += w / 4) c.fillRect(x, 0, 3, h); c.fillRect(0, h / 2, w, 3); }, 256, 256, [4, 1]);
const outside = () => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9db8d4'); g.addColorStop(1, '#dfe7ee'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#b7c3cc' : '#a9b6c0'; const bw = 30 + (i * 17) % 40, bh = 60 + (i * 41) % 90; c.fillRect(i * 44, h - bh, bw, bh); } c.fillStyle = '#6f8a62'; c.fillRect(0, h - 30, w, 30); }, 512, 256);
const K = { floor: R(0xffffff, .55, .05, {map: epoxy()}), walk: R(0xffffff, .9, 0, {map: rubberT()}), plate: R(0xa9b0b8, .35, .7), plateEdge: R(0x8ea6ff, .45), wall: R(0xd8dbdf, .85), pad: R(0xffffff, .95, 0, {map: matT()}),
  steel: R(0x6b7178, .35, .75), steelL: R(0xb8bdc2, .3, .8), yellow: R(0xe8c23a, .5, .1), black: R(0x15171a, .4, .2), ir: R(0x4a1c22, .35), panel: R(0xfff6e6, .3, 0, {emissive: 0x000000}),
  glass: R(0xa8bccb, .05, .1, {transparent: true, opacity: .12, depthWrite: false}), out: R(0xffffff, 1, 0, {map: outside()}), bench: R(0xd9cbb4, .6), benchL: R(0x3a3d42, .5, .5),
  screen: R(0x101216, .3), cable: R(0x1d1f22, .8), tether: R(0xe6b03a, .7),
  // big biped
  shell: R(0x5a5f66, .45, .35), shellD: R(0x2b2e33, .5, .3), act: R(0x8d949c, .3, .85), hose: R(0x1a1c1f, .7), sole: R(0x18191b, .9), acc: R(0x8ea6ff, .45), deep: R(0x4f6fe0, .45),
  // rig
  alu: R(0xc9cdd1, .35, .7), link: R(0x3f454d, .45, .5), dial: R(0xf2f0ec, .5), red: R(0xf0502a, .5), coil: R(0x4f6fe0, .4, .4) };

/** **buildings/gaitLab40** — robotics gait lab 14 × 9 m, 4 m high, cutaway (back + left walls, open front/right). The **walkway** runs along x (−6..+6) at z 0:
 * rubber 'walkway' (1.8 m wide) with 4 force plates **'plate0..3'** (x −1.5..+1.5, light-blue edges), side rails; overhead safety **'gantry'** (two rails along x at 3.6 m) with a **'trolley'** (.position.x follow the robot)
 * and a yellow **'tether'** line (.scale.y = length from 3.5 m down; default 1.6 m) ending in 'tetherHook'; motion-capture **'cam0..9'** (black boxes with dark-red IR rings) on a truss ring aimed at the walkway;
 * ceiling LED panels **'ledPanel0..5'** (practical light: add warm-white RectArea/Point lights at spots 'panelSpot0..5'); back window wall (daylight, city/trees outside); blue crash pads on the left wall;
 * workbench at the front-left with a laptop (**'labScreen'**, st.screen aspect 1.6) and room for lab/legRig40 (spot **rigSpot**); tool cart.
 * Spots: **walkStart** (x −5), **walkEnd** (x +5), **humanSpot** (person on the pads, x −4.5, z 2.6, faces +x), rigSpot, eyeSpot (side view 1.5 m, z 6), lowSpot (knee height side), wideSpot, panelSpot0..5. */
export function gaitLab40() {
  const g = grp('gaitLab40'), W = 14, D = 9, H = 4, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  g.add(B(12, .02, 1.8, K.walk, 0, .01, 0, 'walkway'));
  for (let i = 0; i < 4; i++) { const p = grp('plate' + i); at(p, -1.5 + i, .021, 0); g.add(p); p.add(B(.9, .006, .6, K.plate, 0, 0, i % 2 ? -.33 : .33)); for (const s of [-1, 1]) { p.add(B(.92, .008, .012, K.plateEdge, 0, .001, (i % 2 ? -.33 : .33) + s * .306)); p.add(B(.012, .008, .62, K.plateEdge, s * .46, .001, i % 2 ? -.33 : .33)); } }
  for (const s of [-1, 1]) { for (let x = -6; x <= 6; x += 1.5) g.add(B(.04, .9, .04, K.steelL, x, .45, s * 1.1)); g.add(B(12.1, .04, .04, K.steelL, 0, .9, s * 1.1), B(12.1, .03, .03, K.steelL, 0, .5, s * 1.1)); }
  // gantry + trolley + tether
  const ga = grp('gantry'); g.add(ga); for (const s of [-1, 1]) { ga.add(B(13, .16, .1, K.steel, 0, 3.65, s * .55)); for (const x of [-6.4, 6.4]) ga.add(B(.14, 3.65, .14, K.steel, x, 1.825, s * .55)); }
  ga.add(B(.14, .14, 1.25, K.steel, -6.4, 3.5, 0), B(.14, .14, 1.25, K.steel, 6.4, 3.5, 0));
  const tr = grp('trolley'); at(tr, 0, 3.5, 0); ga.add(tr); tr.add(B(.5, .14, 1.2, K.yellow, 0, 0, 0), B(.3, .2, .3, K.black, 0, -.15, 0, 'winch'));
  const te = grp('tether'); at(te, 0, -.25, 0); tr.add(te); te.add(at(cyl(.008, .008, 1, K.tether, 'tetherLine', 8), 0, -.5, 0)); te.scale.y = 1.6;
  tr.add(spot('tetherHook', 0, -1.85, 0));
  // mocap ring
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 5.2, z = Math.sin(a) * 3.2; const c = grp('cam' + i); at(c, x, 3.3, z); g.add(c);
    c.add(B(.12, .1, .16, K.black), at(cyl(.045, .045, .02, K.ir, null, 20), 0, 0, .09, Math.PI / 2), at(cyl(.025, .025, .03, R(0x07080a, .1), null, 16), 0, 0, .1, Math.PI / 2)); c.lookAt(0, 0, 0); c.position.set(x, 3.3, z); }
  const ring = grp('truss'); g.add(ring); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = (i + 1) / 40 * Math.PI * 2; ring.add(tube([[Math.cos(a) * 5.2, 3.45, Math.sin(a) * 3.2], [Math.cos(b) * 5.2, 3.45, Math.sin(b) * 3.2]], .025, K.steelL, null, 2)); }
  // walls: back window wall, left padded wall
  const wb = grp('wallBack'); g.add(wb); wb.add(B(W, .9, .2, K.wall, 0, .45, z0 - .1), B(W, .5, .2, K.wall, 0, H - .25, z0 - .1));
  for (let i = 0; i <= 7; i++) wb.add(B(.08, H - 1.4, .12, K.steel, x0 + i * 2, .9 + (H - 1.4) / 2, z0 - .1));
  wb.add(at(plane(W, H - 1.4, K.glass, 'windowGlass'), 0, .9 + (H - 1.4) / 2, z0 - .05), at(plane(30, 12, K.out, 'outside'), 0, 3, z0 - 9));
  const wl = grp('wallLeft'); g.add(wl); wl.add(B(.2, H, D, K.wall, x0 - .1, H / 2, 0)); wl.add(B(.08, 2.0, 6, K.pad, x0 + .04, 1.0, -.5, 'pads')); g.add(B(2.2, .1, 2.2, K.pad, -4.6, .05, 2.4, 'floorPad'));
  // ceiling LED panels (practical)
  for (let i = 0; i < 6; i++) { const x = -5 + (i % 3) * 5, z = i < 3 ? -2.4 : 2.4; const p = grp('ledPanel' + i); at(p, x, H - .02, z); g.add(p);
    p.add(B(1.2, .04, .6, K.steel, 0, 0, 0), at(plane(1.14, .54, K.panel, 'ledFace' + i), 0, -.021, 0, Math.PI / 2)); g.add(spot('panelSpot' + i, x, H - .3, z)); }
  // workbench + laptop + tool cart
  const be = grp('bench'); at(be, -1.2, 0, 3.4); g.add(be); be.add(B(2.4, .05, .8, K.bench, 0, .9, 0, 'benchTop')); for (const x of [-1.1, 1.1]) for (const z of [-.33, .33]) be.add(B(.05, .9, .05, K.benchL, x, .45, z));
  const lp = grp('laptop'); at(lp, .7, .925, 0, 0, -.3, 0); be.add(lp); lp.add(B(.34, .015, .24, K.benchL, 0, 0, 0)); const sc_ = grp('lid'); at(sc_, 0, .0, -.12, -1.75, 0, 0); lp.add(sc_);
  sc_.add(B(.34, .012, .24, K.benchL, 0, -.006, .12)); const s2 = plane(.32, .2, K.screen, 'labScreen'); at(s2, 0, .001, .12, Math.PI / 2, Math.PI, 0); sc_.add(s2); s2.rotation.set(-Math.PI / 2, 0, Math.PI);
  be.add(spot('rigSpot', -.35, .925, 0));
  const ca = grp('toolCart'); at(ca, 1.0, 0, 3.7); g.add(ca); ca.add(B(.7, .04, .45, K.benchL, 0, .85, 0), B(.7, .04, .45, K.benchL, 0, .45, 0), B(.66, .3, .4, K.red, 0, .65, 0, 'toolChest'));
  for (const x of [-.32, .32]) for (const z of [-.2, .2]) ca.add(B(.03, .85, .03, K.steelL, x, .425, z));
  g.add(spot('walkStart', -5, 0, 0, Math.PI / 2), spot('walkEnd', 5, 0, 0, Math.PI / 2), spot('humanSpot', -4.6, .1, 2.4, Math.PI / 2), spot('eyeSpot', 0, 1.5, 6), spot('lowSpot', 0, .55, 3.2), spot('wideSpot', 4.5, 3.0, 8.5));
  return g;
}

/** **robots/bigBiped40** — ORIGINAL large research biped (1.85 m, broad dark-grey shell, exposed actuator rods + hoses, flat sensor head, tether eye on the back). Front +z.
 * Same joint names as pro/humanoid (pelvis, torso, neck, head, shoulderL/R, elbowL/R, hipL/R, kneeL/R, ankleL/R; .x fwd/back, hip − = leg forward, knee + = bend)
 * plus **'toeL/R'** (.x, − = toe bends up = push-off) and **'heelL/R'** + **'toeTipL/R'** spots for contact marks. Leg: thigh .48, shin .47 (fx-ep040 walkIK L1/L2), hip at 1.04 m, ankle .085 m above the floor.
 * 'tetherEye' spot on top of the back (hook the gantry tether there). Shell parts named *Shell for x-ray. */
export function bigBiped40() {
  const root = grp('bigBiped40'), pel = grp('pelvis'); at(pel, 0, 1.12, 0); root.add(pel);
  pel.add(RB(.4, .16, .26, .05, K.shell, 0, 0, 0, 'pelvisShell'));
  const to = grp('torso'); at(to, 0, .1, 0); pel.add(to);
  to.add(RB(.5, .5, .34, .08, K.shell, 0, .32, 0, 'torsoShell'), RB(.32, .3, .08, .04, K.shellD, 0, .34, .17, 'chestPlate'), RB(.34, .36, .16, .05, K.shellD, 0, .3, -.24, 'backpack'));
  to.add(spot('tetherEye', 0, .62, -.1), at(B(.24, .02, .01, K.acc, 0, 0, 0, 'statusBar'), 0, .5, .175));
  const nk = grp('neck'); at(nk, 0, .6, .02); to.add(nk); const hd = grp('head'); at(hd, 0, .08, 0); nk.add(hd);
  hd.add(RB(.26, .14, .2, .05, K.shellD, 0, .02, 0, 'headShell'), RB(.2, .05, .02, .02, R(0x07080a, .1, .3), 0, .03, .1, 'visor'));
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const sh = grp('shoulder' + k); at(sh, s * .31, .5, 0); to.add(sh); sh.add(at(cyl(.07, .07, .1, K.act, 'shoulderMotor' + k, 24), 0, 0, 0, 0, 0, Math.PI / 2), RB(.1, .32, .1, .04, K.shell, 0, -.18, 0, 'upperArmShell' + k));
    const el = grp('elbow' + k); at(el, 0, -.34, 0); sh.add(el); el.add(at(sph(.05, K.act), 0, 0, 0), RB(.08, .3, .08, .03, K.shellD, 0, -.16, 0, 'foreArm' + k), at(sph(.05, K.shellD, 'hand' + k), 0, -.34, 0));
    const hp = grp('hip' + k); at(hp, s * .13, -.08, 0); pel.add(hp);
    hp.add(at(cyl(.085, .085, .14, K.act, 'hipMotor' + k, 24), 0, 0, 0, 0, 0, Math.PI / 2), RB(.15, .4, .16, .05, K.shell, 0, -.22, 0, 'thighShell' + k));
    hp.add(at(cyl(.018, .018, .3, K.act, 'thighRod' + k, 12), s * .0, -.24, .1), tube([[s * .07, -.05, -.06], [s * .1, -.25, -.09], [s * .06, -.45, -.06]], .012, K.hose, 'thighHose' + k));
    const kn = grp('knee' + k); at(kn, 0, -.48, 0); hp.add(kn); kn.add(at(cyl(.07, .07, .14, K.shellD, 'kneeMotor' + k, 24), 0, 0, 0, 0, 0, Math.PI / 2));
    kn.add(RB(.11, .38, .12, .04, K.shell, 0, -.22, -.01, 'shinShell' + k), at(cyl(.016, .016, .3, K.act, 'shinRod' + k, 12), 0, -.22, .075), at(RB(.09, .04, .05, .015, K.acc, 0, 0, 0, 'kneeTag' + k), 0, 0, .075));
    const an = grp('ankle' + k); at(an, 0, -.47, 0); kn.add(an); an.add(at(cyl(.045, .045, .11, K.act, 'ankleMotor' + k, 20), 0, 0, 0, 0, 0, Math.PI / 2));
    an.add(RB(.14, .06, .2, .02, K.shellD, 0, -.05, .02, 'foot' + k), B(.14, .015, .2, K.sole, 0, -.08, .02));
    const tt = grp('toe' + k); at(tt, 0, -.065, .12); an.add(tt); tt.add(RB(.14, .04, .1, .015, K.shellD, 0, -.005, .05, 'toePlate' + k), B(.14, .012, .1, K.sole, 0, -.025, .05));
    tt.add(spot('toeTip' + k, 0, -.03, .1)); an.add(spot('heel' + k, 0, -.09, -.08));
  }
  return root;
}

/** **lab/legRig40** — bench test rig (0.5 × 0.35 m base, 0.9 m tall): one robot leg hangs from a **'carriage'** that slides on a vertical **'rail'** (.position.y set by fx legRig()),
 * so as the knee motor turns the hip rises/falls — near-straight, the motor turns a lot and the height barely changes (the singularity). Parts: 'base' + 'footPlate' (foot rests on it),
 * 'rail' + height **'ruler'** (cm marks), 'carriage' → 'hipMount' → **'thigh'** (.x) → **'knee'** (.x, + = bend) with 'kneeMotor' + white **'dial'** (pointer, .rotation.z = motor angle) → 'shin' → 'foot'.
 * Optional deep-blue **'spring'** coil across the knee (hidden). L1 = L2 = .26 m. Spots: 'kneeSpot', 'hipSpot', 'dialSpot', 'rulerTop'. */
export function legRig40() {
  const g = grp('legRig40'); g.add(RB(.5, .03, .35, .01, K.benchL, 0, .015, 0, 'base'), RB(.18, .01, .14, .004, K.alu, .0, .035, .04, 'footPlate'));
  g.add(B(.04, .82, .04, K.alu, 0, .44, -.12, 'rail'), B(.012, .7, .003, K.dial, .03, .45, -.099, 'ruler'));
  for (let i = 0; i <= 14; i++) g.add(B(i % 5 ? .012 : .024, .002, .002, K.black, .03 - (i % 5 ? 0 : .006), .1 + i * .05, -.097));
  g.add(spot('rulerTop', .05, .8, -.1));
  const ca = grp('carriage'); at(ca, 0, .55, -.12); g.add(ca); ca.add(RB(.08, .08, .06, .01, K.link, 0, 0, .03));
  const hm = grp('hipMount'); at(hm, 0, 0, .12); ca.add(hm); hm.add(B(.03, .03, .14, K.link, 0, 0, -.06), at(cyl(.035, .035, .05, K.shellD, 'hipMotor', 24), 0, 0, 0, 0, 0, Math.PI / 2)); hm.add(spot('hipSpot', 0, 0, 0));
  const th = grp('thigh'); hm.add(th); th.add(RB(.035, .26, .04, .012, K.shell, 0, -.13, 0, 'thighLink'));
  const kn = grp('knee'); at(kn, 0, -.26, 0); th.add(kn); kn.add(at(cyl(.04, .04, .05, K.shellD, 'kneeMotor', 24), 0, 0, 0, 0, 0, Math.PI / 2));
  const dl = at(cyl(.032, .032, .004, K.dial, 'dialFace', 24), .028, 0, 0, 0, 0, Math.PI / 2); kn.add(dl); const pt = grp('dial'); at(pt, .031, 0, 0); kn.add(pt); pt.add(at(B(.002, .026, .004, K.red, 0, 0, 0, 'pointer'), 0, .012, 0)); pt.rotation.set(0, Math.PI / 2, 0);
  kn.add(spot('kneeSpot', 0, 0, 0), spot('dialSpot', .05, 0, 0));
  kn.add(RB(.03, .26, .035, .012, K.link, 0, -.13, 0, 'shin'), at(RB(.06, .02, .09, .008, K.sole, 0, 0, 0, 'foot'), 0, -.265, .02));
  const sp = grp('spring'); kn.add(sp); const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * Math.PI * 2 * 9; pts.push([.025 * Math.cos(a), .06 - u * .12, .045 + .025 * Math.sin(a)]); }
  sp.add(tube(pts, .003, K.coil, 'springCoil', 240)); sp.visible = false;
  return g;
}

export const KITX = {'buildings/gaitLab40': gaitLab40, 'robots/bigBiped40': bigBiped40, 'lab/legRig40': legRig40};
