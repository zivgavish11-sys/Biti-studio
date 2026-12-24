// Media pro 2026-12-24 run 31 — news props (inbox 24.12 [from news], weekly news): Figure dish-loading row, Atlas parts sequencing, OpenAI robot tasks (piano), wheeled humanoid.
// Our own work → CC0. Generic shapes, no product replicas, no logos. Export: PORT=8813 python3 tools/make_props.py news31
//  everyday/plate31 · pro/partBox31 · pro/seqDolly31 · pro/wheeledHumanoid31 · everyday/digitalPiano31 · home/sinkStation31
import {THREE, R, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube} from './kitlib.js';

const K = { plate: R(0xf3f1ec, .3), plateRim: R(0x8ea6ff, .45), bin: R(0x2f5fa8, .65), binD: R(0x244a85, .7), part: R(0x9aa1aa, .35, .8), partD: R(0x5c636c, .4, .7),
  steel: R(0x6d747d, .35, .8), yellow: R(0xe9b420, .55), rubber: R(0x22252a, .85), foam: R(0x3a3f47, .9), white: R(0xe9ebee, .38), graphite: R(0x2b2e34, .45, .3),
  visor: R(0x0d0f13, .15, .4), acc: R(0x8ea6ff, .45), joint: R(0x4a4f57, .4, .5), black: R(0x15171b, .5), keyW: R(0xf7f6f2, .35), keyB: R(0x16181c, .4),
  counter: R(0xd8d3ca, .5), cab: R(0xeceae5, .55), sinkM: R(0xb9bec4, .25, .85), tile: R(0xf0efeb, .4) };

/** **everyday/plate31** — dinner plate Ø .27 m, light-blue rim line; 'gripSpot' at the centre (for poses-soft _hold). */
export function plate31() { const g = grp('plate31');
  const p = new THREE.LatheGeometry([[0, 0], [.09, 0], [.1, .006], [.135, .02], [.133, .023], [.098, .01], [0, .009]].map(([r, y]) => new THREE.Vector2(r, y)), 48); g.add(mesh(p, K.plate, 'plate'));
  const r = mesh(new THREE.TorusGeometry(.128, .0016, 6, 64), K.plateRim, 'rim'); at(r, 0, .0205, 0, Math.PI / 2); g.add(r); g.add(spot('gripSpot', 0, .012, 0)); return g; }

/** **pro/partBox31** — blue plastic parts bin .4×.2×.3 m with side hand slots, 6 machined parts inside; 'gripSpot' at the centre of the two hand slots. */
export function partBox31() { const g = grp('partBox31'); const w = .4, h = .2, d = .3, t = .012;
  g.add(B(w, t, d, K.binD, 0, t / 2, 0, 'floor'));
  for (const s of [-1, 1]) { g.add(B(t, h, d, K.bin, s * (w / 2 - t / 2), h / 2, 0, 'side' + (s < 0 ? 'L' : 'R'))); g.add(B(w, h, t, K.bin, 0, h / 2, s * (d / 2 - t / 2))); g.add(RB(t * 1.4, .035, .1, .012, K.black, s * (w / 2 - t * .4), h * .78, 0, 'slot' + (s < 0 ? 'L' : 'R'))); }
  for (let i = 0; i < 6; i++) { const pg = grp('part' + i); at(pg, -.12 + (i % 3) * .12, .045, (i < 3 ? -.06 : .06), 0, i * .7, 0); g.add(pg);
    pg.add(cyl(.035, .035, .03, K.part, null, 24), at(cyl(.016, .016, .034, K.partD, null, 16), 0, .001, 0), at(cyl(.012, .012, .05, K.part, null, 12), 0, .035, 0)); }
  g.add(spot('gripSpot', 0, h * .78, 0)); return g; }

/** **pro/seqDolly31** — factory parts-sequencing dolly 1.2×.7×1.1 m: steel frame on 4 casters, yellow push 'handle' at −x, 3 slotted shelves ('shelf0..2') with
 * part slots ('slot0..N' spots on each shelf = where a partBox31 goes), light-blue sequence tags 'tag0..2'. Spots dropSpot (top shelf, front), pushSpot (behind the handle). */
