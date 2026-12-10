// ep046-qtrobot FX (Media pro 2026-12-10 run 26). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the robot / calm / connection, red #f0502a = the one key cue, greys elsewhere.
// Pairs with kit-ep046.js (therapyRoom46, homeNook46, screenBuddy46) + people/mannequin-child (childSit), mannequin-childKneel, mannequin-sit. Respectful: no "cure" visuals, no numbers the study didn't give.
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S = (o, n) => o.getObjectByName(n).getWorldPosition(new THREE.Vector3());

/** childSit(kid, seat V3, ry) — seats people/mannequin-child on a seat point (therapyRoom46 childSpot world), facing ry (π = toward −z). Hands rest on the knees. Call once (or every frame before handFlap). */
export function childSit(kid, seat, ry = Math.PI) { const J = n => kid.getObjectByName(n); kid.rotation.set(0, ry, 0);
  for (const s of ['L', 'R']) { J('hip' + s).rotation.set(-1.5, 0, (s === 'L' ? 1 : -1) * .06); J('knee' + s).rotation.set(1.45, 0, 0); J('shoulder' + s).rotation.set(-.35, 0, (s === 'L' ? 1 : -1) * .1); J('elbow' + s).rotation.set(-.7, 0, 0); }
  J('torso').rotation.set(.05, 0, 0); J('head').rotation.set(0, 0, 0); kid.updateMatrixWorld(true);
  const p = J('pelvis').getWorldPosition(new THREE.Vector3()), o = kid.position.clone(); kid.position.set(seat.x + o.x - p.x, seat.y + o.y - p.y + .05, seat.z + o.z - p.z); kid.position.addScaledVector(V(Math.sin(ry), 0, Math.cos(ry)), -.08); kid.updateMatrixWorld(true); }

/** handFlap(kid, t, amp) — repetitive hand-flapping (forearms up, quick small wrist-level flaps). amp 0 = still, 1 = full. Use it gently, at a distance; it shows "repetitive movements", nothing more. */
export function handFlap(kid, t, amp = 1) { const J = n => kid.getObjectByName(n); const a = clamp(amp), w = Math.sin(t * 15);
  for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; J('shoulder' + s).rotation.set(lerp(-.35, -.55, a), 0, sg * (.1 + .25 * a + .1 * a * w)); J('elbow' + s).rotation.set(lerp(-.7, -1.9, a), sg * .3 * a * w, 0); } }

/** lookAt(kid, target V3, k) — turns the child's head toward a world point (k blends from straight ahead). */
export function childLook(kid, target, k = 1) { const h = kid.getObjectByName('head'); h.rotation.set(0, 0, 0); kid.updateMatrixWorld(true); const hp = h.getWorldPosition(new THREE.Vector3());
  const d = h.parent.worldToLocal(target.clone()).sub(h.parent.worldToLocal(hp.clone())); h.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)) * k, Math.atan2(d.x, d.z) * k, 0); }

/** botPose(bot, {t, wave, armsUp, hug, yaw, nod, talk}) — screenBuddy46 body language. wave 0..1 = right arm waves; armsUp 0..1 = both arms raised (cheer / "big"); hug 0..1 = arms forward-open (invite);
 * yaw (rad) turns the head, nod 0..1 = small "yes" nods, talk 0..1 = tiny bob while speaking. */
export function botPose(bot, {t = 0, wave = 0, armsUp = 0, hug = 0, yaw = 0, nod = 0, talk = 0} = {}) { const J = n => bot.getObjectByName(n);
  for (const [s, sg] of [['L', 1], ['R', -1]]) { const w = s === 'R' ? wave : 0; J('shoulder' + s).rotation.set(-armsUp * 2.6 - hug * 1.2 - w * .4, 0, sg * (.12 + .25 * armsUp + .5 * hug + w * 2.2));
    J('elbow' + s).rotation.set(-hug * .6 - w * (1.0 + .45 * Math.sin(t * 9)), 0, 0); }
  J('neck').rotation.set(nod * .12 * Math.sin(t * 7) + talk * .03 * Math.sin(t * 11), yaw, 0); }

/** dash(scene, {color, r, gap}) — a dashed line made of small matte capsules (reads at 1080 px, unlike 1-px GL lines). .set(a, b, k) draws from a toward b (k = how far), .hide(). */
export function dash(scene, {color = 0x8ea6ff, r = .006, len = .05, gap = .035, n = 80} = {}) { const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(r, len, 3, 8), mat(color), n); im.frustumCulled = false; im.castShadow = false; scene.add(im);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0);
  return { set(a, b, k = 1) { const d = b.clone().sub(a), L = d.length() * clamp(k), dir = d.clone().normalize(); Q.setFromUnitVectors(up, dir); const step = len + gap + 2 * r; let i = 0;
      for (let s = 0; s + len <= L && i < n; s += step, i++) { M.compose(a.clone().addScaledVector(dir, s + len / 2 + r), Q, V(1, 1, 1)); im.setMatrixAt(i, M); }
      for (; i < n; i++) { M.makeScale(0, 0, 0); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; im.visible = k > .01; }, hide() { im.visible = false; }, mesh: im }; }

