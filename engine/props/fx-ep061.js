// ep061-tunnels FX (Media pro 2026-12-28 run 32). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = sensing / map / links; red #f0502a = key word / "no" marks only.
// Pairs with kit-ep061.js (buildings/mine61, robots/lidarPack61, everyday/commNode61) + pro/quadruped. Facts (factcheck 16.12 + 28.12): DARPA = סוכנות המחקר של משרד ההגנה האמריקאי;
// final 2021 won by a team with legged robots + drones; robots drop small comm nodes ("פירורי לחם") that relay the signal out. No team logos, no real-place replica.
// Every function is stateless in t (render.py renders frames out of order).
import * as THREE from 'three';
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => ease((x - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ACC = 0x8ea6ff, RED = 0xf0502a;
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };

const curves = new WeakMap();
/** UD(mine) — the kit's userData (path, L, capY) wherever the loader put it (GLB root or the 'mine61' child). */
export const UD = o => { let u = null; o.traverse(c => { if (!u && c.userData && c.userData.path) u = c.userData; }); return u || {}; };
/** mineCurve(mine) — the tunnel floor centre line in WORLD space (y = 0 + mine.y), from userData.path (1 m steps). Cached. Use .getPointAt(s / L). */
export function mineCurve(mine) { if (curves.has(mine)) return curves.get(mine); mine.updateMatrixWorld(true);
  const pts = (UD(mine).path || []).map(([x, z]) => mine.localToWorld(V(x, 0, z))); const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 800; c.L = c.getLength(); curves.set(mine, c); return c; }
/** atS(mine, s, {side=0, y=0}) → {p, t, r, h} — point on the tunnel at s metres (side = metres to the right), tangent, right vector, heading (rotation.y). */
export function atS(mine, s, {side = 0, y = 0} = {}) { const C = mineCurve(mine), u = clamp(s / C.L), p = C.getPointAt(u), t = C.getTangentAt(u).setY(0).normalize(), r = V(-t.z, 0, t.x);
  return {p: p.add(r.clone().multiplyScalar(side)).add(V(0, y, 0)), t, r, h: Math.atan2(t.x, t.z)}; }

// ------------------------------------------------------------------ robot
/** makeDog(quadrupedObject) → D (joints for trot()). mountPack(D, pack) puts robots/lidarPack61 on the 'payloadPlate'. */
export function makeDog(d) { const J = n => d.getObjectByName(n); const o = {d, body: J('body'), head: J('sensorHead'), hip: {}, knee: {}};
  for (const L of ['FL', 'FR', 'BL', 'BR']) { o.hip[L] = J('hip' + L); o.knee[L] = J('knee' + L); } return o; }
export function mountPack(D, pack) { const pl = D.d.getObjectByName('payloadPlate'); (pl || D.body).add(pack); pack.position.set(0, .003, pl ? .1 : -.1); pack.rotation.set(0, 0, 0); D.pack = pack; return pack; }
const LEGS = ['FL', 'FR', 'BL', 'BR'], L1 = .3, L2 = .3, TROT = {FL: 0, BR: 0, FR: .5, BL: .5};
function ik(z, y) { const r = Math.min(L1 + L2 - 1e-4, Math.max(.08, Math.hypot(z, y))); const b = Math.acos(clamp((r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2) * .5 + .5) * 2 - 1);
  const a = Math.atan2(-z, -y) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b)); return [a, b]; }
/** trot(D, mine, s, {side=0, stride=.5, look=0}) — stands/walks the quadruped along the tunnel floor: body at distance s (metres from the portal, negative = outside),
 * heading along the path, trot gait from s itself (stateless: same s → same pose; when s stops changing the dog stands). Feet planted on y = 0. */