export function seqDolly31() { const g = grp('seqDolly31'); const W = 1.2, D = .7;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(B(.04, 1.0, .04, K.steel, x * (W / 2 - .02), .62, z * (D / 2 - .02)));
    const c = grp('caster'); at(c, x * (W / 2 - .06), 0, z * (D / 2 - .06)); g.add(c); c.add(at(cyl(.05, .05, .035, K.rubber, null, 20), 0, .05, 0, Math.PI / 2), B(.05, .04, .04, K.steel, 0, .1, 0)); }
  [.18, .55, .92].forEach((y, i) => { const sh = grp('shelf' + i); at(sh, 0, y, 0, i === 2 ? -.12 : 0, 0, 0); g.add(sh);
    sh.add(B(W - .02, .025, D - .02, K.steel, 0, 0, 0), B(W - .02, .05, .02, K.yellow, 0, .035, D / 2 - .02));
    for (let k = 0; k < 2; k++) { sh.add(B(.02, .07, D - .06, K.foam, -.2 + k * .4, .045, 0)); sh.add(spot('slot' + (i * 3 + k), -.4 + k * .4, .025, 0)); }
    sh.add(spot('slot' + (i * 3 + 2), .4, .025, 0)); sh.add(B(.09, .045, .004, K.acc, W / 2 - .14, .035, D / 2 - .008, 'tag' + i)); });
  const hd = grp('handle'); at(hd, -W / 2 - .05, 0, 0); g.add(hd); for (const z of [-.25, .25]) hd.add(B(.03, .35, .03, K.yellow, 0, 1.02, z)); hd.add(at(cyl(.018, .018, .56, K.yellow, null, 12), 0, 1.2, 0, Math.PI / 2));
  g.add(spot('dropSpot', .1, .97, .1), spot('pushSpot', -W / 2 - .45, 0, 0)); return g; }

/** **pro/wheeledHumanoid31** — generic wheeled industrial humanoid (~1.65 m): 4-wheel 'base' (wheel0..3, lidar 'baseLidar', light-blue 'statusBar'), lift 'column' (.position.y ±.15 for height),
 * white 'torso' (on 'waist', yaw .y / bend .x) with dark 'face' visor in 'head' (on 'neck'), two arms 'shoulderL/R' (.x fwd −, .z out) → 'elbowL/R' (.x) → 'wristL/R' → 2-finger 'gripL/R'
 * (fingerL0/1, fingerR0/1 slide .position.x) + palm spots 'palmL/palmR' (poses-soft _hold works with between:['palmL','palmR']). Faces +z. Spots headSpot, chestSpot, toolSpotL/R. */
export function wheeledHumanoid31() { const g = grp('wheeledHumanoid31');
  const base = grp('base'); g.add(base); base.add(RB(.62, .26, .52, .06, K.graphite, 0, .2, 0, 'chassis'), RB(.64, .03, .54, .015, K.white, 0, .34, 0), B(.4, .02, .005, K.acc, 0, .26, .262, 'statusBar'), at(cyl(.045, .045, .05, K.black, 'baseLidar', 24), 0, .2, .27, Math.PI / 2));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([x, z], i) => base.add(at(cyl(.08, .08, .06, K.rubber, 'wheel' + i, 24), x * .3, .08, z * .19, 0, 0, Math.PI / 2)));
  const col = grp('column'); at(col, 0, .34, -.02); g.add(col); col.add(at(cyl(.07, .08, .46, K.joint, null, 24), 0, .23, 0), at(cyl(.09, .09, .04, K.white, null, 24), 0, .46, 0));
  const waist = grp('waist'); at(waist, 0, .48, 0); col.add(waist);
  const torso = grp('torso'); waist.add(torso);
  torso.add(RB(.4, .46, .24, .08, K.white, 0, .26, 0, 'chest'), RB(.3, .1, .2, .04, K.graphite, 0, .02, 0, 'belly'), B(.22, .012, .004, K.acc, 0, .36, .121, 'chestLine'));
  const neck = grp('neck'); at(neck, 0, .5, 0); torso.add(neck); neck.add(at(cyl(.04, .05, .07, K.joint, null, 16), 0, .03, 0));
  const head = grp('head'); at(head, 0, .07, 0); neck.add(head); head.add(RB(.2, .22, .2, .08, K.white, 0, .11, 0, 'headShell'), RB(.16, .09, .02, .035, K.visor, 0, .12, .095, 'face'));
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const sh = grp('shoulder' + k); at(sh, s * .245, .42, 0); torso.add(sh); sh.add(sph(.06, K.joint, null, 20, 14), at(RB(.09, .28, .09, .04, K.white, 'upper' + k), 0, -.16, 0));
    const el = grp('elbow' + k); at(el, 0, -.31, 0); sh.add(el); el.add(sph(.045, K.joint, null, 18, 12), at(RB(.075, .26, .075, .035, K.white, 'fore' + k), 0, -.14, 0));
    const wr = grp('wrist' + k); at(wr, 0, -.28, 0); el.add(wr); wr.add(at(cyl(.035, .035, .04, K.joint, null, 16), 0, -.01, 0));
    const gr = grp('grip' + k); at(gr, 0, -.04, 0); wr.add(gr); gr.add(RB(.08, .04, .05, .012, K.graphite, 0, -.01, 0));
    for (const f of [0, 1]) gr.add(B(.012, .07, .035, K.graphite, (f ? 1 : -1) * .028, -.06, 0, 'finger' + k + f));
    gr.add(spot('palm' + k, 0, -.07, 0), spot('toolSpot' + k, 0, -.09, 0)); }
  g.add(spot('headSpot', 0, 1.55, .1), spot('chestSpot', 0, 1.2, .14)); g.userData.height = 1.65; return g; }

