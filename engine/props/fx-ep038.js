// ep038 ideas-round FX (Media pro 2026-12-04 run 23). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = signal/sensing, deep blue #4f6fe0 = force/motion, red #f0502a = stop/blocked.
// Pairs with kit-ep038.js: buildings/serviceBalcony38 + robots/litterDrum38 + animals/cat38 · robots/companion38 · robots/guideBot38. Call helpers from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
const W = p => p.getWorldPosition(new THREE.Vector3());

/** drumTurn(box, k, {dir=1}) — k 0 = use position → 1 = dump (drum rolled 2.4 rad, litter tipping toward the waste port). Smooth with ease(); call every frame. */
export function drumTurn(box, k, {dir = 1} = {}) { const d = box.getObjectByName('drum'); if (d) d.rotation.z = dir * 2.4 * ease(k); }
/** drawer(box, k) — waste drawer pulled out (k 1 = +0.25 m). */
export function drawer(box, k) { const d = box.getObjectByName('drawer'); if (d) d.position.z = .02 + .25 * ease(k); }
/** led(box, state) — 'ready' light blue · 'cycle' deep blue · 'stop' red · 'off'. */
export function led(box, state) { const l = box.getObjectByName('led'); if (l) l.material.color.setHex({ready: 0x8ea6ff, cycle: 0x4f6fe0, stop: 0xf0502a, off: 0x4a4e55}[state] ?? 0x4a4e55); }

/** lightCurtain(scene, box) — thin matte beams between the IR posts (from beam0..4 spots). .set(on 0..1, {broken=[]}) — indices in `broken` turn red and stop at the cat (half length). */
export function lightCurtain(scene, box) { box.updateMatrixWorld(true); const beams = [];
  for (let i = 0; i < 5; i++) { const s = box.getObjectByName('beam' + i); if (!s) continue; const span = s.userData.span || .4;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, 1, 8), mat(0x8ea6ff, .85)); m.userData.span = span; m.userData.spot = s; scene.add(m); beams.push(m); }
  const q = new THREE.Quaternion(); const o = { beams, set(on, {broken = []} = {}) { beams.forEach((m, i) => { const s = m.userData.spot, p = W(s); s.getWorldQuaternion(q);
    const dir = new THREE.Vector3(1, 0, 0).applyQuaternion(q); const br = broken.includes(i), len = m.userData.span * (br ? .45 : 1);
    m.visible = on > .02; m.material.opacity = .85 * clamp(on); m.material.color.setHex(br ? 0xf0502a : 0x8ea6ff);
    m.scale.set(1, len, 1); m.position.copy(p).addScaledVector(dir, len / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); }); } };
  o.set(1); return o; }

/** catPose(cat, t, {walk=0, sit=0, look=0, tail=1}) — walk 0..1 = gait amount (legs swing, body bob), sit 0..1 = sit down (hips low, front legs straight), look = head yaw (rad), tail = sway amount. */
export function catPose(cat, t, {walk = 0, sit = 0, look = 0, tail = 1} = {}) { const N = n => cat.getObjectByName(n); const ph = t * 2 * Math.PI * 1.6;
  const sw = (n, a) => { const h = N('hip' + n), k = N('knee' + n); if (h) h.rotation.x = a; if (k) k.rotation.x = Math.max(0, -a) * .8; };
  sw('FL', .45 * walk * Math.sin(ph)); sw('BR', .45 * walk * Math.sin(ph)); sw('FR', .45 * walk * Math.sin(ph + Math.PI)); sw('BL', .45 * walk * Math.sin(ph + Math.PI));
  const b = N('body'); if (b) { b.position.y = .19 + .006 * walk * Math.sin(ph * 2) - .07 * ease(sit); b.rotation.x = -.42 * ease(sit); }
  if (sit > 0) { const s = ease(sit); for (const n of ['BL', 'BR']) { const h = N('hip' + n), k = N('knee' + n); if (h) h.rotation.x = -1.1 * s; if (k) k.rotation.x = 1.9 * s; } for (const n of ['FL', 'FR']) { const h = N('hip' + n); if (h) h.rotation.x = .42 * s; } }
  const hd = N('head'); if (hd) { hd.rotation.y = look; hd.rotation.x = .35 * ease(sit) * .6; }
  for (let i = 1; i <= 5; i++) { const s = N('tail' + i); if (s) { s.rotation.y = tail * .18 * Math.sin(t * 2.2 - i * .6); s.rotation.x = .2 - .12 * ease(sit); } } }

