// ep041-fallradar FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = radio waves / dots (signal), deep blue #4f6fe0 = low dots / floor, red #f0502a = fall alert.
// Pairs with kit-ep041.js (nightBath41, radarBox41) + people/mannequin-elder (fx-ep033 elderPose) + pro/smartphone. Radio waves: fx-radar.js waveFan(scene, radarSpot, {mode:'cone', dir, vAngle, range}).
import * as THREE from 'three';
import {elderPose} from './fx-ep033.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;

/** fall(elder, k, {t}) — the fall: k 0 = standing (walk with t if walk>0) → .35 slip (fx-ep033 'slip') → 1 = lying on her back on the floor, feet where she stood.
 * Place the elder's origin at fallSpot − ~1 m toward the camera so her head lands at fallSpot. Returns her head height (m) for the track graph. */
export function fall(elder, k, {t = 0, walk = 0} = {}) { if (k <= 0) { elderPose(elder, walk ? 'walk' : 'slip', walk ? 1 : 0, {t}); elder.rotation.x = 0; elder.position.y = elder.userData.y0 ?? (elder.userData.y0 = elder.position.y); }
  else { elderPose(elder, 'slip', clamp(k / .35)); const y0 = elder.userData.y0 ?? (elder.userData.y0 = elder.position.y); const f = ease((k - .2) / .8); elder.rotation.x = -1.48 * f * f; elder.position.y = y0 + .14 * f; }
  const h = elder.getObjectByName('head'); return h ? h.getWorldPosition(new THREE.Vector3()).y : 0; }

/** bodyCloud(scene, obj, {n, r}) — a radar 'point cloud' made from the person: n dots sampled once from the body's meshes, then follow the body every frame (with a small radar jitter).
 * .set(k, {jitter, tint}) — k = how many dots are visible (0..1), tint by height: high = light blue, low (near the floor) = deep blue. Dots write depth (so depth of field keeps them sharp at the focus). */
export function bodyCloud(scene, obj, {n = 260, r = .013} = {}) { const src = []; obj.updateMatrixWorld(true); obj.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.geometry.attributes.position && o.geometry.attributes.position.count >= 3) src.push(o); });
  // even surface sampling (area-weighted across the body's meshes), done once in each mesh's local space
  const area = m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let A = 0;
    const sc = new THREE.Vector3(); m.getWorldScale(sc); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).multiply(sc); b.fromBufferAttribute(p, i + 1).multiply(sc); c.fromBufferAttribute(p, i + 2).multiply(sc); A += b.sub(a).cross(c.sub(a)).length() / 2; } return A; };
  const areas = src.map(area), tot = areas.reduce((a, b) => a + b, 0) || 1, picks = [];
  src.forEach((m, k) => { const cnt = Math.round(n * areas[k] / tot); if (!cnt) return; const smp = new MeshSurfaceSampler(new THREE.Mesh(m.geometry)).build();
    for (let i = 0; i < cnt && picks.length < n; i++) { const v = new THREE.Vector3(); smp.sample(v); picks.push([m, v]); } });
  n = picks.length;
  const geo = new THREE.SphereGeometry(r, 8, 6), m = new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 1}); m.userData.real = true;
  const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; scene.add(im); const M = new THREE.Matrix4(), v = new THREE.Vector3(), C = new THREE.Color(), hi = new THREE.Color(0x8ea6ff), lo = new THREE.Color(0x4f6fe0);
  return { im, set(k, {t = 0, jitter = .015, fade = 1} = {}) { im.visible = k > .01; if (!im.visible) return; obj.updateMatrixWorld(true); const show = Math.floor(n * clamp(k)); m.opacity = clamp(fade);
    picks.forEach(([mesh, lp], i) => { v.copy(lp).applyMatrix4(mesh.matrixWorld);
      v.x += jitter * Math.sin(t * 11 + i * 1.7); v.y += jitter * Math.sin(t * 9 + i * 2.3); v.z += jitter * Math.cos(t * 10 + i);
      M.makeTranslation(v.x, v.y, v.z); if (i >= show) M.makeScale(0, 0, 0); im.setMatrixAt(i, M); C.copy(lo).lerp(hi, clamp(v.y / 1.2)); im.setColorAt(i, C); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }; }

/** steam(scene, box3 {min,max}, {n}) — soft matte steam puffs rising in the shower (billboards, white, low opacity). .update(t, k, camera) — k = density 0..1. */
export function steam(scene, area, {n = 40} = {}) { const tx = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, depthWrite: false, opacity: .5}); m.userData.real = true; const ps = [];
  for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); p.userData.s = [((i * 37) % 100) / 100, ((i * 61) % 100) / 100, ((i * 13) % 100) / 100]; scene.add(p); ps.push(p); }
  return { update(t, k, cam) { const a = area.min, b = area.max; ps.forEach((p, i) => { const [u, v, w] = p.userData.s; const life = (t * .12 + w) % 1;
    p.position.set(lerp(a.x, b.x, u) + .1 * Math.sin(t + i), lerp(a.y, b.y, life), lerp(a.z, b.z, v)); const s = .35 + .5 * life; p.scale.set(s, s, 1); p.visible = k > .01;
    if (cam) p.quaternion.copy(cam.quaternion); }); m.opacity = .45 * clamp(k); } }; }

