// Media pro 2026-12-10 — kit for ep042-elliq ("מדינת ניו יורק חילקה רובוט, ליותר משמונה מאות קשישים"). Fresh world: an older woman's pre-war NEW YORK apartment in the morning
// (tall sash windows with a brick street + fire escapes outside, steam radiator, bookshelves, armchair by the window, side table) — warm sun through the window, a reading lamp.
//  buildings/nyApt42 · robots/tableBuddy42 (ORIGINAL tabletop companion: a lamp-like device with a turning 'head' on a slim neck + a SEPARATE tablet on a stand — not an ElliQ replica:
//  oak puck base, pebble head with a matte light-blue light band, no logo).
// Pairs with people/mannequin-elder (fx-ep033 elderPose 'sit') and home/homeHub (ep031 smart speaker = 'most assistants wait'). FX: fx-ep042.js. Our own work → CC0. Export: PORT=8798 python3 tools/make_props.py 42
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const brick = (rep) => tex((c, w, h) => { c.fillStyle = '#8a5a46'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = ((x * 7 + y * 13) % 9) / 40; c.fillStyle = `rgb(${150 - v * 200},${86 - v * 120},${64 - v * 90})`;
  c.fillRect(x * w / 8 + (y % 2) * w / 16 + 1, y * h / 16 + 1, w / 8 - 2, h / 16 - 2); } }, 256, 256, rep);
const street = () => tex((c, w, h) => { c.fillStyle = '#c9d6e2'; c.fillRect(0, 0, w, h); for (let b = 0; b < 4; b++) { const x = b * w / 4; c.fillStyle = b % 2 ? '#8a5a46' : '#9a6a52'; c.fillRect(x + 2, h * .05, w / 4 - 4, h);
  for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) { c.fillStyle = '#2b2f36'; c.fillRect(x + 12 + k * (w / 4 - 24) / 3, h * .1 + r * h / 8, 18, 26); c.fillStyle = '#e8e2d6'; c.fillRect(x + 10 + k * (w / 4 - 24) / 3, h * .1 + r * h / 8 + 27, 22, 3); }
  c.strokeStyle = '#1d1f22'; c.lineWidth = 2; for (let r = 1; r < 6; r++) { c.strokeRect(x + 20, h * .1 + r * h / 8 + 30, w / 4 - 40, 10); c.beginPath(); c.moveTo(x + 20, h * .1 + r * h / 8 + 40); c.lineTo(x + w / 4 - 20, h * .1 + (r + 1) * h / 8 + 30); c.stroke(); } }
  c.fillStyle = '#6f8a62'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(30 + i * 110, h * .9, 34, 0, 7); c.fill(); } }, 512, 512);
const K = { floor: R(0xffffff, .5, 0, {map: planks('#7a5536', '#3f2a1a', [4, 4])}), wall: R(0xe7dfd0, .9), trim: R(0xf4f0e8, .45), rug: R(0x7a3b34, .98), rug2: R(0xd9b36a, .98),
  sash: R(0xf2eee6, .4), glass: R(0xbcd0de, .05, .1, {transparent: true, opacity: .12, depthWrite: false}), outside: R(0xffffff, 1, 0, {map: street()}), brickOut: R(0xffffff, .9, 0, {map: brick([3, 3])}),
  radiator: R(0xd9d4ca, .45, .4), shelf: R(0x5a3c26, .6), book: [0x6c7a8c, 0x8a3b34, 0xd9b36a, 0x3f5a45, 0xe9e4dc, 0x4f6fe0].map(c => R(c, .8)), chair: R(0x5f6f5a, .95), chairL: R(0x3b2a1c, .5),
  table: R(0x6d4b2e, .5), brass: R(0xc5a46a, .3, .8), shade: R(0xf1e6d0, .8), bulb: R(0xfff1d6, .4), plant: R(0x3f6a45, .8), pot: R(0xb5653e, .7), frame: R(0x2b2b2b, .4), photo: R(0x9aa6b0, .6), mug: R(0xf2f0ec, .35), tea: R(0x7a4a22, .3),
  // tableBuddy42
  oak: R(0xb08458, .5), white: R(0xf4f2ee, .3), whiteS: R(0xe9e6e0, .35), band: R(0x8ea6ff, .45), bandOff: R(0xcfd5e2, .5), dark: R(0x1d1f23, .3, .2), screen: R(0x0f1115, .25), stand: R(0xd9d5ce, .35, .2), speaker: R(0x9aa1a8, .9) };

