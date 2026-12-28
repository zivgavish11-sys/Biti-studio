// ep055-bombbot FX (Media pro 2026-12-28 run 32). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the robot's sensing / x-ray; red #f0502a = key word only.
// Pairs with kit-ep055.js (station55, bag55, eod55, xray55, eodControl55). Facts (factcheck 16.12): hook "לפעמים"; "וכשאפשר" the technician stays far; water disrupter = a strong water jet that tears the bag
// and separates the parts so they can't work — shown ONLY on the harmless forgotten bag (clothes, bottle, book, charger). High level only, no tactics, no device internals.
// Every function is stateless (render.py renders frames out of order).
import * as THREE from 'three';
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => ease((x - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .5, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };

// ------------------------------------------------------------------ robot
const J = (o, n) => o.getObjectByName(n);
/** trackDrive(robot, dist) — tread plates run around the belts and the road wheels turn for `dist` metres driven (use dist(t) from your own path; negative = reverse). Turning in place: pass {left, right} separately. */
export function trackDrive(robot, dist, {left, right} = {}) { const Rr = .118, Lz = .92, cy = .14, P = 2 * Lz + 2 * Math.PI * Rr, pt = u => { let d = ((u % 1) + 1) % 1 * P;
    if (d < Lz) return [cy + Rr, .46 - d, 0]; d -= Lz; if (d < Math.PI * Rr) { const a = d / Rr; return [cy + Rr * Math.cos(a), -.46 - Rr * Math.sin(a), a]; } d -= Math.PI * Rr;
    if (d < Lz) return [cy - Rr, -.46 + d, Math.PI]; d -= Lz; const a = d / Rr; return [cy - Rr * Math.cos(a), .46 + Rr * Math.sin(a), Math.PI + a]; };
  for (const [n, dd] of [['L', left ?? dist], ['R', right ?? dist]]) { for (let i = 0; i < 22; i++) { const o = J(robot, 'tread' + n + i); if (!o) continue; const [y, z, a] = pt(i / 22 + dd / P); o.position.set(0, y, z); o.rotation.x = -a; }
    for (let i = 0; i < 4; i++) { const w = J(robot, 'wheel' + n + i); if (w) w.rotation.x = dd / .075; } } }
/** ARM presets (radians): rest (folded), reach (gripper low in front ~.6 m), look (arm up, arm camera looking down on a thing in front), pov (arm long + low in front — use with the mastCam POV shot), aim (disrupter level, pointing forward ~.25 m up). */
export const ARM = {
  rest: {turret: 0, shoulder: -2.55, elbow: 2.6, wrist: .3, roll: 0, grip: .5},
  reach: {turret: 0, shoulder: -.55, elbow: .95, wrist: .55, roll: 0, grip: 1},
  look: {turret: 0, shoulder: -1.25, elbow: 1.55, wrist: .85, roll: 0, grip: .4},
  pov: {turret: 0, shoulder: -.12, elbow: .42, wrist: .25, roll: 0, grip: 1},
  aim: {turret: 0, shoulder: -.8, elbow: 1.62, wrist: -.2, roll: 0, grip: .3}};
/** armPose(robot, a, b, k) — blends two ARM presets (or plain objects with turret/shoulder/elbow/wrist/roll/grip). grip 0 = closed, 1 = open. */
export function armPose(robot, a, b = a, k = 0) { const q = n => lerp(a[n] ?? 0, b[n] ?? 0, ease(k));
  J(robot, 'turret').rotation.y = q('turret'); J(robot, 'shoulder').rotation.x = q('shoulder'); J(robot, 'elbow').rotation.x = q('elbow'); J(robot, 'wrist').rotation.x = q('wrist'); J(robot, 'wristRoll').rotation.z = q('roll');
  const g = .02 + .035 * q('grip'); J(robot, 'jawA').position.x = -g; J(robot, 'jawB').position.x = g; robot.updateMatrixWorld(true); }
/** flippers(robot, a) — front flippers angle (0 = flat, +.6 = raised). */
export function flippers(robot, a) { for (const n of ['L', 'R']) { const f = J(robot, 'flipper' + n); if (f) f.rotation.x = -a; } }
/** circlePose(center, r, u) → {x, z, h} — a robot path around the bag (u 0..1 = full circle, starts on +x side), heading tangent (camera on the robot faces the bag if you add ±π/2). */
export const circlePose = (c, r, u) => { const a = u * Math.PI * 2; return {x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, h: -a}; };

// ------------------------------------------------------------------ water disrupter
/** waterJet(scene) — the water jet from the disrupter's muzzle: a fast tapered matte stream (white-blue, translucent) + spray droplets where it hits. .set(robot, k, t, {len=.8, hit}) k 0..1 = jet on. */
export function waterJet(scene) { const m = mat(0xdde8f4, .82, {roughness: .2}), jet = new THREE.Mesh(new THREE.CylinderGeometry(.012, .03, 1, 16, 1, true), m); jet.material.side = THREE.DoubleSide; jet.castShadow = false; scene.add(jet);
  const dm = mat(0xe6eef8, .9, {roughness: .2}), N = 70, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 8, 6), dm, N); drops.frustumCulled = false; scene.add(drops); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  return {set(robot, k, t, {len = .8, hit} = {}) { jet.visible = drops.visible = k > .01; if (!jet.visible) return; robot.updateMatrixWorld(true); const ms = J(robot, 'muzzleSpot'), a = ms.getWorldPosition(V(0, 0, 0)), d = ms.localToWorld(V(0, 0, 1)).sub(a).normalize();
    const L = (hit ? Math.min(len, hit.distanceTo(a)) : len) * ease(k * 3), e = a.clone().add(d.clone().multiplyScalar(L)); Q.setFromUnitVectors(V(0, 1, 0), d); jet.quaternion.copy(Q); jet.position.copy(a).add(e).multiplyScalar(.5); jet.scale.set(1, L, 1);
    m.opacity = .82 * (1 - sm(.7, 1, k));
    for (let i = 0; i < N; i++) { const ph = (i * .618 + t * 2.5) % 1, sd = V(Math.sin(i * 12.9) , Math.abs(Math.sin(i * 7.7)) * .8 + .2, Math.cos(i * 4.3)).normalize(), back = d.clone().multiplyScalar(-.4);
      const p = e.clone().add(sd.add(back).normalize().multiplyScalar(ph * .55)); p.y -= ph * ph * .35; const s = (1 - ph) * (k < .95 ? 1 : 0) * ease(k * 4 - .5); M4.compose(p, Q, V(s, s, s)); drops.setMatrixAt(i, M4); }
    drops.instanceMatrix.needsUpdate = true; }}; }
