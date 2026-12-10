// ep044-humanwash FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = sensing (pulse, AI), deep blue #4f6fe0 = water / force, red #f0502a = stressed.
// Pairs with kit-ep044.js (expoStage44, washPod44, retroBath44) + people/mannequin-sit. Call from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .25, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const W = (o, n) => o.getObjectByName(n).getWorldPosition(new THREE.Vector3());

/** canopy(pod, k) — k 0 closed → 1 open (lifts back on its hinge). */
export function canopy(pod, k) { const c = pod.getObjectByName('canopy'); if (c) c.rotation.x = -1.15 * ease(k); }

/** water(scene, pod) — warm water inside the clear tub: .set(k) k 0 empty → 1 = half full (to 'waterTop'), surface + volume follow the tub's curve; .wave(t) small ripples. Deep blue tint, see-through. */
export function water(scene, pod) { pod.updateMatrixWorld(true); const yb = W(pod, 'waterBase').y - .04, yc = W(pod, 'waterTop').y, c = W(pod, 'waterTop');
  const vol = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x4f6fe0, .28)), top = new THREE.Mesh(new THREE.CircleGeometry(1, 48), mat(0x8ea6ff, .35));
  top.rotation.x = -Math.PI / 2; scene.add(vol, top); vol.renderOrder = top.renderOrder = 3;
  return { set(k, t = 0) { const lv = lerp(yb + .005, yc - .01, ease(k)), u = clamp((yc - lv) / (yc - (yb - .0))), r = Math.sqrt(Math.max(0, 1 - u * u)); vol.visible = top.visible = k > .01;
    vol.position.set(c.x, lv, c.z); vol.scale.set(.58 * r, Math.max(.001, lv - yb + .02), .78 * r); top.position.set(c.x, lv + .002 * Math.sin(t * 6), c.z); top.scale.set(.58 * r, .78 * r, 1); } }; }

/** bubbles(scene, pod, {n}) — tiny matte white bubbles rising from the bubble ring up to the water level. .set(k, t, level y). */
export function bubbles(scene, pod, {n = 220} = {}) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.006, 8, 6), mat(0xf4f8ff, .85), n); im.frustumCulled = false; scene.add(im); const M = new THREE.Matrix4(), o = W(pod, 'bubbleSpot');
  return { set(k, t, top) { im.visible = k > .01; for (let i = 0; i < n; i++) { const a = i * 2.399, r = .1 + .25 * ((i * 37) % 100) / 100, u = (t * .5 + (i * 61 % 100) / 100) % 1, y = lerp(o.y, top, u);
      const s = i / n < k ? (.6 + .8 * ((i * 13) % 10) / 10) : 0; M.makeScale(s, s, s).setPosition(o.x + Math.cos(a) * r * 1.0 + .01 * Math.sin(t * 5 + i), y, o.z + Math.sin(a) * r * 1.3); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; } }; }

/** jets(scene, pod) — 8 short matte water streams from the jets toward the body (deep blue streaks with moving dashes). .set(k, t). */
export function jets(scene, pod) { pod.updateMatrixWorld(true); const g = new THREE.Group(); scene.add(g); const m = mat(0x8ea6ff, .7), arr = [];
  for (let i = 0; i < 8; i++) { const p = W(pod, 'jet' + i), d = W(pod, 'eyeSpot').setY(p.y + .05).sub(p).normalize(); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .06, 6), m); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(s); arr.push([s, p, d, k]); } }
  return { set(k, t) { g.visible = k > .01; m.opacity = .7 * clamp(k); arr.forEach(([s, p, d, j]) => { const u = (t * 2.2 + j / 4) % 1; s.position.copy(p).addScaledVector(d, .03 + u * .25); }); } }; }

/** dryAir(scene, pod) — the drying stage: wavy light-blue air lines falling from the canopy vents. .set(k, t). */
export function dryAir(scene, pod) { const g = new THREE.Group(); scene.add(g); const m = mat(0xdfe8f5, .8), ls = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.04, .003, 4, 20, Math.PI), m); g.add(l); ls.push([l, i, j]); }
  return { set(k, t) { g.visible = k > .01; m.opacity = .8 * clamp(k); ls.forEach(([l, i, j]) => { const p = W(pod, 'vent' + i), u = (t * .8 + j / 3) % 1; l.position.set(p.x + .02 * Math.sin(t * 4 + j), p.y - .08 - u * .5, p.z + .04); l.rotation.set(0, 0, u * 6); }); } }; }

