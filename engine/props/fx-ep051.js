// ep051-insulin FX (Media pro 2026-12-20 run 30). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the sensor/pump talking; red #f0502a = low sugar warning.
// Per the script: no medical numbers on screen (trend arrows + a target band only); 'לא עושה הכול · לפני אוכל אומרים לה' stays.
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .55, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = (o, n) => o.getObjectByName(n).getWorldPosition(new THREE.Vector3());

/** sleepKid(kid, room) — lays people/mannequin-child on its back in kidRoom51's bed (head on the pillow at −x), arms on the duvet, legs straight, feet hidden (they'd poke through the puffy duvet); returns the left upper-arm world point (stick robots/cgm51 there). */
export function sleepKid(kid, room) { const k = W(room, 'kidSpot'); const P = (n, x, y = 0, z = 0) => { const o = kid.getObjectByName(n); if (o) o.rotation.set(x, y, z); };
  kid.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0))); kid.position.set(k.x + .55, k.y + .12, k.z);
  P('hipL', 0, 0, .04); P('hipR', 0, 0, -.04); P('kneeL', .05); P('kneeR', .05); P('shoulderL', .15, 0, .2); P('elbowL', -.5); P('shoulderR', .15, 0, -.2); P('elbowR', -.5); P('head', -.15, .35); for (const n of ['footL', 'footR']) { const o = kid.getObjectByName(n); if (o) o.visible = false; }
  kid.updateMatrixWorld(true); const u = kid.getObjectByName('upperArmL'); return u ? u.getWorldPosition(new THREE.Vector3()) : k; }

/** signal(scene) — the sensor → pump number: 5 light-blue matte dots hopping along an arc a → b. .set(a, b, k, t). */
export function signal(scene) { const D = Array.from({length: 5}, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.006, 10, 8), mat(0x8ea6ff)); m.castShadow = false; scene.add(m); return m; });
  return { set(a, b, k, t, size = 1) { D.forEach((m, i) => { m.visible = k > .01; if (!m.visible) return; const u = (t * .8 + i / 5) % 1, p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * a.distanceTo(b) * .25; m.position.copy(p); m.scale.setScalar(size * (1 - Math.abs(u - .5))); }); } }; }

/** xrayPump(pump, k) — shell fades to a faint see-through skin (motor, gear, cartridge stay solid). */
export function xrayPump(pump, k) { const o = pump.getObjectByName('shell'); o.material.transparent = true; o.material.opacity = lerp(1, .08, ease(k)); o.material.depthWrite = k < .5; }
/** dose(pump, u, t) — plunger pushes (u 0..1 of a small step), gear turns while dosing; insulin level shortens a touch. */
export function dose(pump, u, t, on = true) { pump.getObjectByName('plunger').position.x = -.023 + .006 * clamp(u); const ins = pump.getObjectByName('insulin'); ins.scale.y = 1 - .1 * clamp(u); ins.position.x = .005 + .003 * clamp(u);
  if (on) pump.getObjectByName('gear').rotation.z = t * 6; }
/** drops(scene, pump) — insulin running down the tube to the infusion set: 6 small see-through dots. .set(k, t). */
export function drops(scene, pump) { const D = Array.from({length: 6}, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0018, 8, 6), mat(0x8ea6ff)); m.castShadow = false; scene.add(m); return m; });
  return { set(k, t) { const p = pump.getObjectByName('tube').userData.path, pts = []; for (let i = 0; i < p.length; i += 3) pts.push(V(p[i], p[i + 1], p[i + 2])); const cv = new THREE.CatmullRomCurve3(pts);
    D.forEach((m, i) => { m.visible = k > .01; if (!m.visible) return; const u = (t * .5 + i / 6) % 1; m.position.copy(pump.localToWorld(cv.getPoint(u))); m.scale.setScalar(pump.getWorldScale(V(1, 1, 1)).x); }); } }; }
/** sugarLevel(skin, v) — skinCut51 sugar dots scale with v (0 low … 1 high); low v also tints them red. */
export function sugarLevel(skin, v) { for (let i = 0; i < 12; i++) { const o = skin.getObjectByName('sugar' + i); const on = i / 12 < .25 + .75 * v; o.scale.setScalar(on ? 1 : .001); o.material.color.set(v < .3 ? 0xf0502a : 0xf4f2ee); } }