/** triangle(scene) — therapist ↔ robot ↔ child: three dashed sides + a small light-blue disc at each corner. .set(A, B, C, k) (k grows the sides in order). */
export function triangle(scene, opts = {}) { const L = [dash(scene, opts), dash(scene, opts), dash(scene, opts)]; const dots = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 16, 12), mat(0x8ea6ff)); scene.add(m); return m; });
  return { set(A, B, C, k = 1) { const P = [A, B, C]; for (let i = 0; i < 3; i++) { L[i].set(P[i], P[(i + 1) % 3], clamp(k * 3 - i)); dots[i].position.copy(P[i]); dots[i].visible = k > i / 3; } } }; }

/** steadyRing(scene) — a calm light-blue ring that breathes slowly around a point ('predictable'). .set(pos, k, t). */
export function steadyRing(scene, {r = .26} = {}) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .006, 8, 64), mat(0x8ea6ff, .9)); scene.add(m);
  return { set(p, k = 1, t = 0, face = null) { m.visible = k > .01; m.position.copy(p); m.scale.setScalar(lerp(.8, 1, ease(k)) * (1 + .02 * Math.sin(t * 2))); if (face) m.lookAt(face); m.material.opacity = .9 * clamp(k); }, mesh: m }; }

/** drawFace(c, t, W, H, {emo, blink, talk, light}) — the robot's screen face: two rounded eyes + one mouth line. emo 'smile' | 'sad' | 'neutral' | 'wow'. Simple on purpose ("a smile is a smile").
 * light = true → light card version (for the wall emotion cards 'card0..5'). */
export function drawFace(c, t, Wd, H, {emo = 'smile', blink = true, talk = 0, light = false} = {}) { const s = Math.min(Wd, H) / 100; c.fillStyle = light ? '#f6f3ec' : '#16202b'; c.fillRect(0, 0, Wd, H);
  const fg = light ? '#2a2f36' : '#e8eefc', cx = Wd / 2, cy = H / 2, bl = blink && (t % 3.6) > 3.45 ? .12 : 1; c.fillStyle = fg;
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 20 * s, cy - 8 * s, 7 * s, 10 * s * bl * (emo === 'wow' ? 1.25 : 1), 0, 0, 7); c.fill(); }
  if (emo === 'sad') { c.strokeStyle = fg; c.lineWidth = 3 * s; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 12 * s, cy - 22 * s); c.lineTo(cx + sx * 28 * s, cy - 26 * s + sx * 0); c.stroke(); } }
  c.strokeStyle = fg; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.beginPath(); const my = cy + 18 * s, mo = talk * (2 + 3 * Math.abs(Math.sin(t * 12)));
  if (emo === 'smile') c.arc(cx, my - 10 * s, 16 * s, .2 * Math.PI, .8 * Math.PI); else if (emo === 'sad') c.arc(cx, my + 12 * s, 14 * s, 1.22 * Math.PI, 1.78 * Math.PI);
  else if (emo === 'wow') { c.ellipse(cx, my, 6 * s, 7 * s + mo * s, 0, 0, 7); } else { c.moveTo(cx - 13 * s, my); c.lineTo(cx + 13 * s, my); }
  c.stroke(); if (mo > 0 && emo !== 'wow') { c.fillStyle = fg; c.beginPath(); c.ellipse(cx, my + 2 * s, 7 * s, mo * s, 0, 0, 7); c.fill(); } }

/** drawCues(c, t, W, H, {k}) — "מפגש עם אדם יכול להיות מציף": a grey face outline with many small cue labels popping around it (מבט · טון · הבעה · מילים · תנועה · רעש), k 0..1 = how many. */
export function drawCues(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); const cx = Wd / 2, cy = H * .55;
  c.strokeStyle = '#6b7078'; c.lineWidth = 1.2 * p; c.beginPath(); c.ellipse(cx, cy, 15 * p, 19 * p, 0, 0, 7); c.stroke();
  const L = ['מבט', 'טון', 'הבעה', 'מילים', 'תנועה', 'רעש', 'מבט', 'הבעה', 'טון'], n = Math.round(L.length * clamp(k)); c.textAlign = 'center'; c.font = `bold ${6 * p}px sans-serif`;
  for (let i = 0; i < n; i++) { const a = i * 2.39 + .3, r = 30 * p + (i % 3) * 6 * p, x = cx + Math.cos(a) * r * 1.35 + Math.sin(t * 7 + i) * .8 * p, y = cy + Math.sin(a) * r * .8 + Math.cos(t * 6 + i * 2) * .8 * p;
    const w = c.measureText(L[i]).width + 5 * p; c.fillStyle = i === 2 ? '#f0502a' : '#2a2f36'; c.beginPath(); c.roundRect(x - w / 2, y - 5.5 * p, w, 9 * p, 4.5 * p); c.fill(); c.fillStyle = '#ffffff'; c.fillText(L[i], x, y + 1.6 * p);
    c.strokeStyle = 'rgba(107,112,120,.5)'; c.lineWidth = .5 * p; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); }
  c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('הרבה מידע בבת אחת', cx, 10 * p); }

