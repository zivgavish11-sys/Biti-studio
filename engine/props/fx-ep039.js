// ep039-dogpinch FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = signal/sensing, deep blue #4f6fe0 = force/motor, red #f0502a = danger, yellow = pinch zone.
// Pairs with kit-ep039.js: buildings/lounge39 + robots/homeDog39 + people/kidArm39 + everyday/manual39. Call from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const LEGS = ['FL', 'FR', 'BL', 'BR'];
const POSE = {stand: [.55, -1.1], sit: null, lie: [1.25, -2.45], off: [.95, -1.75]};

/** dogPose(dog, t, {stand=1, sit=0, lie=0, off=0, walk=0, pinch=null}) — blends the poses (weights), walk = trot amount (t in seconds),
 * off = powered-off slump (legs loose: body sags, knees half folded), lie = folded flat. Body height follows the legs so the feet stay on the floor.
 * pinch: {leg:'FL', k} overrides that knee: k 0 = open gap → 1 = closed (scissor). Returns the knee angle of FL. */
export function dogPose(dog, t, {stand = 1, sit = 0, lie = 0, off = 0, walk = 0, pinch = null} = {}) {
  const N = n => dog.getObjectByName(n), ws = stand + sit + lie + off || 1; let kFL = 0;
  for (const L of LEGS) { const back = L[0] === 'B';
    const sitP = back ? [1.25, -2.4] : [.35, -.75];
    let th = (POSE.stand[0] * stand + sitP[0] * sit + POSE.lie[0] * lie + POSE.off[0] * off) / ws, kn = (POSE.stand[1] * stand + sitP[1] * sit + POSE.lie[1] * lie + POSE.off[1] * off) / ws;
    if (walk) { const ph = t * 2 * Math.PI * 1.8 + ((L === 'FL' || L === 'BR') ? 0 : Math.PI); th += .28 * walk * Math.sin(ph); kn += -.35 * walk * Math.max(0, Math.cos(ph)); }
    if (pinch && pinch.leg === L) kn = lerp(-1.1, -2.55, ease(pinch.k));
    N('thigh' + L).rotation.x = th; N('knee' + L).rotation.x = kn; if (L === 'FL') kFL = kn; }
  const b = N('body'), hF = .2 * (Math.cos(N('thighFL').rotation.x) + Math.cos(N('thighFL').rotation.x + N('kneeFL').rotation.x)) + .025,
    hB = .2 * (Math.cos(N('thighBL').rotation.x) + Math.cos(N('thighBL').rotation.x + N('kneeBL').rotation.x)) + .025;
  b.position.y = (hF + hB) / 2 + (walk ? .006 * Math.sin(t * 4 * Math.PI * 1.8) : 0); b.rotation.x = Math.atan2(hB - hF, .46);
  return kFL;
}
/** pinchMarks(dog, on, {legs}) — shows the yellow pinch-zone stripes on the chosen legs (default all). */
export function pinchMarks(dog, on, {legs = LEGS} = {}) { for (const L of LEGS) for (const s of ['a', 'b']) { const m = dog.getObjectByName('pinchMark' + L + s); if (m) m.visible = !!on && legs.includes(L); } }
/** xray(dog, k) — fades the shell/belly/thigh shells to see the motors (k 1 = see-through .15); motors turn deep blue. */
export function xray(dog, k) { dog.traverse(o => { if (!o.isMesh) return; const n = o.name || '';
  if (/^(shell|belly|thighShell|cheek)/.test(n)) { if (!o.userData.m0) { o.userData.m0 = o.material; o.material = o.material.clone(); o.material.transparent = true; } o.material.opacity = 1 - .85 * ease(k); o.material.depthWrite = k < .5; } }); }
/** motorSpin(dog, t, k) — the motor coils 'breathe' (tiny scale wobble) = "motors working every moment" while standing (k = amount). */
export function motorSpin(dog, t, k = 1) { for (const L of LEGS) { const c = dog.getObjectByName('coilHip' + L); if (c) c.rotation.x = t * 9 * k; const m = dog.getObjectByName('motorKnee' + L); if (m) m.scale.setScalar(1 + .04 * k * Math.sin(t * 22 + L.length)); } }
/** led(dog, 'on'|'off') — status LED light blue / dark. */
export function led(dog, s) { const l = dog.getObjectByName('led'); if (l) { l.material = l.material.clone(); l.material.color.setHex(s === 'on' ? 0x8ea6ff : 0x3a3d42); } const e = dog.getObjectByName('eyeBar'); if (e) { e.material = e.material.clone(); e.material.color.setHex(s === 'on' ? 0x8ea6ff : 0x2a2d32); } }

/** handPose(arm, mode, k=1) — kidArm39: 'point' (index straight, others curled), 'fist' (all curled = the safe grip), 'open'. */
export function handPose(arm, mode, k = 1) { const c = {point: [0, 1.4, 1.4, 1.4], fist: [1.45, 1.45, 1.45, 1.45], open: [0, 0, 0, 0]}[mode] || [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const f = arm.getObjectByName(`f${i}_${j}`); if (f) f.rotation.x = c[i] * k * (j ? 1 : .8); }
  const t0 = arm.getObjectByName('t_0'), t1 = arm.getObjectByName('t_1'); if (t0) t0.rotation.x = (mode === 'open' ? 0 : .7) * k; if (t1) t1.rotation.x = (mode === 'fist' ? .9 : .4) * k; }

