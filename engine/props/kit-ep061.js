// Media pro 2026-12-28 run 32 — kit for ep061-tunnels ("מתחת לאדמה אין GPS, ואין קליטה. אז איך רובוט נכנס למנהרה, וגם יוצא ממנה?").
// Fresh world: a rocky hillside with an old mine portal (timber frame), a winding underground tunnel (timber-set mine drift → natural cave → a big chamber at the end),
// a staging area outside (base-station mast + folding table + rugged laptop + an open case of spare comm nodes). Generic, no real place, no DARPA/team logos.
// Our own work → CC0. Pairs with fx-ep061.js (lidar rays, growing point map, comm-node chain, cutaway, simple trot for pro/quadruped).
//  buildings/mine61 · robots/lidarPack61 (mounts on pro/quadruped 'payloadPlate') · everyday/commNode61
// Export: PORT=8814 python3 tools/make_props.py 61
import {THREE, R, tex, mesh, at, grp, RB, B, cyl, sph, spot, sc} from './kitlib.js';

const noise = (base, cols, n = 1600, s = 3) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect((i * 97) % w, (i * 53 + i * i) % h, s, s); } }, 256, 256, [8, 8]);
// large-blotch rock texture (tones + cracks), one tile ≈ 3 m
const rockTex = (base, tones, crack, rep = [1, 1]) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { c.globalAlpha = .18 + r() * .25; c.fillStyle = tones[i % tones.length]; c.beginPath(); c.ellipse(r() * w, r() * h, 8 + r() * 46, 5 + r() * 22, r() * 3, 0, 7); c.fill(); }
  c.globalAlpha = .55; c.strokeStyle = crack; for (let i = 0; i < 26; i++) { c.lineWidth = 1 + r() * 2; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .5) * 60; y += (r() - .3) * 40; c.lineTo(x, y); } c.stroke(); }
  c.globalAlpha = 1; for (let i = 0; i < 1800; i++) { c.fillStyle = tones[i % tones.length]; c.globalAlpha = .35; c.fillRect(r() * w, r() * h, 2, 2); } c.globalAlpha = 1; }, 512, 512, rep);
const K = {
  rock: R(0xffffff, .95, 0, {map: rockTex('#5c544b', ['#4d463f', '#6b6258', '#3f3933', '#776d61', '#544c44'], '#2a2622'), side: THREE.DoubleSide, vertexColors: true}),
  rockOut: R(0xffffff, .95, 0, {map: rockTex('#857a6b', ['#76695b', '#93877a', '#6a5f53', '#a19583', '#7d7162'], '#4a4238'), vertexColors: true}),
  cap: R(0xffffff, .97, 0, {map: rockTex('#4a443d', ['#3f3a34', '#56504a', '#38332e', '#5e574f'], '#2a2622', [.25, .25])}), gravel: R(0xffffff, .97, 0, {map: noise('#6a635a', ['#5a544c', '#7a7268', '#4f4a43', '#837a6f'], 3000, 3)}),
  dirt: R(0xffffff, .97, 0, {map: noise('#8f7b62', ['#806d56', '#9d8970', '#76644f', '#a8937a'], 2600, 3)}),
  timber: R(0x7a5636, .85), timberD: R(0x5a3f28, .88), rail: R(0x6b6e72, .45, .6), sleeper: R(0x4e3a29, .9),
  steel: R(0x8f9399, .45, .5), dark: R(0x2b2e34, .5, .3), case: R(0xe8742a, .6), bumper: R(0x24262b, .7), acc: R(0x8ea6ff, .45),
  led: R(0xf4f6ff, .3, 0, {emissive: 0x9aa4c0, emissiveIntensity: .35}), table: R(0x3b3f46, .6, .3), tableTop: R(0x5c6068, .7), screen: R(0x111318, .3),
  lens: R(0x0d0f14, .15, .3), shell: R(0xd9dcdf, .5, .1), boulder: R(0x7a7064, .95)
};
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
// smooth pseudo noise (no textures needed): sum of sines, ~[-1,1]
const nz = (x, y, z) => .5 * Math.sin(1.7 * x + 2.3 * z + .7 * y) * Math.cos(1.1 * y - .9 * x) + .3 * Math.sin(3.1 * z - 2.7 * x + 1.9 * y) + .2 * Math.sin(5.3 * x + 4.1 * y + 3.7 * z);
const chunk = (s, m, seed) => { const g = new THREE.DodecahedronGeometry(s, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * nz(p.getX(i) * 4 + seed, p.getY(i) * 4, p.getZ(i) * 4); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .75, p.getZ(i) * k); } g.computeVertexNormals(); return mesh(g, m); };