/** drawTrack(c, t, W, H, {u, fallAt, label}) — floating graph 'גובה הגוף' over time: the line runs at standing height, then drops to the floor at fallAt (0..1 of the width) → red 'נפילה!' tag.
 * u = how much of the graph is drawn (0..1). */
export function drawTrack(c, t, W, H, {u = 1, fallAt = .65} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, x0 = 8 * p, x1 = W - 6 * p, yT = 30 * p, yB = H - 12 * p;
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('גובה הגוף', W - 5 * p, 11 * p);
  c.fillStyle = '#4f6fe0'; c.fillRect(x0, yB, x1 - x0, .8 * p); c.font = `${4.4 * p}px sans-serif`; c.fillStyle = '#6b7078'; c.fillText('רצפה', W - 5 * p, yB + 6 * p);
  const Y = x => { const f = (x - x0) / (x1 - x0); if (f < fallAt) return yT + 2 * p * Math.sin(f * 40); const d = clamp((f - fallAt) / .05); return lerp(yT, yB - 3 * p, ease(d)); };
  const xe = x0 + (x1 - x0) * clamp(u); c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.6 * p; c.beginPath(); for (let x = x0; x <= xe; x += p) x === x0 ? c.moveTo(x, Y(x)) : c.lineTo(x, Y(x)); c.stroke();
  c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(xe, Y(xe), 2.2 * p, 0, 7); c.fill();
  if (u > fallAt + .06) { const k = clamp((u - fallAt - .06) / .06); c.globalAlpha = k; const xf = x0 + (x1 - x0) * (fallAt + .03); c.fillStyle = '#f0502a'; c.beginPath(); c.roundRect(xf - 2 * p, yT + 12 * p, 30 * p, 11 * p, 3 * p); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `bold ${6 * p}px sans-serif`; c.fillText('נפילה!', xf + 13 * p, yT + 20 * p); c.globalAlpha = 1; } }