/** bagBurst(bag, k, {floor}) — the bag opens: the two halves fold out flat (around their bottom edges) and slide apart, the harmless contents spill out and land on the floor. k 0 = closed, 1 = settled.
 * floor = world y of the platform (defaults to the bag's own y). Stateless. Call after placing the bag. */
export function bagBurst(bag, k, {floor} = {}) { const e = ease(k), hop = Math.sin(Math.PI * clamp(k * 1.3)) * .25;
  const hl = J(bag, 'halfL'), hr = J(bag, 'halfR'); const aL = 1.4 * e, aR = 1.45 * e, W2 = .24;   // hinge on each half's OUTER bottom edge so it folds out flat onto the floor
  hl.rotation.set(0, 0, aL); hl.position.set(-.005 - W2 + W2 * Math.cos(aL) - .05 * e, W2 * Math.sin(aL) * 0 + 0, -.03 * e); hr.rotation.set(0, 0, -aR); hr.position.set(.005 + W2 - W2 * Math.cos(aR) + .06 * e, 0, .04 * e);
  const C = {shirt: [-.32, .0, .22, .4], shirt2: [-.15, .0, -.3, -.6], bottle: [.42, .0, .12, 1.3], book: [.1, .0, .36, -.3], charger: [-.3, .0, -.1, .8]};
  for (const [n, [x, y, z, r]] of Object.entries(C)) { const o = J(bag, n) || J(bag, n === 'book' ? 'book' : n); if (!o) continue; o.userData.p0 ??= o.position.clone(); o.userData.r0 ??= o.rotation.clone();
    const p0 = o.userData.p0; o.position.set(lerp(p0.x, x, e), lerp(p0.y, .03, e) + hop * (1 - e) * 2, lerp(p0.z, z, e)); o.rotation.set(o.userData.r0.x, o.userData.r0.y + r * e, o.userData.r0.z); }
  const st = J(bag, 'straps'); if (st) st.visible = k < .2; }

