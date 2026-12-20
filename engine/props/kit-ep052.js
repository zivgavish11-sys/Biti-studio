// Media pro 2026-12-20 run 30 — kit for ep052-exobelt ("נמאס לכם ללכת? העלייה הזאת אמורה לשרוף לכם את הרגליים.").
// Fresh world: a pine-forest hill trail in golden light (Jerusalem-hills feel, no real place): gravel path that climbs ~11°, then stone steps, low dry-stone walls,
// pines + olive trees, a bench and a viewpoint railing at the top. Our own work → CC0. The belt is a generic consumer hip exoskeleton (NOT any brand's design).
//  outdoor/hillTrail52 · robots/hipBelt52 (waist belt, motor hub on each hip, struts to thigh straps, sensor module + battery at the back).
// Pairs with people/mannequin-walk (+ engine/lib/people.js dressPerson) → fx-ep052.js fitBelt / walkPose / groundY. Export: PORT=8807 python3 tools/make_props.py 52
import {THREE, R, tex, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe} from './kitlib.js';

const K = { soil: R(0xffffff, .95, 0, {map: tex((c, w, h) => { c.fillStyle = '#9c8a68'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = ['#8a7a5b', '#ab9a78', '#7b6d50', '#6f7f4f'][i % 4]; c.fillRect((i * 97) % w, (i * 53 + i * i) % h, 3, 3); } }, 256, 256, [12, 12])}),
  gravel: R(0xffffff, .9, 0, {map: tex((c, w, h) => { c.fillStyle = '#c9b993'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = ['#b5a47e', '#ddd0ad', '#a39370', '#e8dfc6'][i % 4]; c.beginPath(); c.arc((i * 89) % w, (i * 61 + i * i * 3) % h, 1.5 + (i % 3), 0, 7); c.fill(); } }, 256, 256, [2, 14])}),
  stone: R(0xb8ab90, .85), stoneD: R(0xa39579, .88), trunk: R(0x5b4632, .9), pine: R(0x3f5f3a, .85), pineD: R(0x34502f, .85), olive: R(0x7d8f65, .85), oliveT: R(0x6b5d4b, .9),
  grass: R(0x7f8f55, .95), bench: R(0x8a6a48, .7), steel: R(0x4a4f57, .4, .6),
  belt: R(0x2b2e34, .7), beltEdge: R(0x8ea6ff, .55), hub: R(0xdfe2e6, .35, .2), hubCap: R(0x3a3e45, .4, .4), strut: R(0xc9cdd3, .3, .7), strap: R(0x2b2e34, .8), acc: R(0x8ea6ff, .45),
  module: R(0xe9ebee, .4), batt: R(0x3a3e45, .5), pcb: R(0x1f5a46, .5), chip: R(0x1a1c20, .4), coil: R(0xb87333, .35, .6) };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
/** ground height of hillTrail52 along the path (x ≈ 0): flat z > 6 · slope 6 → −6 (0 → 2.4 m, ~11°) · stone steps −6 → −8.4 (2.4 → 3.6 m, 8 steps) · flat top z < −8.4. */
export function trailY(z) { if (z >= 6) return 0; if (z >= -6) return (6 - z) / 12 * 2.4; if (z >= -8.4) return 2.4 + Math.floor((-6 - z) / .3 + 1e-6) * .15; return 3.6; }

/** **outdoor/hillTrail52** — 16 × 30 m hillside (path runs along −z uphill). **'terrain'** (soil, follows trailY across the slope), **'path'** (2 m gravel strip, the walk line x 0), **'steps'** (8 stone steps 30 cm deep,
 * 15 cm high, z −6 → −8.4), dry-stone **'wallL/R'** along the slope, pines **'pine0..N'**, olives **'olive0..N'**, **'bench'** at the bottom, viewpoint **'railing'** at the top.
 * Spots startSpot (z 8), slopeSpot (z 0, mid-climb), stepsSpot (foot of the steps, z −6), topSpot (z −10), viewSpot, lowSpot (camera low at the slope side), wideSpot. Use fx groundY(z) to stand a walker on it. */
