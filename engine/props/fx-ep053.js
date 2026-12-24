// ep053-rubblesnake FX (Media pro 2026-12-24 run 31). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the snake's motors/sensing; red #f0502a = key word only.
// Pairs with kit-ep053.js (buildings/rubble53, robots/snake53, animals/searchDog53). Facts (factcheck 16.12): ONE snake robot; "ולפעמים, גם כלב לא"; no rescued/injured people shown; CTA = photos.
import * as THREE from 'three';
import {VOID53} from './kit-ep053.js';
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
export const VOID = VOID53;

const curves = new WeakMap();
/** voidCurve(rubble) — the tunnel centre line in WORLD space (CatmullRom), from the rubble's userData.path / VOID53 and its transform. Cached per object. */
export function voidCurve(rubble) { if (curves.has(rubble)) return curves.get(rubble); rubble.updateMatrixWorld(true);
  const c = new THREE.CatmullRomCurve3(VOID53.map(p => rubble.localToWorld(V(...p))), false, 'centripetal'); c.arcLengthDivisions = 400; curves.set(rubble, c); return c; }

/** snakeAlong(snake, curve | pts[], u, {t, amp=.045, wave=.55, speed=1.6, lift=0}) — lays robots/snake53 along the path with a travelling side-to-side wave (lateral undulation).
 * u 0..1 = where the HEAD is along the path (arc length). Segments behind the path start continue straight back out of the mouth. The wave amplitude fades to ~30% at the head so the camera stays steady.
 * Also runs motorWave: each joint ring turns deep blue as the wave passes it (motors fire one after another). Returns {head: Vector3, dir: Vector3}. */
export function snakeAlong(snake, path, u, {t = 0, amp = .045, wave = .55, speed = 1.6, lift = 0} = {}) {
  const C = path.getPointAt ? path : new THREE.CatmullRomCurve3(path.map(p => p.isVector3 ? p : V(...p)));
  const len = C.getLength(), Ls = snake.userData.L || .06, n = snake.userData.n || 16, sH = clamp(u) * len;
  const at = s => { if (s >= 0) { const k = Math.min(1, s / len); return {p: C.getPointAt(k), d: C.getTangentAt(k)}; } const d = C.getTangentAt(0); return {p: C.getPointAt(0).add(d.clone().multiplyScalar(s)), d}; };
  const off = (s, i) => { const taper = lerp(.3, 1, clamp(i / 4)); return amp * taper * Math.sin((s / wave) * Math.PI * 2 - t * speed * Math.PI * 2); };
  const pose = (o, s, i) => { const a = at(s), b = at(s + .02), side = V(a.d.z, 0, -a.d.x).normalize(); const sideB = V(b.d.z, 0, -b.d.x).normalize();
    const P = a.p.clone().add(side.multiplyScalar(off(s, i))), Q = b.p.clone().add(sideB.multiplyScalar(off(s + .02, i))); P.y += lift; Q.y += lift;
    if (o.parent) { o.parent.updateMatrixWorld(true); o.position.copy(o.parent.worldToLocal(P.clone())); const q2 = o.parent.worldToLocal(Q.clone()); o.lookAt(o.parent.localToWorld(q2)); } return P; };
  snake.position.set(0, 0, 0); snake.rotation.set(0, 0, 0); snake.updateMatrixWorld(true);
  const head = snake.getObjectByName('head'), hp = pose(head, sH - .035, 0);
  for (let i = 0; i < n; i++) { const s = sH - .035 - (i + 1) * Ls, o = snake.getObjectByName('seg' + i); if (!o) continue; pose(o, s, i + 1);
    const r = snake.getObjectByName('ring' + i); if (r) { r.userData.c0 ??= r.material.color.clone(); const ph = Math.sin((s / wave) * Math.PI * 2 - t * speed * Math.PI * 2 + Math.PI / 2); r.material.color.copy(r.userData.c0).lerp(new THREE.Color(0x2f4fd8), ease(ph)); } }
  const tet = snake.getObjectByName('tether'); if (tet) tet.visible = false;
  snake.userData.tailS = sH - .035 - (n + .5) * Ls; snake.userData.curve = C;
  return {head: hp, dir: at(sH).d};
}