/** **buildings/nyApt42** — pre-war New York living room, 5 × 4 m, 3.1 m high (cutaway: back + left walls). Back wall: two tall white **sash windows** ('window0','window1', lower sash .position.y to open)
 * with a brick street + fire escapes outside ('outside'), steam **'radiator'** under window0, **'armchair'** (green velvet, by window1, seat .46) + oak **'sideTable'** (spot **deviceSpot** = robots/tableBuddy42, **tabletSpot** = its tablet),
 * brass reading **'floorLamp'** (spot lampSpot), tea 'mug'. Left wall: tall **'bookshelf'** with books, framed family photos 'photo0..2' (planes for st.screen), plant. Floor: dark oak + Persian-style 'rug'.
 * Sun comes in through the windows (spot **sunSpot** outside = put a warm directional/spot light there aimed at the armchair). Spots: **chairSpot** (her origin for elderPose 'sit'), doorSpot (front-left), eyeSpot, lowSpot (table level), wideSpot. */
export function nyApt42() {
  const g = grp('nyApt42'), W = 5, D = 4, H = 3.1, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); const wins = [-.9, .95], ww = 1.0, wy0 = .75, wy1 = 2.75;
  const xs = [x0, ...wins.flatMap(x => [x - ww / 2, x + ww / 2]), W / 2]; for (let i = 0; i < xs.length; i += 2) wb.add(B(xs[i + 1] - xs[i], H, .2, K.wall, (xs[i] + xs[i + 1]) / 2, H / 2, z0 - .1));
  wins.forEach((x, i) => { wb.add(B(ww, wy0, .2, K.wall, x, wy0 / 2, z0 - .1), B(ww, H - wy1, .2, K.wall, x, (H + wy1) / 2, z0 - .1));
    const w = grp('window' + i); at(w, x, wy0, z0 - .06); wb.add(w); const h = wy1 - wy0; w.add(B(ww + .12, .06, .26, K.trim, 0, -.02, .05, 'sill' + i), B(ww + .16, .1, .06, K.trim, 0, h + .05, .1), B(.08, h, .06, K.trim, -ww / 2 - .02, h / 2, .1), B(.08, h, .06, K.trim, ww / 2 + .02, h / 2, .1));
    const lo = grp('sashLow' + i); w.add(lo); lo.add(B(ww, .05, .05, K.sash, 0, .025, 0), B(ww, .04, .05, K.sash, 0, h / 2, 0), B(.05, h / 2, .05, K.sash, -ww / 2 + .025, h / 4, 0), B(.05, h / 2, .05, K.sash, ww / 2 - .025, h / 4, 0), B(.025, h / 2, .03, K.sash, 0, h / 4, 0), at(plane(ww - .06, h / 2 - .05, K.glass), 0, h / 4, 0));
    const up = grp('sashUp' + i); at(up, 0, h / 2, -.05); w.add(up); up.add(B(ww, .04, .05, K.sash, 0, h / 2 - .02, 0), B(.05, h / 2, .05, K.sash, -ww / 2 + .025, h / 4, 0), B(.05, h / 2, .05, K.sash, ww / 2 - .025, h / 4, 0), B(.025, h / 2, .03, K.sash, 0, h / 4, 0), at(plane(ww - .06, h / 2 - .05, K.glass), 0, h / 4, 0)); });
  const out = grp('outside'); at(out, 0, 0, z0 - 4); g.add(out); out.add(at(plane(16, 11, K.outside, 'streetView'), 0, 3.5, -2));
  g.add(B(W, .12, .02, K.trim, 0, .06, z0 + .01), B(W, .06, .03, K.trim, 0, H - .25, z0 + .01, 'crown'));
  // radiator
  const ra = grp('radiator'); at(ra, wins[0], 0, z0 + .14); g.add(ra); for (let i = 0; i < 12; i++) ra.add(RB(.055, .62, .14, .02, K.radiator, -.33 + i * .06, .38, 0)); ra.add(B(.72, .04, .06, K.radiator, 0, .08, 0), B(.02, .1, .02, K.brass, .4, .2, 0));
  // armchair + side table + lamp (by window1)
  const ac = grp('armchair'); at(ac, wins[1] - .1, 0, z0 + 1.05, 0, .25, 0); g.add(ac);
  ac.add(RB(.78, .18, .72, .06, K.chair, 0, .37, 0, 'seat'), RB(.78, .62, .16, .07, K.chair, 0, .72, -.3, 'back'), RB(.14, .26, .72, .05, K.chair, -.38, .58, 0), RB(.14, .26, .72, .05, K.chair, .38, .58, 0));
  for (const x of [-.34, .34]) for (const z of [-.3, .3]) ac.add(B(.04, .28, .04, K.chairL, x, .14, z)); ac.add(spot('chairSpot', 0, 0, .02));
  const st = grp('sideTable'); at(st, wins[1] - .85, 0, z0 + .95); g.add(st); st.add(at(cyl(.28, .28, .03, K.table, 'top', 40), 0, .6, 0), at(cyl(.025, .025, .58, K.table), 0, .3, 0), at(cyl(.2, .22, .02, K.table), 0, .01, 0));
  st.add(spot('deviceSpot', -.08, .615, -.05), spot('tabletSpot', .15, .615, .1, -.6), at(cyl(.04, .035, .09, K.mug, 'mug'), .14, .66, -.15), at(cyl(.034, .034, .005, K.tea), .14, .7, -.15));
  const fl = grp('floorLamp'); at(fl, wins[1] + .62, 0, z0 + .75); g.add(fl); fl.add(at(cyl(.15, .15, .025, K.brass), 0, .012, 0), at(cyl(.012, .012, 1.45, K.brass), 0, .74, 0));
  const ls = lampShade('lampShade', .13, .2, .26, K.shade, K.bulb); at(ls, 0, 1.45, 0); fl.add(ls); fl.add(spot('lampSpot', 0, 1.5, 0));
  // rug
  g.add(B(2.6, .008, 1.8, K.rug, .3, .004, .2, 'rug'), B(2.3, .009, 1.5, K.rug2, .3, .004, .2), B(2.1, .01, 1.3, K.rug, .3, .004, .2));
  // left wall: bookshelf + photos + plant
  g.add(B(.2, H, D, K.wall, x0 - .1, H / 2, 0, 'wallLeft'));
  const bs = grp('bookshelf'); at(bs, x0 + .18, 0, -.6); g.add(bs); bs.add(B(.34, 2.3, .04, K.shelf, 0, 1.15, -.6), B(.34, 2.3, .04, K.shelf, 0, 1.15, .6), B(.04, 2.3, 1.24, K.shelf, -.15, 1.15, 0));
  for (let r = 0; r < 5; r++) { bs.add(B(.34, .03, 1.2, K.shelf, 0, .1 + r * .5, 0)); let z = -.56; for (let k = 0; z < .5; k++) { const w = .03 + ((r * 7 + k * 3) % 4) * .01, h = .26 + ((r + k * 5) % 4) * .04; bs.add(B(.24, h, w, K.book[(r * 3 + k) % 6], .02, .115 + r * .5 + h / 2, z + w / 2)); z += w + .004; if (k % 7 === 6) z += .08; } }
  for (let i = 0; i < 3; i++) { const f = grp('photoFrame' + i); at(f, x0 + .02, 1.55 + (i % 2) * .38, .55 + i * .42); g.add(f); f.add(B(.03, .3, .24, K.frame)); f.add(at(plane(.2, .26, K.photo, 'photo' + i), .016, 0, 0, 0, Math.PI / 2, 0)); }
  g.add(at(cyl(.16, .13, .3, K.pot, 'pot'), x0 + .35, .15, 1.4)); for (let i = 0; i < 9; i++) g.add(at(sc(sph(.13, K.plant), .5, 1.8, .5), x0 + .35 + Math.sin(i * 2.4) * .1, .5 + (i % 3) * .12, 1.4 + Math.cos(i * 2.4) * .1, Math.sin(i) * .5, 0, Math.cos(i) * .5));
  g.add(spot('sunSpot', wins[1] - .5, 3.2, z0 - 2.0), spot('doorSpot', x0 + .6, 0, D / 2 - .3), spot('eyeSpot', 1.2, 1.4, 2.6), spot('lowSpot', wins[1] - .2, .85, z0 + 2.0), spot('wideSpot', 2.2, 2.3, 3.8));
  return g;
}

