// ep048-blooddraw FX (Media pro 2026-12-10 run 26). Our own code → CC0. Matte, no glow, no gore (blood only inside the tubes, dark matte red).
// Light blue #8ea6ff = the machine sensing, violet #6b5cff-ish dark = near-infrared, red #f0502a = stop / artery warning.
// Pairs with kit-ep048.js (drawClinic48, veinBot48, patientArm48) + people/mannequin-sit (patient) + people/mannequin-walk (staff). Per factcheck: the 94.5% line always carries 'כשנמצא וריד מתאים'.
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = (o, n) => o.getObjectByName(n).getWorldPosition(new THREE.Vector3());

/** seatPatient(man, dev, arm) — patient = people/mannequin-sit: hides its own LEFT arm, moves the mannequin so its left shoulder sits on the machine's shoulderSpot, and puts patientArm48 on creaseSpot (same rotation as the machine).
 * Seat the machine first (deviceSpot). The mannequin keeps facing +z of the machine (the camera side). Call once. */
export function seatPatient(man, dev, arm) { dev.updateMatrixWorld(true); man.rotation.y = dev.rotation.y; for (const n of ['upperArmL', 'elbowL']) { const o = man.getObjectByName(n); if (o) o.visible = false; }
  man.updateMatrixWorld(true); const sh = W(man, 'shoulderL'), tgt = W(dev, 'shoulderSpot'); man.position.add(tgt.sub(sh)); man.updateMatrixWorld(true);
  arm.position.copy(W(dev, 'creaseSpot')); arm.quaternion.copy(dev.getWorldQuaternion(new THREE.Quaternion())); arm.updateMatrixWorld(true); }

/** skinX(arm, k) — x-ray the arm: skin fades to a light see-through shell (k 1), vein + artery stay solid. */
export function skinX(arm, k) { arm.getObjectByName('skin').traverse(o => { if (!o.isMesh) return; if (!o.userData.own) { o.material = o.material.clone(); o.material.transparent = true; o.material.needsUpdate = true; o.userData.own = 1; }
  o.material.opacity = lerp(1, .22, ease(k)); o.material.depthWrite = k < .5; }); }

/** veinShow(arm, k, which='vein') — darkens/brightens the vein (the 'dark line' in infrared) or the artery; k 0 = normal, 1 = highlighted (vein → near-black blue, artery → red #f0502a warning). */
export function veinShow(arm, k, which = 'vein') { const o = arm.getObjectByName(which); if (!o.userData.own) { o.material = o.material.clone(); o.userData.own = 1; o.userData.c0 = o.material.color.clone(); }
  o.material.color.copy(o.userData.c0).lerp(new THREE.Color(which === 'vein' ? 0x141a2e : 0xf0502a), ease(k)); }

/** nirSweep(scene, dev, arm) — the near-infrared scan: a thin violet see-through light sheet from the 'nirBar' down to the skin, sweeping along the forearm (u 0..1); behind it the vein turns dark (veinShow). .set(u, k). */
export function nirSweep(scene, dev, arm) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.012, 1), mat(0x6b5cff, .28)); m.castShadow = false; scene.add(m);
  return { set(u, k = 1) { m.visible = k > .01; if (!m.visible) return; const bar = W(dev, 'nirBar'), skin = arm.localToWorld(V(lerp(-.12, .2, u), .03, 0)); const top = V(skin.x, bar.y - .03, skin.z);
      m.position.copy(top).add(skin).multiplyScalar(.5); m.scale.set(1, top.y - skin.y, 1); m.rotation.set(0, dev.rotation.y + Math.PI / 2, 0); m.material.opacity = .28 * clamp(k); veinShow(arm, clamp(u * 1.2) * k); } }; }

/** probe(dev, k) — the ultrasound probe slides down onto the skin over the crease (k 1 = touching). */
export function probe(dev, k) { dev.getObjectByName('usProbe').position.y = -.03 - .11 * ease(k); }

/** needle(dev, k) — 0 = parked, 1 = tip in the vein (≈ 10 cm travel along the tilted carriage). */
export function needle(dev, k) { dev.getObjectByName('needleSlide').position.x = -.103 * ease(k); }

/** detach(dev, k) — 'זזתם יותר מדי': the needle pulls straight back out and the carriage tips up (k 1); pair with drawStatus('stop'). */
export function detach(dev, k) { const s = dev.getObjectByName('needleSlide'); s.position.x = lerp(s.position.x, .02, ease(k)); dev.getObjectByName('needleCarriage').rotation.z = .35 - .25 * ease(k); }

/** cuff(dev, k) — the upper-arm cuff tightens (k 1 = squeezed). */
export function cuff(dev, k) { const c = dev.getObjectByName('cuffBand'); const s = lerp(1, .82, ease(k)); c.scale.set(s, s, 1); }

