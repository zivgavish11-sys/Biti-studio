// ep042-elliq FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the robot talking / information, deep blue #4f6fe0 = numbers that matter.
// Pairs with kit-ep042.js (nyApt42, tableBuddy42) + people/mannequin-elder (fx-ep033 elderPose 'sit') + home/homeHub. Call from st.frame(t => ...).
import * as THREE from 'three';
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const ON = new THREE.Color(0x8ea6ff), OFF = new THREE.Color(0xcfd5e2);

/** speak(bot, t, k, {mode}) — the light band: mode 'talk' = segments ripple with the voice, 'listen' = a slow sweep, 'idle' = off. k fades it in. Colours only (matte, no emissive). */
export function speak(bot, t, k = 1, {mode = 'talk'} = {}) { for (let i = 0; i < 12; i++) { const s = bot.getObjectByName('seg' + i); if (!s) continue; if (!s.userData.own) { s.material = s.material.clone(); s.userData.own = 1; }
  let v = 0; if (mode === 'talk') v = .55 + .45 * Math.sin(t * 13 + i * .9) * Math.sin(t * 5.3 + i * .4); else if (mode === 'listen') v = Math.max(0, Math.cos((i / 12 - t * .6) * Math.PI * 2)) ** 3;
  s.material.color.copy(OFF).lerp(ON, clamp(v * k)); } }

/** look(bot, target V3, k=1, {t, nod}) — turns the neck (yaw) and tilts the head (pitch) toward a world point (her face), eased by k; nod = small 'listening' nod amount. */
export function look(bot, target, k = 1, {t = 0, nod = 0} = {}) { const nk = bot.getObjectByName('neck'), hd = bot.getObjectByName('head'); bot.updateMatrixWorld(true);
  const p = hd.getWorldPosition(new THREE.Vector3()), loc = bot.worldToLocal(target.clone()), pl = bot.worldToLocal(p.clone()); const d = loc.sub(pl);
  nk.rotation.y = lerp(0, Math.atan2(d.x, d.z), ease(k)); hd.rotation.x = lerp(0, -Math.atan2(d.y, Math.hypot(d.x, d.z)) * .8, ease(k)) + nod * .08 * Math.sin(t * 5); }

/** drawBubble(c, t, W, H, {text, k, side, bg}) — speech bubble on a light card (bg; st.screen is opaque), white rounded bubble with a tail toward the robot, Hebrew text, k = pop-in (scale + fade). Use on st.screen([.5,.22], ...) joined by a dashed line. */
export function drawBubble(c, t, W, H, {text = 'איך ישנת?', k = 1, side = 'left', sub = '', bg = '#f4f2ee'} = {}) { c.fillStyle = bg; c.fillRect(0, 0, W, H); const p = W / 100, s = ease(k); c.save(); c.globalAlpha = clamp(k * 1.4);
  c.translate(W / 2, H / 2); c.scale(.85 + .15 * s, .85 + .15 * s); c.translate(-W / 2, -H / 2);
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(4 * p, 4 * p, 92 * p, H - 16 * p, 8 * p); c.fill(); const tx = side === 'left' ? 16 * p : 84 * p; c.beginPath(); c.moveTo(tx - 4 * p, H - 13 * p); c.lineTo(tx, H - 2 * p); c.lineTo(tx + 5 * p, H - 13 * p); c.fill();
  c.fillStyle = '#8ea6ff'; c.fillRect(4 * p, 4 * p, 2.2 * p, H - 16 * p);
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${(sub ? 9 : 11) * p}px sans-serif`; c.fillText(text, W / 2, sub ? (H - 12 * p) * .45 : (H - 12 * p) * .6);
  if (sub) { c.font = `${6.5 * p}px sans-serif`; c.fillStyle = '#4a4f57'; c.fillText(sub, W / 2, (H - 12 * p) * .8); } c.restore(); }

/** drawMemory(c, t, W, H, {n, bg}) — 'what she told it' memory cards stacking in (n 0..3): small notes with a light-blue pin. Generic content (no real people). */
export function drawMemory(c, t, W, H, {n = 3, bg = '#dfe3ea'} = {}) { c.fillStyle = bg; c.fillRect(0, 0, W, H); const p = W / 100; const notes = [['הנכדה מגיעה ביום שישי', '#f4f2ee'], ['אוהבת לשמוע ג\'אז בבוקר', '#eef1f8'], ['הברך כואבת אחרי הליכה', '#f4f2ee']];
  notes.forEach(([txt, bg], i) => { const k = clamp(n - i); if (k <= 0) return; const y = 6 * p + i * 26 * p + (1 - ease(k)) * 10 * p; c.globalAlpha = ease(k);
    c.save(); c.translate(W / 2, y + 10 * p); c.rotate((i - 1) * .03); c.fillStyle = bg; c.beginPath(); c.roundRect(-44 * p, -10 * p, 88 * p, 20 * p, 4 * p); c.fill(); c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(38 * p, -4 * p, 2.4 * p, 0, 7); c.fill();
      c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${6.8 * p}px sans-serif`; c.fillText(txt, 33 * p, 2.5 * p); c.restore(); }); c.globalAlpha = 1; }

