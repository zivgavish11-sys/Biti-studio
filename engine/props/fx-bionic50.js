// bionic-hand kit FX (Media pro 2026-12-20 run 30) for kit-ep050.js — named fx-bionic50.js because the video agent's own ep050 build already owns fx-ep050.js. Our own code → CC0. Matte, no glow.
// Light blue #8ea6ff = signal / the hand sensing; red #f0502a = the key word / "close". Pairs with kit-ep050.js (rehabRoom50, bionicArm50, egg50, paperCup50) + people/mannequin-sit.
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .55, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = (o, n) => o.getObjectByName(n).getWorldPosition(new THREE.Vector3());

/** Grip presets: f = [[knuckle, middle] × 4 fingers index..little], t = [thumbRot.z, thumb_0.x, thumb_1.x]. */
export const GRIPS = {
  open:  {f: [[.05, .05], [.05, .05], [.05, .05], [.05, .05]], t: [-.35, .0, .0]},
  relax: {f: [[.5, .55], [.55, .6], [.6, .65], [.65, .7]], t: [-.25, .25, .2]},
  grip:  {f: [[.85, .85], [.9, .85], [.95, .85], [1.0, .85]], t: [.1, .55, .35]},     // round object (cup Ø ~7 cm)
  pinch: {f: [[.7, .55], [.75, .6], [1.35, 1.45], [1.4, 1.5]], t: [.25, .7, .3]},      // thumb meets index + middle (small objects: egg, key)
  fist:  {f: [[1.5, 1.55], [1.5, 1.55], [1.5, 1.55], [1.5, 1.55]], t: [.35, .85, .75]},
};

/** handPose(arm, to, k=1, from='open') — blends the bionic hand between two GRIPS presets (k 0..1, eased). Call every frame. Speed = how fast you drive k (the script: strong squeeze → fast, gentle → slow). */
export function handPose(arm, to, k = 1, from = 'open') { const A = GRIPS[from] || GRIPS.open, Bp = GRIPS[to] || GRIPS.open, e = ease(k);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) arm.getObjectByName(`f${i + 1}_${j}`).rotation.x = lerp(A.f[i][j], Bp.f[i][j], e);
  const tr = arm.getObjectByName('thumbRot'); tr.rotation.z = lerp(A.t[0], Bp.t[0], e) ; arm.getObjectByName('thumb_0').rotation.x = lerp(A.t[1], Bp.t[1], e); arm.getObjectByName('thumb_1').rotation.x = lerp(A.t[2], Bp.t[2], e); }

/** fitArm(man, arm, side='L') — puts bionicArm50 on a people/mannequin-* (style D ok): hides that side's forearm + hand, parents the arm to the elbow joint
 * (forearm hangs along the mannequin's forearm, back of the hand forward) and copies the person's skin colour (from the hidden hand — call dressPerson first) onto the residual forearm. Bend the elbow with man.getObjectByName('elbowL').rotation.x (− = forearm forward). */
export function fitArm(man, arm, side = 'L') { const el = man.getObjectByName('elbow' + side); const ref = man.getObjectByName('hand' + side);
  for (const n of ['foreArm' + side, 'hand' + side]) { const o = man.getObjectByName(n); if (o) o.visible = false; } const col = ref && ref.material && ref.material.color ? ref.material.color : null;
  if (col) arm.getObjectByName('skin').traverse(o => { if (o.isMesh) o.material.color.copy(col); });
  arm.position.set(0, -.02, 0); arm.rotation.set(Math.PI / 2, 0, side === 'L' ? 0 : Math.PI); arm.scale.setScalar(.9); el.add(arm); }

/** xray(arm, k) — see through: skin → light see-through shell, socket → faint, palm shell → faint (motors + muscles + electrodes stay solid). k 0..1. */
export function xray(arm, k) { const e = ease(k); const fade = (n, lo) => { const o = arm.getObjectByName(n); if (!o) return; o.traverse(m => { if (!m.isMesh) return; if (!m.userData.own) { m.material = m.material.clone(); m.material.transparent = true; m.userData.own = 1; }
  m.material.opacity = lerp(1, lo, e); m.material.depthWrite = e < .5; }); };
  fade('skin', .12); fade('socketShell', .14); fade('liner', .1); fade('endCap', .3); fade('socketRim', .15); fade('palmShell', .18); }