/** tether(scene, {r=.006}) — the snake's cable from its tail back along the path and out of the mouth to `to` (e.g. the reel's cableSpot). .set(snake, to: Vector3) after snakeAlong. */
export function tether(scene, {r = .006} = {}) { const m = mat(0x24262b); let me = null;
  return { set(snake, to) { const C = snake.userData.curve; if (!C) return; const len = C.getLength(), s0 = snake.userData.tailS, pts = [];
    for (let s = s0; s > 0; s -= .25) pts.push(C.getPointAt(Math.max(0, s / len)).add(V(0, -.012, 0)));
    const p0 = C.getPointAt(0), d0 = C.getTangentAt(0); if (s0 <= 0) pts.push(p0.clone().add(d0.clone().multiplyScalar(s0))); pts.push(p0.clone().add(d0.clone().multiplyScalar(-.6)).setY(.02));
    if (to) pts.push(V(lerp(pts[pts.length - 1].x, to.x, .5), .02, lerp(pts[pts.length - 1].z, to.z, .5)), to.clone());
    if (pts.length < 2) return; if (me) { me.geometry.dispose(); scene.remove(me); }
    me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 6), r, 6), m); me.castShadow = true; scene.add(me); } }; }

/** camCone(scene, {len=.7, ang=.45}) — matte light-blue see-through view cone out of the head camera. .set(snake, k). */
export function camCone(scene, {len = .7, ang = .45} = {}) { const g = new THREE.ConeGeometry(Math.tan(ang) * len, len, 28, 1, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2);
  const m = mat(0x8ea6ff, .16, {side: THREE.DoubleSide}), c = new THREE.Mesh(g, m); c.renderOrder = 5; scene.add(c); c.visible = false;
  return { mesh: c, set(snake, k) { c.visible = k > .01; if (!c.visible) return; const cam = snake.getObjectByName('cam'); cam.getWorldPosition(c.position); snake.getObjectByName('head').getWorldQuaternion(c.quaternion);
    c.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)); c.scale.setScalar(.4 + .6 * ease(k)); m.opacity = .16 * clamp(k); } }; }

/** xraySnake(snake, k) — orange shells + head shell fade (yokes, motors and rings stay) — 'בכל חוליה יש מנוע'. */
export function xraySnake(snake, k) { snake.traverse(o => { if (!o.isMesh || !/^(shell\d+|headShell|nose)$/.test(o.name)) return; o.material.transparent = true; o.material.opacity = lerp(1, .18, ease(k)); o.material.depthWrite = k < .5; }); }

/** rescueDress(dressPerson, man, {mood}) — rescue-worker look for a people/mannequin-* (orange coverall, yellow helmet-cap) via people.js dressPerson (no change to people.js). */
export const RESCUE = {skin: 0xc8946c, shirt: 0xe8742a, pants: 0x3a3f49, shoes: 0x2b2b2b, hair: 0x1f1813, hairStyle: 'short', capHat: 0xf2c230};
export function rescueDress(dressPerson, man, preset = {}) { return dressPerson(man, {...RESCUE, ...preset}); }

/** gapMark(scene) — dashed light-blue height bar at the tunnel mouth showing how low the gap is vs. a person/dog (no number). .set(base: Vector3, h, k, face: Vector3). */
export function gapMark(scene) { const g = new THREE.Group(), m = mat(0x8ea6ff, .95); const dash = []; for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.03, .04, .03), m); g.add(d); dash.push(d); }
  const capT = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, .03), m), capB = capT.clone(); g.add(capT, capB); scene.add(g); g.visible = false;
  return { set(base, h, k, face) { g.visible = k > .01; if (!g.visible) return; g.position.copy(base); if (face) { const f = face.clone(); f.y = base.y; g.lookAt(f); } const hh = h * ease(k);
    dash.forEach((d, i) => { d.position.y = (i + .5) / 6 * hh; d.scale.y = Math.max(.01, hh / 6 / .04 * .55); }); capB.position.y = 0; capT.position.y = hh; } }; }

