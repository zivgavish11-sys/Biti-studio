// Media pro 2026-12-10 — kit for ep043-paro ("הבובה הזאת רשומה בארצות הברית כמכשיר רפואי"). Fresh world: a sunny care-home DAY ROOM (Australia-style: big windows, gum trees outside,
// armchairs around a low activity table, a staff silhouette) — warm daylight + a ceiling pendant.
//  buildings/careLounge43 · robots/sealBot43 (ORIGINAL robotic baby seal — rounded cream body, small dark eyes with lids, no lashes/whiskers/pacifier charger: not a PARO replica;
//  x-ray: 12 touch sensors under the fur, 3 mics, speaker, motors, computer) · everyday/plushSeal43 (the SAME shape as a plain plush toy — nothing inside, for the comparison).
// Pairs with people/mannequin-elder / mannequin-sit (seated residents) + people/kidArm39 scaled ×1.45 as an adult hand. FX: fx-ep043.js. Our own work → CC0. Export: PORT=8799 python3 tools/make_props.py 43
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const fur = (base) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = (i * 37) % 30; c.strokeStyle = `rgba(${v < 15 ? 255 : 200},${v < 15 ? 250 : 192},${v < 15 ? 240 : 180},.35)`;
  const x = (i * 97) % w, y = (i * 61 + (i >> 3)) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 - (i % 5), y + 5); c.stroke(); } }, 256, 256, [3, 3]);
const gums = () => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9cc0e0'); g.addColorStop(1, '#e8eef0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = 30 + i * 58, y = h * .35 + (i % 3) * 20; c.strokeStyle = '#d9d0c0'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 6, y); c.stroke();
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#7d9a78' : '#6a8a6a'; c.beginPath(); c.ellipse(x + Math.sin(k * 2.3) * 28, y - 10 + Math.cos(k * 1.7) * 22, 26, 16, k, 0, 7); c.fill(); } }
  c.fillStyle = '#a7b98a'; c.fillRect(0, h * .85, w, h * .15); }, 512, 256);
const K = { floor: R(0xffffff, .55, 0, {map: planks('#c9a678', '#8a6a46', [5, 5])}), wall: R(0xf1ece2, .9), wallAcc: R(0xd9e2d4, .9), trim: R(0xf6f3ee, .45), glass: R(0xcde0ea, .05, .1, {transparent: true, opacity: .1, depthWrite: false}),
  out: R(0xffffff, 1, 0, {map: gums()}), frame: R(0xe9e6e0, .4, .3), chair: [R(0x6a8fa8, .95), R(0xc98f5a, .95), R(0x8a9a6a, .95), R(0xb06a6a, .95)], wood: R(0x9b7048, .5), table: R(0xd9c4a2, .5),
  cushion: R(0xe9dfcc, .95), puzzle: R(0x6c7a8c, .7), cup: R(0xf2f0ec, .35), plant: R(0x4f7a52, .8), pot: R(0xd8cfc2, .7), shade: R(0xf1e6d0, .8), bulb: R(0xfff1d6, .4), rug: R(0xb8a88a, .98), board: R(0xf4f2ee, .5),
  // seal
  fur: R(0xffffff, .95, 0, {map: fur('#ece6da')}), furG: R(0xffffff, .95, 0, {map: fur('#ece6da'), transparent: true, opacity: 1}), eye: R(0x101114, .15, .1), lid: R(0xe4ddd0, .9), nose: R(0x3a3330, .6), pad: R(0xd8cfc0, .9),
  sens: R(0x8ea6ff, .45), mic: R(0x2b2e33, .4, .3), spk: R(0x9aa1a8, .5, .5), pcb: R(0x2f5d3a, .6), motor: R(0x4f6fe0, .45, .3), batt: R(0x3a3f46, .5), wire: R(0x8ea6ff, .5), frame2: R(0xb8bdc2, .4, .6) };

/** **buildings/careLounge43** — care-home day room 7 × 5.5 m, 3 m high (cutaway: back + left walls). Back wall = a long window band (gum trees + lawn outside, spot **sunSpot** = aim a warm sun at the circle).
 * Centre: low 'activityTable' (puzzle, cups) with 6 **armchairs** 'chair0..5' in a circle (spots **seat0..5**: origin for seated people, facing the table; seat .46), round 'rug'.
 * Left wall: a notice 'board' (plane **'boardScreen'** for st.screen), plants. A pendant (spot pendantSpot) over the table. Spots: **tableTop** (seal on the table), **staffSpot** (standing staff silhouette), eyeSpot, lowSpot (seated eye level .95), wideSpot. */
