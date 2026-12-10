// ep047-pills FX (Media pro 2026-12-10 run 26). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the box working / OK, red #f0502a = missed / wrong, greys elsewhere.
// Pairs with kit-ep047.js (grandKitchen47, cityDesk47, pillBox47, pillBottle47) + people/mannequin-elder, mannequin-sit + pro/smartphone. Per factcheck: "עד עשר תרופות, עד שלושה חודשים" (capacity = up to);
// never call it just "רובוט" on screen — 'קופסה רובוטית' / 'הקופסה'.
import * as THREE from 'three';
const mat = (c, o = 1, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .55, transparent: o < 1, opacity: o, depthWrite: o >= 1, ...extra}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PILL = [0xf2efe8, 0xe7b04b, 0x8ea6ff, 0xd98068, 0xf4f1ea, 0x9cc49a, 0xeaeaea, 0xc9a7d8, 0xf0d9a8, 0x7fa8c9];

/** xray(box, k) — fades the pill box shell + lid (k 1 = see-through, insides visible). Insides are always there; at k 0 the shell hides them. */
export function xray(box, k) { for (const n of ['shell', 'lid']) box.getObjectByName(n).traverse(o => { if (!o.isMesh) return; if (!o.userData.own) { o.material = o.material.clone(); o.material.transparent = true; o.material.needsUpdate = true; o.userData.own = 1; }
  o.material.opacity = lerp(1, .12, ease(k)); o.material.depthWrite = k < .5; o.castShadow = k < .5; }); }

/** lid(box, k) — opens the lid (k 1 = up ~100°) for loading. */
export function lid(box, k) { box.getObjectByName('lid').rotation.x = -1.75 * ease(k); }

/** doseLight(box, t, on) — 'נדלקת ומצפצפת': the light ring turns light blue and blinks (on 0..1). Returns 0..1 brightness → drive a small real PointLight at the ring if you want light on the counter (no bloom). */
export function doseLight(box, t, on = 1) { const r = box.getObjectByName('lightRing'); if (!r.userData.own) { r.material = r.material.clone(); r.userData.own = 1; }
  const b = on > .01 ? (.55 + .45 * (Math.sin(t * 7) > 0 ? 1 : .2)) * clamp(on) : 0; r.material.color.setHex(0xb9bcc2).lerp(new THREE.Color(0x8ea6ff), b); r.material.emissive = new THREE.Color(0x8ea6ff); r.material.emissiveIntensity = .35 * b; return b; }

/** press(box, k) — the big button pushed in (k 1 = pressed 6 mm). */
export function press(box, k) { box.getObjectByName('button').position.z = .122 - .006 * ease(k); }

/** spin(box, i, k) — turns the carousel so canister i faces the chute (front, +z); k blends from the current angle. */
export function spin(box, i, k = 1) { const c = box.getObjectByName('carousel'); c.rotation.y = lerp(c.rotation.y, -i / 10 * Math.PI * 2, ease(k)); }

/** levels(box, arr | number) — how full each canister is (0..1). A number fills all ten the same. */
export function levels(box, a) { for (let i = 0; i < 10; i++) { const f = box.getObjectByName('fill' + i); f.scale.y = Math.max(.001, clamp(Array.isArray(a) ? a[i] ?? 0 : a)); f.visible = f.scale.y > .01; } }

/** pillDrop(scene, box, {n}) — the dose: n small pills (one per chosen canister colour) fall one by one from the sorter down the chute into the cup. .set(u) u 0..1 = progress; .colors(arr). */
export function pillDrop(scene, box, {n = 4, cols = [0, 2, 3, 5]} = {}) { const G = new THREE.CapsuleGeometry(.0045, .008, 4, 8), ms = cols.map(c => mat(PILL[c])), P = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G, ms[i % ms.length]); m.castShadow = true; scene.add(m); P.push(m); }
  const path = new THREE.CatmullRomCurve3([V(0, .19, .03), V(0, .15, .07), V(0, .1, .095), V(0, .085, .1)]);   // = kit chute (GLB loses tube params)
  return { set(u) { box.updateMatrixWorld(true); const cup = box.getObjectByName('cupSpot').getWorldPosition(new THREE.Vector3());
      P.forEach((m, i) => { const s = clamp(u * (n + 1.2) - i); m.visible = s > 0; if (!m.visible) return;
        if (s < 1) { const lp = path.getPointAt(Math.min(1, s)); m.position.copy(box.localToWorld(lp.clone())); m.rotation.set(s * 6 + i, i, s * 3); }
        else { m.position.copy(cup).add(V(Math.sin(i * 2.4) * .01, -.012 + i * .004, Math.cos(i * 2.4) * .01)); m.rotation.set(Math.PI / 2, i * 1.3, 0); } }); } }; }