/** Tunnel centre line (x, z) on the floor (y = 0). Portal at the origin, heading −z into the hill. ~63 m long. */
export const PATH61 = [[0, 2], [0, 0], [0, -6], [2, -13], [6, -19], [7, -26], [4, -33], [-1, -39], [-4, -46], [-3, -53], [0, -59], [1, -63]];
export const MINE_END = 34, CAVE_START = 40, CHAMBER = 14;   // metres along the path: timber-set mine drift until 34, natural cave from 40, chamber = the last 14 m
const curve61 = () => { const c = new THREE.CatmullRomCurve3(PATH61.slice(1).map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 600; return c; };
/** half-width w and height h of the tunnel profile at s metres; amp = rock roughness. */
export function prof61(s, L) {
  const k = Math.max(0, Math.min(1, (s - MINE_END) / (CAVE_START - MINE_END))), sk = k * k * (3 - 2 * k);
  let w = 1.6 + .35 * sk, h = 2.9 + .4 * sk, amp = .06 + .2 * sk;
  const c0 = L - CHAMBER; if (s > c0) { const b = Math.sin(Math.PI * Math.min(1, (s - c0) / CHAMBER)) ** .8; w += 3.2 * b; h += 2.4 * b; amp += .12 * b; }
  if (s > L) { const e = Math.sqrt(Math.max(0, 1 - ((s - L) / 2.2) ** 2)); w *= e; h = h * (.35 + .65 * e); }   // dome-shaped end
  return {w, h, amp};
}
const TH = (θ, w, h) => [w * Math.sign(Math.cos(θ)) * Math.abs(Math.cos(θ)) ** .55, h * Math.sin(θ) ** .75];   // boxy arch: vertical walls, round roof

/** **buildings/mine61** — hillside + mine portal + winding tunnel + cave chamber, origin = portal floor centre, the tunnel runs into −z, outside = +z.
 * Tunnel shell (rough rock, DoubleSide): **'wallR'** / **'wallL'** (floor edge → spring of the arch) + **'roof'**; **'floor'** (gravel ribbon, y 0); for top-down cutaway shots use fx cutaway()
 * (clips walls/roof at a height and shows **'cutCap'**, the flat rock top around the tunnel at y = userData.capY). **'hill'** (rock heightfield over the tunnel, ~12 m high) + **'cliff'** (face with the portal hole) — hide both for cutaways.
 * Mine drift (s < 34 m): **'sets'** (timber sets every 3 m: post pairs + cap beams), **'rails'** (old narrow track + sleepers, s < 30). Portal: **'portal'** timber frame + header. Cave + **'chamber'** (end, ~9 m wide, 5.5 m high) with 'boulders'.
 * Outside (+z): 'ground' dirt + gravel 'road', **'base'** staging area at x 5.5, z 6: **'mast'** (tripod + 'antenna' + 'dish'; 'antSpot' = top), folding 'table' (top .74) + rugged **'laptop'** → 'lid' → **'opScreen'** (aspect 1.6 → st.screen),
 * open **'nodeCase'** with spare comm nodes (caseNode0..3). Spots: **portalSpot**, **p0..p12** (floor centre every 5 m), **nodeSpot0..3** (right wall, s 12/24/36/48 — where the robot drops comm nodes), **chamberSpot** (chamber centre floor),
 * **baseSpot**, **opSpot** (operator stands at the table, faces −x), **antSpot**, **wideSpot**. userData: path [[x,z]…] every 1 m, L (length), capY. */
export function mine61() {
  const g = grp('mine61'); const C = curve61(), L = C.getLength(), capY = 2.25; g.userData.L = L; g.userData.capY = capY;
  const frame = s => { const u = Math.min(1, Math.max(0, s / L)); const p = C.getPointAt(u), t = C.getTangentAt(u); if (s > L) p.add(t.clone().multiplyScalar(s - L)); t.y = 0; t.normalize(); return {p, t, r: new THREE.Vector3(-t.z, 0, t.x)}; };
  g.userData.path = []; for (let s = 0; s <= L + .01; s += 1) { const {p} = frame(s); g.userData.path.push([+p.x.toFixed(3), +p.z.toFixed(3)]); }
  // ---- tunnel shell: three swept strips (right wall, roof, left wall) ----
  const ds = .3, NS = Math.ceil((L + 2.2) / ds), sweep = (θa, θb, nθ, name) => {
    const pos = [], uv = [], idx = [], col = [];
    for (let i = 0; i <= NS; i++) { const s = i * ds, {p, r} = frame(s), {w, h, amp} = prof61(s, L);
      for (let j = 0; j <= nθ; j++) { const θ = θa + (θb - θa) * j / nθ; let [u, v] = TH(θ, w, h);
        const P = new THREE.Vector3(p.x + r.x * u, v, p.z + r.z * u), d = Math.hypot(u, v * .8) || 1, n = amp * nz(P.x * .9, P.y * .9, P.z * .9) * Math.min(1, v / .4 + .2);
        P.x += r.x * (u / d) * n; P.z += r.z * (u / d) * n; P.y += (v * .8 / d) * n * (v > .3 ? 1 : 0);
        pos.push(P.x, P.y, P.z); uv.push(s / 3, θ * 1.2); const tn = .8 + .2 * nz(P.x * .35 + 3, P.y * .5, P.z * .35) - (v < .35 ? .12 : 0); col.push(tn, tn * .98, tn * .95); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < nθ; j++) { const a = i * (nθ + 1) + j, b = a + nθ + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return mesh(geo, own(K.rock), name); };
  const θ1 = .62, θ2 = Math.PI - .62;
  g.add(sweep(0, θ1, 9, 'wallR'), sweep(θ1, θ2, 16, 'roof'), sweep(θ2, Math.PI, 9, 'wallL'));
  // floor ribbon (gravel), 1 cm under the walls' foot so nothing is coplanar
  { const pos = [], uv = [], idx = []; for (let i = 0; i <= NS; i++) { const s = i * ds, {p, r} = frame(s), {w} = prof61(s, L); for (const k of [-1, 1]) { pos.push(p.x + r.x * w * k * 1.02, .0, p.z + r.z * w * k * 1.02); uv.push(s / 2, k * w / 2); } }
    for (let i = 0; i < NS; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; geo.setIndex(idx); geo.computeVertexNormals(); }
    const f = mesh(geo, own(K.gravel), 'floor'); f.castShadow = false; g.add(f); }
  // cutaway cap: flat rock top at capY with the tunnel outline (at that height) cut out — seen only when fx cutaway() clips walls/roof
  { const half = s => { const {w, h} = prof61(s, L); if (capY >= h) return 0; const θ = Math.asin(Math.min(1, (capY / h) ** (1 / .75))); return w * Math.cos(θ) ** .55; };
    const Lt = [], Rt = []; for (let s = 0; s <= L + 2.2; s += .5) { const {p, r} = frame(s), hw = half(s) + .04; if (hw <= .05) continue; Lt.push([p.x - r.x * hw, p.z - r.z * hw]); Rt.push([p.x + r.x * hw, p.z + r.z * hw]); }
    const sh = new THREE.Shape([[-22, 0], [22, 0], [22, -68], [-22, -68]].map(([x, z]) => new THREE.Vector2(x, -z)));
    const hole = new THREE.Path([...Rt, ...Lt.reverse()].map(([x, z]) => new THREE.Vector2(x, -z))); sh.holes.push(hole);
    const cap = mesh(new THREE.ShapeGeometry(sh), own(K.cap), 'cutCap'); cap.rotation.x = -Math.PI / 2; cap.position.y = capY; cap.castShadow = false; g.add(cap); }
  // ---- hill (heightfield over the tunnel) + cliff face with the portal hole ----
  const HH = (x, z) => { const ex = Math.max(0, 1 - Math.max(0, Math.abs(x) - 24) / 10), ez = Math.max(0, 1 - Math.max(0, -z - 66) / 12); return (11.5 + 1.6 * nz(x * .12, 0, z * .12) + 2.5 * Math.sin(-z * .05)) * ex * ez; };
  { const geo = new THREE.PlaneGeometry(68, 78, 68, 78); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -39); const p = geo.attributes.position; const cl = []; for (let i = 0; i < p.count; i++) { p.setY(i, HH(p.getX(i), p.getZ(i)) + .02); const tn = .82 + .18 * nz(p.getX(i) * .2, 1, p.getZ(i) * .2); cl.push(tn, tn, tn * .96); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.computeVertexNormals(); g.add(mesh(geo, own(K.rockOut), 'hill')); }
  { const {w, h} = prof61(0, L), W = 68, Hc = 16, geo = new THREE.PlaneGeometry(W, Hc, 170, 48); geo.translate(0, Hc / 2, 0); const p = geo.attributes.position, cl = [];
    const inHole = (x, y) => { if (y > h * 1.03) return 99; const θ = Math.asin(Math.min(1, (Math.max(0, y) / (h * 1.03)) ** (1 / .75))); const hw = w * 1.03 * Math.cos(θ) ** .55; return Math.abs(x) - hw; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y0 = p.getY(i), top = HH(x, 0) + .3, y = y0 / Hc * top, e = Math.min(1, Math.max(0, (Math.min(inHole(x, y), y > h * 1.03 ? (y - h * 1.03) : 99) - .25) / 1.2));
      const dz = .1 + e * (.55 + .5 * nz(x * .45, y * .6, 0) + .3 * nz(x * 1.3, y * 1.6, 2)) * (1 - .6 * Math.max(0, (y - top + 2) / 2));
      p.setXYZ(i, x + .25 * e * nz(0, y * .7, x * .3), y, dz); const tn = (.78 + .12 * Math.sin(y * 2.1 + nz(x * .3, y * .3, 0) * 2) + .08 * nz(x, y, 5)); cl.push(tn, tn * .97, tn * .93); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); const ix = geo.index.array, keep = [];
    for (let i = 0; i < ix.length; i += 3) { const cx = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3, cy = (p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2])) / 3; if (inHole(cx, cy) > 0 || cy > h * 1.03) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
    geo.setIndex(keep); geo.computeVertexNormals(); const cf = mesh(geo, own(K.rockOut), 'cliff'); cf.position.z = .02; g.add(cf);
    for (let i = 0; i < 22; i++) { const x = (i - 11) * 2.9 + 1.3 * Math.sin(i * 3), y = .25 + (i % 3) * .15, z = 1.3 + .3 * Math.sin(i); if (Math.abs(x) < 3.4) continue; const c = chunk(.7 + (i % 3) * .35, K.rockOut, i); at(c, x, y, z, i, i * .7, 0); g.add(c); } }
  // ---- portal: timber frame + header ----
  { const po = grp('portal'); g.add(po); const {w, h} = prof61(0, L);
    for (const s of [-1, 1]) po.add(at(B(.3, h * .82, .3, K.timber, 0, 0, 0), s * (w - .12), h * .41, .24));
    po.add(at(B(2 * w + .5, .34, .34, K.timber, 0, 0, 0), 0, h * .82 + .17, .24), at(B(2 * w + 1.2, .22, .5, K.timberD, 0, 0, 0), 0, h * .82 + .45, .3));
    g.add(spot('portalSpot', 0, 0, 0)); }
  // ---- mine drift: timber sets + old rails ----
  { const sets = grp('sets'); g.add(sets); for (let s = 2.5; s < MINE_END; s += 3) { const {p, t, r} = frame(s), {w, h} = prof61(s, L), ry = Math.atan2(t.x, t.z), sg = grp('set' + Math.round(s)); at(sg, p.x, 0, p.z, 0, ry, 0); sets.add(sg);
      const pw = w - .32; for (const k of [-1, 1]) sg.add(at(B(.2, h * .74, .2, K.timber, 0, 0, 0), k * pw, h * .37, 0, 0, 0, -k * .04));
      sg.add(at(B(2 * pw + .5, .24, .24, K.timber, 0, 0, 0), 0, h * .74 + .1, 0)); sg.add(at(B(2 * pw + .3, .06, .9, K.timberD, 0, 0, 0), 0, h * .74 + .26, 0)); }
    const rails = grp('rails'); g.add(rails); for (let s = .6; s < 30; s += .7) { const {p, t} = frame(s); rails.add(at(B(1.1, .07, .16, K.sleeper, 0, 0, 0), p.x, .035 + .01, p.z, 0, Math.atan2(t.x, t.z), 0)); }
    for (const k of [-1, 1]) { const pts = []; for (let s = .3; s < 30; s += .5) { const {p, r} = frame(s); pts.push(new THREE.Vector3(p.x + r.x * .36 * k, .1, p.z + r.z * .36 * k)); }
      rails.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .025, 5), K.rail, 'rail' + (k < 0 ? 'L' : 'R'))); } }
  // ---- cave: loose rocks along the walls; chamber boulders ----
  { const ch = grp('chamber'), bo = grp('boulders'); g.add(ch); ch.add(bo); const c0 = L - CHAMBER;
    for (let i = 0; i < 26; i++) { const s = CAVE_START + (L - CAVE_START) * (i / 26) + .4 * Math.sin(i * 5), {p, r} = frame(s), {w} = prof61(s, L), k = i % 2 ? 1 : -1, off = w * (.72 + .18 * Math.sin(i * 2.3));
      const c = chunk(.22 + (i % 4) * .14 + (s > c0 ? .35 : 0), K.boulder, i * 3.1); at(c, p.x + r.x * off * k, .12 + (i % 3) * .05, p.z + r.z * off * k, i, i * .9, 0); bo.add(c); }
    const {p} = frame(L - CHAMBER / 2); ch.add(spot('chamberSpot', p.x, 0, p.z)); }
  // ---- spots along the path + where comm nodes are dropped ----
  for (let i = 0; i * 5 <= L; i++) { const {p, t} = frame(i * 5); g.add(spot('p' + i, p.x, 0, p.z, Math.atan2(t.x, t.z))); }
  [12, 24, 36, 48].forEach((s, i) => { const {p, t, r} = frame(s), {w} = prof61(s, L), off = w - .45; g.add(spot('nodeSpot' + i, p.x + r.x * off, .01, p.z + r.z * off, Math.atan2(t.x, t.z))); });
  // ---- outside: ground, road, staging area ----
  { const gr = mesh(new THREE.PlaneGeometry(90, 46), own(K.dirt), 'ground'); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -.005, 23); gr.castShadow = false; g.add(gr);
    const rd = mesh(new THREE.PlaneGeometry(4.2, 40), own(K.gravel), 'road'); rd.rotation.x = -Math.PI / 2; rd.position.set(-.6, .012, 21); rd.rotation.z = .08; rd.castShadow = false; g.add(rd);
    for (let i = 0; i < 9; i++) { const c = chunk(.35 + (i % 3) * .3, K.rockOut, 40 + i); at(c, (i % 2 ? 1 : -1) * (7 + i * 1.7), .2, 3 + i * 2.6, i, i, 0); g.add(c); } }
  { const base = grp('base'); at(base, 5.5, 0, 6); g.add(base); g.add(spot('baseSpot', 5.5, 0, 6));
    // tripod mast with a panel antenna + small dish (the link into the tunnel)
    const mast = grp('mast'); at(mast, -1.4, 0, -1.2); base.add(mast);
    for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cyl(.025, .025, 1.9, K.dark, null, 8); at(l, Math.cos(a) * .42, .88, Math.sin(a) * .42, Math.sin(a) * .23, 0, -Math.cos(a) * .23); mast.add(l); }
    mast.add(at(cyl(.035, .035, 3.2, K.steel, 'pole', 10), 0, 2.1, 0));
    const ant = grp('antenna'); at(ant, 0, 3.4, 0, 0, Math.PI + .25, 0); mast.add(ant); ant.add(RB(.34, .5, .08, .02, K.shell, 0, 0, .06, 'panel'), B(.06, .06, .12, K.dark, 0, 0, -.02));
    ant.add(at(cyl(.008, .008, .05, own(K.acc), 'antLed', 8), .12, .2, .1, Math.PI / 2));
    const dish = grp('dish'); at(dish, 0, 2.7, .05, 0, Math.PI, 0); mast.add(dish); { const d = mesh(new THREE.SphereGeometry(.22, 24, 10, 0, Math.PI * 2, 0, .9), K.shell, 'dishBowl'); d.rotation.x = Math.PI / 2; d.material = K.shell.clone(); d.material.side = THREE.DoubleSide; dish.add(d); }
    mast.add(spot('antSpot', 0, 3.75, 0)); g.add(spot('antSpot', 5.5 - 1.4, 3.75, 6 - 1.2));
    // folding table + rugged laptop facing the portal side (screen faces +x, operator stands at +x looking −x)
    const tb = grp('table'); base.add(tb); tb.add(B(1.2, .04, .62, K.tableTop, 0, .74, 0)); for (const [x, z] of [[-.55, -.27], [.55, -.27], [-.55, .27], [.55, .27]]) tb.add(at(cyl(.016, .016, .72, K.table, null, 8), x, .36, z));
    const lap = grp('laptop'); at(lap, .1, .76, 0, 0, Math.PI / 2, 0); tb.add(lap); lap.add(RB(.4, .03, .28, .01, K.dark, 0, .015, 0, 'base'), RB(.42, .035, .02, .008, K.case, 0, .02, .14, 'bumper'));
    const lid = grp('lid'); at(lid, 0, .03, -.135, -.32); lap.add(lid); lid.add(RB(.4, .26, .02, .01, K.dark, 0, .13, 0, 'lidBody')); const sc_ = mesh(new THREE.PlaneGeometry(.36, .225), K.screen, 'opScreen'); at(sc_, 0, .13, .0115); lid.add(sc_);
    g.add(spot('opSpot', 5.5 + .75, 0, 6, -Math.PI / 2));
    // open case with spare comm nodes
    const cs = grp('nodeCase'); at(cs, .2, 0, 1.3, 0, -.3, 0); base.add(cs); cs.add(RB(.7, .26, .46, .03, K.case, 0, .13, 0, 'caseBox'), at(RB(.7, .06, .46, .03, K.case, 0, 0, 0, 'caseLid'), 0, .44, -.36, -1.15));
    cs.add(B(.64, .02, .4, K.bumper, 0, .255, 0)); for (let i = 0; i < 4; i++) { const n = commNode61(); n.name = 'caseNode' + i; sc(n, .9, .9, .9); at(n, -.24 + i * .16, .22, .02, 0, 0, 0); cs.add(n); } }
  g.add(spot('wideSpot', 16, 9, 18));
  return g;
}

