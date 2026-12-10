// Media pro 2026-12-10 run 26 — kit for ep047-pills ("אם סבא או סבתא שלכם לוקחים הרבה תרופות, אל תעבירו את הסרטון הזה."). Fresh world: an older couple's Israeli kitchen at dusk
// (80s oak cabinets, white 15×15 tiles with a blue border row, terrazzo floor, trisim shutter half down, old fridge with magnets, wall clock, small table with a checked oilcloth, pendant)
// + the 'far away' set: a grandchild's office corner at night (floor-to-ceiling window over city lights, desk, monitor) — for "המשפחה מקבלת התראה, גם מרחוק".
//  buildings/grandKitchen47 · buildings/cityDesk47 · robots/pillBox47 (ORIGINAL coffee-maker-size automatic pill box: lid, button + light ring, small screen, cup bay; x-ray insides:
//  10-canister carousel, sorter, chute — not a copy of any product) · everyday/pillBottle47 (generic amber bottle, blank label).
// Pairs with people/mannequin-elder, mannequin-sit, pro/smartphone. FX: fx-ep047.js. Our own work → CC0. Export: PORT=8803 python3 tools/make_props.py 47
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const K = { terr: R(0xffffff, .7, 0, {map: tiles('#d2cabb', '#c5bcab', [5, 4], '#a9a090', 4)}), wall: R(0xeae3d6, .92), tile: R(0xffffff, .35, 0, {map: tiles('#f3f1ec', '#eeebe4', [8, 3], '#c9c5bd', 4)}),
  border: R(0x4f6f96, .35), oak: R(0xb5824f, .55), oakD: R(0x7a5231, .5), handle: R(0xc9c3b8, .3, .7), counter: R(0xd8d2c8, .35), sink: R(0xc0c4c8, .25, .8), fridge: R(0xe9e6de, .4),
  magnet: [R(0xd07a4f, .6), R(0x5d8a9c, .6), R(0xe0c05a, .6)], shutter: R(0xd6d2c8, .7), frame: R(0xc8c8c4, .35, .6), glass: R(0xbcd0dc, .05, 0, {transparent: true, opacity: .15}),
  oil: R(0xffffff, .6, 0, {map: tiles('#b35a4c', '#efe8dc', [10, 8], '#efe8dc', 2)}), chair: R(0x6d4a2f, .6), seat: R(0x8b6a4e, .8), shade: R(0xe9dcc4, .85), bulb: R(0xfff0d0, .4), cord: R(0x2a2a2c, .5),
  clockRim: R(0x3a3a3c, .4, .3), face: R(0xf4f2ee, .7), pot: R(0x9aa0a6, .35, .7), bread: R(0xc8955a, .85), plant: R(0x557a4f, .85), terra: R(0xb0623e, .8),
  desk: R(0xe8e4dc, .5), deskLeg: R(0x2b2c2f, .4, .5), mon: R(0x141518, .3, .3), monScr: R(0x1d2530, .4), chairO: R(0x2e3136, .6), carpet: R(0x4a4d52, .95),
  shell: R(0xf3f1ec, .35), shellD: R(0x2c2f34, .4), lid: R(0xe6e2da, .35), btn: R(0xf8f7f4, .3), ring: R(0xb9bcc2, .45), bay: R(0x1c1e22, .6), cup: R(0xffffff, .4), scr: R(0x16202b, .3),
  canister: R(0xdde6ee, .05, 0, {transparent: true, opacity: .35}), sorter: R(0x8ea6ff, .45), chute: R(0xc9ced6, .2, 0, {transparent: true, opacity: .55}), motor: R(0x5a5f66, .4, .6),
  amber: R(0xa8611f, .2, 0, {transparent: true, opacity: .88}), cap: R(0xf6f4ef, .5), label: R(0xf1ede4, .8) };
const PILL = [0xf2efe8, 0xe7b04b, 0x8ea6ff, 0xd98068, 0xf4f1ea, 0x9cc49a, 0xeaeaea, 0xc9a7d8, 0xf0d9a8, 0x7fa8c9];