/** drawCrowd(c, t, W, H, {k, n}) — '800+' : a grid of tiny people icons that fill in (k 0..1), each with a light-blue dot (a robot at home), counter on top 'יותר מ-800'. */
export function drawCrowd(c, t, W, H, {k = 1, n = 816} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, cols = 34, rows = Math.ceil(n / cols), cw = 88 * p / cols, top = 26 * p, rh = (H - top - 4 * p) / rows;
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; const shown = Math.floor(n * ease(k)); c.fillText('יותר מ-800 קשישים', W / 2, 13 * p);
  c.font = `${5.4 * p}px sans-serif`; c.fillStyle = '#4a4f57'; c.fillText('במדינת ניו יורק', W / 2, 22 * p);
  for (let i = 0; i < shown; i++) { const x = 6 * p + (i % cols) * cw + cw / 2, y = top + Math.floor(i / cols) * rh + rh / 2; c.fillStyle = '#6b7078'; c.beginPath(); c.arc(x, y - rh * .18, rh * .14, 0, 7); c.fill(); c.fillRect(x - rh * .12, y - rh * .02, rh * .24, rh * .28);
    c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(x + rh * .25, y + rh * .2, rh * .09, 0, 7); c.fill(); } }

/** drawCount(c, t, W, H, {k}) — '30+ פעמים ביום': a day clock ring with ticks filling around it (k 0..1). */
export function drawCount(c, t, W, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, cx = W / 2, cy = H * .46, r = Math.min(W, H) * .3;
  c.strokeStyle = '#dfe3ea'; c.lineWidth = 3 * p; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); const n = Math.floor(31 * ease(k));
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 31 * Math.PI * 2, j = (i * 7) % 3; c.strokeStyle = j ? '#8ea6ff' : '#4f6fe0'; c.lineWidth = 2.2 * p; c.beginPath(); c.moveTo(cx + Math.cos(a) * (r - 4 * p), cy + Math.sin(a) * (r - 4 * p)); c.lineTo(cx + Math.cos(a) * (r + 4 * p), cy + Math.sin(a) * (r + 4 * p)); c.stroke(); }
  c.direction = 'ltr'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${16 * p}px sans-serif`; c.fillText('30+', cx, cy + 5 * p); c.direction = 'rtl'; c.font = `bold ${6.5 * p}px sans-serif`; c.fillText('פעמים ביום', cx, H - 6 * p); }

/** drawLonely(c, t, W, H, {k}) — 'תחושת הבדידות' bar that drops (illustrative, no number) with a down arrow, label 'לפי מדינת ניו יורק'. */
export function drawLonely(c, t, W, H, {k = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const p = W / 100, base = H - 16 * p, top = 24 * p;
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#1b1e24'; c.font = `bold ${8 * p}px sans-serif`; c.fillText('תחושת בדידות', W / 2, 12 * p);
  const h1 = (base - top), h2 = h1 * lerp(1, .45, ease(k)); c.fillStyle = '#9aa1a8'; c.beginPath(); c.roundRect(22 * p, base - h1, 20 * p, h1, 3 * p); c.fill(); c.fillStyle = '#4f6fe0'; c.beginPath(); c.roundRect(58 * p, base - h2, 20 * p, h2, 3 * p); c.fill();
  c.font = `${5.4 * p}px sans-serif`; c.fillStyle = '#1b1e24'; c.fillText('לפני', 32 * p, base + 7 * p); c.fillText('אחרי', 68 * p, base + 7 * p); c.fillStyle = '#6b7078'; c.font = `${4.6 * p}px sans-serif`; c.fillText('לפי מדינת ניו יורק', W / 2, H - 2.5 * p); }

/** drawTablet(c, t, W, H, {mode}) — the robot's separate screen: 'breath' = a slow breathing circle 'תרגיל נשימה' (grows/shrinks with t), 'photos' = a family photo grid (grey placeholders), 'home' = time + greeting 'בוקר טוב'. */
export function drawTablet(c, t, W, H, {mode = 'breath'} = {}) { const p = W / 100; c.fillStyle = '#10131a'; c.fillRect(0, 0, W, H); c.direction = 'rtl'; c.textAlign = 'center';
  if (mode === 'breath') { const s = .55 + .45 * (.5 + .5 * Math.sin(t * Math.PI / 2.5)); c.fillStyle = '#8ea6ff'; c.globalAlpha = .35; c.beginPath(); c.arc(W / 2, H * .48, 24 * p * s, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(W / 2, H * .48, 14 * p * s, 0, 7); c.fill();
    c.fillStyle = '#e9ecf4'; c.font = `bold ${6 * p}px sans-serif`; c.fillText('תרגיל נשימה', W / 2, H - 6 * p); }
  else if (mode === 'photos') { for (let i = 0; i < 6; i++) { c.fillStyle = ['#6c7a8c', '#8a7a6a', '#5f6f5a', '#9aa6b0', '#7a5a4a', '#4f6fe0'][i]; c.beginPath(); c.roundRect(6 * p + (i % 3) * 30 * p, 8 * p + Math.floor(i / 3) * 30 * p, 28 * p, 28 * p, 2 * p); c.fill(); } }
  else { c.fillStyle = '#e9ecf4'; c.font = `300 ${18 * p}px sans-serif`; c.fillText('8:30', W / 2, H * .5); c.font = `bold ${7 * p}px sans-serif`; c.fillText('בוקר טוב', W / 2, H * .75); } }