export function hillTrail52() {
  const g = grp('hillTrail52');
  const tg = new THREE.PlaneGeometry(16, 30, 32, 120); tg.rotateX(-Math.PI / 2); const pa = tg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); const base = z > -6 ? trailY(z) : z > -8.4 ? 2.4 + (-6 - z) / 2.4 * 1.2 : 3.6; pa.setY(i, base - .04 + Math.abs(x) * .06 + Math.sin(x * 1.3 + z * .7) * .05 * Math.min(1, Math.abs(x) / 2)); }
  tg.computeVertexNormals(); g.add(mesh(tg, K.soil, 'terrain'));
  const pg = new THREE.PlaneGeometry(2, 14.4, 4, 72); pg.rotateX(-Math.PI / 2); pg.translate(0, 0, -.2 + 1.0); const pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) { const z = pp.getZ(i); pp.setY(i, (z > -6 ? trailY(Math.min(z, 8)) : 2.4) + .012); } pg.computeVertexNormals(); g.add(mesh(pg, K.gravel, 'path'));
  const st = grp('steps'); g.add(st); for (let i = 0; i < 8; i++) { const z = -6 - i * .3 - .15, y = 2.4 + (i + 1) * .15; st.add(B(2.1, y + .02, .32, i % 2 ? K.stone : K.stoneD, 0, y / 2, z, 'step' + i)); }
  g.add(B(2.1, 3.62, 3, K.stoneD, 0, 1.81, -9.9 - .05, 'topPad'));
  const wall = (x, n) => { const w = grp(n); g.add(w); for (let z = 7.5; z > -6.5; z -= .5) { const y = trailY(z); for (let r = 0; r < 2; r++) w.add(at(B(.45, .2, .48, (Math.floor(z * 2) + r) % 2 ? K.stone : K.stoneD, 0, 0, 0), x + (r % 2) * .03, y + .1 + r * .19, z + (r ? .25 : 0) * .3, .04 * Math.sin(z * 3 + r), .08 * Math.cos(z * 5 + r), 0)); } };
  wall(-1.6, 'wallL'); wall(1.6, 'wallR');
  const pine = (x, z, h, i) => { const p = grp('pine' + i); at(p, x, trailY(Math.max(-6, Math.min(z, 7))) + Math.abs(x) * .06, z); g.add(p); p.add(at(cyl(.08, .14, h * .55, K.trunk, null, 10), 0, h * .27, 0));
    for (let k = 0; k < 3; k++) p.add(at(sc(sph(h * .2, k % 2 ? K.pine : K.pineD, null, 12, 9), 1.15, .55, 1.15), Math.sin(i + k) * .3, h * (.62 + k * .13), Math.cos(i + k) * .3)); };
  const olive = (x, z, i) => { const o = grp('olive' + i); at(o, x, trailY(Math.max(-6, Math.min(z, 7))) + Math.abs(x) * .06, z); g.add(o); o.add(tube([[0, 0, 0], [.15, .7, .05], [-.05, 1.3, 0]], .12, K.oliveT, null, 12));
    for (let k = 0; k < 5; k++) o.add(at(sc(sph(.55, K.olive, null, 12, 8), 1.2, .7, 1.1), Math.sin(k * 2.3) * .6, 1.6 + (k % 2) * .25, Math.cos(k * 2.3) * .5)); };
  [[-3.2, 6, 7], [3.5, 3, 8], [-4, -1, 9], [4.2, -4, 7.5], [-3, -8, 8], [3, -11, 9], [-5.5, 2, 6.5], [5.5, 7, 7], [-6, -5, 8]].forEach(([x, z, h], i) => pine(x, z, h, i));
  [[-2.6, 2.5], [2.7, 0], [-2.8, -3.5], [2.6, 5.5]].forEach(([x, z], i) => olive(x, z, i));
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (1.25 + (i * .37) % 1.6), z = 7.5 - i * .55; g.add(at(sc(sph(.18, K.grass, null, 8, 6), 1.4, .5, 1.2), x, trailY(z) + Math.abs(x) * .06 + .03, z)); }
  const bn = grp('bench'); at(bn, 2.4, 0, 8.6, 0, -Math.PI / 2, 0); g.add(bn); bn.add(B(1.5, .05, .4, K.bench, 0, .45, 0), B(1.5, .35, .04, K.bench, 0, .7, -.2)); for (const x of [-.65, .65]) bn.add(B(.05, .45, .4, K.steel, x, .225, 0));
  const rl = grp('railing'); at(rl, 0, 3.6, -11.2); g.add(rl); rl.add(at(cyl(.025, .025, 3, K.steel, null, 10), 0, 1.0, 0, 0, 0, Math.PI / 2)); for (const x of [-1.4, 0, 1.4]) rl.add(at(cyl(.025, .025, 1.0, K.steel, null, 10), x, .5, 0));
  g.add(spot('startSpot', 0, 0, 8), spot('slopeSpot', 0, trailY(0), 0), spot('stepsSpot', 0, 2.4, -6), spot('topSpot', 0, 3.6, -10), spot('viewSpot', 0, 5.2, -12.5), spot('lowSpot', 1.2, trailY(1) + .4, 1), spot('wideSpot', 6, 4, 10));
  return g;
}