const night = (base, lit) => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const bw = 20 + (i * 13) % 26, bh = 60 + (i * 37) % 120, x = (i * 31) % (w - bw); c.fillStyle = '#1b2230'; c.fillRect(x, h - bh, bw, bh); if (lit) for (let y = h - bh + 6; y < h - 6; y += 9) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (((xx * 7 + y * 3) % 5) < 2) { c.fillStyle = '#e8c98a'; c.fillRect(xx, y, 3, 4); } } }, 256, 256);

/** **buildings/grandKitchen47** — older couple's kitchen 4.4 × 3.6 m, 2.7 m high (cutaway back + left). Back: oak base + wall cabinets, light 'counter' (top .9) with a 'sink', white tile 'splash' + blue border row,
 * old **'fridge'** (right, magnets). Left wall: window with a trisim **'shutter'** half down (dusk street outside) + wall **'clock'** ('clockFace' plane → st.screen drawClock). Small **'table'** (top .76, checked oilcloth) + 2 chairs,
 * **'pendant'** over the table (pendantSpot = practical light), under-cabinet light (underSpot). Spots: **boxSpot** (counter, pill box faces +z), **pileSpot** (table top, the 10 bottles), **elderSpot** (people/mannequin-elder at the sink, left of the box so close-ups stay clear, faces −z),
 * **sitSpot** (people/mannequin-sit origin at the table, faces −x), eyeSpot, highSpot, wideSpot, closeSpot. */