/** muscle(arm, which 'flex'|'ext', k) — contracts a muscle: it bulges a little and turns from muscle red to light blue (= 'firing'). k 0..1. */
export function muscle(arm, which, k) { const o = arm.getObjectByName(which === 'ext' ? 'muscleExt' : 'muscleFlex'); if (!o.userData.s0) { o.userData.s0 = o.scale.clone(); o.userData.c0 = o.material.color.clone(); }
  const e = ease(k); o.scale.set(o.userData.s0.x * (1 + .18 * e), o.userData.s0.y * (1 + .35 * e), o.userData.s0.z * (1 - .1 * e)); o.material.color.copy(o.userData.c0).lerp(new THREE.Color(0x8ea6ff), e); }

/** sensorRing(arm, 'A'|'B', k) — the electrode ring darkens to deep blue when it 'hears' the muscle (A = under the closing muscle, B = opening). */
export function sensorRing(arm, s, k) { const o = arm.getObjectByName('emg' + s + 'Ring'); if (!o.userData.c0) o.userData.c0 = o.material.color.clone(); o.material.color.copy(o.userData.c0).lerp(new THREE.Color(0x2f4fd8), ease(k)); }

/** ripples(scene, arm) — the tiny electric signal: 3 thin matte light-blue rings expanding from the muscle to the electrode. .set('A'|'B', k, t). */
export function ripples(scene, arm) { const R = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 40), mat(0x8ea6ff, .8)); m.castShadow = false; scene.add(m); return m; });
  return { set(s, k, t) { const on = k > .01; const c = W(arm, 'emgSpot' + s), q = arm.getWorldQuaternion(new THREE.Quaternion()), sc = arm.getWorldScale(V(1, 1, 1)).x;
    R.forEach((m, i) => { m.visible = on; if (!on) return; const u = (t * 1.2 + i / 3) % 1; m.position.copy(c); m.quaternion.copy(q); m.rotateX(Math.PI / 2); const r = (.006 + .022 * u) * sc; m.scale.set(r, r, r); m.material.opacity = .8 * (1 - u) * clamp(k); }); } }; }

/** pulses(scene, arm) — signal dots running electrode → wire → board → wrist → finger motors. .set('A'|'B', k, t). Small: frame the socket close. */
export function pulses(scene, arm) { const D = Array.from({length: 6}, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0028, 10, 8), mat(0x8ea6ff)); m.castShadow = false; scene.add(m); return m; });
  return { set(s, k, t) { const on = k > .01; const w = arm.getObjectByName(s === 'B' ? 'wireB' : 'wireA'); const p = w.userData.path, pts = []; for (let i = 0; i < p.length; i += 3) pts.push(V(p[i], p[i + 1], p[i + 2]));
    pts.push(V(.02, 0, .245), V(0, 0, .28), V(0, 0, .31)); const cv = new THREE.CatmullRomCurve3(pts);
    D.forEach((m, i) => { m.visible = on; if (!on) return; const u = (t * .9 + i / D.length) % 1; m.position.copy(arm.localToWorld(cv.getPoint(u))); m.scale.setScalar(arm.getWorldScale(V(1, 1, 1)).x); }); } }; }

/** motors(arm, k, t) — the finger motors 'work': light-blue bands darken in a running sequence while k > 0. */
export function motors(arm, k, t) { for (let i = 0; i < 5; i++) { const o = arm.getObjectByName('motorBand' + i); if (!o.userData.c0) o.userData.c0 = o.material.color.clone(); const v = k > .01 ? .5 + .5 * Math.sin(t * 14 - i * .9) : 0; o.material.color.copy(o.userData.c0).lerp(new THREE.Color(0x2f4fd8), v * clamp(k)); } }

/** gripBtn(arm, k) — the grip-mode button presses in (k 1) and turns deep blue. */
export function gripBtn(arm, k) { const o = arm.getObjectByName('gripBtn'); if (o.userData.y0 === undefined) { o.userData.y0 = o.position.y; o.userData.c0 = o.material.color.clone(); } o.position.y = o.userData.y0 - .0018 * ease(k); o.material.color.copy(o.userData.c0).lerp(new THREE.Color(0x2f4fd8), ease(k)); }