export function careLounge43() {
  const g = grp('careLounge43'), W = 7, D = 5.5, H = 3, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  const wb = grp('wallBack'); g.add(wb); wb.add(B(W, .8, .2, K.wall, 0, .4, z0 - .1), B(W, .45, .2, K.wall, 0, H - .225, z0 - .1));
  for (let i = 0; i <= 6; i++) wb.add(B(.07, H - 1.25, .14, K.frame, x0 + .2 + i * (W - .4) / 6, .8 + (H - 1.25) / 2, z0 - .08)); wb.add(B(W, .07, .18, K.frame, 0, .8, z0 - .05, 'sill'));
  wb.add(at(plane(W, H - 1.25, K.glass, 'windowGlass'), 0, .8 + (H - 1.25) / 2, z0 - .04), at(plane(26, 11, K.out, 'garden'), 0, 3, z0 - 8));
  g.add(B(.2, H, D, K.wall, x0 - .1, H / 2, 0, 'wallLeft'), at(B(.01, 1.2, D, K.wallAcc), x0 + .005, .6, 0));
  const bd = grp('board'); at(bd, x0 + .02, 1.55, -.6); g.add(bd); bd.add(B(.03, .9, 1.3, K.wood)); bd.add(at(plane(1.22, .82, K.board, 'boardScreen'), .017, 0, 0, 0, Math.PI / 2, 0));
  // circle of armchairs
  const C = V3(.3, 0, .2); g.add(at(mesh(new THREE.CircleGeometry(1.9, 64), K.rug, 'rug'), C.x, .006, C.z, -Math.PI / 2));
  const tb = grp('activityTable'); at(tb, C.x, 0, C.z); g.add(tb); tb.add(at(cyl(.55, .55, .04, K.table, 'top', 48), 0, .5, 0)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; tb.add(at(B(.04, .48, .04, K.wood), Math.cos(a) * .4, .24, Math.sin(a) * .4)); }
  tb.add(B(.32, .01, .24, K.puzzle, -.2, .525, .18, 'puzzle'), at(cyl(.04, .035, .09, K.cup), .3, .565, -.2), at(cyl(.04, .035, .09, K.cup), -.32, .565, -.2)); tb.add(spot('tableTop', .05, .52, .02));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, r = 1.45, x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r; const ry = Math.atan2(C.x - x, C.z - z);
    const ch = grp('chair' + i); at(ch, x, 0, z, 0, ry, 0); g.add(ch); const m = K.chair[i % 4];
    ch.add(RB(.62, .14, .6, .05, m, 0, .39, 0), RB(.62, .6, .14, .06, m, 0, .72, -.26), RB(.1, .22, .6, .04, K.wood, -.33, .55, 0), RB(.1, .22, .6, .04, K.wood, .33, .55, 0), RB(.58, .06, .5, .03, K.cushion, 0, .48, .03));
    for (const sx of [-.3, .3]) for (const sz of [-.26, .26]) ch.add(B(.04, .32, .04, K.wood, sx, .16, sz)); ch.add(spot('seat' + i, 0, 0, .05)); }
  // plants + pendant
  for (const [x, z] of [[x0 + .4, 2.2], [W / 2 - .5, z0 + .5]]) { g.add(at(cyl(.2, .16, .36, K.pot), x, .18, z)); for (let i = 0; i < 9; i++) g.add(at(sc(sph(.15, K.plant), .5, 1.8, .5), x + Math.sin(i * 2.4) * .12, .55 + (i % 3) * .14, z + Math.cos(i * 2.4) * .12, Math.sin(i) * .5, 0, Math.cos(i) * .5)); }
  const pd = grp('pendant'); at(pd, C.x, 0, C.z); g.add(pd); pd.add(at(cyl(.004, .004, .8, K.frame2), 0, H - .4, 0)); const ps = lampShade('pendantShade', .08, .32, .22, K.shade, K.bulb); at(ps, 0, H - 1.02, 0); pd.add(ps); pd.add(spot('pendantSpot', 0, H - .95, 0));
  g.add(spot('sunSpot', C.x - 1.2, 3.6, z0 - 2.6), spot('staffSpot', C.x + 2.2, 0, C.z - 1.2, -.8), spot('eyeSpot', C.x + .4, 1.5, C.z + 3.2), spot('lowSpot', C.x + .9, .95, C.z + 1.1), spot('wideSpot', C.x + 2.8, 2.4, C.z + 4.2));
  return g;
}
function V3(x, y, z) { return new THREE.Vector3(x, y, z); }

/** seal(name, robot) — shared body: 0.55 m long baby seal lying on its belly, head +z. Nodes: 'body' (fur), **'head'** (.x nod, .y turn), **'lidL/lidR'** (eyelids: .scale.y 1 = closed → .1 open),
 * eyeL/R, 'nose', front **'flipFL/FR'** (.z flap), back **'tail'** group (.x wag up/down) with tailL/R. Robot adds the insides (see sealBot43). */
