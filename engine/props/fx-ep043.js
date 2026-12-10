// ep043-paro FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = sensing (touch, sound in), deep blue #4f6fe0 = motors / the robot's reply, red #f0502a = 'no' marks.
// Pairs with kit-ep043.js (careLounge43, sealBot43, plushSeal43) + people/kidArm39 (×1.45 = adult hand) + seated mannequins. Call from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;

/** sealPose(seal, t, {wag, eyes, look, nod, flap}) — wag 0..1 tail up/down · eyes 0 = closed → 1 = open (lids) · look = head turn (rad, + = its left) · nod = head lift (rad) · flap 0..1 front flippers.
 * Works for sealBot43 and plushSeal43 (the plush only moves when you say so — keep it still for the comparison). */
export function sealPose(seal, t, {wag = 0, eyes = 1, look = 0, nod = 0, flap = 0} = {}) { const N = n => seal.getObjectByName(n);
  const tl = N('tail'); if (tl) tl.rotation.x = -.35 * wag * (.5 + .5 * Math.sin(t * 7));
  for (const k of ['L', 'R']) { const l = N('lid' + k); if (l) { l.scale.y = lerp(1, .15, ease(eyes)); l.visible = eyes < .95; } const f = N('flipF' + k); if (f) f.rotation.z = (k === 'L' ? 1 : -1) * .4 * flap * Math.sin(t * 6); }
  const h = N('head'); if (h) { h.rotation.y = look; h.rotation.x = -nod; } }

/** furFade(seal, k) — x-ray: fades the fur (k 1 = see-through .12) so touch sensors, mics and motors show. */
export function furFade(seal, k) { seal.traverse(o => { if (!o.isMesh || !o.material || !o.material.transparent || !/Fur|muzzle|flipper|tail[LR]/.test(o.name)) return; if (!o.userData.own) { o.material = o.material.clone(); o.userData.own = 1; }
  o.material.opacity = 1 - .88 * ease(k); o.material.depthWrite = k < .5; });
  seal.traverse(o => { if (/^(touch|mic)\d/.test(o.name) || o.name === 'insides') o.visible = k > .3; }); }   // sensors sit just under the fur: shown only in the x-ray

/** touchLight(seal, zones, k) — lights the sensors in the given zones (['head','back',...]) light blue, others dim grey (k = amount). Call each frame with the zone the hand is on. */
export function touchLight(seal, zones = [], k = 1) { for (let i = 0; i < 12; i++) { const s = seal.getObjectByName('touch' + i); if (!s) continue; if (!s.userData.own) { s.material = s.material.clone(); s.userData.own = 1; }
  const on = zones.includes(s.userData.zone); s.material.color.setHex(on ? 0x8ea6ff : 0x8a8f96); s.scale.setScalar(on ? 1 + .25 * clamp(k) : 1); } }

/** stroke(arm, seal, u, {lift, side}) — moves a hand (kidArm39 scaled ×1.45, open palm) along the seal's back from the head to the tail, the arm coming in from the side (side ±1): u 0..1 along the stroke. Returns the zone under the hand. */
export function stroke(arm, seal, u, {lift = .045, side: side0 = 1} = {}) { seal.updateMatrixWorld(true); const a = seal.getObjectByName('headTop').getWorldPosition(new THREE.Vector3()), b = seal.getObjectByName('backSpot').getWorldPosition(new THREE.Vector3());
  const tail = b.clone().add(b.clone().sub(a).multiplyScalar(.6)); const p = u < .5 ? a.clone().lerp(b, u / .5) : b.clone().lerp(tail, (u - .5) / .5); p.y += lift + .01 * Math.sin(u * Math.PI);
  const dir = tail.clone().sub(a).setY(0).normalize(), side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).multiplyScalar(side0);
  arm.position.copy(p).addScaledVector(side, .3).add(new THREE.Vector3(0, .1, 0)); arm.lookAt(p.x, p.y - .02, p.z); arm.updateMatrixWorld(true);
  const tip = arm.getObjectByName('palm'); if (tip) { const q = tip.getWorldPosition(new THREE.Vector3()); arm.position.add(p.clone().sub(q)); }
  return u < .3 ? 'head' : u < .75 ? 'back' : 'tail'; }

/** soundRings(scene) — 3 matte deep-blue rings expanding from the seal's mouth (the baby-seal sounds). .set(origin V3, dirY rot, t, k). */
export function soundRings(scene) { const g = new THREE.Group(); scene.add(g); const rs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .006, 6, 40, Math.PI * .7), mat(0x4f6fe0, .9)); g.add(m); return m; });
  return { set(o, ry, t, k) { g.visible = k > .01; g.position.copy(o); g.rotation.set(0, ry, 0); rs.forEach((m, i) => { const u = (t * .9 + i / 3) % 1, r = .05 + .22 * u; m.scale.setScalar(r); m.rotation.set(0, Math.PI / 2, -Math.PI * .35); m.position.z = 0; m.material.opacity = .9 * (1 - u) * clamp(k); }); } }; }