export function grandKitchen47() {
  const g = grp('grandKitchen47'), W = 4.4, D = 3.6, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.terr, 0, -.02, 0, 'floor'), B(W, H, .1, K.wall, 0, H / 2, z0 - .05, 'wallBack'));
  const run = grp('counterRun'); g.add(run); const cx0 = x0 + .05, cx1 = 1.0, cw = cx1 - cx0;
  run.add(B(cw, .86, .58, K.oakD, (cx0 + cx1) / 2, .43, z0 + .3)); for (let i = 0; i < 5; i++) { const x = cx0 + .05 + i * (cw - .1) / 5 + (cw - .1) / 10; run.add(B((cw - .1) / 5 - .02, .7, .02, K.oak, x, .45, z0 + .6), B(.1, .015, .02, K.handle, x, .74, z0 + .615)); }
  run.add(B(cw + .02, .04, .62, K.counter, (cx0 + cx1) / 2, .88, z0 + .31, 'counter'), B(.5, .02, .38, K.sink, -1.1, .905, z0 + .3, 'sink'), at(tube([[-1.1, .9, z0 + .05], [-1.1, 1.15, z0 + .05], [-1.1, 1.18, z0 + .22]], .012, K.sink, 'tap'), 0, 0, 0));
  run.add(B(cw, .6, .01, K.tile, (cx0 + cx1) / 2, 1.2, z0 + .005, 'splash'), B(cw, .04, .012, K.border, (cx0 + cx1) / 2, 1.36, z0 + .006));
  for (let i = 0; i < 4; i++) { const x = cx0 + .05 + i * (cw - .1) / 4 + (cw - .1) / 8; run.add(B((cw - .1) / 4 - .02, .62, .34, K.oak, x, 1.86, z0 + .18), B(.1, .015, .02, K.handle, x, 1.6, z0 + .36)); }
  run.add(B(cw, .02, .3, K.oakD, (cx0 + cx1) / 2, 1.54, z0 + .17)); g.add(spot('underSpot', -.6, 1.5, z0 + .25));
  run.add(at(cyl(.11, .1, .14, K.pot, 'pot', 24), .5, .97, z0 + .3), at(sc(sph(.12, K.bread, 'bread', 16, 10), 1.4, .55, .8), -.2, .94, z0 + .22));
  const fr = grp('fridge'); at(fr, 1.55, 0, z0 + .38); g.add(fr); fr.add(RB(.72, 1.72, .7, .05, K.fridge, 0, .86, 0), B(.7, .01, .01, K.oakD, 0, 1.2, .352), B(.02, .3, .03, K.handle, -.3, 1.4, .36), B(.02, .5, .03, K.handle, -.3, .8, .36));
  for (let i = 0; i < 7; i++) fr.add(RB(.06, .05, .012, .01, K.magnet[i % 3], -.2 + (i % 4) * .13, 1.35 + Math.floor(i / 4) * .14 + (i % 2) * .02, .356));
  // left wall: window + shutter + clock
  const wl = grp('wallLeft'); g.add(wl); const wz0 = -.4, wz1 = .9, wy0 = 1.0, wy1 = 2.2, X = x0 - .05;
  wl.add(B(.1, wy0, D, K.wall, X, wy0 / 2, 0), B(.1, H - wy1, D, K.wall, X, (H + wy1) / 2, 0), B(.1, wy1 - wy0, wz0 - z0, K.wall, X, (wy0 + wy1) / 2, (z0 + wz0) / 2), B(.1, wy1 - wy0, D / 2 - wz1, K.wall, X, (wy0 + wy1) / 2, (wz1 + D / 2) / 2));
  wl.add(at(plane(wz1 - wz0, wy1 - wy0, K.glass, 'glass'), X, (wy0 + wy1) / 2, (wz0 + wz1) / 2, 0, Math.PI / 2), B(.12, .05, wz1 - wz0 + .06, K.frame, X, wy0, (wz0 + wz1) / 2), B(.12, .05, wz1 - wz0 + .06, K.frame, X, wy1, (wz0 + wz1) / 2));
  const sh = grp('shutter'); g.add(sh); for (let i = 0; i < 14; i++) sh.add(B(.03, .04, wz1 - wz0, K.shutter, X - .08, wy1 - .03 - i * .042, (wz0 + wz1) / 2)); sh.add(B(.05, .1, wz1 - wz0 + .1, K.frame, X - .08, wy1 + .05, (wz0 + wz1) / 2, 'shutterBox'));
  g.add(at(plane(4, 2.6, R(0xffffff, 1, 0, {map: night(['#33456e', '#c98e6c'], true)}), 'outside'), X - 1.6, 1.5, .25, 0, Math.PI / 2));
  const ck = grp('clock'); at(ck, X + .06, 1.95, -1.2, 0, Math.PI / 2); g.add(ck); ck.add(at(cyl(.17, .17, .04, K.clockRim, 'clockRim', 48), 0, 0, 0, Math.PI / 2), at(mesh(new THREE.CircleGeometry(.155, 48), K.face, 'clockFace'), 0, 0, .021));
  ck.getObjectByName('clockFace').userData.aspect = 1;
  // table + chairs + pendant
  const tb = grp('table'); at(tb, .55, 0, .65); g.add(tb); tb.add(B(.95, .04, .72, K.oakD, 0, .73, 0), B(.99, .008, .76, K.oil, 0, .754, 0, 'oilcloth')); for (const x of [-.42, .42]) for (const z of [-.3, .3]) tb.add(B(.045, .72, .045, K.oakD, x, .36, z));
  for (const [x, ry] of [[-.75, Math.PI / 2], [.75, -Math.PI / 2]]) { const c = grp('chair'); at(c, .55 + x, 0, .65, 0, ry); g.add(c); c.add(B(.42, .05, .42, K.seat, 0, .46, 0), B(.42, .45, .04, K.chair, 0, .72, -.2)); for (const a of [-.18, .18]) for (const b of [-.18, .18]) c.add(B(.035, .45, .035, K.chair, a, .22, b)); }
  const pd = lampShade('pendant', .05, .2, .2, K.shade, K.bulb); at(pd, .55, 1.95, .65); g.add(pd, at(cyl(.005, .005, .55, K.cord, null, 6), .55, 2.43, .65)); g.add(spot('pendantSpot', .55, 1.88, .65));
  g.add(at(cyl(.07, .06, .12, K.terra, null, 16), 2.0, .06, -.6)); for (let i = 0; i < 6; i++) g.add(at(sc(sph(.1, K.plant), .6, 1.6, .6), 2.0 + Math.sin(i * 2.1) * .05, .25 + (i % 3) * .08, -.6 + Math.cos(i * 2.1) * .05, Math.sin(i) * .4, 0, Math.cos(i) * .4));
  g.add(spot('boxSpot', -.45, .9, z0 + .32), spot('pileSpot', .55, .758, .65), spot('elderSpot', -1.15, 0, z0 + .95, Math.PI), spot('sitSpot', .55 + .4, 0, .65, -Math.PI / 2));
  g.add(spot('eyeSpot', .4, 1.45, 1.6), spot('highSpot', .9, 2.1, 1.1), spot('closeSpot', -.25, 1.1, -.85), spot('wideSpot', 2.1, 2.2, 2.9));
  return g;
}

