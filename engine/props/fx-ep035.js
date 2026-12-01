// ep035-crib FX (Media pro 2026-12-02 run 22). Our own code → CC0. Matte, light blue = signal (#8ea6ff), deep blue = motion/force (#4f6fe0), red #f0502a = timeout. No glow, no bloom.
// Pair with buildings/nursery35 + robots/smartBassinet35 + people/mannequin-babySwaddle35 + everyday/phoneNight35. Call helpers from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x));
const W = p => p.getWorldPosition(new THREE.Vector3());

/** nightLights(scene, room, {k=1}) — the 3 AM light rig, add AFTER proLook (it removes lights): warm night-light point (nightLightSpot), a faint warm sliver from the parents' lamp, a cool moon fill through the window.
 *  .set(k, {parents=0}) — k scales the night light (0 off → 1), parents 0..1 brightens the parents' lamp (they wake up). */
export function nightLights(scene, room, {k = 1} = {}) {
  const nl = new THREE.PointLight(0xffb469, 2.2, 4.5, 1.6); nl.position.copy(W(room.getObjectByName('nightLightSpot'))); nl.castShadow = true; nl.shadow.mapSize.set(1024, 1024); nl.shadow.bias = -.002; nl.userData.keep = true;
  const pl = new THREE.PointLight(0xffc68a, .6, 4, 1.6); pl.position.copy(W(room.getObjectByName('parentsLampSpot'))); pl.userData.keep = true;
  const moon = new THREE.SpotLight(0x8fa6d8, 3.5, 9, .55, .8, 1.2); moon.position.copy(W(room.getObjectByName('windowSpot'))).add(new THREE.Vector3(0, .6, -1.4)); moon.target.position.copy(W(room.getObjectByName('bassinetSpot')));
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.userData.keep = true; scene.add(nl, pl, moon, moon.target);
  const shade = room.getObjectByName('nightShade'), ps = room.getObjectByName('parentsShade');
  const o = { nl, pl, moon, set(kk, {parents = 0} = {}) { nl.intensity = 2.2 * kk; if (shade) shade.material.emissiveIntensity = .85 * kk; pl.intensity = .6 + 3 * parents; if (ps) ps.material.emissiveIntensity = .35 + .6 * parents; } };
  o.set(k); return o;
}

/** rock(bass, t, level) — platform motion per level: 0 still · 1 slow gentle sway · 2 a bit faster · 3 faster, smaller · 4 fast small jiggle. Smoothly call with a float level (e.g. ramp 1→2) — amplitude/speed blend. */
export function rock(bass, t, level) { const p = bass.getObjectByName('platform'); if (!p) return; const L = Math.max(0, Math.min(4, level));
  const amp = [0, .022, .02, .014, .009], hz = [0, .55, .9, 1.6, 3.2]; const i = Math.floor(L), f = L - i, a = amp[i] + (amp[Math.min(4, i + 1)] - amp[i]) * f, h = hz[i] + (hz[Math.min(4, i + 1)] - hz[i]) * f;
  const ph = t * h * Math.PI * 2; p.position.z = a * Math.sin(ph); p.rotation.x = a * .9 * Math.sin(ph + .4); }
/** levels(bass, n, {timeout=0}) — light the level bar 1..n (light blue); timeout 1 → level 4 segment red + others off (the give-up moment). */
export function levels(bass, n, {timeout = 0} = {}) { for (let i = 1; i <= 4; i++) { const m = bass.getObjectByName('lvl' + i); if (!m) continue; const on = i <= n;
  m.material.color.setHex(timeout > .5 ? (i === 4 ? 0xf0502a : 0x4a4e55) : on ? 0x8ea6ff : 0x4a4e55); } }