export function trot(D, mine, s, {side = 0, stride = .5, look = 0, SW = .45} = {}) {
  const pose = q => q >= 0 ? atS(mine, q, {side}) : (() => { const a = atS(mine, 0, {side}); a.p.add(a.t.clone().multiplyScalar(q)); return a; })();
  const P = pose(s); D.d.position.set(P.p.x, P.p.y - .07, P.p.z); D.d.rotation.set(0, P.h, 0); D.body.position.set(0, .52, 0); D.body.rotation.set(0, 0, 0);
  if (D.head) D.head.rotation.y = look; D.d.updateMatrixWorld(true);
  const hip = {}; for (const L of LEGS) hip[L] = D.hip[L].position;
  const hold = (L, n) => { const q = (n - TROT[L] + SW) * stride, a = pose(q), h = hip[L]; return a.p.clone().add(a.t.clone().multiplyScalar(h.z + stride * .42)).add(a.r.clone().multiplyScalar(h.x)); };
  for (const L of LEGS) { const c = s / stride + TROT[L], n = Math.floor(c), u = c - n, b = hold(L, n), a = hold(L, n - 1);
    let f; if (u >= SW) f = b; else { const w = sm(0, 1, u / SW); f = a.clone().lerp(b, w); f.y += .08 * Math.sin(Math.PI * u / SW); }
    const loc = D.body.worldToLocal(f.clone().setY(f.y + D.d.position.y * 0 + .03)), h = D.hip[L].position, [aa, bb] = ik(loc.z - h.z, loc.y - h.y); D.hip[L].rotation.x = aa; D.knee[L].rotation.x = bb; }
  D.d.updateMatrixWorld(true); return P; }
/** spinLidar(pack, t, {rps=1.6}) + showNodes(pack, kept) — kept = how many nodes are still on the rack (0..4; they leave from node3 down). */
export function spinLidar(pack, t, {rps = 1.6} = {}) { const h = pack.getObjectByName('lidarHead'); if (h) h.rotation.y = t * rps * Math.PI * 2; }
export function showNodes(pack, kept) { for (let i = 0; i < 4; i++) { const n = pack.getObjectByName('node' + i); if (n) n.visible = i < kept; } }
/** headlamps(scene, pack, {i=6}) — two real SpotLights from the pack's lamps (matte lamps, no glow); .set(on 0..1). */
export function headlamps(scene, pack, {i = 6, dist = 14} = {}) { const L = ['L', 'R'].map(n => { const s = new THREE.SpotLight(0xfff4e6, 0, dist, .5, .6, 1.4); s.castShadow = false; scene.add(s, s.target); return [s, n]; });
  return {set(on = 1) { pack.updateMatrixWorld(true); for (const [s, n] of L) { const o = pack.getObjectByName('lampSpot' + n); o.getWorldPosition(s.position); s.target.position.copy(o.localToWorld(V(0, -.25, 2))); s.intensity = i * on; } }}; }

// ------------------------------------------------------------------ cutaway
/** cutaway(st, mine, on, {y}) — top-down/3/4 'cut' look: clips walls + roof at y (default userData.capY 2.25 m), hides 'hill' + 'cliff', shows 'cutCap'. Call AFTER proLook (it re-materials). on=0 restores. */
export function cutaway(st, mine, on, {y} = {}) { st.renderer.localClippingEnabled = true; mine.updateMatrixWorld(true);
  const cy = (y ?? UD(mine).capY ?? 2.25) + mine.getWorldPosition(V(0, 0, 0)).y, pl = new THREE.Plane(V(0, -1, 0), cy);
  for (const n of ['wallL', 'wallR', 'roof', 'sets', 'chamber', 'portal']) { const o = mine.getObjectByName(n); if (!o) continue; o.traverse(m => { if (m.isMesh) m.material.clippingPlanes = on ? [pl] : []; }); }
  for (const n of ['hill', 'cliff']) { const o = mine.getObjectByName(n); if (o) o.visible = !on; }
  const cap = mine.getObjectByName('cutCap'); if (cap) cap.visible = !!on;
  const roof = mine.getObjectByName('roof'); if (roof) roof.visible = !on; }
/** rockFade(mine, k) — fades the tunnel rock out (k 1 = gone) so only the point map is left ("the map is the tunnel"). The floor turns dark navy and a dark navy 'mapStage' replaces the rock top / outside ground, so the map floats on a monochrome stage (call cutaway(…,1) first). */
export function rockFade(mine, k) { for (const n of ['wallL', 'wallR', 'roof', 'sets', 'rails', 'chamber']) { const o = mine.getObjectByName(n); if (!o) continue;
  o.traverse(m => { if (!m.isMesh) return; const mt = m.material; mt.transparent = k > .01; mt.opacity = 1 - k; mt.depthWrite = k < .3; }); o.visible = k < .95; }
  const f = mine.getObjectByName('floor'); if (f) { const mt = f.material; mt.userData.c0 ??= mt.color.clone(); mt.userData.m0 ??= mt.map; mt.color.copy(mt.userData.c0).lerp(new THREE.Color(0x1d2233), ease(k)); mt.map = k > .5 ? null : mt.userData.m0; mt.needsUpdate = true; }
  // map-only stage: dark navy ground under everything, rock top + hill + outside ground hidden (else the sky shows under the cut)
  let st = mine.getObjectByName('mapStage'); if (!st && k > .5) { const m = new THREE.MeshStandardMaterial({color: 0x1d2233, roughness: .9}); m.userData.real = true; st = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), m); st.name = 'mapStage'; st.rotation.x = -Math.PI / 2; st.position.set(0, -.03, -20); st.receiveShadow = true; mine.add(st); }
  if (st) st.visible = k > .5; for (const n of ['cutCap', 'ground', 'road']) { const o = mine.getObjectByName(n); if (o) o.visible = k <= .5 && (n !== 'cutCap' || o.visible); } }