/** tubes(dev, arr | n) — fill of blood0..2 (0..1), dark matte red inside the clear tubes. */
export function tubes(dev, a) { for (let i = 0; i < 3; i++) { const b = dev.getObjectByName('blood' + i); b.scale.y = Math.max(.001, clamp(Array.isArray(a) ? a[i] ?? 0 : a)); b.visible = b.scale.y > .01; } }

/** flow(scene, arm) — Doppler: small chevrons moving along the vein (toward the shoulder, light blue) and the artery (toward the hand, red). .set(k, t). */
export function flow(scene, arm, {n = 7} = {}) { const G = new THREE.ConeGeometry(.006, .014, 10), mv = mat(0x8ea6ff), ma = mat(0xf0502a);
  const mk = (m) => [...Array(n)].map(() => { const o = new THREE.Mesh(G, m); scene.add(o); return o; }); const A = mk(mv), Bc = mk(ma);
  const cv = new THREE.CatmullRomCurve3([V(-.2, .14, -.012), V(-.1, .055, -.006), V(0, .03, 0), V(.1, .02, .008), V(.24, .018, .014)]), ca = new THREE.CatmullRomCurve3([V(-.2, .1, -.05), V(-.08, .015, -.03), V(.02, -.008, -.02), V(.24, -.012, -.025)]);
  const put = (o, c, u, back) => { const p = arm.localToWorld(c.getPointAt(u)), q = arm.localToWorld(c.getPointAt(Math.min(1, Math.max(0, u + (back ? -.02 : .02))))); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 1, 0), q.sub(p).normalize()); };
  return { set(k, t = 0) { [...A, ...Bc].forEach(o => o.visible = k > .01); if (k <= .01) return; A.forEach((o, i) => put(o, cv, 1 - ((t * .25 + i / n) % 1), true)); Bc.forEach((o, i) => put(o, ca, (t * .35 + i / n) % 1, false)); } }; }

/** drawStatus(c, t, W, H, {state}) — machine screen (aspect 1.6): 'ready' 'שימו את היד · לחצו', 'scan' 'סורקת…', 'go' 'דוקרת', 'fill' 'ממלאת מבחנות', 'stop' 'זזתם · הבדיקה נעצרה' (red), 'novein' 'לא נמצא וריד מתאים · לא מנסה', 'done' 'הסתיים'. */
export function drawStatus(c, t, Wd, H, {state = 'scan'} = {}) { const p = Wd / 100; c.fillStyle = '#16202b'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  const T = {ready: ['שימו את היד', 'ולחצו על הכפתור', '#e8eefc'], scan: ['סורקת' + '.'.repeat(1 + Math.floor(t * 3) % 3), 'מחפשת וריד', '#8ea6ff'], go: ['דוקרת', 'עכשיו', '#e8eefc'], fill: ['ממלאת', 'מבחנות', '#e8eefc'],
    stop: ['זזתם', 'הבדיקה נעצרה', '#f0502a'], novein: ['לא נמצא וריד מתאים', 'לא מנסה', '#e8eefc'], done: ['הסתיים', '', '#8ea6ff']}[state] || ['', '', '#fff'];
  c.fillStyle = T[2]; c.font = `bold ${(T[0].length > 10 ? 10 : 14) * p}px sans-serif`; c.fillText(T[0], Wd / 2, H * .45); c.fillStyle = '#c9d2e3'; c.font = `${9 * p}px sans-serif`; c.fillText(T[1], Wd / 2, H * .45 + 15 * p); }

/** drawNIR(c, t, W, H, {u}) — infrared view of the inner elbow: grey skin, a scan line moving with u, behind it the vein appears as a DARK line; label 'אינפרה אדום'. */
export function drawNIR(c, t, Wd, H, {u = 1} = {}) { const p = Wd / 100; c.fillStyle = '#9da1a8'; c.fillRect(0, 0, Wd, H); const sx = Wd * (1 - clamp(u));
  c.save(); c.beginPath(); c.rect(sx, 0, Wd - sx, H); c.clip(); c.strokeStyle = '#1e2330'; c.lineWidth = 5 * p; c.lineCap = 'round'; c.beginPath(); c.moveTo(Wd + 5 * p, H * .62); c.bezierCurveTo(Wd * .7, H * .55, Wd * .45, H * .42, -5 * p, H * .3); c.stroke();
  c.lineWidth = 2.5 * p; c.beginPath(); c.moveTo(Wd * .55, H * .48); c.bezierCurveTo(Wd * .4, H * .62, Wd * .2, H * .72, -5 * p, H * .78); c.stroke(); c.restore();
  c.fillStyle = 'rgba(107,92,255,.55)'; c.fillRect(sx - 1 * p, 0, 2 * p, H); c.textAlign = 'right'; c.fillStyle = '#16202b'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('אינפרה אדום', 95 * p, 10 * p); }