/** **robots/tableBuddy42** — ORIGINAL tabletop companion (34 cm): low oak puck **'base'** (speaker grille ring), slim white **'neck'** (.rotation.y = turn toward a person), pebble **'head'** (.rotation.x = nod/tilt, ±.35)
 * with a matte light-blue **light band** of 12 segments **'seg0..11'** around the face (fx-ep042 speak() lights them; no glow) and a dark 'faceWindow' + camera dot. Separate **'tablet'** group on a fold stand
 * (sits .32 m to the right in the model; move the 'tablet' group to nyApt42 tabletSpot if needed) with **'tabletScreen'** (st.screen, aspect 1.5). Spots 'headSpot' (speech bubble anchor), 'bandSpot'. */
export function tableBuddy42() {
  const g = grp('tableBuddy42'); const base = grp('base'); g.add(base);
  base.add(lathe([[.0, 0], [.085, 0], [.09, .01], [.09, .035], [.075, .045], [.0, .045]], K.oak, 'puck', 48), at(mesh(new THREE.TorusGeometry(.088, .003, 6, 48), K.speaker, 'grille'), 0, .022, 0, Math.PI / 2));
  const nk = grp('neck'); at(nk, 0, .045, 0); base.add(nk); nk.add(at(cyl(.014, .018, .19, K.white, 'neckRod', 20), 0, .095, 0), at(sph(.02, K.whiteS), 0, .19, 0));
  const hd = grp('head'); at(hd, 0, .2, 0); nk.add(hd);
  hd.add(at(sc(sph(.07, K.white, 'headShell', 40, 28), 1, .82, .95), 0, .05, 0), at(sc(mesh(new THREE.CircleGeometry(.04, 40), K.dark, 'faceWindow'), 1, .7, 1), 0, .052, .066), at(cyl(.003, .003, .002, K.dark, 'camDot', 10), 0, .09, .055, Math.PI / 2 - .5));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, s = new THREE.Mesh(new THREE.TorusGeometry(.069, .004, 6, 6, Math.PI * 2 / 12 * .8), K.bandOff); s.name = 'seg' + i; s.castShadow = true; at(s, 0, .045, 0, Math.PI / 2, 0, a); hd.add(s); }
  hd.add(spot('headSpot', 0, .16, 0), spot('bandSpot', 0, .045, .07));
  const tb = grp('tablet'); at(tb, .32, 0, .18, 0, -.6, 0); g.add(tb); tb.add(B(.12, .01, .1, K.stand, 0, .005, 0), at(B(.012, .14, .03, K.stand), 0, .07, -.04, -.25, 0, 0));
  const tf = grp('tabletFrame'); at(tf, 0, .12, -.01, -.25, 0, 0); tb.add(tf); tf.add(RB(.25, .17, .008, .012, K.dark, 0, 0, 0, 'tabletBody')); tf.add(at(plane(.235, .155, K.screen, 'tabletScreen'), 0, 0, .0045));
  return g;
}

export const KITX = {'buildings/nyApt42': nyApt42, 'robots/tableBuddy42': tableBuddy42};