// ------------------------------------------------------------------ lidar rays + point map
/** lidarRays(scene, mine, {n=40, rows=3}) — the spinning laser: thin light-blue rays from the lidar to where they hit the rock, a dot at each hit. .set(pack, t, k, {rps}). Raycasts the tunnel shell. */
export function lidarRays(scene, mine, {n = 40, rows = 3, len = 12} = {}) {
  const N = n * rows, pos = new Float32Array(N * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lm = new THREE.LineBasicMaterial({color: ACC, transparent: true, opacity: .55, depthWrite: false}); const lines = new THREE.LineSegments(geo, lm); lines.frustumCulled = false; lines.renderOrder = 5; scene.add(lines);
  const dg = new THREE.SphereGeometry(.025, 8, 6), dm = new THREE.MeshBasicMaterial({color: 0xc9d4ff, transparent: true, depthWrite: false}); const dots = new THREE.InstancedMesh(dg, dm, N); dots.frustumCulled = false; scene.add(dots);
  const rc = new THREE.Raycaster(), M4 = new THREE.Matrix4(), targets = ['wallL', 'wallR', 'roof', 'floor'].map(x => mine.getObjectByName(x)).filter(Boolean);
  return {lines, dots, set(pack, t, k = 1, {rps = 1.6, sweep = .8} = {}) { lines.visible = dots.visible = k > .01; if (!lines.visible) return; pack.updateMatrixWorld(true);
    const o = pack.getObjectByName('lidarSpot').getWorldPosition(V(0, 0, 0)); rc.far = len; let c = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = t * rps * Math.PI * 2 + i / n * Math.PI * 2 * sweep + r * .37, el = (r - (rows - 1) / 2) * .28 + .12 * Math.sin(i * 1.7);
      const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); rc.set(o, d); const h = rc.intersectObjects(targets, false)[0]; const e = h ? h.point : o.clone().add(d.multiplyScalar(len));
      const g = ease(k * 1.4 - (i / n) * .4); pos.set([o.x, o.y, o.z, lerp(o.x, e.x, g), lerp(o.y, e.y, g), lerp(o.z, e.z, g)], c * 6);
      M4.makeTranslation(e.x, e.y, e.z); if (!h || g < .98) M4.scale(V(0, 0, 0)); dots.setMatrixAt(c, M4); c++; }
    geo.attributes.position.needsUpdate = true; dots.instanceMatrix.needsUpdate = true; lm.opacity = .55 * k; dm.opacity = k; }}; }

/** pointMap(scene, mine, {n=70000, size=.035}) — the 3-D map: points sampled once on the tunnel rock (walls, roof, floor), sorted by distance along the tunnel.
 * .set(sSeen, k, {range=6, behind}) shows every point the robot has 'seen' (path s ≤ sSeen + range), new points fade in near the front. Colour = height (deep blue floor → pale blue roof). k = overall opacity.
 * Round unlit dots — data, not light; keep k ≤ 1 and the size small (no glow). cut: true hides the points above the cutaway height (use with cutaway()). size: per call (.04 close, .08 wide). */