/** drawWeight(c, t, W, H, {kg, catIn=0, wait=0}) — Hebrew weight screen for st.screen: big number in kg, a little 4.2 kg cat bar, status line
 *  catIn 1 → "חתול בפנים — הסיבוב חסום" (red), wait 0..1 → countdown ring "ממתין 7 דק'" (light blue). */
export function drawWeight(c, t, Wd, H, {kg = 0, catIn = 0, wait = 0} = {}) {
  c.fillStyle = '#10141f'; c.fillRect(0, 0, Wd, H); c.direction = 'rtl'; c.textAlign = 'center';
  c.fillStyle = '#9aa6c4'; c.font = `500 ${H * .1}px Heebo, Arial`; c.fillText('משקל על הארגז', Wd / 2, H * .17);
  c.direction = 'ltr'; c.fillStyle = '#eef2ff'; c.font = `700 ${H * .3}px Heebo, Arial`; c.fillText(kg.toFixed(1), Wd * .44, H * .52); c.font = `500 ${H * .12}px Heebo, Arial`; c.fillText('ק"ג', Wd * .7, H * .52); c.direction = 'rtl';
  c.fillStyle = '#26304a'; c.fillRect(Wd * .12, H * .62, Wd * .76, H * .05); c.fillStyle = catIn > .5 ? '#f0502a' : '#8ea6ff'; c.fillRect(Wd * .12, H * .62, Wd * .76 * clamp(kg / 5), H * .05);
  c.font = `600 ${H * .1}px Heebo, Arial`;
  if (catIn > .5) { c.fillStyle = '#f0502a'; c.fillText('חתול בפנים — הסיבוב חסום', Wd / 2, H * .86); }
  else if (wait > 0) { c.fillStyle = '#8ea6ff'; c.fillText(`ממתין ${Math.max(1, Math.ceil(7 * (1 - wait)))} דק' לפני ניקוי`, Wd / 2, H * .86); }
  else { c.fillStyle = '#8ea6ff'; c.fillText('ריק — מוכן', Wd / 2, H * .86); } }

/** cloudLink(scene, a, {height=1.4, side=.8}) — dashed arc from the robot's Wi-Fi spot (a, Vector3) up to a matte cloud icon (the company's servers).
 *  .set(k, {cut=0}) — k draws the arc; cut 1 → arc breaks in the middle, cloud greys out, a red X appears ("company closed"). .cloud = the icon group (move it). */
export function cloudLink(scene, a, {height = 1.4, side = .8} = {}) {
  const b = a.clone().add(new THREE.Vector3(side, height, -.3)); const mid = a.clone().lerp(b, .5).add(new THREE.Vector3(0, .35, 0));
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b); const dashes = []; const N = 22;
  for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + .55) / N; const p0 = curve.getPoint(u0), p1 = curve.getPoint(u1); const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, p0.distanceTo(p1), 6), mat(0x4f6fe0));
    m.position.copy(p0).lerp(p1, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); m.userData.u = u0; scene.add(m); dashes.push(m); }
  const cl = new THREE.Group(); cl.position.copy(b); scene.add(cl); const cm = mat(0xe9edf6);
  [[0, 0, .16], [-.16, -.04, .12], [.16, -.05, .11], [.07, .08, .12]].forEach(([x, y, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), cm); s.position.set(x, y, 0); s.scale.z = .55; cl.add(s); });
  const xg = new THREE.Group(); xg.position.copy(curve.getPoint(.5)); scene.add(xg); const xm = mat(0xf0502a);
  for (const s of [-1, 1]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.22, .035, .035), xm); bar.rotation.z = s * Math.PI / 4; xg.add(bar); }
  const o = { cloud: cl, x: xg, set(k, {cut = 0} = {}) { dashes.forEach(d => { const u = d.userData.u; d.visible = u <= k && !(cut > .5 && u > .38 && u < .62); d.material.color.setHex(cut > .5 ? 0x6b7280 : 0x4f6fe0); });
    cl.visible = k > .95; cm.color.setHex(cut > .5 ? 0x6b7280 : 0xe9edf6); xg.visible = cut > .5; xg.scale.setScalar(.6 + .4 * ease(cut)); } };
  o.set(0); return o; }