/** drawUS(c, t, W, H, {k}) — ultrasound cross-section: dark fan with speckle, the vein as a black oval at depth, a depth ruler + 'עומק' marker (k reveals). */
export function drawUS(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#0d0f12'; c.fillRect(0, 0, Wd, H); const cx = Wd / 2, cy = -10 * p;
  c.save(); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, H * 1.05, Math.PI * .32, Math.PI * .68); c.closePath(); c.clip(); for (let i = 0; i < 2600; i++) { const x = (i * 97.3) % Wd, y = (i * 61.7 + i * i * .013) % H; c.fillStyle = `rgba(200,205,210,${.08 + ((i * 7) % 10) / 40})`; c.fillRect(x, y, 1.2 * p, .7 * p); }
  c.fillStyle = 'rgba(200,205,210,.35)'; c.fillRect(0, H * .12, Wd, 2 * p); c.fillStyle = '#040506'; c.beginPath(); c.ellipse(cx + 4 * p, H * .42, 9 * p, 6 * p, 0, 0, 7); c.fill(); c.restore();
  const a = clamp(k); c.globalAlpha = a; c.strokeStyle = '#8ea6ff'; c.lineWidth = .8 * p; c.beginPath(); c.ellipse(cx + 4 * p, H * .42, 11 * p, 8 * p, 0, 0, 7); c.stroke();
  c.fillStyle = '#c9d2e3'; for (let i = 0; i <= 5; i++) c.fillRect(4 * p, H * (.12 + i * .14), 3 * p, .5 * p); c.setLineDash([1.5 * p, 1.5 * p]); c.beginPath(); c.moveTo(8 * p, H * .42); c.lineTo(cx - 8 * p, H * .42); c.stroke(); c.setLineDash([]);
  c.textAlign = 'left'; c.fillStyle = '#8ea6ff'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('עומק', 9 * p, H * .42 - 2 * p); c.globalAlpha = 1; c.textAlign = 'right'; c.fillStyle = '#c9d2e3'; c.font = `${6 * p}px sans-serif`; c.fillText('אולטרסאונד', 95 * p, 9 * p); }

/** drawDoppler(c, t, W, H, {k}) — flow check: two vessels in cross-section, the vein (light blue, 'וריד ✓') and the artery (red, 'עורק — לא כאן'), arrows pulse; k reveals. */
export function drawDoppler(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#0d0f12'; c.fillRect(0, 0, Wd, H); const a = clamp(k); c.textAlign = 'center';
  [[35, .38, '#8ea6ff', 'וריד ✓'], [68, .62, '#f0502a', 'עורק · לא כאן']].forEach(([x, y, col, l], i) => { const r = (i ? 6 : 9) * p; c.fillStyle = '#040506'; c.beginPath(); c.ellipse(x * p, H * y, r * 1.3, r, 0, 0, 7); c.fill();
    c.globalAlpha = a * (.55 + .45 * Math.abs(Math.sin(t * (i ? 6 : 3)))); c.fillStyle = col; c.beginPath(); c.ellipse(x * p, H * y, r * 1.1, r * .8, 0, 0, 7); c.fill(); c.globalAlpha = a;
    c.font = `bold ${6.5 * p}px sans-serif`; c.fillText(l, x * p, H * y + r + 8 * p); c.globalAlpha = 1; });
  c.textAlign = 'right'; c.fillStyle = '#c9d2e3'; c.font = `${6 * p}px sans-serif`; c.fillText('לאן זורם הדם', 95 * p, 9 * p); }

/** drawTrial(c, t, W, H, {k}) — 'ניסוי בהולנד · יותר מ-1,600 אנשים', big counter to 94.5% (k), 'הצלחה בדקירה הראשונה' + the qualifier 'כשנמצא וריד מתאים' (never drop it). */
export function drawTrial(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  c.fillStyle = '#6b7078'; c.font = `${5.5 * p}px sans-serif`; c.fillText('ניסוי בהולנד · יותר מ־1,600 אנשים', Wd / 2, 10 * p);
  c.fillStyle = '#4f6fe0'; c.font = `bold ${22 * p}px sans-serif`; c.fillText((94.5 * ease(k)).toFixed(1) + '%', Wd / 2, H * .58);
  c.fillStyle = '#1b1e24'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('הצלחה בדקירה הראשונה', Wd / 2, H * .58 + 10 * p); c.fillStyle = '#4f6fe0'; c.font = `bold ${5.5 * p}px sans-serif`; c.fillText('כשנמצא וריד מתאים', Wd / 2, H - 4 * p); }

/** drawFDA(c, t, W, H, {k}) — '2026 · אישור בארצות הברית' + 'איש צוות מפעיל ומשגיח' (k fades the second line). */
export function drawFDA(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('2026 · אישור בארצות הברית', Wd / 2, H * .42);
  c.globalAlpha = clamp(k); c.fillStyle = '#4f6fe0'; c.font = `bold ${5.5 * p}px sans-serif`; c.fillText('איש צוות מפעיל ומשגיח', Wd / 2, H * .42 + 14 * p); c.globalAlpha = 1; }