export function pointMap(scene, mine, {n = 70000, size = .035, seed = 7} = {}) {
  mine.updateMatrixWorld(true); const C = mineCurve(mine), path = []; for (let s = 0; s <= C.L; s += 1) path.push(C.getPointAt(s / C.L));
  const tris = []; let area = 0; const A = V(0, 0, 0), Bv = V(0, 0, 0), Cv = V(0, 0, 0);
  for (const nm of ['wallL', 'wallR', 'roof', 'floor']) { const m = mine.getObjectByName(nm); if (!m) continue; const g = m.geometry, p = g.attributes.position, ix = g.index;
    for (let i = 0; i < ix.count; i += 3) { A.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(m.matrixWorld); Bv.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(m.matrixWorld); Cv.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(m.matrixWorld);
      const ar = Bv.clone().sub(A).cross(Cv.clone().sub(A)).length() / 2; area += ar; tris.push([A.clone(), Bv.clone(), Cv.clone(), area]); } }
  let st = seed; const rnd = () => (st = (st * 16807) % 2147483647) / 2147483647;
  const pts = []; for (let i = 0; i < n; i++) { const x = rnd() * area; let lo = 0, hi = tris.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid][3] < x) lo = mid + 1; else hi = mid; }
    const [a, b, c] = tris[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const P = a.clone().add(b.clone().sub(a).multiplyScalar(u)).add(c.clone().sub(a).multiplyScalar(v));
    let bi = 0, bd = 1e9; for (let j = 0; j < path.length; j++) { const d = (path[j].x - P.x) ** 2 + (path[j].z - P.z) ** 2; if (d < bd) { bd = d; bi = j; } } pts.push([bi + (rnd() - .5), P]); }
  pts.sort((a, b) => a[0] - b[0]);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sArr = new Float32Array(n), c0 = new THREE.Color(0x6f86e8), c1 = new THREE.Color(0xe0e6ff), cc = new THREE.Color();
  const y0 = mine.getWorldPosition(V(0, 0, 0)).y;
  pts.forEach(([s, P], i) => { pos.set([P.x, P.y, P.z], i * 3); cc.copy(c0).lerp(c1, clamp((P.y - y0) / 3.2)); col.set([cc.r, cc.g, cc.b], i * 3); sArr[i] = s; });
  const dot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); const t = new THREE.CanvasTexture(cv); return t; })();
  const m = new THREE.PointsMaterial({size, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, map: dot, alphaTest: .4}); m.toneMapped = false;
  // two sets: below / above the cutaway height (so roof points vanish with the roof in cutaway shots)
  const capY = y0 + (UD(mine).capY ?? 2.25), mk = sel => { const ids = []; for (let i = 0; i < n; i++) if (sel(pos[i * 3 + 1])) ids.push(i);
    const g = new THREE.BufferGeometry(), pp = new Float32Array(ids.length * 3), cc2 = new Float32Array(ids.length * 3), ss = new Float32Array(ids.length);
    ids.forEach((id, j) => { pp.set(pos.subarray(id * 3, id * 3 + 3), j * 3); cc2.set(col.subarray(id * 3, id * 3 + 3), j * 3); ss[j] = sArr[id]; });
    g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc2, 3)); const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); return {o, g, ss}; };
  const LO = mk(y => y <= capY), HI = mk(y => y > capY), P = new THREE.Group(); P.add(LO.o, HI.o); scene.add(P);
  const upper = (ss, s) => { let lo = 0, hi = ss.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ss[mid] <= s) lo = mid + 1; else hi = mid; } return lo; };
  return {points: P, set(sSeen, k = 1, {range = 6, from = -1e9, size: sz, cut = false} = {}) { if (sz) m.size = sz; const on = k > .01 && sSeen > -range; LO.o.visible = on; HI.o.visible = on && !cut; if (!on) return;
    for (const S of [LO, HI]) { const a = upper(S.ss, from), b = upper(S.ss, sSeen + range); S.g.setDrawRange(a, Math.max(0, b - a)); } m.opacity = .9 * k; }}; }

// ------------------------------------------------------------------ comm-node chain ("פירורי לחם")
/** nodeChain(scene, mine, {r, dash, gap, bead}) — the relay chain: dashed light-blue TUBE (matte, readable from far) from the base antenna → portal → along the tunnel → node 0 → node 1 … → the robot, with a bead (packet) running along it.
 * .set({ant, nodes:[Vector3], robot:Vector3, k (0..1 = how much of the chain is drawn), t, beads=2, cut}) — cut = index of a hop shown broken (red X there; e.g. the rock blocking the signal without nodes). */