// ---------- operator screen (flat st.screen, aspect 1.6) ----------
/** drawCamView(c,t,W,H,{k=1, found=false, fwd=0}) — what the head camera sees, on the operator's laptop: dark void between two slabs, rebar, dust, lit by the head LEDs; HUD 'מצלמת הנחש' + 'שידור חי'.
 * found=false and k>.6 → light-blue ✓ 'אין אף אחד כאן'. fwd = travel (scrolls the slab seams). No people are ever shown in the view. */
export function drawCamView(c, t, W, H, {k = 1, found = false, fwd = 0} = {}) { const p = W / 100, cx = W * .5, cy = H * .53;
  c.fillStyle = '#07080b'; c.fillRect(0, 0, W, H);
  const lit = c.createRadialGradient(cx, cy, 2 * p, cx, cy, 60 * p); lit.addColorStop(0, '#5d5a54'); lit.addColorStop(.45, '#2c2b28'); lit.addColorStop(1, '#07080b');
  // roof slab (top trapezoid) + floor slab (bottom), converging to a dark hole
  const hole = [cx + 2 * p * Math.sin(t * .7), cy - 1.5 * p, 9 * p, 4.5 * p];
  c.fillStyle = lit; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * .16); c.lineTo(hole[0] + hole[2], hole[1] - hole[3]); c.lineTo(hole[0] - hole[2], hole[1] - hole[3]); c.lineTo(0, H * .3); c.fill();
  c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W, H * .78); c.lineTo(hole[0] + hole[2], hole[1] + hole[3]); c.lineTo(hole[0] - hole[2], hole[1] + hole[3]); c.lineTo(0, H * .86); c.fill();
  c.fillStyle = '#16171a'; c.beginPath(); c.moveTo(0, H * .3); c.lineTo(hole[0] - hole[2], hole[1] - hole[3]); c.lineTo(hole[0] - hole[2], hole[1] + hole[3]); c.lineTo(0, H * .86); c.fill();
  c.fillStyle = '#1d1e21'; c.beginPath(); c.moveTo(W, H * .16); c.lineTo(hole[0] + hole[2], hole[1] - hole[3]); c.lineTo(hole[0] + hole[2], hole[1] + hole[3]); c.lineTo(W, H * .78); c.fill();
  c.fillStyle = '#020203'; c.beginPath(); c.ellipse(hole[0], hole[1], hole[2] * .9, hole[3] * .85, 0, 0, 7); c.fill();
  // slab seams moving toward the camera
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .5 * p; for (let i = 0; i < 4; i++) { const z = ((i / 4 + fwd * .6 + t * .05) % 1), q = z * z;
    c.beginPath(); c.moveTo(lerp(hole[0] - hole[2], 0, q), lerp(hole[1] + hole[3], H * .86 + (H * .14) * q, q)); c.lineTo(lerp(hole[0] + hole[2], W, q), lerp(hole[1] + hole[3], H * .78 + H * .22 * q, q)); c.stroke(); }
  // rebar from the roof
  c.strokeStyle = '#7a4a2e'; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = W * (.18 + i * .16), y = H * (.12 + .05 * (i % 2)); c.lineWidth = (1.1 - i * .1) * p; c.beginPath(); c.moveTo(x, y * .3); c.quadraticCurveTo(x + 4 * p, y + 6 * p, x + (i % 2 ? 9 : -7) * p, y + 14 * p + 2 * p * Math.sin(t + i)); c.stroke(); }
  // dust specks
  c.fillStyle = 'rgba(220,215,205,.35)'; for (let i = 0; i < 40; i++) { const a = i * 2.39 + t * .2, r = (i * 7 % 50) * p; c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55, .5 * p, .5 * p); }
  const vg = c.createRadialGradient(cx, cy, 25 * p, cx, cy, 70 * p); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // HUD
  c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = `700 ${5.2 * p}px Rubik, sans-serif`; c.fillText('מצלמת הנחש', W - 4 * p, 6 * p);
  c.fillStyle = '#f0502a'; c.beginPath(); c.arc(5 * p, 6 * p, 1.4 * p, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.direction = 'rtl'; c.font = `600 ${4.2 * p}px Rubik, sans-serif`; c.fillText('שידור חי', 8 * p, 6.2 * p);
  c.strokeStyle = 'rgba(142,166,255,.7)'; c.lineWidth = .4 * p; const b = 6 * p; for (const [x, y, sx, sy] of [[cx - 14 * p, cy - 9 * p, 1, 1], [cx + 14 * p, cy - 9 * p, -1, 1], [cx - 14 * p, cy + 9 * p, 1, -1], [cx + 14 * p, cy + 9 * p, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * b, y); c.lineTo(x, y); c.lineTo(x, y + sy * b); c.stroke(); }
  const kk = clamp((k - .6) / .3); if (!found && kk > 0) { c.globalAlpha = kk; c.fillStyle = 'rgba(16,20,36,.88)'; c.beginPath(); c.roundRect(W * .2, H * .76, W * .6, H * .17, 3 * p); c.fill();
    c.strokeStyle = '#8ea6ff'; c.lineWidth = .5 * p; c.stroke(); c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(W * .74, H * .845, 3 * p, 0, 7); c.fill();
    c.strokeStyle = '#10142a'; c.lineWidth = .9 * p; c.beginPath(); c.moveTo(W * .74 - 1.5 * p, H * .845); c.lineTo(W * .74 - .3 * p, H * .845 + 1.2 * p); c.lineTo(W * .74 + 1.6 * p, H * .845 - 1.3 * p); c.stroke();
    c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#ffffff'; c.font = `700 ${6 * p}px Rubik, sans-serif`; c.fillText('אין אף אחד כאן', W * .7, H * .85); c.globalAlpha = 1; } }

// ---------- glass-card contents (engine/lib/card.js glassCard draw(c, t, r)) — light text, big, few words ----------
const T = (c, s, x, y, size, col = '#ffffff', w = 700, al = 'center') => { c.direction = 'rtl'; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.font = `${w} ${size}px Rubik, sans-serif`; c.fillText(s, x, y); };
/** drawEmpty(c,t,r,{k}) — title 'המקום ריק' · content: big ✓ + 'ממשיכים הלאה' with an arrow to the next spot (aspect ~1.4). */
export function drawEmpty(c, t, r, {k = 1} = {}) { const p = r.p, cx = r.x + r.w / 2, cy = r.y + r.h * .38;
  c.globalAlpha = ease(k * 2); c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(cx, cy, 11 * p, 0, 7); c.fill(); c.strokeStyle = '#10142a'; c.lineWidth = 3 * p; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 5 * p, cy); c.lineTo(cx - 1 * p, cy + 4.5 * p); c.lineTo(cx + 6 * p, cy - 4.5 * p); c.stroke();
  c.globalAlpha = ease(k * 2 - .6); T(c, 'ממשיכים הלאה', cx + 6 * p, r.y + r.h * .82, 8.5 * p);
  c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.6 * p; const ax = r.x + 12 * p, ay = r.y + r.h * .82; c.beginPath(); c.moveTo(ax + 10 * p, ay); c.lineTo(ax, ay); c.moveTo(ax + 4 * p, ay - 3.5 * p); c.lineTo(ax, ay); c.lineTo(ax + 4 * p, ay + 3.5 * p); c.stroke(); c.globalAlpha = 1; }
/** drawTag(c,t,r,{k}) — title 'רובוט נחש' · 'אוניברסיטת קרנגי מלון' + 'ונצואלה · קיץ 2026' (the reported search after the earthquake). */
export function drawTag(c, t, r, {k = 1} = {}) { const p = r.p, cx = r.x + r.w / 2; c.globalAlpha = ease(k * 2); T(c, 'אוניברסיטת קרנגי מלון', cx, r.y + r.h * .32, 8 * p);
  c.globalAlpha = ease(k * 2 - .5); T(c, 'ונצואלה · קיץ 2026', cx, r.y + r.h * .72, 7 * p, '#8ea6ff', 600); c.globalAlpha = 1; }
/** drawModules(c,t,r,{t}) — title 'מנוע בכל חוליה' · a row of 8 module dots; the active one (deep blue) runs along like a wave + 'אחד אחרי השני'. */
export function drawModules(c, t, r) { const p = r.p, n = 8, y = r.y + r.h * .36; for (let i = 0; i < n; i++) { const x = r.x + r.w * (.9 - i * .8 / (n - 1)), ph = Math.sin(i * .9 - t * 6), on = ease(ph);
    c.fillStyle = on > .5 ? '#2f4fd8' : '#e8742a'; c.beginPath(); c.arc(x, y + Math.sin(i * .9 - t * 6) * 3 * p, 4.2 * p, 0, 7); c.fill(); c.strokeStyle = '#8ea6ff'; c.lineWidth = .8 * p; c.stroke(); }
  T(c, 'אחד אחרי השני', r.x + r.w / 2, r.y + r.h * .8, 7.5 * p); }
/** drawNarrow(c,t,r,{k}) — title 'צר מדי' · three icons: person ✗ · dog ✗ (lighter, 'לפעמים') · snake ✓. k reveals left→right. */
export function drawNarrow(c, t, r, {k = 1} = {}) { const p = r.p, y = r.y + r.h * .42, xs = [.82, .5, .18].map(u => r.x + r.w * u), L = ['אדם', 'כלב · לפעמים', 'נחש'];
  for (let i = 0; i < 3; i++) { const kk = ease(k * 3 - i); if (kk <= 0) continue; c.globalAlpha = kk; const x = xs[i]; c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 1.6 * p; c.lineCap = 'round';
    if (i === 0) { c.beginPath(); c.arc(x, y - 8 * p, 2.6 * p, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y - 5 * p); c.lineTo(x, y + 3 * p); c.moveTo(x - 4 * p, y - 2 * p); c.lineTo(x + 4 * p, y - 2 * p); c.moveTo(x, y + 3 * p); c.lineTo(x - 3 * p, y + 9 * p); c.moveTo(x, y + 3 * p); c.lineTo(x + 3 * p, y + 9 * p); c.stroke(); }
    if (i === 1) { c.beginPath(); c.ellipse(x, y + 1 * p, 6 * p, 2.6 * p, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x + 6.5 * p, y - 2.5 * p, 2.2 * p, 0, 7); c.fill(); c.beginPath(); for (const dx of [-4, -2, 3, 5]) { c.moveTo(x + dx * p, y + 2 * p); c.lineTo(x + dx * p, y + 8 * p); } c.moveTo(x - 6 * p, y); c.lineTo(x - 9 * p, y - 3 * p); c.stroke(); }
    if (i === 2) { c.strokeStyle = '#e8742a'; c.lineWidth = 2.4 * p; c.beginPath(); for (let s = 0; s <= 20; s++) { const xx = x - 9 * p + s * .9 * p, yy = y + 3 * p + Math.sin(s * .6 - t * 5) * 2.2 * p; s ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
    // mark
    const mx = x + 6 * p, my = r.y + r.h * .12; c.lineWidth = 1.4 * p; if (i < 2) { c.strokeStyle = i ? 'rgba(240,80,42,.75)' : '#f0502a'; c.beginPath(); c.moveTo(mx - 2.2 * p, my - 2.2 * p); c.lineTo(mx + 2.2 * p, my + 2.2 * p); c.moveTo(mx + 2.2 * p, my - 2.2 * p); c.lineTo(mx - 2.2 * p, my + 2.2 * p); c.stroke(); }
    else { c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(mx, my, 2.8 * p, 0, 7); c.fill(); c.strokeStyle = '#10142a'; c.beginPath(); c.moveTo(mx - 1.4 * p, my); c.lineTo(mx - .3 * p, my + 1.1 * p); c.lineTo(mx + 1.5 * p, my - 1.2 * p); c.stroke(); }
    T(c, L[i], x, r.y + r.h * .86, 5.4 * p, i === 1 ? '#c9d3ff' : '#ffffff', 600); }
  c.globalAlpha = 1; }
/** drawEyes(c,t,r,{k}) — title 'העיניים של הצוות' · 'במקומות שאי אפשר להגיע' (closing line; not 'replaces rescuers'). */
export function drawEyes(c, t, r, {k = 1} = {}) { const p = r.p; c.globalAlpha = ease(k * 2); T(c, 'במקומות שאי אפשר', r.x + r.w / 2, r.y + r.h * .32, 7.5 * p); T(c, 'להגיע אליהם', r.x + r.w / 2, r.y + r.h * .7, 7.5 * p, '#8ea6ff'); c.globalAlpha = 1; }