/** pour(scene, from V3, to V3, {n, col}) — loading: a short stream of pills tipped from a bottle into the open top (u 0..1). */
export function pour(scene, from, to, {n = 14, col = 1} = {}) { const G = new THREE.CapsuleGeometry(.004, .007, 4, 8), m = mat(PILL[col]); const P = [...Array(n)].map(() => { const o = new THREE.Mesh(G, m); scene.add(o); return o; });
  return { set(u) { P.forEach((o, i) => { const s = clamp(u * 2 - i / n); o.visible = s > 0 && s < 1; if (!o.visible) return; o.position.lerpVectors(from, to, s); o.position.y += Math.sin(s * Math.PI) * .03 - s * s * .02; o.position.x += Math.sin(i * 3.1) * .006; o.rotation.set(i, s * 5, i * .5); }); } }; }

/** bottlePile(center V3, n=10) — transforms for a messy pile of n bottles on a table: [{p, ry, tip}] (tip = lying on its side for a few). Place everyday/pillBottle47 clones. */
export function bottlePile(c, n = 10) { const out = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = .035 + .028 * Math.sqrt(i); const tip = i === 7 || i === 9;
  out.push({p: V(c.x + Math.cos(a) * r * 1.4, c.y + (tip ? .03 : 0), c.z + Math.sin(a) * r), ry: a * 1.7, tip}); } return out; }

const card = (c, Wd, H, p) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H); };

/** drawClock(c, t, W, H, {h, m}) — wall clock face (kitchen 'clockFace'): numerals-free classic dial, hour + minute hands; pass time of day (h 0..24, m). */
export function drawClock(c, t, Wd, H, {h = 20, m = 0} = {}) { const s = Wd / 100, cx = Wd / 2, cy = H / 2; c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, Wd, H);
  c.strokeStyle = '#2a2f36'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = (i % 3 ? 1.5 : 3) * s; c.beginPath(); c.moveTo(cx + Math.sin(a) * 40 * s, cy - Math.cos(a) * 40 * s); c.lineTo(cx + Math.sin(a) * 46 * s, cy - Math.cos(a) * 46 * s); c.stroke(); }
  const hand = (a, L, w) => { c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * L * s, cy - Math.cos(a) * L * s); c.stroke(); };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 24, 4); hand(m / 60 * Math.PI * 2, 36, 2.5); c.fillStyle = '#2a2f36'; c.beginPath(); c.arc(cx, cy, 3 * s, 0, 7); c.fill(); }

/** drawWeek(c, t, W, H, {k}) — 'קל מאוד להתבלבל': a week × 3 doses grid; k reveals a FORGOTTEN dose (empty red ring + 'נשכח') and a DOUBLE dose (two pills, red + 'פעמיים'). */
export function drawWeek(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H, p); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('עשר תרופות · כל יום', Wd / 2, 9 * p);
  const days = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'], x0 = 90 * p, dx = 12.5 * p; c.font = `${4.5 * p}px sans-serif`; c.fillStyle = '#6b7078'; days.forEach((d, i) => c.fillText(d, x0 - i * dx, 17 * p));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = x0 - i * dx, y = 25 * p + r * 11 * p * (H / Wd) * 1.6 + r * 2 * p; const miss = r === 1 && i === 3, dbl = r === 2 && i === 5;
    if (miss && k > .3) { c.strokeStyle = '#f0502a'; c.lineWidth = .9 * p; c.beginPath(); c.arc(x, y, 3.2 * p, 0, 7); c.stroke(); continue; }
    c.fillStyle = dbl && k > .6 ? '#f0502a' : '#8ea6ff'; c.beginPath(); c.arc(x, y, 3 * p, 0, 7); c.fill(); if (dbl && k > .6) { c.beginPath(); c.arc(x + 3.2 * p, y - 2.5 * p, 3 * p, 0, 7); c.fill(); } }
  c.font = `bold ${5 * p}px sans-serif`; c.fillStyle = '#f0502a'; if (k > .3) c.fillText('נשכח', x0 - 3 * dx, H - 4 * p); if (k > .6) c.fillText('פעמיים', x0 - 5 * dx, H - 4 * p); }

/** drawDose(c, t, W, H, {state}) — the box's small screen (aspect 2): 'wait' = time, 'now' = 'הגיע הזמן · לחצו', 'done' = 'המנה יצאה ✓', 'lock' = 'נעול'. */
export function drawDose(c, t, Wd, H, {state = 'now', time = '20:00'} = {}) { const p = Wd / 100; c.fillStyle = '#16202b'; c.fillRect(0, 0, Wd, H); c.textAlign = 'center';
  const T = {wait: [time, '#e8eefc'], now: ['הגיע הזמן · לחצו', '#8ea6ff'], done: ['המנה יצאה', '#e8eefc'], lock: ['נעול', '#e8eefc']}[state] || [time, '#e8eefc'];
  c.fillStyle = T[1]; c.font = `bold ${(state === 'wait' ? 20 : 11) * p}px sans-serif`; c.fillText(T[0], Wd / 2, H / 2 + (state === 'wait' ? 7 : 4) * p); }

