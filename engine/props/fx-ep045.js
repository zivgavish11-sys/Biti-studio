// ep045-massage FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = sensing (depth scan, force sensor), deep blue #4f6fe0 = pressure / force, red #f0502a = too much.
// Pairs with kit-ep045.js (spaRoom45, massageArm45) + people/mannequin-walk (prone) + pro/smartphone. 3D scan dots: fx-ep041 bodyCloud(scene, man).
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** prone(man, bedTop V3, {len}) — lays a mannequin face-down on the bed, head toward +z (the face hole), arms along the sides. bedTop = spaRoom45 bedSpot world. Call once (or each frame after other posing). */
export function prone(man, bedTop, {len = 1.72} = {}) { man.rotation.set(Math.PI / 2, 0, 0); man.position.set(bedTop.x, bedTop.y + .11, bedTop.z - len / 2 + .05);
  const J = n => man.getObjectByName(n); for (const s of ['L', 'R']) { const sh = J('shoulder' + s), el = J('elbow' + s); if (sh) sh.rotation.set(0, 0, (s === 'L' ? 1 : -1) * .12); if (el) el.rotation.set(-.15, 0, 0); }
  for (const n of ['hipL', 'hipR', 'kneeL', 'kneeR', 'torso', 'head']) { const o = J(n); if (o) o.rotation.set(0, 0, 0); } man.updateMatrixWorld(true); }

/** backPath(man, u, {side}) — a point on the person's back: u 0 = upper back (shoulders) → 1 = lower back; side −1..1 across. Returns world V3 on the skin (from the torso box). */
export function backPath(man, u, {side = 0} = {}) { man.updateMatrixWorld(true); const t = man.getObjectByName('torso') || man; const b = new THREE.Box3().setFromObject(t);
  const top = b.max.y, z = lerp(b.max.z - .1, b.min.z + .05, clamp(u)), x = lerp(b.min.x + .06, b.max.x - .06, (side + 1) / 2); return V(x, top + .005, z); }

/** reach(arm, target V3, {k}) — aims massageArm45 so its tool contact point 'tcp' sits on the target (world), palm facing down; k blends from the folded rest pose (0) to the target (1).
 * Analytic: yaw (j1) + 2-link planar shoulder/elbow + wrist keeps the tool vertical. Returns false if out of reach (it then stretches toward it). */
export function reach(arm, target, {k = 1} = {}) { const J = n => arm.getObjectByName(n); arm.updateMatrixWorld(true);
  const loc = arm.worldToLocal(target.clone()); const yaw = Math.atan2(loc.x, loc.z), L1 = .5, L2 = .45, h = Math.hypot(loc.x, loc.z), wy = loc.y + .195 - .75;
  const r = Math.min(L1 + L2 - 1e-3, Math.hypot(h, wy)), phi = Math.atan2(-wy, h), c1 = x => Math.max(-1, Math.min(1, x));
  const el = Math.PI - Math.acos(c1((L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2))), al = Math.acos(c1((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r)));
  const q = [yaw, phi - al, el]; const rest = [0, -.9, 2.3];
  const a1 = lerp(rest[0], q[0], ease(k)), a2 = lerp(rest[1], q[1], ease(k)), a3 = lerp(rest[2], q[2], ease(k));
  J('j1').rotation.y = a1; J('j2').rotation.x = a2; J('j3').rotation.x = a3; J('j4').rotation.x = -(a2 + a3); return Math.hypot(h, wy) <= L1 + L2; }

/** tool(arm, which, k=1) — turns the tool head so 'palm' | 'forearm' | 'elbow' faces down (k blends). */
export function tool(arm, which = 'palm', k = 1) { const th = arm.getObjectByName('toolHead'); if (th) th.rotation.x = lerp(0, {palm: 0, forearm: -Math.PI / 2, elbow: Math.PI / 2}[which] ?? 0, ease(k)); }

/** ringPulse(arm, v) — force-sensor ring colour: 0 light blue (sensing) → 1 deep blue (pressing) → >1.2 red (too much). */
export function ringPulse(arm, v) { const r = arm.getObjectByName('forceRing'); if (!r) return; if (!r.userData.own) { r.material = r.material.clone(); r.userData.own = 1; }
  r.material.color.setHex(v > 1.2 ? 0xf0502a : 0x8ea6ff).lerp(new THREE.Color(0x4f6fe0), v > 1.2 ? 0 : clamp(v)); }