// ---------- cards (st.screen or engine/lib/card.js cardFrom) ----------
const card = (c, Wd, H) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); };
/** drawEMG(c,t,W,H,{a,b,k}) — two live traces (aspect ~1.5): top 'לסגור' (electrode A, red when active), bottom 'לפתוח' (electrode B, light blue). a/b = 0..1 squeeze strength. */
export function drawEMG(c, t, Wd, H, {a = 0, b = 0, k = 1} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'right';
  const row = (y0, v, label, col) => { c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText(label, 95 * p, y0 - 9 * p);
    c.strokeStyle = '#d6d3cc'; c.lineWidth = .4 * p; c.beginPath(); c.moveTo(5 * p, y0); c.lineTo(95 * p, y0); c.stroke();
    c.strokeStyle = v > .05 ? col : '#9aa0a8'; c.lineWidth = .9 * p; c.beginPath(); for (let x = 0; x <= 90; x++) { const n = Math.sin(x * 2.7 + t * 40) * Math.sin(x * 1.3 + t * 23) * Math.sin(x * .37 + t * 9); const amp = (1.2 + v * 13 * clamp(k)) * p; c.lineTo(5 * p + x * p, y0 + n * amp); } c.stroke(); };
  row(H * .36, a, 'לסגור', '#f0502a'); row(H * .82, b, 'לפתוח', '#8ea6ff'); }
/** drawSpeed(c,t,W,H,{v}) — squeeze strength → speed (aspect ~2): bar fills with v, label 'עדין · לאט' ↔ 'חזק · מהר'. */
export function drawSpeed(c, t, Wd, H, {v = 0} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('כמה חזק = כמה מהר', 50 * p, 16 * p);
  c.fillStyle = '#e1ddd5'; c.fillRect(8 * p, 24 * p, 84 * p, 9 * p); c.fillStyle = v > .6 ? '#f0502a' : '#8ea6ff'; c.fillRect((92 - 84 * clamp(v)) * p, 24 * p, 84 * clamp(v) * p, 9 * p);
  c.font = `${5.5 * p}px sans-serif`; c.fillStyle = '#6b7078'; c.textAlign = 'right'; c.fillText('עדין · לאט', 92 * p, 43 * p); c.textAlign = 'left'; c.fillText('חזק · מהר', 8 * p, 43 * p); }
/** drawModes(c,t,W,H,{sel}) — three grip tiles (aspect ~2.4): 'צביטה' · 'אחיזה' · 'אגרוף'; sel 0..2 = highlighted (light-blue border). Hand icons drawn simply. */
export function drawModes(c, t, Wd, H, {sel = 0} = {}) { const p = Wd / 100; card(c, Wd, H); const L = ['צביטה', 'אחיזה', 'אגרוף']; c.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const x = 83 - i * 33, on = i === sel; c.fillStyle = on ? '#e3e9ff' : '#ebe8e2'; c.strokeStyle = on ? '#8ea6ff' : 'transparent'; c.lineWidth = 1.2 * p;
    c.beginPath(); c.roundRect((x - 14) * p, 6 * p, 28 * p, H - 12 * p, 3 * p); c.fill(); if (on) c.stroke();
    c.fillStyle = on ? '#2f4fd8' : '#9aa0a8'; const cy = H * .42; if (i === 0) { c.beginPath(); c.arc((x - 3) * p, cy, 3.4 * p, 0, 7); c.arc((x + 4) * p, cy, 3.4 * p, 0, 7); c.fill(); }
    else if (i === 1) { c.lineWidth = 2.2 * p; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(x * p, cy, 7 * p, -1.2, 4.3); c.stroke(); } else { c.beginPath(); c.roundRect((x - 7) * p, cy - 6 * p, 14 * p, 12 * p, 3 * p); c.fill(); }
    c.fillStyle = '#1b1e24'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText(L[i], x * p, H - 13 * p); } }
/** drawNoSurgery(c,t,W,H,{k}) — closing card (aspect ~2.2): 'בלי ניתוח' ✓ + 'לומדים לשלוט · תוך דקות' (k 0..1 reveals line 2). Keep 'רוב האנשים' in the voice-over. */
export function drawNoSurgery(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${11 * p}px sans-serif`; c.fillText('בלי ניתוח', 50 * p, 20 * p);
  c.globalAlpha = clamp(k * 1.5); c.fillStyle = '#2f4fd8'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('לומדים לשלוט · תוך דקות', 50 * p, 36 * p); c.globalAlpha = 1; }