/** drawStudy(c, t, W, H, {k, part}) — the Australian study as two small bar groups (illustrative heights, no numbers):
 * part 'mood' = 'מצב רוח': usual care · plush · robot (plush + robot both above usual care) · part 'engage' = 'דיבור ומבט': robot clearly higher than the plush. k grows the bars. */
export function drawStudy(c, t, W, H, {k = 1, part = 'engage'} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, base = H - 20 * p, top = 22 * p;
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText(part === 'mood' ? 'עזרו למצב הרוח' : 'דיברו והסתכלו עליה', W / 2, 13 * p);
  const v = part === 'mood' ? [.35, .62, .7] : [.3, .42, .85], lab = ['טיפול רגיל', 'בובה', 'רובוט'], col = ['#9aa1a8', '#c9bfae', '#4f6fe0'];
  [80, 50, 20].forEach((x, i) => { const bh = (base - top) * v[i] * ease(k); c.fillStyle = col[i]; c.beginPath(); c.roundRect((x - 11) * p, base - bh, 22 * p, bh, 3 * p); c.fill();
    c.fillStyle = '#1b1e24'; c.font = `bold ${4.8 * p}px sans-serif`; c.fillText(lab[i], x * p, base + 8 * p); });
  c.fillStyle = '#6b7078'; c.font = `${4.2 * p}px sans-serif`; c.fillText('אוסטרליה · יותר מ-400 אנשים עם דמנציה', W / 2, H - 3 * p); }

/** drawDevice(c, t, W, H, {k}) — a 'registered medical device' card: ✚ icon + 'מכשיר רפואי' + 'ארצות הברית' (no class number on screen unless the script says it). */
export function drawDevice(c, t, W, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100; c.globalAlpha = clamp(k);
  c.fillStyle = '#4f6fe0'; c.beginPath(); c.roundRect(8 * p, H / 2 - 16 * p, 32 * p, 32 * p, 6 * p); c.fill(); c.fillStyle = '#fff'; c.fillRect(21 * p, H / 2 - 10 * p, 6 * p, 20 * p); c.fillRect(14 * p, H / 2 - 3 * p, 20 * p, 6 * p);
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${10 * p}px sans-serif`; c.fillText('מכשיר רפואי', 94 * p, H / 2 - 1 * p); c.font = `${6.5 * p}px sans-serif`; c.fillStyle = '#4a4f57'; c.fillText('רשום בארצות הברית', 94 * p, H / 2 + 11 * p); c.globalAlpha = 1; }

/** drawNoNo(c, t, W, H, {k}) — three crossed icons: food bowl · mess · bite = 'בלי אוכל, בלי לכלוך, ובלי נשיכות' (k reveals one by one 0..3). */
export function drawNoNo(c, t, W, H, {k = 3} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, cy = H * .45, r = 12 * p;
  const icons = [(x) => { c.fillStyle = '#6b7078'; c.beginPath(); c.ellipse(x, cy + 3 * p, r * .8, r * .35, 0, 0, Math.PI); c.fill(); c.fillRect(x - r * .8, cy, r * 1.6, 2 * p); c.fillStyle = '#b07a4a'; c.beginPath(); c.arc(x - 3 * p, cy - 1 * p, 2.4 * p, 0, 7); c.arc(x + 3 * p, cy - 1.5 * p, 2.2 * p, 0, 7); c.fill(); },
    (x) => { c.fillStyle = '#8a6a46'; [[-5, 4, 4], [3, 2, 5], [6, 7, 3], [-2, -4, 3]].forEach(([dx, dy, rr]) => { c.beginPath(); c.arc(x + dx * p, cy + dy * p, rr * p, 0, 7); c.fill(); }); },
    (x) => { c.fillStyle = '#6b7078'; c.beginPath(); c.arc(x, cy, r * .75, Math.PI * .15, Math.PI * .85, true); c.fill(); c.fillStyle = '#f4f2ee'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 7 * p + i * 3.5 * p, cy + 2 * p); c.lineTo(x - 5.25 * p + i * 3.5 * p, cy + 6 * p); c.lineTo(x - 3.5 * p + i * 3.5 * p, cy + 2 * p); c.fill(); } }];
  const lab = ['בלי אוכל', 'בלי לכלוך', 'בלי נשיכות'];
  [80, 50, 20].forEach((x, i) => { const a = clamp(k - i); if (a <= 0) return; c.globalAlpha = a; icons[i](x * p); c.strokeStyle = '#f0502a'; c.lineWidth = 2.2 * p; c.beginPath(); c.arc(x * p, cy, r, 0, 7); c.moveTo(x * p - r * .7, cy - r * .7); c.lineTo(x * p + r * .7, cy + r * .7); c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${5.6 * p}px sans-serif`; c.fillText(lab[i], x * p, H - 8 * p); }); c.globalAlpha = 1; }