/** **everyday/commNode61** — small rugged comm relay node (the 'bread crumb'), ~.16 × .1 × .2 m, origin on the ground, front = +z.
 * 'body' (orange case) + dark 'bumpers', **'antenna'** (short whip + tip), solid light-blue **'led'** (status), 'handle'. Spot **antSpot** (antenna tip, where signal links start). */
export function commNode61() {
  const g = grp('commNode61');
  g.add(RB(.16, .09, .2, .015, own(K.case), 0, .055, 0, 'body'));
  const bm = grp('bumpers'); g.add(bm); for (const [x, z] of [[-.075, -.095], [.075, -.095], [-.075, .095], [.075, .095]]) bm.add(RB(.03, .1, .03, .008, K.bumper, x, .055, z));
  g.add(at(RB(.1, .012, .02, .005, K.bumper, 0, .107, 0, 'handle'), 0, 0, -.04));
  const an = grp('antenna'); at(an, .05, .1, .06); g.add(an); an.add(at(cyl(.006, .004, .2, K.dark, 'whip', 8), 0, .1, 0), at(sph(.009, K.dark, 'tip', 10, 8), 0, .2, 0));
  g.add(at(cyl(.012, .012, .006, own(K.acc), 'led', 14), -.04, .1, .06), RB(.06, .025, .004, .004, K.dark, 0, .06, .101, 'label'));
  g.add(spot('antSpot', .05, .3, .06));
  return g;
}

