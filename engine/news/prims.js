// Quick literal hero props built by the news agent (generic, our own work → CC0). Used as scene.hero names 'prim/...'.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const M = (c, r = .45, m = 0, cc = 0) => new THREE.MeshPhysicalMaterial({color: c, roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: .3});
const white = M(0xdfe2e6, .38, 0, .5), dark = M(0x2e323a, .4, .6), alloy = M(0xa7acb4, .3, 1), rubber = M(0x101114, .9), glass = M(0x05070a, .05, .2, 1),
  blue = M(0x6f8fd6, .5, .2), suit = M(0x7d8598, .8), vest = M(0xd8792a, .65), helm = M(0xe8e9ec, .3, 0, .6);
const add = (g, mesh, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };
const rb = (g, w, h, d, m, x, y, z, r = .04) => add(g, new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m), x, y, z);
const V = (a) => new THREE.Vector3(...a);
/** capsule/cylinder segment between two points */
function seg(g, a, b, r, m, cap = true) { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
  const o = new THREE.Mesh(cap ? new THREE.CapsuleGeometry(r, L, 8, 20) : new THREE.CylinderGeometry(r, r, L, 16), m);
  o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
const ball = (g, p, r, m) => add(g, new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m), ...p);
/** disc joint, axis along x */
const joint = (g, p, r, w, m = dark) => { const o = add(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 32), m), ...p); o.rotation.z = Math.PI / 2;
  const c = add(g, new THREE.Mesh(new THREE.CylinderGeometry(r * .45, r * .45, w + .006, 24), alloy), ...p); c.rotation.z = Math.PI / 2; return o; };