export function nodeChain(scene, mine, {r = .055, dash = .32, gap = .2, bead = .16} = {}) {
  const MAXD = 600, dm = new THREE.MeshStandardMaterial({color: ACC, roughness: .5}); dm.userData.real = true;
  const dashes = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 8), dm, MAXD); dashes.frustumCulled = false; dashes.castShadow = false; scene.add(dashes);
  const bm = new THREE.MeshStandardMaterial({color: 0xe6ebff, roughness: .4}); bm.userData.real = true; const beads = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(bead, 16, 12), bm); scene.add(b); return b; });
  const xm = mat(RED), X = new THREE.Group(); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .1, .1), xm); b.rotation.z = s * .78; X.add(b); } scene.add(X);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), Z = V(0, 0, 0);
  return {dashes, set({ant, nodes = [], robot, k = 1, t = 0, beads: nb = 2, cut = -1, y = 1.1, face} = {}) {
    beads.forEach(b => b.visible = false); X.visible = false; dashes.count = 0; if (k <= .01) return;
    const c = mineCurve(mine), sOf = P => { let bs = 0, bd = 1e9; for (let s = 0; s <= c.L; s += .5) { const q = c.getPointAt(s / c.L), d = (q.x - P.x) ** 2 + (q.z - P.z) ** 2; if (d < bd) { bd = d; bs = s; } } return bs; };
    const portal = c.getPointAt(0).setY(y), stops = [ant.clone(), V(lerp(ant.x, portal.x, .5), Math.max(ant.y, y) + .6, lerp(ant.z, portal.z, .5)), portal];
    const via = [...nodes.map(p => [sOf(p), p.clone()]), ...(robot ? [[sOf(robot), robot.clone()]] : [])];
    let sPrev = 0; for (const [s, p] of via) { for (let q = sPrev + 1; q < s - .5; q += 1) stops.push(c.getPointAt(q / c.L).setY(y)); stops.push(p); sPrev = s; }
    const cum = [0]; for (let i = 1; i < stops.length; i++) cum.push(cum[i - 1] + stops[i].distanceTo(stops[i - 1])); const Lall = cum[cum.length - 1], Lk = Lall * clamp(k);
    const pt = d => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return stops[i - 1].clone().lerp(stops[i], clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1))); };
    let n = 0; for (let d = 0; d < Lk && n < MAXD; d += dash + gap) { const a = pt(d), b = pt(Math.min(Lk, d + dash)), L = a.distanceTo(b); if (L < .01) continue;
      Q.setFromUnitVectors(UP, b.clone().sub(a).normalize()); M4.compose(a.clone().add(b).multiplyScalar(.5), Q, V(1, L, 1)); dashes.setMatrixAt(n++, M4); }
    dashes.count = n; dashes.instanceMatrix.needsUpdate = true;
    if (k >= .999) for (let b = 0; b < nb; b++) { beads[b].position.copy(pt(((t * .3 + b / nb) % 1) * Lall)); beads[b].visible = true; }
    if (cut >= 0 && via[cut]) { X.visible = true; X.position.copy(via[cut][1]).add(V(0, .5, 0)); if (face) X.lookAt(face); } }}; }

// ------------------------------------------------------------------ blocked signal (rock stops the radio waves)
/** signalWaves(scene) — expanding light-blue arcs from the base antenna toward the hill; each arc stops (fades) at `wallDist` metres = the rock face. .set(antPos, dirYaw, k, t, {wallDist, n=4}). */
export function signalWaves(scene) { const arcs = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 40, Math.PI * .5), new THREE.MeshBasicMaterial({color: ACC, transparent: true, depthWrite: false})); scene.add(m); return m; });
  return {set(ant, yaw, k, t, {wallDist = 7, speed = 3} = {}) { arcs.forEach((a, i) => { const d = ((t * speed + i * wallDist / 4) % wallDist) + .3; a.visible = k > .01; a.scale.setScalar(d); a.position.copy(ant);
    a.rotation.set(0, yaw - Math.PI / 4 + Math.PI / 2, 0); a.rotateX(Math.PI / 2); a.material.opacity = k * (1 - ease((d - wallDist * .7) / (wallDist * .3))) * .8; }); }}; }

// ------------------------------------------------------------------ glass-card drawers (card.js glassCard draw(c, t, r))
const font = (c, px, w = 700) => c.font = `${w} ${px}px Rubik`;
const xMark = (c, x, y, s, p) => { c.strokeStyle = '#f0502a'; c.lineWidth = 2.2 * p; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); };
/** drawNoGPS — satellite + dashed beam that stops at the ground line + red X; label 'אין GPS'. st: {k} (0..1 reveal). */
export function drawNoGPS(c, t, r, st = {}) { const {x, y, w, h, p} = r, k = ease(st.k ?? 1), cx = x + w * .5;
  c.strokeStyle = '#c9d4ff'; c.lineWidth = 1.2 * p; c.strokeRect(cx - 5 * p, y + 4 * p, 10 * p, 6 * p); c.fillStyle = '#8ea6ff'; c.fillRect(cx - 18 * p, y + 5.5 * p, 10 * p, 3 * p); c.fillRect(cx + 8 * p, y + 5.5 * p, 10 * p, 3 * p);
  c.setLineDash([2 * p, 2 * p]); c.strokeStyle = '#8ea6ff'; c.beginPath(); c.moveTo(cx, y + 11 * p); c.lineTo(cx, y + lerp(11, h / p * .6, k) * p); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#6f665c'; c.fillRect(x, y + h * .62, w, h * .38); c.fillStyle = '#4c453e'; for (let i = 0; i < 9; i++) c.fillRect(x + (i * 37 % 100) / 100 * w, y + h * (.7 + (i % 3) * .08), 3 * p, 2 * p);
  if (k > .6) xMark(c, cx, y + h * .52, 4 * p, p); }