// ------------------------------------------------------------------ x-ray
/** xrayBeam(scene) — a faint light-blue pyramid from the generator window to the imaging plate (shows 'looking through'). .set(xray, k). */
export function xrayBeam(scene) { const m = mat(0x8ea6ff, .16, {side: THREE.DoubleSide}), g = new THREE.BufferGeometry(); const pos = new Float32Array(18 * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const me = new THREE.Mesh(g, m); me.castShadow = false; me.frustumCulled = false; me.renderOrder = 3; scene.add(me);
  return {set(xr, k) { me.visible = k > .01; if (!me.visible) return; xr.updateMatrixWorld(true); const a = J(xr, 'beamSpot').getWorldPosition(V(0, 0, 0)), pl = J(xr, 'plate'), c = [[-.2, .05], [.2, .05], [.2, .55], [-.2, .55]].map(([x, y]) => pl.parent.localToWorld(V(x, y, -.02)));
    let i = 0; for (let q = 0; q < 4; q++) { const b = c[q], d = c[(q + 1) % 4]; for (const p of [a, b, d]) pos.set([p.x, p.y, p.z], 3 * i++); } for (const p of [c[0], c[1], c[2], c[0], c[2], c[3]]) pos.set([p.x, p.y, p.z], 3 * i++);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); m.opacity = .16 * k; }}; }

// ------------------------------------------------------------------ screens (st.screen draw(c, t, W, H)) + card drawers
const font = (c, px, w = 700) => c.font = `${w} ${px}px Rubik`;
/** drawXray(c, t, W, H, {k}) — the x-ray picture on the imaging plate / control screen: dark blue field, the bag outline, and the harmless things inside (folded shirts, a bottle, a book, a charger coil).
 * k 0..1 = the picture 'develops' (scan line from top). Header 'רנטגן'. */
export function drawXray(c, t, W, H, st = {}) { const k = clamp(st.k ?? 1); c.fillStyle = '#0d1328'; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.rect(0, 0, W, H * (.12 + .88 * k)); c.clip();
  const u = Math.min(W, H) / 100, cx = W / 2, cy = H * .56; c.lineJoin = 'round';
  c.fillStyle = 'rgba(190,205,255,.16)'; c.strokeStyle = 'rgba(205,215,255,.55)'; c.lineWidth = 1.4 * u; c.beginPath(); c.roundRect(cx - 40 * u, cy - 26 * u, 80 * u, 52 * u, 10 * u); c.fill(); c.stroke();   // bag
  c.fillStyle = 'rgba(205,215,255,.3)'; c.beginPath(); c.roundRect(cx - 34 * u, cy - 6 * u, 32 * u, 20 * u, 4 * u); c.fill(); c.beginPath(); c.roundRect(cx - 31 * u, cy - 16 * u, 28 * u, 12 * u, 4 * u); c.fill();   // shirts
  c.strokeStyle = 'rgba(225,232,255,.6)'; c.lineWidth = .8 * u; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - 32 * u, cy + (i * 5 - 2) * u); c.lineTo(cx - 4 * u, cy + (i * 5 - 2) * u); c.stroke(); }
  c.fillStyle = 'rgba(225,232,255,.45)'; c.beginPath(); c.roundRect(cx + 4 * u, cy - 4 * u, 30 * u, 9 * u, 4 * u); c.fill(); c.fillRect(cx + 34 * u, cy - 2 * u, 4 * u, 5 * u);   // bottle
  c.fillStyle = 'rgba(235,240,255,.62)'; c.fillRect(cx + 6 * u, cy - 21 * u, 26 * u, 14 * u);   // book (dense)
  c.strokeStyle = 'rgba(235,240,255,.75)'; c.lineWidth = 1.1 * u; c.beginPath(); c.arc(cx + 18 * u, cy + 15 * u, 5 * u, 0, 7); c.stroke(); c.beginPath(); c.arc(cx + 18 * u, cy + 15 * u, 3.4 * u, 0, 7); c.stroke();   // charger coil
  c.restore();
  if (k < 1) { c.fillStyle = 'rgba(142,166,255,.8)'; c.fillRect(0, H * (.12 + .88 * k) - .6 * u, W, 1.2 * u); }
  c.fillStyle = '#1b2240'; c.fillRect(0, 0, W, H * .12); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; font(c, H * .065); c.fillText('רנטגן', W * .95, H * .06);
  c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(W * .05, H * .06, H * .018, 0, 7); c.fill(); }
