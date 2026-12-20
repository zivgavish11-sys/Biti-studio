// ep052-exobelt FX (Media pro 2026-12-20 run 30). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the belt sensing/helping; red #f0502a = key word.
// Pairs with kit-ep052.js (hillTrail52, hipBelt52) + people/mannequin-walk (dressPerson). Script line kept honest: 'חלק מהעבודה', 'דורש פחות כוח' — no % numbers on screen.
import * as THREE from 'three';
import {trailY} from './kit-ep052.js';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .55, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** groundY(z) — trail height under the walk line (x ≈ 0) of outdoor/hillTrail52 (trail placed at the origin, unrotated). */
export const groundY = trailY;

/** fitBelt(man, belt) — straps robots/hipBelt52 onto a people/mannequin-walk: belt → pelvis, each strut re-parented to hipL/hipR (keeps its place) so it swings with the thigh. Call once, after dressPerson. */
export function fitBelt(man, belt) { const pel = man.getObjectByName('pelvis'); belt.position.set(0, 0, 0); belt.rotation.set(0, 0, 0); pel.add(belt); man.updateMatrixWorld(true);
  for (const k of ['L', 'R']) { const s = belt.getObjectByName('strut' + k), hip = man.getObjectByName('hip' + k); if (s && hip) hip.attach(s); } }

/** walkPose(man, phase, {stride=1, slope=0, stairs=false}) — simple walking cycle for people/mannequin-walk (phase in steps: 1.0 = one full left+right cycle). slope (radians) leans the body and lifts the knee more;
 * stairs = high knee. Returns {swingL, swingR} (0..1 = how much each hip is swinging forward now) to drive the belt's assist. Move the body yourself (≈ .7 m per half-cycle on flat, less uphill). */
export function walkPose(man, phase, {stride = 1, slope = 0, stairs = false} = {}) { const P = (n, x, y = 0, z = 0) => { const o = man.getObjectByName(n); if (o) o.rotation.set(x, y, z); };
  const a = phase * Math.PI * 2, s = Math.sin(a), up = slope * 1.4 + (stairs ? .45 : 0), A = .42 * stride + up * .4;
  const hip = v => -A * v - up * .3, knee = v => Math.max(0, Math.sin(a + v) ) * (.55 + up * 1.3) + .08;
  P('hipL', hip(s)); P('hipR', hip(-s)); P('kneeL', knee(0)); P('kneeR', knee(Math.PI));
  P('shoulderL', .35 * s * stride, 0, .06); P('shoulderR', -.35 * s * stride, 0, -.06); P('elbowL', -.25); P('elbowR', -.25); P('torso', -slope * .5 - (stairs ? .1 : 0)); P('head', slope * .3);
  const pel = man.getObjectByName('pelvis'); if (pel) { pel.userData.y0 ??= pel.position.y; pel.position.y = pel.userData.y0 + Math.abs(Math.cos(a)) * .025 - .02; }
  return {swingL: clamp(-Math.cos(a)), swingR: clamp(Math.cos(a))}; }

/** assist(belt, {L, R}) — the hub rings turn deep blue while that motor helps (0..1), so the viewer sees which side pulls. */
export function assist(belt, {L = 0, R = 0} = {}) { for (const [k, v] of [['L', L], ['R', R]]) { const o = belt.getObjectByName('ring' + k); if (!o) continue; o.userData.c0 ??= o.material.color.clone(); o.material.color.copy(o.userData.c0).lerp(new THREE.Color(0x2f4fd8), ease(v)); } }

/** arc(scene) — a thin matte light-blue curved arrow round a hub (the motor pulling the thigh forward / pushing back). .set(belt, 'L'|'R', dir +1 forward / −1 back, k). */
export function arc(scene) { const g = new THREE.Group(); const m = mat(0x8ea6ff, .9); const t = new THREE.Mesh(new THREE.TorusGeometry(.11, .006, 6, 40, Math.PI * .8), m); const head = new THREE.Mesh(new THREE.ConeGeometry(.016, .04, 12), m);
  g.add(t, head); scene.add(g); g.visible = false;
  return { set(belt, side, dir, k) { g.visible = k > .01; if (!g.visible) return; const hub = belt.getObjectByName('hubSpot' + side) || belt.getObjectByName('hub' + side); hub.getWorldPosition(g.position);
    const q = belt.getWorldQuaternion(new THREE.Quaternion()); g.quaternion.copy(q); g.rotateY(Math.PI / 2 * (side === 'L' ? 1 : -1)); g.rotateZ(dir > 0 ? -Math.PI * .9 : Math.PI * .1);
    const a = Math.PI * .8 * (dir > 0 ? 1 : 1); head.position.set(Math.cos(a) * .11, Math.sin(a) * .11, 0); head.rotation.z = a; g.scale.setScalar(.6 + .4 * ease(k)); m.opacity = .9 * clamp(k); } }; }