/** **buildings/cityDesk47** — grandchild's office corner at night 3 × 2.6 m (cutaway back + left): floor-to-ceiling **'window'** over city lights ('outside'), **'desk'** (top .74) with a **'monitor'** ('monScreen' → st.screen), office chair,
 * plant, desk lamp (lampSpot = warm practical). Spots **personSpot** (people/mannequin-sit origin, faces −z toward the desk), **phoneSpot** (on the desk, next to the hand), eyeSpot, wideSpot. */
export function cityDesk47() {
  const g = grp('cityDesk47'), W = 3, D = 2.6, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.carpet, 0, -.02, 0, 'floor'), B(.1, H, D, K.wall, x0 - .05, H / 2, 0, 'wallLeft'));
  const wn = grp('window'); g.add(wn); for (let i = 0; i < 4; i++) wn.add(B(.05, H, .08, K.deskLeg, x0 + i * W / 3, H / 2, z0 - .04)); wn.add(B(W, .06, .08, K.deskLeg, 0, .03, z0 - .04), B(W, .06, .08, K.deskLeg, 0, H - .03, z0 - .04), at(plane(W, H, K.glass, 'glass'), 0, H / 2, z0 - .05));
  wn.add(at(plane(9, 5, R(0xffffff, 1, 0, {map: night(['#0e1626', '#24344f'], true)}), 'outside'), 0, 1.6, z0 - 3));
  const dk = grp('desk'); at(dk, 0, 0, z0 + .55); g.add(dk); dk.add(B(1.5, .035, .7, K.desk, 0, .74, 0), B(.04, .72, .6, K.deskLeg, -.7, .36, 0), B(.04, .72, .6, K.deskLeg, .7, .36, 0));
  const mn = grp('monitor'); at(mn, -.1, .76, -.15); dk.add(mn); mn.add(B(.62, .37, .025, K.mon, 0, .32, 0), at(plane(.59, .34, K.monScr, 'monScreen'), 0, .32, .0135), B(.05, .14, .04, K.mon, 0, .07, -.02), B(.2, .012, .15, K.mon, 0, .006, 0));
  mn.getObjectByName('monScreen').userData.aspect = .59 / .34; dk.add(B(.42, .015, .14, K.mon, -.1, .76, .15, 'keyboard'));
  const lp = grp('deskLamp'); at(lp, .55, .76, -.15); dk.add(lp); lp.add(at(cyl(.07, .07, .015, K.deskLeg, null, 20), 0, .008, 0), tube([[0, 0, 0], [0, .3, -.05], [-.12, .42, .02]], .008, K.deskLeg, 'arm'), at(lampShade('lampHead', .03, .07, .08, K.shade, K.bulb), -.12, .36, .02));
  g.add(spot('lampSpot', .43, 1.1, z0 + .42));
  const ch = grp('officeChair'); at(ch, 0, 0, z0 + 1.25); g.add(ch); ch.add(RB(.5, .08, .48, .03, K.chairO, 0, .47, 0), RB(.48, .55, .06, .03, K.chairO, 0, .82, .25), at(cyl(.025, .025, .4, K.deskLeg, null, 10), 0, .25, 0));
  for (let i = 0; i < 5; i++) ch.add(at(B(.3, .025, .04, K.deskLeg, .15 * Math.cos(i * 1.257), .04, .15 * Math.sin(i * 1.257)), .15 * Math.cos(i * 1.257), .04, .15 * Math.sin(i * 1.257), 0, -i * 1.257, 0));
  g.add(at(cyl(.12, .1, .3, K.terra, null, 16), x0 + .35, .15, z0 + .35)); for (let i = 0; i < 8; i++) g.add(at(sc(sph(.12, K.plant), .5, 2, .5), x0 + .35 + Math.sin(i * 2.4) * .08, .55 + (i % 3) * .12, z0 + .35 + Math.cos(i * 2.4) * .08, Math.sin(i) * .5, 0, Math.cos(i) * .5));
  g.add(spot('personSpot', 0, 0, z0 + 1.55, Math.PI), spot('phoneSpot', .3, .765, z0 + .7), spot('eyeSpot', .9, 1.3, 1.2), spot('wideSpot', 1.4, 1.9, 2.2));
  return g;
}