/** scissor(scene) — two matte 'blade' arcs drawn on the knee angle (deep blue) + a closing gap meter; .set(dog, leg, k, {danger}) every frame. danger turns them red. */
export function scissor(scene) { const g = new THREE.Group(); scene.add(g); const m = mat(0x4f6fe0, .9);
  const a = new THREE.Mesh(new THREE.RingGeometry(.075, .085, 40, 1, 0, 1), m); g.add(a); a.renderOrder = 5;
  return { g, set(dog, leg, k, {danger = 0} = {}) { g.visible = k > .01; if (!g.visible) return; const th = dog.getObjectByName('thigh' + leg), kn = dog.getObjectByName('knee' + leg);
    const p = kn.getWorldPosition(new THREE.Vector3()), q = th.getWorldQuaternion(new THREE.Quaternion()); g.position.copy(p); g.quaternion.copy(q);
    const ang = Math.PI - Math.abs(kn.rotation.x); a.geometry.dispose(); a.geometry = new THREE.RingGeometry(.075, .086, 40, 1, Math.PI / 2, Math.max(.02, ang));
    a.rotation.y = Math.PI / 2; m.color.setHex(danger ? 0xf0502a : 0x4f6fe0); m.opacity = .9 * clamp(k); } }; }

/** forceArrow(scene, {color}) — a thick matte arrow; .set(from V3, dir V3, len, k). For "the motors hold the whole body" (down arrow, deep blue) or the closing push. */
export function forceArrow(scene, {color = 0x4f6fe0, r = .012} = {}) { const g = new THREE.Group(), m = mat(color, .95); scene.add(g);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 16), m), hd = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 20), m); g.add(sh, hd);
  return { g, set(from, dir, len, k) { g.visible = k > .01; const d = dir.clone().normalize(), L = len * ease(k); g.position.copy(from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    sh.scale.set(1, Math.max(.001, L), 1); sh.position.y = L / 2; hd.position.y = L + r * 3; } }; }

/** drawManual(c, t, W, H, {k, step}) — the quick-start page (Hebrew): ⚠ title, two rules with pictograms (hands away from knees + hips · grip only with a fist), and the '14+' box.
 * step 0..3 reveals line by line (fractions fade). Use on st.screen(manual.getObjectByName('pageR'), ...). */
export function drawManual(c, t, W, H, {step = 3} = {}) { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, W, H); c.direction = 'rtl'; c.textAlign = 'right';
  const a = i => clamp(step - i + 1); const u = W / 100;
  c.globalAlpha = a(0); c.fillStyle = '#f0502a'; c.fillRect(0, 0, W, 14 * u); c.fillStyle = '#fff'; c.font = `bold ${8 * u}px sans-serif`; c.fillText('⚠ אזהרות בטיחות', W - 6 * u, 9.5 * u);
  const row = (i, y, txt, ico) => { c.globalAlpha = a(i); c.fillStyle = '#1b1e24'; c.font = `bold ${6.4 * u}px sans-serif`; txt.forEach((s, j) => c.fillText(s, W - 6 * u, y + j * 8 * u)); ico(6 * u, y - 6 * u, 26 * u); };
  row(1, 30 * u, ['ידיים רחוק', 'מהברכיים', 'ומהירכיים'], (x, y, s) => { c.strokeStyle = '#1b1e24'; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(x + s * .2, y); c.lineTo(x + s * .55, y + s * .45); c.lineTo(x + s * .25, y + s * .9); c.stroke();
    c.fillStyle = '#e6b03a'; c.beginPath(); c.arc(x + s * .55, y + s * .45, s * .1, 0, 7); c.fill(); c.strokeStyle = '#f0502a'; c.beginPath(); c.arc(x + s * .55, y + s * .45, s * .32, 0, 7); c.moveTo(x + s * .32, y + s * .22); c.lineTo(x + s * .78, y + s * .68); c.stroke(); });
  row(2, 66 * u, ['תופסים רק', 'עם יד קפוצה'], (x, y, s) => { c.fillStyle = '#1b1e24'; c.beginPath(); c.roundRect(x + s * .2, y + s * .2, s * .55, s * .45, s * .12); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = '#f7f5f0'; c.fillRect(x + s * (.25 + i * .12), y + s * .3, s * .02, s * .25); } c.strokeStyle = '#5aa36a'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(x + s * .1, y + s * .85); c.lineTo(x + s * .25, y + s); c.lineTo(x + s * .55, y + s * .72); c.stroke(); });
  c.globalAlpha = a(3); c.strokeStyle = '#1b1e24'; c.lineWidth = 1.2 * u; c.strokeRect(6 * u, 100 * u, W - 12 * u, 30 * u); c.font = `bold ${13 * u}px sans-serif`; c.textAlign = 'left'; c.fillStyle = '#f0502a'; c.fillText('14+', 10 * u, 121 * u);
  c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${5.6 * u}px sans-serif`; c.fillText('לא צעצוע.', W - 10 * u, 111 * u); c.font = `${5 * u}px sans-serif`; c.fillText('לא לילדים מתחת לגיל 14', W - 10 * u, 121 * u);
  c.globalAlpha = 1; }