/** drawAlert(c, t, W, H, {k}) — phone lock screen (aspect ~.48) with one alert card: 'זוהתה נפילה' · 'חדר הרחצה' + time, and two buttons 'להתקשר' / 'ראיתי'. k = card slide-in 0..1. */
export function drawAlert(c, t, W, H, {k = 1, time = '02:14'} = {}) { const p = W / 100; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2340'); g.addColorStop(1, '#0d1224'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e9ecf4'; c.textAlign = 'center'; c.font = `300 ${24 * p}px sans-serif`; c.fillText(time, W / 2, 34 * p);
  const y = lerp(-40 * p, 52 * p, ease(k)); c.globalAlpha = clamp(k * 1.5); c.fillStyle = '#f4f2ee'; c.beginPath(); c.roundRect(5 * p, y, 90 * p, 46 * p, 6 * p); c.fill();
  c.fillStyle = '#f0502a'; c.beginPath(); c.arc(84 * p, y + 11 * p, 5 * p, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('!', 84 * p, y + 13.5 * p);
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('זוהתה נפילה', 76 * p, y + 14 * p);
  c.font = `${6 * p}px sans-serif`; c.fillStyle = '#4a4f57'; c.fillText('סבתא · חדר הרחצה', 90 * p, y + 25 * p);
  c.textAlign = 'center'; c.fillStyle = '#4f6fe0'; c.beginPath(); c.roundRect(52 * p, y + 31 * p, 38 * p, 11 * p, 5 * p); c.fill(); c.fillStyle = '#fff'; c.font = `bold ${6 * p}px sans-serif`; c.fillText('להתקשר', 71 * p, y + 38.5 * p);
  c.fillStyle = '#dfe3ea'; c.beginPath(); c.roundRect(10 * p, y + 31 * p, 38 * p, 11 * p, 5 * p); c.fill(); c.fillStyle = '#1b1e24'; c.fillText('ראיתי', 29 * p, y + 38.5 * p); c.globalAlpha = 1; }

/** drawPower(c, t, W, H, {k}) — two bars: 'וויי פיי' (tall) vs 'הרדאר' (short) = 'weaker than Wi-Fi'. k grows the bars. (Illustrative, no numbers.) */
export function drawPower(c, t, W, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, base = H - 16 * p;
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('עוצמת השידור', W / 2, 11 * p);
  [[70, .85, '#9aa1a8', 'וויי פיי'], [30, .28, '#8ea6ff', 'הרדאר']].forEach(([x, h, col, lab]) => { const bh = (base - 20 * p) * h * ease(k); c.fillStyle = col; c.beginPath(); c.roundRect((x - 11) * p, base - bh, 22 * p, bh, 3 * p); c.fill();
    c.fillStyle = '#1b1e24'; c.font = `bold ${6 * p}px sans-serif`; c.fillText(lab, x * p, base + 9 * p); }); }

/** drawPrivacy(c, t, W, H, {k}) — split card: left a crossed-out camera icon, right a little dot-figure. 'אין תמונה. רק נקודות.' */
export function drawPrivacy(c, t, W, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100; c.globalAlpha = clamp(k);
  c.strokeStyle = '#1b1e24'; c.lineWidth = 2 * p; c.beginPath(); c.roundRect(10 * p, 18 * p, 30 * p, 20 * p, 3 * p); c.stroke(); c.beginPath(); c.arc(25 * p, 28 * p, 6 * p, 0, 7); c.stroke();
  c.strokeStyle = '#f0502a'; c.lineWidth = 2.6 * p; c.beginPath(); c.moveTo(7 * p, 42 * p); c.lineTo(43 * p, 14 * p); c.stroke();
  const fig = [[0, -12], [0, -7], [-3, -3], [3, -3], [0, -2], [0, 3], [-2, 8], [2, 8], [-2, 13], [2, 13], [-5, -6], [5, -6], [-6, -1], [6, -1], [0, -16]];
  c.fillStyle = '#8ea6ff'; fig.forEach(([x, y], i) => { c.beginPath(); c.arc((75 + x) * p, (30 + y) * p, 1.6 * p, 0, 7); c.fill(); });
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('אין תמונה. רק נקודות.', W / 2, H - 8 * p); c.globalAlpha = 1; }

/** shellFade(box, k) — radarBox41 x-ray: fades 'shell' + 'faceplate' to see the antenna patches + chip. */
export function shellFade(box, k) { for (const n of ['shell', 'faceplate', 'groove']) { const o = box.getObjectByName(n); if (!o) continue; if (!o.userData.m0) { o.userData.m0 = o.material; o.material = o.material.clone(); o.material.transparent = true; }
  o.material.opacity = 1 - .88 * ease(k); o.material.depthWrite = k < .5; } }