function arm(g, s, sh, el, wr) {
  joint(g, sh, .062, .09); seg(g, sh, el, .04, white); joint(g, el, .045, .095); seg(g, el, wr, .033, white); ball(g, wr, .036, dark);
  const t = [wr[0], wr[1] - .02, wr[2] + .1]; for (const k of [-1, 1]) { seg(g, [wr[0] + k * .03, wr[1], wr[2] + .02], [t[0] + k * .045, t[1], t[2]], .011, alloy); seg(g, [t[0] + k * .045, t[1], t[2]], [t[0] + k * .015, t[1] - .005, t[2] + .05], .009, rubber); }
}
function wheeledBase(g) {
  rb(g, .52, .16, .56, white, 0, .13, 0, .07); rb(g, .525, .025, .565, dark, 0, .075, 0, .01);
  for (const x of [-.24, .24]) for (const z of [-.2, .2]) { const w = add(g, new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .05, 32), rubber), x, .065, z); w.rotation.z = Math.PI / 2; }
  rb(g, .22, .035, .012, glass, 0, .14, .282, .006);
}
function head(g, x, y, z) { rb(g, .24, .15, .17, white, x, y, z, .06); rb(g, .19, .07, .02, glass, x, y + .005, z + .082, .02); for (const k of [-.045, .045]) ball(g, [x + k, y + .005, z + .094], .014, blue); }
/** generic folding home robot, fully extended: wheeled base, three-section column, two arms */
export function foldBot() {
  const g = new THREE.Group(); wheeledBase(g);
  seg(g, [0, .22, -.1], [0, .62, -.17], .07, white); joint(g, [0, .65, -.17], .095, .22);
  seg(g, [0, .68, -.16], [0, 1.02, -.02], .065, white); joint(g, [0, 1.05, -.01], .085, .2);
  rb(g, .36, .34, .2, white, 0, 1.27, 0, .09); rb(g, .16, .012, .01, blue, 0, 1.31, .101, .003);
  seg(g, [0, 1.42, 0], [0, 1.52, 0], .035, dark); head(g, 0, 1.6, .01);
  arm(g, -1, [-.23, 1.37, 0], [-.34, 1.08, .04], [-.3, .92, .3]); arm(g, 1, [.23, 1.37, 0], [.34, 1.08, .04], [.3, .92, .3]);
  return g;
}
/** the same robot folded flat (under 40 cm) */
export function foldBotClosed() {
  const g = new THREE.Group(); wheeledBase(g);
  rb(g, .36, .13, .34, white, 0, .285, -.03, .06); head(g, 0, .29, .17);
  for (const k of [-1, 1]) { joint(g, [k * .23, .28, -.12], .06, .09); seg(g, [k * .24, .28, -.12], [k * .25, .28, .14], .038, white); joint(g, [k * .25, .28, .16], .043, .08); seg(g, [k * .22, .245, .2], [k * .1, .22, .27], .025, white); }
  return g;
}
/** faceless worker walking a four-conductor bundle high up, slim waist + leg exoskeleton, lattice mast behind */
export function lineWorker() {
  const g = new THREE.Group(); const w = new THREE.Group(); g.add(w);
  const wire = M(0x8f949c, .35, 1);
  for (const x of [-.24, .24]) for (const y of [.55, .13]) seg(g, [x, y, -7], [x, y, 2.2], .022, wire, false);
  for (const z of [-.75, -3.4]) { for (const y of [.55, .13]) seg(g, [-.24, y, z], [.24, y, z], .018, dark, false); for (const x of [-.24, .24]) { seg(g, [x, .13, z], [x, .55, z], .018, dark, false); ball(g, [x, .55, z], .05, alloy); ball(g, [x, .13, z], .05, alloy); } }
  const foot = (x, z) => { rb(w, .12, .09, .27, rubber, x, .615, z + .04, .035); };
  const L = {hip: [-.12, 1.38, 0], knee: [-.2, 1.04, .26], ank: [-.23, .66, .2]}, R = {hip: [.12, 1.38, 0], knee: [.2, 1.0, .02], ank: [.23, .66, -.2]};
  for (const [s, side] of [[-1, L], [1, R]]) {
    seg(w, side.hip, side.knee, .082, suit); seg(w, side.knee, side.ank, .062, suit); foot(side.ank[0], side.ank[2]);
    // exoskeleton: struts on the outside of each leg with motor discs at hip and knee
    const o = (p, k = .105) => [p[0] + s * k, p[1], p[2]];
    seg(w, o(side.hip, .12), o(side.knee), .022, dark); seg(w, o(side.knee), o(side.ank, .08), .018, alloy);
    joint(w, o(side.hip, .125), .07, .045); joint(w, o(side.knee), .055, .04);
    const mid = side.hip.map((v, i) => v * .4 + side.knee[i] * .6); rb(w, .19, .055, .19, dark, mid[0], mid[1], mid[2], .02);
    const shin = side.knee.map((v, i) => v * .55 + side.ank[i] * .45); rb(w, .145, .05, .145, dark, shin[0], shin[1], shin[2], .02);
    ball(w, o(side.hip, .15), .018, blue);
  }
  rb(w, .34, .17, .22, suit, 0, 1.42, 0, .07); rb(w, .39, .085, .27, dark, 0, 1.48, 0, .035); rb(w, .17, .16, .07, dark, 0, 1.52, -.16, .025);
  seg(w, [0, 1.55, 0], [0, 1.88, .06], .15, suit); rb(w, .35, .33, .29, vest, 0, 1.77, .045, .11); for (const y of [1.7, 1.82]) rb(w, .356, .028, .296, helm, 0, y, .045, .008);
  seg(w, [0, 1.95, .07], [0, 2.05, .09], .05, suit); ball(w, [0, 2.14, .1], .115, suit);
  add(w, new THREE.Mesh(new THREE.SphereGeometry(.14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), helm), 0, 2.17, .09); add(w, new THREE.Mesh(new THREE.CylinderGeometry(.155, .155, .014, 32), helm), 0, 2.17, .1);
  for (const s of [-1, 1]) { const sh = [s * .21, 1.9, .06], el = [s * .38, 1.62, .1], hd = [s * .34, 1.38, .28]; seg(w, sh, el, .06, suit); seg(w, el, hd, .047, suit); ball(w, hd, .055, rubber); }
  seg(w, [0, 1.5, -.2], [.24, .57, -.55], .008, vest, false); // safety lanyard to the conductor
  // lattice mast far behind
  const t = new THREE.Group(); t.position.set(-1.15, 0, -4.2); g.add(t); const st = M(0x9aa2b4, .5, .8), H = 5.4, n = 7;
  const corner = (i, sx, sz) => { const k = 1 - i / n * .65; return [sx * .75 * k, -.6 + i * H / n, sz * .75 * k]; };
  for (let i = 0; i < n; i++) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
    seg(t, corner(i, ...a), corner(i + 1, ...a), .03, st, false); seg(t, corner(i, ...a), corner(i + 1, ...b), .016, st, false); seg(t, corner(i + 1, ...a), corner(i + 1, ...b), .016, st, false); }
  for (const y of [3.4, 4.5]) { seg(t, [-1.3, y, 0], [1.3, y, 0], .03, st, false); for (const x of [-1.25, 1.25]) seg(t, [x, y, 0], [x, y - .35, 0], .025, glass, false); }
  g.userData.frame = w; return g;
}
/** battery swap rack: pedestal with two bays, one pack seated and one half pulled out (hot swap) */
export function swapStation() {
  const g = new THREE.Group();
  rb(g, .5, .06, .42, dark, 0, .03, 0, .02); rb(g, .12, .72, .12, alloy, 0, .42, -.08, .02);
  rb(g, .56, .5, .3, dark, 0, 1.0, -.03, .05);
  for (const [x, out] of [[-.13, 0], [.13, .2]]) {
    rb(g, .21, .39, .02, glass, x, 1.0, .125, .01);
    rb(g, .18, .35, .22, white, x, 1.0, .05 + out, .03); rb(g, .1, .03, .04, dark, x, 1.12, .17 + out, .012);
    for (let i = 0; i < 4; i++) rb(g, .09, .018, .006, blue, x, .9 + i * .036, .163 + out, .003);
  }
  return g;
}
/** round wooden stage with a red curtain behind */
export function operaStage() {
  const g = new THREE.Group(), wood = M(0x6b4528, .55), red = M(0x8e1420, .7), gold = M(0xc59a45, .35, .8);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, .06, 64), wood), 0, -.03, 0);
  const rim = add(g, new THREE.Mesh(new THREE.TorusGeometry(1.0, .018, 12, 80), gold), 0, 0, 0); rim.rotation.x = Math.PI / 2;
  for (let i = -8; i <= 8; i++) { const x = i * .135; add(g, new THREE.Mesh(new THREE.CylinderGeometry(.085, .095, 2.1, 20), red), x, 1.05, -.95 + Math.abs(i % 2) * .05); }
  rb(g, 2.4, .16, .2, red, 0, 2.14, -.9, .06); rb(g, 2.42, .025, .22, gold, 0, 2.05, -.9, .008);
  return g;
}
/** painted face-changing (bian lian) style mask, placed at humanoid head height; own generic pattern */
export function operaMask() {
  const g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#b3131f'; c.fillRect(0, 0, 512, 512);
  const blob = (col, pts) => { c.fillStyle = col; for (const m of [1, -1]) { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](256 + m * x, y)); c.fill(); } };
  blob('#f4efe2', [[12, 205], [60, 120], [185, 100], [160, 215], [80, 250]]);
  blob('#101014', [[25, 215], [75, 165], [170, 140], [130, 215], [60, 230]]);
  blob('#e9b93a', [[0, 40], [38, 90], [10, 190], [0, 190]]);
  blob('#f4efe2', [[0, 360], [105, 345], [140, 300], [95, 410], [0, 420]]);
  blob('#101014', [[0, 375], [75, 368], [48, 392], [0, 392]]);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(.21, .27, 32, 32), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .105, v = p.getY(i) / .135, k = Math.max(0, 1 - Math.hypot(u, v)); p.setZ(i, .06 * Math.sqrt(Math.max(0, 1 - u * u * .8 - v * v * .5)) - .06 + k * .012);
    const w = Math.sqrt(Math.max(0, 1 - v * v * .82)); p.setX(i, p.getX(i) * w); }
  geo.computeVertexNormals();
  add(g, new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({map: t, roughness: .35, clearcoat: .6, side: THREE.DoubleSide})), 0, 1.62, .15);
  return g;
}
/** wheeled industrial humanoid carrying a tote of small connector parts to a feeder hopper */
export function feederBot() {
  const g = new THREE.Group(); wheeledBase(g);
  seg(g, [0, .22, -.05], [0, .66, -.07], .075, white); joint(g, [0, .69, -.07], .095, .22);
  seg(g, [0, .72, -.07], [0, 1.0, -.02], .065, white); joint(g, [0, 1.03, -.02], .08, .2);
  rb(g, .38, .38, .22, white, 0, 1.27, 0, .09); rb(g, .16, .012, .01, blue, 0, 1.32, .112, .003);
  seg(g, [0, 1.44, 0], [0, 1.54, 0], .035, dark); head(g, 0, 1.63, .01);
  for (const s of [-1, 1]) { const sh = [s * .25, 1.39, 0], el = [s * .33, 1.12, .1], wr = [s * .25, 1.03, .34];
    joint(g, sh, .062, .09); seg(g, sh, el, .04, white); joint(g, el, .045, .095); seg(g, el, wr, .033, white); rb(g, .035, .09, .11, dark, s * .245, 1.03, .39, .012); }
  rb(g, .45, .02, .3, dark, 0, .96, .44, .008);
  for (const x of [-.22, .22]) rb(g, .015, .11, .3, blue, x, 1.02, .44, .006);
  for (const z of [.295, .585]) rb(g, .45, .11, .015, blue, 0, 1.02, z, .006);
  for (let i = 0; i < 38; i++) rb(g, .055, .022, .03, i % 3 ? alloy : white, -.17 + (i % 8) * .048, 1.0 + (i % 3) * .022, .34 + Math.floor(i / 8) * .045, .006).rotation.y = i * .7;
  return g;
}
export function relayFeeder() {
  const g = new THREE.Group();
  rb(g, .6, .7, .55, dark, 0, .35, 0, .03); rb(g, .62, .04, .57, alloy, 0, .72, 0, .012);
  const h = add(g, new THREE.Mesh(new THREE.CylinderGeometry(.27, .11, .28, 4, 1, true), M(0xa7acb4, .3, 1)), 0, .9, 0); h.rotation.y = Math.PI / 4; h.material.side = THREE.DoubleSide;
  rb(g, .85, .05, .14, alloy, .5, .76, .1, .01);
  for (let i = 0; i < 6; i++) { rb(g, .08, .07, .09, white, .2 + i * .13, .82, .1, .01); for (const k of [-.02, .02]) rb(g, .012, .03, .012, alloy, .2 + i * .13 + k, .87, .1, .002); }
  rb(g, .22, .13, .02, glass, -.12, .52, .285, .008);
  return g;
}
/** upright five-finger robot hand on a forearm, thumb and index precisely pinching a small part */
export function handPinch() {
  const g = new THREE.Group();
  seg(g, [0, .02, 0], [0, .4, 0], .1, white); joint(g, [0, .52, 0], .065, .17); rb(g, .17, .06, .1, dark, 0, .45, 0, .02);
  rb(g, .27, .27, .09, white, 0, .71, 0, .04); rb(g, .19, .18, .012, dark, 0, .71, .048, .006);
  const finger = (pts, r) => { for (let i = 0; i < pts.length - 1; i++) { seg(g, pts[i], pts[i + 1], r * (1 - i * .08), i === pts.length - 2 ? dark : white); ball(g, pts[i], r * 1.12, alloy); } };
  finger([[-.1, .85, 0], [-.115, 1.01, .02], [-.12, 1.11, .08], [-.1, 1.12, .17]], .027);
  finger([[-.033, .86, 0], [-.036, 1.04, -.01], [-.04, 1.17, 0], [-.042, 1.27, .03]], .028);
  finger([[.035, .86, 0], [.039, 1.04, -.01], [.043, 1.17, 0], [.045, 1.27, .03]], .028);
  finger([[.1, .84, 0], [.114, .99, -.01], [.122, 1.09, .01], [.128, 1.17, .04]], .025);
  finger([[-.12, .65, .03], [-.23, .8, .08], [-.23, .96, .15], [-.15, 1.06, .18]], .031);
  const part = add(g, new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .022, 24), M(0xc9a45a, .3, 1)), -.12, 1.095, .185); part.rotation.x = Math.PI / 2;
  const hole = add(g, new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .026, 16), dark), -.12, 1.095, .185); hole.rotation.x = Math.PI / 2;
  return g;
}
/** paper delivery bag hanging on a thin tether; top of the tether at y = len + .3 (put a drone there) */
export function tetherBag() {
  const g = new THREE.Group(); const paper = M(0xb08a5c, .85), len = .75;
  rb(g, .34, .38, .22, paper, 0, .19, 0, .015); rb(g, .35, .05, .23, M(0x93714a, .85), 0, .385, 0, .008); rb(g, .13, .1, .005, white, 0, .2, .113, .004);
  const h = add(g, new THREE.Mesh(new THREE.TorusGeometry(.07, .009, 8, 32, Math.PI), M(0x6e5436, .8)), 0, .41, 0);
  seg(g, [0, .48, 0], [0, .48 + len, 0], .005, alloy, false); ball(g, [0, .48, 0], .022, dark);
  return g;
}
/** generic pet-sized care robot (rounded shell, four short legs, ears, dark face visor), faces +z */
export function careDog() {
  const g = new THREE.Group(); const shell = M(0xe4ded4, .5, 0, .3), soft = M(0x8a7f74, .8);
  rb(g, .3, .24, .5, shell, 0, .4, -.03, .11); rb(g, .305, .02, .4, soft, 0, .37, -.03, .008);
  for (const x of [-.13, .13]) for (const z of [-.2, .15]) { joint(g, [x * 1.22, .36, z], .06, .05); seg(g, [x * 1.28, .34, z], [x * 1.28, .2, z - .05], .038, shell); ball(g, [x * 1.28, .19, z - .05], .036, dark); seg(g, [x * 1.28, .18, z - .05], [x * 1.28, .05, z + .01], .028, shell); ball(g, [x * 1.28, .035, z + .015], .036, rubber); }
  seg(g, [0, .47, .18], [0, .6, .27], .055, soft);
  rb(g, .27, .21, .22, shell, 0, .68, .3, .095); rb(g, .2, .09, .02, glass, 0, .685, .408, .03); for (const k of [-.045, .045]) ball(g, [k, .69, .422], .013, blue); ball(g, [0, .625, .413], .016, dark);
  for (const k of [-1, 1]) { const e = rb(g, .06, .13, .09, soft, k * .155, .72, .27, .028); e.rotation.z = k * .22; }
  seg(g, [0, .47, -.28], [0, .62, -.37], .022, soft);
  return g;
}
/** small brush fire on a ring of stones: matte flame cones (no glow) + charred sticks */
export function campfire() {
  const g = new THREE.Group(); const stone = M(0x77726a, .95), wood = M(0x2b1d14, .9), f1 = M(0xd2541c, .7), f2 = M(0xf0941f, .7), f3 = M(0xf4c33c, .7);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const s = ball(g, [Math.cos(a) * .24, .035, Math.sin(a) * .24], .055, stone); s.scale.set(1, .7, 1); }
  for (const [a, b] of [[[-.18, .03, -.08], [.16, .07, .08]], [[-.14, .07, .12], [.15, .03, -.11]]]) seg(g, a, b, .025, wood);
  for (const [x, z, h, r, m] of [[0, 0, .42, .09, f1], [-.09, .03, .26, .065, f1], [.09, -.03, .3, .065, f2], [0, .07, .24, .055, f2], [.01, .085, .15, .035, f3], [-.04, -.07, .22, .05, f2]]) add(g, new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), m), x, .04 + h / 2, z);
  return g;
}
/** backdrop: hillside trail — flight of rough stone steps going up to the back, pebbles, two dark hill shoulders (scenery) */
export function hillTrail() {
  const g = new THREE.Group(); const st = [M(0x6f675c, .95), M(0x5e574e, .95), M(0x7a7265, .95)], dirt = M(0x4a3b2c, 1), green = M(0x1f3326, 1), green2 = M(0x17271f, 1);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 7; i++) { const w = 1.5 - i * .06, o = rb(g, w, .13 * (i + 1), .34, st[i % 3], .55 + i * .13, .065 * (i + 1), -.75 - i * .32, .04); o.rotation.y = -.28 + (rnd() - .5) * .08; }
  for (let i = 0; i < 90; i++) { const r = .018 + rnd() * .045, o = add(g, new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), st[i % 3]), (rnd() - .5) * 3.2, r * .4, (rnd() - .5) * 1.7); o.scale.y = .6; o.rotation.set(rnd() * 3, rnd() * 3, 0); }
  for (const [x, y, z, sx, sy, m] of [[-3.2, -.2, -6.2, 3.4, 2.1, green], [2.6, -.3, -7, 4, 3, green2], [-.4, -.4, -8, 3.2, 1.7, green2]]) { const h = add(g, new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), m), x, y, z); h.scale.set(sx, sy, 1.2); }
  const d = add(g, new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), dirt), 0, .004, 0); d.rotation.x = -Math.PI / 2; d.scale.y = .55;
  return g;
}
export const PRIMS = {'prim/hillTrail': hillTrail, 'prim/campfire': campfire, 'prim/tetherBag': tetherBag, 'prim/careDog': careDog, 'prim/handPinch': handPinch, 'prim/feederBot': feederBot, 'prim/relayFeeder': relayFeeder, 'prim/swapStation': swapStation, 'prim/operaStage': operaStage, 'prim/operaMask': operaMask, 'prim/foldBot': foldBot, 'prim/foldBotClosed': foldBotClosed, 'prim/lineWorker': lineWorker};