/** drawAlert(c, t, W, H, {k, time}) — phone (aspect ~.48) lock screen with ONE notification sliding in: 'המנה של 20:00 לא נלקחה' from 'קופסת התרופות'. k 0..1 slide. */
export function drawAlert(c, t, Wd, H, {k = 1, time = '20:00'} = {}) { const p = Wd / 100; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b3546'); g.addColorStop(1, '#151a24'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
  c.textAlign = 'center'; c.fillStyle = '#e8eefc'; c.font = `${26 * p}px sans-serif`; c.fillText('20:30', Wd / 2, H * .2); const y = lerp(-30 * p, H * .32, ease(k));
  c.fillStyle = 'rgba(244,242,238,.96)'; c.beginPath(); c.roundRect(5 * p, y, 90 * p, 36 * p, 7 * p); c.fill(); c.textAlign = 'right'; c.fillStyle = '#6b7078'; c.font = `${6.5 * p}px sans-serif`; c.fillText('קופסת התרופות · עכשיו', 89 * p, y + 10 * p);
  c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText(`המנה של ${time}`, 89 * p, y + 21 * p); c.fillStyle = '#f0502a'; c.fillText('לא נלקחה', 89 * p, y + 31 * p); }

/** drawLock(c, t, W, H, {k}) — caregiver lock: keypad with 4 code dots filling (k), 'נעול בקוד' + 'הגבלה: מנה אחת בכל פעם'. */
export function drawLock(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H, p); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('נעול בקוד', Wd / 2, 12 * p);
  const n = Math.round(4 * clamp(k)); for (let i = 0; i < 4; i++) { c.fillStyle = i < n ? '#4f6fe0' : '#dfe3ea'; c.beginPath(); c.arc(Wd / 2 + (i - 1.5) * 9 * p, 22 * p, 2.6 * p, 0, 7); c.fill(); }
  for (let i = 0; i < 9; i++) { const x = Wd / 2 + ((i % 3) - 1) * 14 * p, y = 34 * p + Math.floor(i / 3) * 11 * p; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 4.6 * p, 0, 7); c.fill(); c.fillStyle = '#2a2f36'; c.font = `${5 * p}px sans-serif`; c.fillText(String(i + 1), x, y + 1.8 * p); }
  c.fillStyle = '#4f6fe0'; c.font = `bold ${5.5 * p}px sans-serif`; c.fillText('הגבלה: כמה מנות מותר', Wd / 2, H - 4 * p); }

/** drawLow(c, t, W, H, {k}) — 'הכדורים עומדים להיגמר': one canister level bar dropping into the red zone (k), with the alert line. */
export function drawLow(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H, p); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('הכדורים עומדים להיגמר', Wd / 2, 12 * p);
  const x = 30 * p, y0 = 20 * p, h = H - 30 * p, w = 40 * p, lv = lerp(.7, .1, ease(k)); c.fillStyle = '#dfe3ea'; c.beginPath(); c.roundRect(x, y0, w, h, 4 * p); c.fill();
  c.fillStyle = lv < .2 ? '#f0502a' : '#8ea6ff'; c.beginPath(); c.roundRect(x, y0 + h * (1 - lv), w, h * lv, 4 * p); c.fill(); c.strokeStyle = '#f0502a'; c.setLineDash([2 * p, 2 * p]); c.lineWidth = .7 * p; c.beginPath(); c.moveTo(x - 3 * p, y0 + h * .8); c.lineTo(x + w + 3 * p, y0 + h * .8); c.stroke(); c.setLineDash([]); }

/** drawFill(c, t, W, H, {k}) — 'ממלאים פעם אחת': two counters 'עד 10 תרופות' · 'עד 3 חודשים' (the "עד" stays — per factcheck). */
export function drawFill(c, t, Wd, H, {k = 1} = {}) { const p = Wd / 100; card(c, Wd, H, p); c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${7 * p}px sans-serif`; c.fillText('ממלאים פעם אחת', Wd / 2, 12 * p);
  [[`עד ${Math.round(10 * ease(k))}`, 'תרופות', 73], [`עד ${Math.round(3 * ease(k * 1.3))}`, 'חודשים', 27]].forEach(([a, b, x]) => { c.fillStyle = '#4f6fe0'; c.font = `bold ${16 * p}px sans-serif`; c.fillText(a, x * p, H * .62); c.fillStyle = '#6b7078'; c.font = `${6 * p}px sans-serif`; c.fillText(b, x * p, H * .62 + 10 * p); }); }