/** **robots/lidarPack61** — sensing + comms payload for pro/quadruped. Add it to the dog's 'payloadPlate' (local origin = plate top; front = +z like the dog).
 * Spinning lidar: 'mast' → **'lidarHead'** (spin .rotation.y; dark window band 'lidarWindow', light-blue 'lidarRing' solid) — spot **lidarSpot** (beam origin). Front solid lamps 'lampL/R' (spots lampSpotL/R for real SpotLights).
 * Rear node dropper: 'dropper' rack holding **'node0..3'** (commNode61 copies — hide one each time a node is dropped), 'dropSpot' (just behind/below the rack). Antenna 'whip'. ~4 kg look, keeps the dog's body readable. */
export function lidarPack61() {
  const g = grp('lidarPack61');
  g.add(RB(.17, .05, .2, .012, K.dark, 0, .025, .02, 'packBase'));
  const ms = grp('mast'); at(ms, 0, .05, .05); g.add(ms); ms.add(at(cyl(.018, .022, .09, K.steel, 'mastTube', 12), 0, .045, 0));
  const lh = grp('lidarHead'); at(lh, 0, .12, 0); ms.add(lh);
  lh.add(at(cyl(.052, .052, .03, K.shell, 'lidarBase', 32), 0, -.012, 0), at(cyl(.05, .05, .03, K.lens, 'lidarWindow', 32), 0, .018, 0), at(cyl(.052, .048, .018, K.shell, 'lidarTop', 32), 0, .042, 0));
  lh.add(at(mesh(new THREE.TorusGeometry(.051, .003, 6, 32), own(K.acc), 'lidarRing'), 0, .003, 0, Math.PI / 2));
  lh.add(B(.012, .02, .006, K.steel, 0, .018, .05));   // index mark so the spin reads
  ms.add(spot('lidarSpot', 0, .138, 0));
  for (const [x, n] of [[-.055, 'L'], [.055, 'R']]) { g.add(at(cyl(.017, .017, .02, K.led, 'lamp' + n, 16), x, .03, .125, Math.PI / 2), at(cyl(.022, .022, .018, K.dark, null, 16), x, .03, .114, Math.PI / 2)); g.add(spot('lampSpot' + n, x, .03, .14)); }
  // node dropper on the rear
  const dr = grp('dropper'); at(dr, 0, 0, -.2); g.add(dr); dr.add(B(.2, .008, .26, K.steel, 0, .004, 0, 'rackFloor'));
  for (const x of [-.1, .1]) dr.add(B(.008, .06, .26, K.steel, x, .03, 0));
  for (let i = 0; i < 4; i++) { const n = commNode61(); n.name = 'node' + i; sc(n, .55, .55, .55); at(n, i % 2 ? .045 : -.045, .008, i < 2 ? .06 : -.06, 0, 0, 0); dr.add(n); }
  dr.add(spot('dropSpot', 0, -.1, -.2));
  g.add(at(cyl(.004, .003, .22, K.dark, 'whip', 6), -.07, .11, -.06));
  return g;
}

export const KITX = {'buildings/mine61': mine61, 'robots/lidarPack61': lidarPack61, 'everyday/commNode61': commNode61};