/** clipLock(bass, k) — k 0 open (latches up, grey LEDs) → 1 locked (latches down, light-blue LEDs). */
export function clipLock(bass, k) { for (const s of ['L', 'R']) { const la = bass.getObjectByName('latch' + s); if (la) la.rotation.x = (s === 'L' ? 1 : -1) * -1.2 * (1 - clamp(k)); const led = bass.getObjectByName('clipLed' + s); if (led) led.material.color.setHex(k > .95 ? 0x8ea6ff : 0x9aa1a8); } }
/** cry(baby, k, t) — k > .5: open crying mouth + frown brows; else the calm sleeping face. breathe(baby, t, {fast=0}) — chest rise. */
export function cry(baby, k, t = 0) { const on = k > .5; const m = baby.getObjectByName('mouth'), c = baby.getObjectByName('mouthCry'); if (m) m.visible = !on;
  if (c) { if (on) c.scale.set(1, .5 + .12 * Math.sin(t * 9), .85); else c.scale.setScalar(.0001); }
  for (const b of ['browL', 'browR']) { const o = baby.getObjectByName(b); if (o) o.scale.setScalar(on ? 1 : .0001); } }
export function breathe(baby, t, {fast = 0} = {}) { const c = baby.getObjectByName('chest'); if (c) c.scale.y = .72 * (1 + .045 * Math.sin(t * (2.2 + fast * 3) * Math.PI)); }

/** waves(scene, origin, {dir, color, n=3, r0=.04, r1=.5, flat=false}) — concentric matte arcs travelling out from origin (sound): cry → mics (light blue, small), white noise from the speaker (deep blue, wider).
 *  dir = THREE.Vector3 the arcs face (default +z). .update(t, k) — k 0..1 strength (0 hidden), the arcs loop outward. */
export function waves(scene, origin, {dir = new THREE.Vector3(0, 0, 1), color = 0x8ea6ff, n = 3, r0 = .04, r1 = .5, arc = 1.4, speed = .7} = {}) {
  const g = new THREE.Group(); g.position.copy(origin); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); scene.add(g); const items = [];
  for (let i = 0; i < n; i++) { const m = mat(color, 0); const a = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 6, 40, arc), m); a.rotation.set(0, Math.PI / 2, Math.PI / 2 - arc / 2); a.castShadow = false;
    const h = new THREE.Group(); h.add(a); g.add(h); items.push({h, m, ph: i / n}); }
  return { group: g, update(t, k) { for (const o of items) { const u = (t * speed + o.ph) % 1, r = r0 + (r1 - r0) * u; o.h.scale.setScalar(r); o.h.position.z = 0; o.m.opacity = k * .85 * Math.sin(Math.PI * u); o.h.visible = o.m.opacity > .01; } } };
}

/** phoneAlert(st, screenMesh) — the parents' phone: dark lock screen with the time 03:12 → .alert 0..1 slides in a Hebrew notification card ('העריסה עצרה' / 'התינוק עדיין בוכה — כדאי לבדוק').
 *  set o.alert then o.update(t). Matte screen (light .5), no glow. */
export function phoneAlert(st, screenMesh, {time = '03:12'} = {}) {
  const o = {alert: 0}; const s = st.screen(screenMesh, (c, t, Wd, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141b2e'); g.addColorStop(1, '#0a0e18'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
    c.direction = 'ltr'; c.textAlign = 'center'; c.fillStyle = '#e9eefb'; c.font = `300 ${Wd * .3}px Heebo, Arial`; c.fillText(time, Wd / 2, H * .22); c.direction = 'rtl';
    const a = clamp(o.alert); if (a > .01) { const y = H * .3 + (1 - a) * H * .1, bw = Wd * .88, bh = H * .2, x = (Wd - bw) / 2; c.globalAlpha = a; c.fillStyle = 'rgba(233,238,251,.96)'; c.beginPath(); c.roundRect(x, y, bw, bh, Wd * .05); c.fill();
      c.fillStyle = '#8ea6ff'; c.beginPath(); c.roundRect(x + bw - Wd * .17, y + bh * .14, Wd * .12, Wd * .12, Wd * .03); c.fill();
      c.textAlign = 'right'; c.fillStyle = '#0c1220'; c.font = `bold ${Wd * .075}px Heebo, Arial`; c.fillText('העריסה עצרה', x + bw - Wd * .21, y + bh * .3);
      c.font = `${Wd * .062}px Heebo, Arial`; c.fillStyle = '#2b3550'; c.fillText('התינוק עדיין בוכה', x + bw - Wd * .06, y + bh * .62); c.fillText('כדאי לבדוק אותו', x + bw - Wd * .06, y + bh * .86); c.globalAlpha = 1; }
  }, {light: .5}); o.update = t => s.update(t); return o;
}