/** drawPulse(c, t, W, H, {bpm, k}) — 'דופק' card: a scrolling heartbeat line (light blue) + a heart icon + bpm (shown as a number only if you pass show:true; default no number). */
export function drawPulse(c, t, Wd, H, {bpm = 72, k = 1, show = false} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100; c.globalAlpha = clamp(k);
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('דופק', 94 * p, 13 * p);
  c.fillStyle = '#f0502a'; const hx = 12 * p, hy = 10 * p, hs = 3.2 * p * (1 + .12 * Math.max(0, Math.sin(t * bpm / 60 * Math.PI * 2))); c.beginPath(); c.arc(hx - hs * .5, hy, hs * .6, 0, 7); c.arc(hx + hs * .5, hy, hs * .6, 0, 7); c.moveTo(hx - hs * 1.1, hy + hs * .2); c.lineTo(hx, hy + hs * 1.5); c.lineTo(hx + hs * 1.1, hy + hs * .2); c.fill();
  c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.4 * p; c.beginPath(); const per = 60 / bpm; for (let x = 0; x <= 100; x += .5) { const tt = t - (100 - x) / 100 * 2.5, ph = (tt % per) / per; let y = 0; if (ph < .08) y = -Math.sin(ph / .08 * Math.PI) * 14; else if (ph < .12) y = 6 * Math.sin((ph - .08) / .04 * Math.PI);
    const Y = H * .62 + y * p; x ? c.lineTo(x * p, Y) : c.moveTo(0, Y); } c.stroke();
  if (show) { c.textAlign = 'left'; c.direction = 'ltr'; c.font = `bold ${9 * p}px sans-serif`; c.fillStyle = '#1b1e24'; c.fillText(String(bpm), 6 * p, H - 6 * p); } c.globalAlpha = 1; }

/** drawMood(c, t, W, H, {v, k}) — AI stress meter: arc from 'רגוע' (light blue, left) to 'לחוץ' (red, right) with a needle at v (0 calm → 1 stressed). */
export function drawMood(c, t, Wd, H, {v = .7, k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100, cx = Wd / 2, cy = H * .78, r = 34 * p;
  c.lineWidth = 6 * p; [[Math.PI, Math.PI * 1.5, '#8ea6ff'], [Math.PI * 1.5, Math.PI * 2, '#f0502a']].forEach(([a, b, col]) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, r, a, b); c.stroke(); });
  const a = Math.PI + Math.PI * clamp(v); c.strokeStyle = '#1b1e24'; c.lineWidth = 2 * p; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); c.stroke(); c.fillStyle = '#1b1e24'; c.beginPath(); c.arc(cx, cy, 2.5 * p, 0, 7); c.fill();
  c.direction = 'rtl'; c.textAlign = 'center'; c.font = `bold ${6 * p}px sans-serif`; c.fillText('רגוע', cx - r, cy + 9 * p); c.fillText('לחוץ', cx + r, cy + 9 * p); c.font = `bold ${7 * p}px sans-serif`; c.fillText('בינה מלאכותית', cx, 12 * p); }

/** drawCalm(c, t, W, H) — calming image for the inner screen: slow sea + hills at dusk (soft gradients, moving waves). */
export function drawCalm(c, t, Wd, H) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fb4d8'); g.addColorStop(.55, '#e8d8c8'); g.addColorStop(1, '#5d7fa8'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
  c.fillStyle = '#f4e2c8'; c.beginPath(); c.arc(Wd * .7, H * .45, H * .09, 0, 7); c.fill(); c.fillStyle = '#7d8fa8'; c.beginPath(); c.moveTo(0, H * .55); c.quadraticCurveTo(Wd * .3, H * .4, Wd * .55, H * .55); c.lineTo(Wd, H * .52); c.lineTo(Wd, H); c.lineTo(0, H); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = H / 120; for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 0; x <= Wd; x += 8) { const y = H * (.66 + i * .07) + Math.sin(x / 40 + t * .8 + i) * H * .01; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }

/** drawTimer(c, t, W, H, {k}) — '~15 דקות' wash → dry ring (two arcs: deep blue wash, light blue dry), caption 'לפי החברה'. */
export function drawTimer(c, t, Wd, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100, cx = Wd / 2, cy = H * .45, r = Math.min(Wd, H) * .28;
  c.lineWidth = 5 * p; c.strokeStyle = '#dfe3ea'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); const e = ease(k) * Math.PI * 2, a0 = -Math.PI / 2;
  c.strokeStyle = '#4f6fe0'; c.beginPath(); c.arc(cx, cy, r, a0, a0 + Math.min(e, Math.PI * 1.3)); c.stroke(); if (e > Math.PI * 1.3) { c.strokeStyle = '#8ea6ff'; c.beginPath(); c.arc(cx, cy, r, a0 + Math.PI * 1.3, a0 + e); c.stroke(); }
  c.fillStyle = '#1b1e24'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = `bold ${10 * p}px sans-serif`; c.fillText('רבע שעה', cx, cy + 3 * p); c.font = `${5 * p}px sans-serif`; c.fillStyle = '#6b7078'; c.fillText('בערך, לפי החברה', cx, H - 6 * p);
  c.font = `bold ${5 * p}px sans-serif`; c.fillStyle = '#4f6fe0'; c.fillText('רחצה', cx - r - 4 * p, cy - r); c.fillStyle = '#8ea6ff'; c.fillText('ייבוש', cx + r + 4 * p, cy + r); }

/** drawSign(c, t, W, H, {line1, line2}) — the big stage sign (default 'אקספו 2025' / 'אוסקה, יפן'). */
export function drawSign(c, t, Wd, H, {line1 = 'אקספו 2025', line2 = 'אוסקה, יפן'} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const p = Wd / 100; c.fillStyle = '#8ea6ff'; c.fillRect(0, H - 3 * p, Wd, 3 * p);
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${14 * p}px sans-serif`; c.fillText(line1, Wd / 2, H * .5); c.font = `${6 * p}px sans-serif`; c.fillStyle = '#4a4f57'; c.fillText(line2, Wd / 2, H * .78); }
