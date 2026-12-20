// Media pro 2026-12-20 run 30 — kit for ep051-insulin ("שלוש בלילה. כולם ישנים. והסוכר של הילד מתחיל לרדת.").
// Fresh world: a school-age kid's bedroom at 3 AM (NOT the nursery35 baby room): single bed with a light-blue duvet, desk + chair, bookshelf, a star night-light,
// window with half-open blinds over a moonlit street, door ajar with warm hallway light. Our own work → CC0, generic devices (no brand design).
//  buildings/kidRoom51 · robots/cgm51 (round glucose sensor with the thin filament under the skin) · robots/pump51 (pager-size insulin pump: screen, buttons, see-through
//  cartridge with a plunger, motor + gear in x-ray, tubing to an infusion set) · robots/skinCut51 (cutaway skin block: layers + the filament in the fluid between cells).
// Pairs with people/mannequin-child (fx sleepKid). FX: fx-ep051.js. Export: PORT=8806 python3 tools/make_props.py 51
import {THREE, R, tex, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const K = { floor: R(0xffffff, .65, 0, {map: planks('#b89a76', '#7d6346', [3, 3])}), wall: R(0x9fb2c4, .92), wallW: R(0xe6e2da, .92), skirt: R(0xf0ede6, .6), rug: R(0x5f6f8f, .95),
  bedF: R(0xf1efe9, .5), mattress: R(0xf4f2ee, .8), duvet: R(0x8ea6ff, .85), duvetD: R(0x6f86d6, .85), pillow: R(0xf7f5f0, .9), desk: R(0xe9e3d6, .5), deskL: R(0xb39a76, .55),
  shelf: R(0xf0ede6, .55), book: [R(0xc8573f, .7), R(0x4f6fb0, .7), R(0xd9b13b, .7), R(0x5a8f6a, .7), R(0x8c6d8f, .7)], frame: R(0xf0ede6, .4), glass: R(0x9fb6cc, .05, 0, {transparent: true, opacity: .14}),
  slat: R(0xeeece6, .6), door: R(0xf3f1ec, .5), handle: R(0xb9bfc7, .3, .8), hall: R(0xffe2b8, 1), star: R(0xffe9b8, .5), toy: R(0xd9b13b, .6), toy2: R(0xc8573f, .6),
  plush: R(0xb38b6a, .95), backpack: R(0x2f8f83, .8),
  dev: R(0xf3f3f1, .35), devD: R(0x2c2f34, .4), acc: R(0x8ea6ff, .45), scr: R(0x16202b, .3), patch: R(0xf2efe8, .85), clear: R(0xd6e4ee, .05, 0, {transparent: true, opacity: .35}),
  insulin: R(0xcfe3f2, .1, 0, {transparent: true, opacity: .55}), plunger: R(0x2c2f34, .4), steel: R(0xc4c8cc, .25, .8), gear: R(0xb9bfc7, .3, .8), coil: R(0xb87333, .35, .6),
  tubeM: R(0xe9eef2, .1, 0, {transparent: true, opacity: .6}), filament: R(0xd7dbe0, .2, .8),
  epi: R(0xe6b896, .7), derm: R(0xd99a86, .75), fat: R(0xf0d48c, .8), cell: R(0xe8a090, .7), fluid: R(0xcfe3f2, .3, 0, {transparent: true, opacity: .35}), sugar: R(0xf4f2ee, .4) };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };

/** **buildings/kidRoom51** — kid's bedroom at 3 AM, 4 × 3.6 m, 2.7 m high (cutaway back + left). Back wall: single **'bed'** (mattress top .5, head at −x) with a puffy light-blue **'duvet'** (top ≈ .68, covers the kid from the waist down) + 'pillow'
 * → spot **kidSpot** (mattress centre; fx sleepKid lays people/mannequin-child here), **'nightstand'** with the star **'nightLight'** (nightSpot = a small warm PointLight). Left wall: **'window'** + half-open
 * 'blinds', moonlit street outside (moonSpot = cool soft light). Right: **'desk'** + chair + bookshelf with books, backpack. Front right: **'door'** ajar (.rotation.y), warm 'hallLight' strip (hallSpot).
 * Spots eyeSpot (kneeling parent height by the bed), highSpot, closeSpot (kid's arm on the duvet), wideSpot. */