/** **robots/pillBox47** — ORIGINAL automatic pill box, coffee-maker size (.26 w × .24 d × .38 h), faces +z. Outside: **'shell'** (fade it for the x-ray, fx xray()), hinged **'lid'** (.rotation.x −, opens up/back; load from the top),
 * small **'screen'** (aspect 2 → st.screen drawDose), big **'button'** (press = .position.z) inside a **'lightRing'** (fx doseLight: grey → light blue, blinking), dark **'cupBay'** with a white **'cup'** (spot cupSpot).
 * Inside (group 'inner'): **'carousel'** (rotate .y) with **'canister0..9'** (clear) holding **'fill0..9'** (pill colour, scale.y = how full), light-blue **'sorter'** wheel, 'motor', clear **'chute'** down to the cup (spots chuteTop, cupSpot). */
export function pillBox47() {
  const g = grp('pillBox47'); g.add(RB(.27, .025, .25, .01, K.shellD, 0, .0125, 0, 'base'));
  const shell = grp('shell'); g.add(shell); shell.add(RB(.26, .32, .24, .04, K.shell, 0, .185, 0, 'body'), RB(.13, .09, .02, .02, K.bay, 0, .075, .115, 'cupBay'));
  const ld = grp('lid'); at(ld, 0, .345, -.115); g.add(ld); ld.add(RB(.255, .04, .235, .04, K.lid, 0, .0, .115, 'lidShell'));
  g.add(at(plane(.11, .055, K.scr, 'screen'), 0, .29, .1205)); g.getObjectByName('screen').userData.aspect = 2;
  g.add(at(cyl(.032, .032, .015, K.btn, 'button', 32), 0, .2, .122, Math.PI / 2), at(mesh(new THREE.TorusGeometry(.04, .006, 10, 40), K.ring.clone(), 'lightRing'), 0, .2, .121));
  g.add(at(cyl(.028, .024, .045, K.cup, 'cup', 24), 0, .055, .1), spot('cupSpot', 0, .075, .1));
  const inner = grp('inner'); g.add(inner); const car = grp('carousel'); at(car, 0, .255, -.015); inner.add(car);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.sin(a) * .075, z = Math.cos(a) * .075; car.add(at(cyl(.022, .022, .09, K.canister, 'canister' + i, 16), x, 0, z));
    const f = at(cyl(.019, .019, .086, R(PILL[i], .6), 'fill' + i, 12), x, -.043, z); f.geometry.translate(0, .043, 0); car.add(f); }
  car.add(at(cyl(.012, .012, .1, K.motor, 'hub', 12), 0, 0, 0)); inner.add(at(cyl(.09, .09, .012, K.sorter, 'sorter', 40), 0, .2, -.015), at(cyl(.025, .03, .04, K.motor, 'motor', 16), 0, .17, -.015));
  inner.add(tube([[0, .19, .03], [0, .15, .07], [0, .1, .095], [0, .085, .1]], .012, K.chute, 'chute', 16), spot('chuteTop', 0, .19, .03));
  return g;
}

/** **everyday/pillBottle47** — generic amber pharmacy bottle (h .1) with a white cap and a blank label band. Origin = bottom centre. */
export function pillBottle47() { const g = grp('pillBottle47'); g.add(at(cyl(.03, .03, .08, K.amber, 'bottle', 24), 0, .04, 0), at(cyl(.0305, .0305, .04, K.label, 'label', 24), 0, .04, 0), at(cyl(.033, .033, .022, K.cap, 'cap', 24), 0, .091, 0)); return g; }

export const KITX = {'buildings/grandKitchen47': grandKitchen47, 'buildings/cityDesk47': cityDesk47, 'robots/pillBox47': pillBox47, 'everyday/pillBottle47': pillBottle47};