/** xrayBelt(belt, k) — module case + hub shells fade (IMU chip, board, battery, coils stay). */
export function xrayBelt(belt, k) { for (const n of ['moduleCase', 'hubShellL', 'hubShellR']) { const o = belt.getObjectByName(n); if (!o) continue; o.material.transparent = true; o.material.opacity = lerp(1, .15, ease(k)); o.material.depthWrite = k < .5; } }

// ---------- cards ----------
const card = (c, Wd, H) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); };
/** drawGait(c,t,W,H,{phase}) — the step-phase card (aspect ~2.4): a looping bar with the moving dot; label switches 'מרים' (lift, light blue) / 'דוחף' (push, red) by phase. */
export function drawGait(c, t, Wd, H, {phase = 0} = {}) { const p = Wd / 100; card(c, Wd, H); const u = ((phase % 1) + 1) % 1, lift = u < .5; c.textAlign = 'center';
  c.fillStyle = '#e1ddd5'; c.fillRect(8 * p, 24 * p, 84 * p, 5 * p); c.fillStyle = '#c9d3ff'; c.fillRect(50 * p, 24 * p, 42 * p, 5 * p); c.fillStyle = '#f6d0c6'; c.fillRect(8 * p, 24 * p, 42 * p, 5 * p);
  c.fillStyle = '#1b1e24'; c.beginPath(); c.arc((92 - u * 84) * p, 26.5 * p, 3.4 * p, 0, 7); c.fill();
  c.font = `bold ${8.5 * p}px sans-serif`; c.fillStyle = lift ? '#2f4fd8' : '#f0502a'; c.fillText(lift ? 'עוזר להרים' : 'עוזר לדחוף', 50 * p, 15 * p);
  c.font = `${5 * p}px sans-serif`; c.fillStyle = '#6b7078'; c.fillText('הרגל עולה', 71 * p, 37 * p); c.fillText('הרגל דוחפת', 29 * p, 37 * p); }
/** drawTerrain(c,t,W,H,{sel}) — three tiles (aspect ~2.4): 'עלייה' · 'ירידה' · 'מדרגות' (sel 0..2 highlighted), simple line icons. */
export function drawTerrain(c, t, Wd, H, {sel = 0} = {}) { const p = Wd / 100; card(c, Wd, H); const L = ['עלייה', 'ירידה', 'מדרגות']; c.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const x = 83 - i * 33, on = i === sel; c.fillStyle = on ? '#e3e9ff' : '#ebe8e2'; c.beginPath(); c.roundRect((x - 14) * p, 6 * p, 28 * p, H - 12 * p, 3 * p); c.fill();
    if (on) { c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.2 * p; c.stroke(); } c.strokeStyle = on ? '#2f4fd8' : '#9aa0a8'; c.lineWidth = 1.6 * p; c.beginPath(); const y0 = H * .5, y1 = H * .26;
    if (i === 0) { c.moveTo((x + 9) * p, y0); c.lineTo((x - 9) * p, y1); } else if (i === 1) { c.moveTo((x + 9) * p, y1); c.lineTo((x - 9) * p, y0); } else { c.moveTo((x + 9) * p, y0); for (let k = 0; k < 3; k++) { c.lineTo((x + 9 - k * 6) * p, y0 - (k + 1) * 4 * p); c.lineTo((x + 3 - k * 6) * p, y0 - (k + 1) * 4 * p); } }
    c.stroke(); c.fillStyle = '#1b1e24'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText(L[i], x * p, H - 12 * p); } }
/** drawOrder(c,t,W,H,{k}) — closing card (aspect ~2.2): 'לא במעבדה' + 'אפשר להזמין היום · באינטרנט'. */
export function drawOrder(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${10 * p}px sans-serif`; c.fillText('לא במעבדה', 50 * p, 19 * p);
  c.globalAlpha = clamp(k * 1.5); c.fillStyle = '#2f4fd8'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('אפשר להזמין היום · באינטרנט', 50 * p, 34 * p); c.globalAlpha = 1; }