/** **robots/hipBelt52** — generic hip exoskeleton for a people/mannequin-walk (pelvis-local metres; fx fitBelt parents it). **'beltBand'** (dark band round the waist, light-blue edge), **'module'** at the back
 * (white case, own material — fade for x-ray: 'pcb' + **'imu'** chip (light blue) + 'battery' inside), motor hubs **'hubL'/'hubR'** at the sides of the hips (each: 'stator' coils + light-blue **'ringL/R'**),
 * **'strutL'/'strutR'** (from the hub down the outer thigh to a **'cuffL/R'** strap; fitBelt re-parents each strut to the mannequin's hipL/hipR so it swings with the thigh). Spots imuSpot, hubSpotL/R. */
export function hipBelt52() {
  const g = grp('hipBelt52');
  const bb = grp('beltBand'); g.add(bb); const ring = new THREE.Shape(), hole = new THREE.Path(); ring.absellipse(0, 0, .205, .145, 0, Math.PI * 2); hole.absellipse(0, 0, .19, .13, 0, Math.PI * 2, true); ring.holes.push(hole);
  const bandG = new THREE.ExtrudeGeometry(ring, {depth: .07, bevelEnabled: false, curveSegments: 40}); bandG.rotateX(Math.PI / 2); bandG.translate(0, .06, 0); bb.add(mesh(bandG, K.belt, 'band'));
  for (const y of [.06, -.01]) { const e = mesh(new THREE.TorusGeometry(1, .004, 6, 60), K.beltEdge); e.scale.set(.206, .146, 1); at(e, 0, y, 0, Math.PI / 2); e.scale.set(.206, .146, 1); bb.add(e); }
  bb.add(RB(.06, .05, .025, .01, K.hubCap, 0, .025, .15, 'buckle'));
  const md = grp('module'); at(md, 0, .03, -.165); g.add(md); md.add(RB(.16, .1, .045, .015, own(K.module), 0, 0, 0, 'moduleCase'), B(.11, .06, .003, K.pcb, 0, .005, .012, 'pcb'), B(.018, .018, .004, own(K.acc), -.03, .01, .015, 'imu'), RB(.1, .03, .02, .006, K.batt, 0, -.03, -.004, 'battery'));
  g.add(spot('imuSpot', -.03, .04, -.14));
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) {
    const hb = grp('hub' + k); at(hb, s * .2, -.04, 0, 0, 0, s * Math.PI / 2); g.add(hb); hb.add(cyl(.05, .05, .045, own(K.hub), 'hubShell' + k, 32), at(cyl(.035, .035, .004, K.hubCap, null, 28), 0, .024, 0), at(mesh(new THREE.TorusGeometry(.048, .003, 6, 32), own(K.acc), 'ring' + k), 0, .0235, 0, Math.PI / 2));
    const stt = grp('stator' + k); hb.add(stt); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; stt.add(at(B(.012, .03, .012, K.coil), Math.cos(a) * .03, 0, Math.sin(a) * .03, 0, -a, 0)); }
    g.add(spot('hubSpot' + k, s * .225, -.04, 0));
    const sr = grp('strut' + k); at(sr, s * .2, -.04, 0); g.add(sr);
    sr.add(at(RB(.016, .26, .03, .007, K.strut, 'bar' + k), s * .012, -.14, .005), at(RB(.03, .04, .036, .008, K.hubCap), s * .012, -.02, 0));
    const cf = grp('cuff' + k); at(cf, -s * .09, -.27, 0); sr.add(cf); const cu = mesh(new THREE.TorusGeometry(.076, .01, 8, 32), K.strap, 'strap' + k); cu.scale.set(1, 1, .9); at(cu, 0, 0, 0, Math.PI / 2); cf.add(cu);
    cf.add(at(mesh(new THREE.TorusGeometry(.077, .0022, 6, 32), K.beltEdge), 0, .012, 0, Math.PI / 2));
  }
  return g;
}

export const KITX = {'outdoor/hillTrail52': hillTrail52, 'robots/hipBelt52': hipBelt52};