/** **everyday/digitalPiano31** — 61-key digital keyboard on an X-stand (keys at .78 m), 'keys' group: 'white0..35' + 'black0..24' (press: .rotation.x −.06), small 'panel'
 * with 'panelScreen' (aspect 2.5 for st.screen). Faces +z (player stands at +z). Spots playSpot (.45 in front, floor), keySpot (centre of the keys). */
export function digitalPiano31() { const g = grp('digitalPiano31'); const L = 1.0, y0 = .78;
  const st = grp('stand'); g.add(st); for (const s of [-1, 1]) { st.add(at(B(.03, 1.0, .03, K.black), s * .3, .4, 0, 0, 0, s * .62)); st.add(at(B(.03, 1.0, .03, K.black), s * .3, .4, 0, 0, 0, -s * .62)); }
  g.add(RB(L + .08, .08, .3, .02, K.graphite, 0, y0 - .02, 0, 'body'));
  const keys = grp('keys'); at(keys, 0, y0 + .025, .06); g.add(keys); const n = 36, kw = L / n;
  for (let i = 0; i < n; i++) keys.add(B(kw * .92, .018, .14, K.keyW, -L / 2 + kw * (i + .5), 0, 0, 'white' + i));
  let b = 0; for (let i = 0; i < n - 1; i++) { if ([2, 6].includes(i % 7)) continue; keys.add(B(kw * .55, .02, .085, K.keyB, -L / 2 + kw * (i + 1), .014, -.03, 'black' + (b++))); }
  const pn = grp('panel'); at(pn, 0, y0 + .03, -.1); g.add(pn); pn.add(B(.26, .02, .07, K.black, 0, 0, 0), at(B(.18, .072, .002, K.visor, 0, .012, .0, 'panelScreen'), 0, .012, .0, -Math.PI / 2 + .2, 0, 0));
  for (let i = 0; i < 6; i++) pn.add(at(cyl(.008, .008, .01, K.acc, null, 12), -.4 + i * .055 + (i > 2 ? .5 : 0), .012, 0));
  g.add(spot('playSpot', 0, 0, .45), spot('keySpot', 0, y0 + .04, .06)); return g; }

/** **home/sinkStation31** — one test-kitchen station 1.4 m wide (counter .9 m, steel 'sink', 'tap', white tile 'splash', open dishwasher bay 'dwBay' left of the sink with
 * 'dwDoor' (open, flat) + 'rack' (pulled out) + 'plateSlot0..7' spots). Put 3–4 side by side (x step 1.5) for a 'row of identical stations'. Robot stands at robotSpot (faces −z). */
export function sinkStation31() { const g = grp('sinkStation31');
  g.add(B(1.4, .86, .6, K.cab, 0, .43, 0, 'cabinet'), B(1.44, .04, .64, K.counter, 0, .88, .0, 'counter'), B(1.44, .7, .02, K.tile, 0, 1.25, -.31, 'splash'));
  const sk = grp('sink'); at(sk, .3, .9, 0); g.add(sk); sk.add(B(.5, .005, .4, K.sinkM, 0, -.001, 0), B(.46, .16, .005, K.sinkM, 0, -.08, -.18), B(.46, .16, .005, K.sinkM, 0, -.08, .18));
  const tp = grp('tap'); at(tp, .3, .9, -.24); g.add(tp); tp.add(tube([[0, 0, 0], [0, .28, 0], [0, .32, .08], [0, .26, .16]], .012, K.sinkM, 'spout', 16));
  const bay = grp('dwBay'); at(bay, -.35, 0, 0); g.add(bay); bay.add(B(.6, .8, .02, K.black, 0, .44, -.25));
  const dr = grp('dwDoor'); at(dr, 0, .1, .3); bay.add(dr); dr.add(B(.58, .03, .7, K.sinkM, 0, 0, .35));
  const rk = grp('rack'); at(rk, 0, .32, .25); bay.add(rk); rk.add(B(.54, .01, .5, K.steel, 0, 0, 0)); for (let i = 0; i < 8; i++) { rk.add(B(.004, .08, .4, K.steel, -.21 + i * .06, .04, 0)); rk.add(spot('plateSlot' + i, -.18 + i * .06, .1, 0)); }
  g.add(spot('robotSpot', -.05, 0, .85)); return g; }

export const KITX = {'everyday/plate31': plate31, 'pro/partBox31': partBox31, 'pro/seqDolly31': seqDolly31, 'pro/wheeledHumanoid31': wheeledHumanoid31,
  'everyday/digitalPiano31': digitalPiano31, 'home/sinkStation31': sinkStation31};