/** pressureMarks(scene, {n}) — soft deep-blue discs left on the back where the tool pressed (size = pressure). .add(pos, p) each frame while pressing; .fade(dt) fades old ones; .clear(). */
export function pressureMarks(scene, {n = 120} = {}) { const im = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24), mat(0x4f6fe0, .45), n); im.frustumCulled = false; scene.add(im); const pts = []; const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const draw = () => { for (let i = 0; i < n; i++) { const p = pts[i]; if (!p) { M.makeScale(0, 0, 0); im.setMatrixAt(i, M); continue; } const s = .02 + .04 * p.p * p.a; M.compose(p.v, Q, V(s, s, s)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; };
  return { add(v, p = 1) { pts.push({v: v.clone().add(V(0, .004, 0)), p, a: 1}); if (pts.length > n) pts.shift(); draw(); }, fade(d = .01) { pts.forEach(p => p.a = Math.max(0, p.a - d)); draw(); }, clear() { pts.length = 0; draw(); } }; }

/** wireModel(scene, man) — the '3D model of the back': a light-blue wireframe copy of the person that follows it. .set(k) fades it in. */
export function wireModel(scene, man) { const g = man.clone(true); const m = new THREE.MeshBasicMaterial({color: 0x8ea6ff, wireframe: true, transparent: true, opacity: .8}); m.userData.real = true; g.traverse(o => { if (o.isMesh) o.material = m; }); scene.add(g);
  return { set(k) { g.visible = k > .01; m.opacity = .8 * clamp(k); man.updateMatrixWorld(true); g.position.copy(man.position); g.quaternion.copy(man.quaternion); g.scale.copy(man.scale); g.position.y += .002;
    const src = []; man.traverse(o => src.push(o)); let i = 0; g.traverse(o => { const s = src[i++]; if (s) { o.position.copy(s.position); o.quaternion.copy(s.quaternion); } }); } }; }

/** drawForce(c, t, W, H, {v, label}) — 'חיישן כוח' gauge: horizontal bar 0..max with a target zone (light blue) and the live value (deep blue → red if over). Illustrative, no units. */
export function drawForce(c, t, Wd, H, {v = .6, label = 'חיישן כוח'} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100, x0 = 8 * p, x1 = 92 * p, y = H * .6, h = 10 * p;
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText(label, 92 * p, 16 * p);
  c.fillStyle = '#dfe3ea'; c.beginPath(); c.roundRect(x0, y - h / 2, x1 - x0, h, h / 2); c.fill(); c.fillStyle = 'rgba(142,166,255,.45)'; c.fillRect(x0 + (x1 - x0) * .45, y - h / 2, (x1 - x0) * .25, h);
  c.fillStyle = v > .8 ? '#f0502a' : '#4f6fe0'; c.beginPath(); c.roundRect(x0, y - h / 2 + 2 * p, (x1 - x0) * clamp(v), h - 4 * p, h / 2); c.fill(); }

/** drawSteady(c, t, W, H, {u}) — 'הלחץ נמדד עד הדקה האחרונה': a time line with measurement ticks all the way to the end (u = progress 0..1). No claim about human fatigue numbers. */
export function drawSteady(c, t, Wd, H, {u = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100, x0 = 8 * p, x1 = 92 * p, y = H * .55;
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('מודד את הלחץ עד הדקה האחרונה', Wd / 2, 14 * p);
  c.strokeStyle = '#9aa1a8'; c.lineWidth = .6 * p; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); const n = 30, m = Math.floor(n * clamp(u));
  for (let i = 0; i <= m; i++) { const x = x1 - (x1 - x0) * i / n; c.strokeStyle = '#4f6fe0'; c.lineWidth = 1.4 * p; c.beginPath(); c.moveTo(x, y - 5 * p); c.lineTo(x, y + 5 * p); c.stroke(); }
  c.font = `${5 * p}px sans-serif`; c.fillStyle = '#6b7078'; c.fillText('התחלה', x1 - 3 * p, y + 14 * p); c.fillText('סוף', x0 + 3 * p, y + 14 * p); }

/** drawApp(c, t, W, H, {level}) — phone app (aspect ~.48): 'עוצמה' big slider with − / + and the level (0..1) — lower it mid-treatment. */
export function drawApp(c, t, Wd, H, {level = .7} = {}) { const p = Wd / 100; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f4f2ee'); g.addColorStop(1, '#e6e2da'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${10 * p}px sans-serif`; c.fillText('עוצמה', Wd / 2, H * .2);
  const x = Wd / 2, y0 = H * .3, y1 = H * .78, w = 22 * p; c.fillStyle = '#dfe3ea'; c.beginPath(); c.roundRect(x - w / 2, y0, w, y1 - y0, w / 2); c.fill();
  const yl = lerp(y1, y0, clamp(level)); c.fillStyle = '#4f6fe0'; c.beginPath(); c.roundRect(x - w / 2, yl, w, y1 - yl, w / 2); c.fill();
  [['−', H * .88, 30], ['+', H * .88, 70]].forEach(([s, y, xx]) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(xx * p, y, 9 * p, 0, 7); c.fill(); c.fillStyle = '#1b1e24'; c.font = `bold ${12 * p}px sans-serif`; c.fillText(s, xx * p, y + 4 * p); }); }