/** drawFeed(c, t, W, H, {label='מצלמת הרובוט', img}) — the technician's camera feed UI (control case screen or a card): dark frame, corner brackets, a soft centre reticle, label; img = optional canvas/image to show inside. */
export function drawFeed(c, t, W, H, st = {}) { c.fillStyle = '#0f1424'; c.fillRect(0, 0, W, H); if (st.img) c.drawImage(st.img, 0, 0, W, H); else { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3350'); g.addColorStop(1, '#151a2c'); c.fillStyle = g; c.fillRect(0, H * .12, W, H * .88); }
  const u = Math.min(W, H) / 100; c.strokeStyle = 'rgba(142,166,255,.9)'; c.lineWidth = 1 * u;
  for (const [x, y, sx, sy] of [[6, 18, 1, 1], [94, 18, -1, 1], [6, 94, 1, -1], [94, 94, -1, -1]]) { c.beginPath(); c.moveTo(x * W / 100, y * H / 100 + sy * 8 * u); c.lineTo(x * W / 100, y * H / 100); c.lineTo(x * W / 100 + sx * 8 * u, y * H / 100); c.stroke(); }
  c.beginPath(); c.arc(W / 2, H * .56, 6 * u, 0, 7); c.stroke(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.moveTo(W / 2 + dx * 8 * u, H * .56 + dy * 8 * u); c.lineTo(W / 2 + dx * 12 * u, H * .56 + dy * 12 * u); c.stroke(); }
  c.fillStyle = '#1b2240'; c.fillRect(0, 0, W, H * .12); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; font(c, H * .065); c.fillText(st.label || 'מצלמת הרובוט', W * .95, H * .06);
  c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(W * .05, H * .06, H * .018, 0, 7); c.fill(); }
/** drawFar(c, t, r, {k, m}) — glass-card drawer: technician icon ←—— distance ——→ robot icon, 'רחוק' feel (no number unless st.m given, e.g. after factcheck). */
export function drawFar(c, t, r, st = {}) { const {x, y, w, h, p} = r, k = ease(st.k ?? 1), y0 = y + h * .55;
  c.fillStyle = '#d5ddff'; c.beginPath(); c.arc(x + w * .88, y0 - 5 * p, 2.6 * p, 0, 7); c.fill(); c.fillRect(x + w * .88 - 2.2 * p, y0 - 2 * p, 4.4 * p, 8 * p);   // person
  c.fillStyle = '#8ea6ff'; c.fillRect(x + w * .08, y0, 10 * p, 4 * p); c.fillRect(x + w * .08 + 3 * p, y0 - 3 * p, 4 * p, 3 * p);   // robot
  c.strokeStyle = '#8ea6ff'; c.lineWidth = .9 * p; c.setLineDash([2 * p, 1.6 * p]); c.beginPath(); c.moveTo(x + w * .82, y0 + 2 * p); c.lineTo(lerp(x + w * .82, x + w * .08 + 12 * p, k), y0 + 2 * p); c.stroke(); c.setLineDash([]);
  if (st.m) { c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#fff'; font(c, 7 * p); c.fillText(st.m, x + w * .48, y0 - 6 * p); } }