/** shellFade(robot, k) — companion38 x-ray: k 0 solid → 1 shells see-through (opacity .12), insides stay solid. */
export function shellFade(robot, k) { for (const n of ['shell', 'headShell']) { const g = robot.getObjectByName(n); if (!g) continue;
  g.traverse(o => { if (o.isMesh) { if (!o.userData.own) { o.material = o.material.clone(); o.material.userData.real = true; o.userData.own = true; } o.material.transparent = true; o.material.opacity = 1 - .88 * ease(k); o.material.depthWrite = k < .5; } }); } }
/** ringState(robot, 'online'|'offline'|'local') — status ring colour. */
export function ringState(robot, s) { const r = robot.getObjectByName('ring'); if (r) r.material.color.setHex({online: 0x8ea6ff, offline: 0xf0502a, local: 0x4f6fe0}[s] ?? 0x4a4e55); }
/** drawFace(c, t, W, H, {mode}) — companion face for st.screen: 'happy' (blinking eyes + smile) · 'sleep' (closed arcs) · 'offline' (Hebrew "אין חיבור לשרת" + crossed cloud). */
export function drawFace(c, t, Wd, H, {mode = 'happy'} = {}) { c.fillStyle = '#05070b'; c.fillRect(0, 0, Wd, H); c.strokeStyle = c.fillStyle = '#8ea6ff'; c.lineCap = 'round'; c.lineWidth = H * .05;
  if (mode === 'offline') { c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#f0502a'; c.font = `700 ${H * .15}px Heebo, Arial`; c.fillText('אין חיבור לשרת', Wd / 2, H * .82);
    c.strokeStyle = '#6b7280'; c.lineWidth = H * .035; c.beginPath(); c.arc(Wd * .45, H * .42, H * .12, Math.PI * .9, Math.PI * 2.05); c.arc(Wd * .58, H * .44, H * .1, Math.PI * 1.3, Math.PI * .5); c.lineTo(Wd * .4, H * .54); c.stroke();
    c.strokeStyle = '#f0502a'; c.beginPath(); c.moveTo(Wd * .38, H * .26); c.lineTo(Wd * .64, H * .6); c.stroke(); return; }
  const blink = mode === 'sleep' || (t % 3.2) < .12;
  for (const s of [-1, 1]) { const x = Wd / 2 + s * Wd * .17, y = H * .42; c.beginPath(); if (blink) { c.arc(x, y - H * .02, H * .08, .2, Math.PI - .2); c.stroke(); } else { c.ellipse(x, y, H * .07, H * .11, 0, 0, Math.PI * 2); c.fill(); } }
  if (mode !== 'sleep') { c.beginPath(); c.arc(Wd / 2, H * .6, H * .1, .35, Math.PI - .35); c.stroke(); } }

/** gripBuzz(bot, t, k) — guideBot38 handle haptic: k 1 → grip jitters (0.6 mm) and the pad turns deep blue ("stop" cue); 0 → still, light blue. */
export function gripBuzz(bot, t, k) { const h = bot.getObjectByName('haptic'), g = bot.getObjectByName('grip'); if (!h || !g) return; g.position.x = k > .5 ? .0006 * Math.sin(t * 190) : 0; h.material.color.setHex(k > .5 ? 0x4f6fe0 : 0x8ea6ff); }