/** drawNoSignal — signal bars, all grey + red X ('אין קליטה'). */
export function drawNoSignal(c, t, r, st = {}) { const {x, y, w, h, p} = r, k = ease(st.k ?? 1);
  for (let i = 0; i < 4; i++) { const bh = (i + 1) * h * .18; c.fillStyle = i < 4 * (1 - k) ? '#8ea6ff' : 'rgba(255,255,255,.22)'; c.fillRect(x + w * .25 + i * w * .14, y + h * .85 - bh, w * .09, bh); }
  if (k > .7) xMark(c, x + w * .78, y + h * .35, 5 * p, p); }
/** drawMiniMap — top view of the tunnel drawn up to `frac` (0..1) as dots + the robot dot at the front. st: {path:[[x,z]], frac}. */
export function drawMiniMap(c, t, r, st = {}) { const {x, y, w, h, p} = r, P = st.path || [], f = clamp(st.frac ?? 1); if (!P.length) return;
  const xs = P.map(q => q[0]), zs = P.map(q => q[1]), x0 = Math.min(...xs) - 3, x1 = Math.max(...xs) + 3, z0 = Math.min(...zs) - 2, z1 = Math.max(...zs) + 2, s = Math.min(w / (z1 - z0), h / (x1 - x0));
  const X = q => x + w / 2 + ((q[1] - (z0 + z1) / 2)) * s * -1, Y = q => y + h / 2 + (q[0] - (x0 + x1) / 2) * s; const n = Math.max(1, Math.floor(P.length * f));
  for (let i = 0; i < n; i++) for (let j = -2; j <= 2; j++) { c.fillStyle = j === 0 ? '#d5ddff' : '#5a6fd0'; c.globalAlpha = j === 0 ? .9 : .7; c.fillRect(X(P[i]) - .5 * p, Y(P[i]) + j * 1.3 * p - .5 * p, 1 * p, 1 * p); }
  c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X(P[n - 1]), Y(P[n - 1]), 2.2 * p, 0, 7); c.fill(); }
/** drawRelay — row of node icons: '0..4 קופסאות קשר', lit (light blue) up to st.n. */
export function drawRelay(c, t, r, st = {}) { const {x, y, w, h, p} = r, n = st.n ?? 4;
  for (let i = 0; i < 4; i++) { const cx = x + w * (.85 - i * .23), cy = y + h * .5; c.fillStyle = i < n ? '#e8742a' : 'rgba(255,255,255,.18)'; c.beginPath(); c.roundRect(cx - 5 * p, cy - 3.5 * p, 10 * p, 7 * p, 1.5 * p); c.fill();
    c.fillStyle = i < n ? '#8ea6ff' : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(cx - 2.5 * p, cy - 1 * p, 1.1 * p, 0, 7); c.fill();
    if (i < 3) { c.strokeStyle = i < n - 1 ? '#8ea6ff' : 'rgba(255,255,255,.2)'; c.setLineDash([1.5 * p, 1.5 * p]); c.lineWidth = .8 * p; c.beginPath(); c.moveTo(cx - 6 * p, cy); c.lineTo(cx - w * .23 + 6 * p, cy); c.stroke(); c.setLineDash([]); } } }
/** drawLaptopMap(c, t, W, H, {path, frac, nodes}) — the operator's laptop screen (st.screen): dark UI, growing top-view map, node pins, Hebrew header 'מפה חיה'. */
export function drawLaptopMap(c, t, W, H, st = {}) { c.fillStyle = '#0f1424'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b2240'; c.fillRect(0, 0, W, H * .13);
  c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; font(c, H * .07); c.fillText('מפה חיה', W * .95, H * .065); c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(W * .05, H * .065, H * .02, 0, 7); c.fill();
  drawMiniMap(c, t, {x: W * .05, y: H * .17, w: W * .9, h: H * .78, p: W / 100}, st); }

export {ACC, RED};