function seal(name, robot) {
  const g = grp(name), fm = robot ? K.furG : K.fur, b = grp('body'); g.add(b);
  // one smooth tapered body (tail → belly → neck), lathe around the long axis, slightly flattened
  const bf = lathe([[.0, -.33], [.05, -.31], [.1, -.24], [.145, -.13], [.17, -.02], [.165, .08], [.145, .17], [.12, .24], [.1, .28], [.0, .3]], fm, 'bodyFur', 48);
  bf.rotation.x = Math.PI / 2; bf.scale.set(1, 1, .82); bf.position.set(0, .14, 0); b.add(bf);
  const hd = grp('head'); at(hd, 0, .2, .26); b.add(hd); hd.add(at(sc(sph(.115, fm, 'headFur', 40, 28), 1, .92, 1.0), 0, .0, .04), at(sc(sph(.055, fm, 'muzzle', 24, 18), 1.15, .8, .9), 0, -.035, .13));
  hd.add(at(sc(sph(.012, K.nose, 'nose'), 1.4, .9, 1), 0, -.02, .18));
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R'; hd.add(at(sph(.022, K.eye, 'eye' + k, 20, 14), s * .055, .025, .125));
    const lid = grp('lid' + k); at(lid, s * .055, .046, .127); hd.add(lid); lid.add(at(sc(sph(.024, K.lid, null, 20, 10), 1, .5, 1), 0, -.008, 0)); lid.scale.y = .15;
    const f = grp('flipF' + k); at(f, s * .15, .06, .1); b.add(f); f.add(at(sc(sph(.06, fm, 'flipper' + k, 20, 14), .45, .18, 1), s * .04, -.02, .04, 0, s * .5, s * .3)); }
  const tl = grp('tail'); at(tl, 0, .12, -.27); b.add(tl); for (const s of [-1, 1]) tl.add(at(sc(sph(.06, fm, 'tail' + (s < 0 ? 'L' : 'R'), 20, 14), .5, .15, 1.1), s * .045, -.04, -.08, 0, s * .45, 0));
  g.add(spot('headTop', 0, .34, .3), spot('backSpot', 0, .29, -.02), spot('chinSpot', 0, .1, .4));
  if (robot) {
    const ins = grp('insides'); b.add(ins); ins.visible = true;
    const sp = [[0, .295, .3, 'head'], [-.065, .28, .34, 'head'], [.065, .28, .34, 'head'], [0, .12, .42, 'chin'], [-.09, .25, .05, 'back'], [.09, .25, .05, 'back'], [0, .265, -.1, 'back'], [0, .235, -.2, 'back'],
      [-.2, .1, .12, 'flipL'], [.2, .1, .12, 'flipR'], [-.06, .1, -.36, 'tail'], [.06, .1, -.36, 'tail']];
    sp.forEach(([x, y, z, zone], i) => { const s = RB(.035, .006, .035, .003, K.sens, x, y, z, 'touch' + i); s.userData.zone = zone; s.lookAt(x * 3, .14 + (y - .14) * 3, z * 1.5); g.add(s); });
    [[-.07, .25, .32], [.07, .25, .32], [0, .32, -.05]].forEach(([x, y, z], i) => g.add(at(cyl(.008, .008, .006, K.mic, 'mic' + i, 12), x, y, z)));
    ins.add(at(cyl(.035, .035, .015, K.spk, 'speaker', 24), 0, .1, .32, Math.PI / 2), RB(.1, .02, .12, .005, K.pcb, 0, .16, -.02, 'brain'), RB(.12, .05, .16, .01, K.batt, 0, .09, -.12, 'battery'));
    [['motorHead', 0, .2, .2], ['motorTail', 0, .12, -.25], ['motorFlipL', -.13, .07, .1], ['motorFlipR', .13, .07, .1], ['motorLids', 0, .24, .3]].forEach(([n, x, y, z]) => ins.add(at(cyl(.018, .018, .03, K.motor, n, 16), x, y, z, 0, 0, Math.PI / 2)));
    ins.add(tube([[0, .16, -.02], [0, .2, .15], [0, .24, .3]], .003, K.wire, 'wireHead'), tube([[0, .16, -.02], [0, .14, -.15], [0, .12, -.25]], .003, K.wire, 'wireTail'));
  }
  return g;
}
/** **robots/sealBot43** — ORIGINAL robotic baby seal (0.55 m, cream fur, belly down). Pose nodes as in seal(): 'head', 'lidL/R', 'flipFL/FR', 'tail'.
 * X-ray (fade the fur: fx-ep043 furFade): **'touch0..11'** light-blue touch sensors just under the fur (userData.zone head/chin/back/flipL/flipR/tail), **'mic0..2'**, 'speaker', 'brain', 'battery',
 * motors motorHead/motorTail/motorFlipL/R/motorLids, wires. (Sensors + mics sit on the root, not on 'head' — keep head moves small in x-ray shots.) Spots headTop, backSpot (stroke line), chinSpot. */
export function sealBot43() { return seal('sealBot43', true); }
/** **everyday/plushSeal43** — the SAME seal as a plain plush toy (no insides, no sensors): the study's comparison doll. Same pose nodes (posable by hand only). */
export function plushSeal43() { return seal('plushSeal43', false); }

export const KITX = {'buildings/careLounge43': careLounge43, 'robots/sealBot43': sealBot43, 'everyday/plushSeal43': plushSeal43};