/** drawRepeat(c, t, W, H, {n}) — "אותו תרגיל, אותו טון, שוב ושוב": n identical rows (same little smile icon + same tone wave), the newest one fading in; counter 'פעם n'. */
export function drawRepeat(c, t, Wd, H, {n = 5} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  c.fillStyle = '#1b1e24'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('אותו תרגיל · אותו טון', Wd / 2, 10 * p); const rows = Math.min(6, Math.floor(n)), fr = n - Math.floor(n);
  for (let i = 0; i < rows; i++) { const y = 18 * p + i * ((H - 30 * p) / 6) + 5 * p; c.globalAlpha = i === rows - 1 ? Math.max(.25, fr || 1) : 1;
    c.strokeStyle = '#2a2f36'; c.lineWidth = .9 * p; c.beginPath(); c.arc(84 * p, y, 4 * p, 0, 7); c.stroke(); c.beginPath(); c.arc(84 * p, y - .5 * p, 2.4 * p, .2 * Math.PI, .8 * Math.PI); c.stroke();
    c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.2 * p; c.beginPath(); for (let x = 0; x <= 66; x++) { const yy = y + Math.sin(x * .45) * 3 * p * Math.sin(x / 66 * Math.PI); x ? c.lineTo((8 + x) * p, yy) : c.moveTo(8 * p, yy); } c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = '#4f6fe0'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('פעם ' + Math.max(1, Math.floor(n)), Wd / 2, H - 3 * p); }

/** drawStudy(c, t, W, H, {k}) — 'מחקר קטן · אוניברסיטת לוקסמבורג': robot ran the talk instead of a person → two rows with arrows only (no numbers — the script gives none):
 * 'הסתכלו עליו יותר זמן' ↑ (light blue) · 'פחות תנועות חוזרות' ↓. k reveals row by row. */
export function drawStudy(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); c.textAlign = 'right';
  c.fillStyle = '#6b7078'; c.font = `${5.5 * p}px sans-serif`; c.fillText('מחקר קטן · אוניברסיטת לוקסמבורג', 94 * p, 10 * p); c.fillStyle = '#1b1e24'; c.font = `bold ${5.8 * p}px sans-serif`; c.fillText('הרובוט ניהל את השיחה, במקום אדם', 94 * p, 20 * p);
  [['הסתכלו עליו יותר זמן', 1], ['פחות תנועות חוזרות', -1]].forEach(([s, d], i) => { const a = clamp(k * 2 - i); if (a <= 0) return; c.globalAlpha = a; const y = H * (.5 + i * .27);
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(6 * p, y - 9 * p, 88 * p, 16 * p, 4 * p); c.fill(); c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText(s, 88 * p, y + 2 * p);
    const ax = 16 * p, ay = y - 1 * p; c.fillStyle = '#8ea6ff'; c.beginPath(); c.moveTo(ax, ay - d * 6 * p); c.lineTo(ax - 5 * p, ay + d * 1 * p); c.lineTo(ax - 1.8 * p, ay + d * 1 * p); c.lineTo(ax - 1.8 * p, ay + d * 5 * p); c.lineTo(ax + 1.8 * p, ay + d * 5 * p); c.lineTo(ax + 1.8 * p, ay + d * 1 * p); c.lineTo(ax + 5 * p, ay + d * 1 * p); c.closePath(); c.fill(); });
  c.globalAlpha = 1; }

/** drawHome(c, t, W, H, {k}) — 'בבית · עם ההורים': ten month dots filling (k), 'עשרה חודשים', and 'המחקר עוד בבדיקה' (no results yet — don't show any). */
export function drawHome(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('בבית · עם ההורים', Wd / 2, 14 * p); const m = Math.round(10 * clamp(k));
  for (let i = 0; i < 10; i++) { const x = 89 * p - i * 8.6 * p, y = H * .55; c.fillStyle = i < m ? '#8ea6ff' : '#dfe3ea'; c.beginPath(); c.arc(x, y, 3.2 * p, 0, 7); c.fill(); }
  c.fillStyle = '#4f6fe0'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('עשרה חודשים', Wd / 2, H * .55 + 13 * p); c.fillStyle = '#6b7078'; c.font = `${5 * p}px sans-serif`; c.fillText('המחקר עדיין בבדיקה', Wd / 2, H - 4 * p); }