// ---------- cards / screens ----------
const card = (c, Wd, H) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); };
/** drawTrend(c,t,W,H,{u, mode}) — sugar curve over the night (aspect ~1.6), light-blue target band, NO numbers. u 0..1 draws the curve; mode 'drop' (heads down out of the band, red arrow ↓) · 'fix' (dips then levels back into the band, ✓) · 'night' (small wiggles inside the band all night). */
export function drawTrend(c, t, Wd, H, {u = 1, mode = 'fix'} = {}) { const p = Wd / 100; card(c, Wd, H); c.fillStyle = '#e3e9ff'; c.fillRect(6 * p, H * .32, 88 * p, H * .3);
  c.fillStyle = '#6b7078'; c.font = `${4.8 * p}px sans-serif`; c.textAlign = 'right'; c.fillText('טווח יעד', 93 * p, H * .3 - 1.5 * p); c.textAlign = 'center'; c.fillText('03:00', 50 * p, H - 4 * p);
  const f = x => mode === 'drop' ? .45 + .35 * ease((x - .45) * 1.8) : mode === 'fix' ? .45 + .22 * Math.sin(Math.min(x, .75) * Math.PI / .75) * (x < .75 ? 1 : 0) : .47 + .06 * Math.sin(x * 19);
  c.lineWidth = 1.1 * p; c.strokeStyle = '#1b1e24'; c.beginPath(); const n = Math.floor(80 * clamp(u)); for (let i = 0; i <= n; i++) { const x = i / 80; c.lineTo((8 + x * 84) * p, H * f(x)); } c.stroke();
  if (n > 2) { const x = n / 80, y = H * f(x); c.fillStyle = mode === 'drop' && x > .55 ? '#f0502a' : '#2f4fd8'; c.beginPath(); c.arc((8 + x * 84) * p, y, 1.8 * p, 0, 7); c.fill();
    if (mode === 'drop' && x > .6) { c.font = `bold ${9 * p}px sans-serif`; c.fillText('↓', (8 + x * 84) * p - 6 * p, y + 3 * p); } if (mode === 'fix' && u > .97) { c.fillStyle = '#2f4fd8'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('✓', 88 * p, H * .25); } } }
/** drawPump(c,t,W,H,{state}) — the pump screen (aspect 1.6): 'down' 'מורידה אינסולין ↓' · 'stop' 'עצירה' · 'up' 'מוסיפה קצת ↑' · 'meal' 'אוכלים? 🍽' → just 'אוכלים?' · 'ok' trend arrow →. */
export function drawPump(c, t, Wd, H, {state = 'ok'} = {}) { const p = Wd / 100; c.fillStyle = '#16202b'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  const T = {down: ['מורידה אינסולין', '↘', '#8ea6ff'], stop: ['עוצרת', '⏸', '#f0502a'], up: ['מוסיפה קצת', '↗', '#8ea6ff'], meal: ['אוכלים?', '', '#e8eefc'], ok: ['', '→', '#e8eefc']}[state] || ['', '→', '#e8eefc'];
  c.fillStyle = T[2]; c.font = `bold ${30 * p}px sans-serif`; if (T[1]) c.fillText(T[1], 50 * p, H * (T[0] ? .5 : .66)); c.font = `bold ${13 * p}px sans-serif`; if (T[0]) c.fillText(T[0], 50 * p, H * .85); }
/** drawLoop(c,t,W,H,{k}) — the 'robot loop' card (aspect ~2.4): 'חיישן → מחשב → מנוע' with a circular arrow back; k 0..1 reveals step by step, then 'לבלב מלאכותי'. */
export function drawLoop(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'center'; const L = ['חיישן', 'מחשב', 'מנוע'];
  L.forEach((s, i) => { if (k < i / 3.5) return; const x = 82 - i * 32; c.fillStyle = '#e3e9ff'; c.beginPath(); c.roundRect((x - 13) * p, 8 * p, 26 * p, 16 * p, 3 * p); c.fill(); c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText(s, x * p, 18.5 * p);
    if (i < 2 && k > (i + .5) / 3.5) { c.fillStyle = '#2f4fd8'; c.fillText('←', (x - 16) * p, 18.5 * p); } });
  if (k > .85) { c.fillStyle = '#f0502a'; c.font = `bold ${8.5 * p}px sans-serif`; c.fillText('לבלב מלאכותי', 50 * p, H - 6 * p); } }
/** drawMeal(c,t,W,H,{k}) — 'רק תזכרו' card (aspect ~2.2): 'היא לא עושה הכול' + 'לפני אוכל · אומרים לה שאוכלים'. */
export function drawMeal(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${9 * p}px sans-serif`; c.fillText('היא לא עושה הכול', 50 * p, 19 * p);
  c.globalAlpha = clamp(k * 1.5); c.fillStyle = '#2f4fd8'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('לפני אוכל · אומרים לה שאוכלים', 50 * p, 34 * p); c.globalAlpha = 1; }
/** drawPhone(c,t,W,H,{k}) — parent's dark lock screen (aspect ~.48): '03:00' + one quiet line 'הסוכר חזר לטווח' sliding in (k). */
export function drawPhone(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#0f1420'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center'; c.fillStyle = '#e8eefc'; c.font = `${30 * p}px sans-serif`; c.fillText('03:00', 50 * p, H * .2);
  if (k > .01) { const y = H * .32 - (1 - ease(k)) * 10 * p; c.globalAlpha = ease(k); c.fillStyle = '#1e2738'; c.beginPath(); c.roundRect(6 * p, y, 88 * p, 22 * p, 5 * p); c.fill(); c.fillStyle = '#8ea6ff'; c.font = `bold ${9 * p}px sans-serif`; c.fillText('הסוכר חזר לטווח', 50 * p, y + 14 * p); c.globalAlpha = 1; } }