export function kidRoom51() {
  const g = grp('kidRoom51'), W = 4, D = 3.6, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'), B(W, H, .1, K.wall, 0, H / 2, z0 - .05, 'wallBack'), B(W, .1, .02, K.skirt, 0, .05, z0 + .01), B(1.8, .008, 1.2, K.rug, -.3, .004, .3, 'rug'));
  // stars on the back wall (matte decals)
  for (let i = 0; i < 9; i++) { const s = mesh(new THREE.CircleGeometry(.035 + (i % 3) * .01, 5), K.star); at(s, -1.6 + i * .35, 1.75 + Math.sin(i * 2.3) * .25, z0 + .003); s.castShadow = false; g.add(s); }
  // bed (head at −x), against the back wall
  const bd = grp('bed'); at(bd, -.95, 0, z0 + .55); g.add(bd); bd.add(B(1.98, .3, .98, K.bedF, 0, .2, 0), B(.06, .8, .98, K.bedF, -1.0, .4, 0, 'headboard'), RB(1.9, .16, .92, .05, K.mattress, 0, .42, 0, 'mattress'));
  const dv = grp('duvet'); bd.add(dv); dv.add(RB(1.3, .2, 1.0, .08, K.duvet, .32, .58, .02), RB(.08, .2, 1.01, .04, K.duvetD, -.31, .585, .02, 'duvetFold'));
  bd.add(RB(.42, .1, .62, .05, K.pillow, -.72, .54, 0, 'pillow')); const pl = grp('plush'); at(pl, -.55, .54, -.33); bd.add(pl); pl.add(sc(sph(.07, K.plush, null, 14, 10), 1, .9, .8), at(sph(.05, K.plush, null, 12, 8), 0, .1, 0), at(sph(.02, K.plush), -.03, .15, 0), at(sph(.02, K.plush), .03, .15, 0));
  g.add(spot('kidSpot', -.95, .5, z0 + .55));
  // nightstand + star night-light
  const ns = grp('nightstand'); at(ns, -1.75, 0, z0 + 1.25); g.add(ns); ns.add(RB(.4, .45, .36, .02, K.desk, 0, .225, 0), B(.3, .01, .01, K.handle, 0, .3, .181));
  const nl = grp('nightLight'); at(nl, 0, .45, 0); ns.add(nl); nl.add(at(mesh(new THREE.CylinderGeometry(.05, .06, .03, 20), K.dev), 0, .015, 0)); const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .035 : .08; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  nl.add(at(mesh(new THREE.ExtrudeGeometry(star, {depth: .03, bevelEnabled: false}), K.star, 'starLamp'), 0, .11, -.015));
  g.add(spot('nightSpot', -1.75, .62, z0 + 1.25));
  // left wall + window with blinds
  const X = x0 - .05, wz0 = -.2, wz1 = .9, wy0 = .95, wy1 = 2.15; const wl = grp('wallLeft'); g.add(wl);
  wl.add(B(.1, wy0, D, K.wallW, X, wy0 / 2, 0), B(.1, H - wy1, D, K.wallW, X, (H + wy1) / 2, 0), B(.1, wy1 - wy0, wz0 - z0, K.wallW, X, (wy0 + wy1) / 2, (z0 + wz0) / 2), B(.1, wy1 - wy0, D / 2 - wz1, K.wallW, X, (wy0 + wy1) / 2, (wz1 + D / 2) / 2));
  const wn = grp('window'); g.add(wn); wn.add(at(plane(wz1 - wz0, wy1 - wy0, K.glass, 'glass'), X, (wy0 + wy1) / 2, (wz0 + wz1) / 2, 0, Math.PI / 2)); for (const y of [wy0, wy1]) wn.add(B(.12, .05, wz1 - wz0, K.frame, X, y, (wz0 + wz1) / 2));
  wn.add(at(plane(5, 3, R(0xffffff, 1, 0, {map: tex((c, w, h) => { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#0f1a2e'); gg.addColorStop(1, '#2a3550'); c.fillStyle = gg; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(w * .7, h * .22, w * .05, 0, 7); c.fill(); c.fillStyle = '#1c2438'; c.fillRect(0, h * .5, w * .3, h * .5); c.fillRect(w * .4, h * .42, w * .35, h * .58); c.fillStyle = '#e8c27a'; for (let i = 0; i < 6; i++) c.fillRect(w * (.45 + (i % 3) * .1), h * (.5 + Math.floor(i / 3) * .15), w * .04, h * .05); }, 256, 256)}), 'outside'), X - 1.5, 1.5, (wz0 + wz1) / 2, 0, Math.PI / 2));
  const bl = grp('blinds'); g.add(bl); for (let i = 0; i < 12; i++) bl.add(at(B(.05, .004, wz1 - wz0 - .04, K.slat), X + .07, wy1 - .04 - i * .045, (wz0 + wz1) / 2, 0, 0, -.6)); g.add(spot('moonSpot', X + .4, 1.8, (wz0 + wz1) / 2));
  // desk + chair + shelf + backpack (right)
  const dk = grp('desk'); at(dk, 1.3, 0, z0 + .35); g.add(dk); dk.add(RB(1.1, .03, .55, .01, K.desk, 0, .72, 0), B(.03, .72, .55, K.deskL, -.53, .36, 0), B(.03, .72, .55, K.deskL, .53, .36, 0), B(.3, .02, .22, K.book[1], -.2, .745, .05), B(.1, .12, .1, K.toy, .3, .79, -.1));
  const chr = grp('deskChair'); at(chr, 1.2, 0, z0 + .95, 0, .3, 0); g.add(chr); chr.add(RB(.42, .05, .4, .02, K.duvetD, 0, .45, 0), RB(.42, .4, .04, .02, K.duvetD, 0, .7, .2), at(cyl(.02, .02, .42, K.handle, null, 10), 0, .22, 0));
  const sh = grp('shelf'); at(sh, .35, 0, z0 + .17); g.add(sh); sh.add(B(.7, 1.3, .3, K.shelf, 0, .65, 0)); for (let r = 0; r < 3; r++) { sh.add(B(.66, .02, .28, K.wallW, 0, .3 + r * .38, .01)); for (let i = 0; i < 7; i++) sh.add(B(.04 + (i % 2) * .01, .2 + (i % 3) * .04, .2, K.book[(i + r) % 5], -.26 + i * .07, .41 + r * .38 + (i % 3) * .02, .02)); }
  g.add(at(RB(.3, .4, .16, .06, K.backpack, 'backpack'), .85, .2, z0 + .7, 0, .4, 0));
  // door ajar (front right) + hallway light
  const dr = grp('door'); at(dr, 1.95, 0, 1.0, 0, -1.25, 0); g.add(dr); dr.add(B(.8, 2.05, .04, K.door, -.4, 1.025, 0), at(sph(.025, K.handle), -.72, 1.0, .04)); g.add(B(.04, 2.05, .1, K.hall, 1.98, 1.025, .58, 'hallLight'), spot('hallSpot', 2.3, 1.6, .9));
  g.add(spot('eyeSpot', -.6, .95, .3), spot('highSpot', .6, 2.2, 1.4), spot('closeSpot', -.85, .75, .05), spot('wideSpot', 1.7, 1.7, 2.2));
  return g;
}

/** **robots/cgm51** — round glucose sensor Ø3.6 cm, 5 mm high, origin = skin surface, up = +y. **'disc'** (white, light-blue ring 'ringAcc'), adhesive **'patch'**, thin **'filament'** 6 mm BELOW the origin (under the skin; hide when the skin is closed), spot **'antenna'** (top, where the signal leaves). */
export function cgm51() { const g = grp('cgm51');
  g.add(at(cyl(.024, .024, .0008, K.patch, 'patch', 32), 0, .0004, 0), at(lathe([[0, 0], [.018, 0], [.018, .003], [.012, .005], [0, .005]], K.dev, 'disc', 32), 0, .0008, 0), at(mesh(new THREE.TorusGeometry(.015, .0009, 6, 32), own(K.acc), 'ringAcc'), 0, .0048, 0, Math.PI / 2));
  g.add(at(cyl(.0005, .0005, .006, K.filament, 'filament', 8), 0, -.003, .0006), spot('antenna', 0, .006, 0)); return g; }

/** **robots/skinCut51** — cutaway skin block 6 × 6 × 2.4 cm (origin = top surface centre, the block lies BEHIND the origin: z −.06..0, so the open cut face z = 0 shows the layers + the filament — look from +z): 'epidermis', 'dermis' (with 'cell0..N' rounded cells), 'fat' layer; the gap between cells holds **'fluid'** (see-through light blue) with
 * sugar dots **'sugar0..11'** (scale them down/up = sugar level). Put robots/cgm51 at the origin — its filament reaches into the dermis. Scale ×4–6 for a hero close-up. */
export function skinCut51() { const g = grp('skinCut51'), w = .06, zc = -w / 2;   // block spans z −.06..0: the cut face is z = 0, right through the filament
  g.add(B(w, .002, w, K.epi, 0, -.001, zc, 'epidermis'), B(w, .01, w, own(K.derm), 0, -.007, zc, 'dermis'), B(w, .012, w, K.fat, 0, -.018, zc, 'fat'));
  g.add(B(w, .009, .002, K.fluid, 0, -.0068, .001, 'fluid'));
  for (let i = 0; i < 9; i++) { const c = sph(.0032, K.cell, 'cell' + i, 12, 8); sc(c, 1.1, .8, .6); at(c, -.026 + i * .0065 + (i > 3 ? .004 : 0), -.007 + (i % 2) * .0012, .0004); g.add(c); }
  for (let i = 0; i < 12; i++) g.add(at(sph(.001, own(K.sugar), 'sugar' + i, 8, 6), -.022 + (i * .0041) % .044, -.0045 - (i % 3) * .002, .0016));
  return g; }

/** **robots/pump51** — pager-size insulin pump 8.5 × 5.2 × 2.2 cm (faces +z, origin = back centre, clip at −z): **'shell'** (white, own material, fade for x-ray) + **'screen'** (aspect 1.6 → drawPump), 3 **'btn0..2'**,
 * see-through **'cartridge'** with **'insulin'** (scale.x = level) + **'plunger'** (.position.x moves toward −x as it doses), inside: **'motor'** + 'coil', **'gear'** (spin .z), lead screw; 'clip'.
 * Output port at +x → **'tube'** (userData.path, ~40 cm, gentle loop) → **'infusionSet'** patch with 'cannula' (spot 'setSpot'). Spot 'portSpot'. */
export function pump51() { const g = grp('pump51');
  const sh = RB(.085, .052, .022, .008, own(K.dev), 0, 0, .011, 'shell'); g.add(sh); sh.material.side = THREE.DoubleSide;
  const scr = at(plane(.045, .028, K.scr, 'screen'), -.012, .006, .0222); scr.userData.aspect = 1.6; g.add(scr);
  for (let i = 0; i < 3; i++) g.add(at(cyl(.0045, .0045, .002, i === 1 ? own(K.acc) : K.devD, 'btn' + i, 16), .026, .014 - i * .012, .0222, Math.PI / 2));
  const ct = grp('cartridge'); at(ct, 0, -.017, .011); g.add(ct); ct.add(at(cyl(.0065, .0065, .06, K.clear, 'cartridgeTube', 20), 0, 0, 0, 0, 0, Math.PI / 2));
  const ins = at(cyl(.0058, .0058, .05, K.insulin, 'insulin', 16), .005, 0, 0, 0, 0, Math.PI / 2); ct.add(ins); ct.add(at(cyl(.006, .006, .006, K.plunger, 'plunger', 16), -.023, 0, 0, 0, 0, Math.PI / 2));
  g.add(at(cyl(.0015, .0015, .03, K.steel, 'leadScrew', 8), -.04, -.017, .011, 0, 0, Math.PI / 2), at(cyl(.007, .007, .016, K.steel, 'motor', 16), -.032, .006, .011, Math.PI / 2), at(cyl(.0072, .0072, .006, K.coil, 'coil', 16), -.032, .006, .016, Math.PI / 2));
  const gr = grp('gear'); at(gr, -.032, -.006, .006); g.add(gr); gr.add(at(cyl(.008, .008, .003, K.gear, null, 18), 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; gr.add(at(B(.002, .002, .003, K.gear), Math.cos(a) * .0088, Math.sin(a) * .0088, 0, 0, 0, a)); }
  g.add(B(.03, .04, .003, K.devD, 0, 0, -.0015, 'clip'), at(cyl(.003, .003, .006, K.devD, null, 12), .045, -.017, .011, 0, 0, Math.PI / 2), spot('portSpot', .048, -.017, .011));
  const pts = [[.048, -.017, .011], [.1, -.03, .03], [.14, -.1, .05], [.1, -.17, .06], [.02, -.15, .07], [-.04, -.08, .06], [-.02, .0, .05], [.06, .03, .04]];
  const tb = tube(pts, .0012, K.tubeM, 'tube', 60); tb.userData.path = pts.flat(); g.add(tb);
  const is = grp('infusionSet'); at(is, .06, .03, .04, Math.PI / 2, 0, 0); g.add(is); is.add(cyl(.016, .016, .0008, K.patch, 'setPatch', 28), at(cyl(.008, .009, .006, own(K.dev), 'setHub', 20), 0, .003, 0), at(cyl(.0004, .0004, .007, K.filament, 'cannula', 6), 0, -.0035, 0), spot('setSpot', 0, .006, 0));
  return g; }

export const KITX = {'buildings/kidRoom51': kidRoom51, 'robots/cgm51': cgm51, 'robots/skinCut51': skinCut51, 'robots/pump51': pump51};
