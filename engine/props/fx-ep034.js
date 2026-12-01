// ep034-kitchenarm FX (Media pro 2026-12-02 run 22). Our own code → CC0. Matte, light-blue = signal (#8ea6ff), deep blue = force (#4f6fe0), red #f0502a = stop. No glow, no bloom.
// Pair with buildings/kitchen34 + robots/kitchenCobot34 + everyday/cuttingBoard34 + people/mannequin-forearm34 + robots/jointXray34 + everyday/currentMeter34 + everyday/cutGuard34 + everyday/safetyCam34 + lab/testRig34.
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

/** POSES for robots/kitchenCobot34 (radians, j1..j6). rest = folded upright · poise = over the board, blade up · cut = blade down on the cucumber · lift = up between cuts · stop = frozen (same as cut, a few mm up). */
export const POSES = { rest: [0, -.15, 2.4, .9, 0, Math.PI], poise: [0, .2, 1.75, 1.2, 0, Math.PI], cut: [0, .36, 1.82, .96, 0, Math.PI], lift: [0, .14, 1.68, 1.32, 0, Math.PI], reachL: [.55, .32, 1.7, 1.1, 0, Math.PI] };   // j6 = π → the blade points toward the person (+z), so the front camera sees it
/** armPose(arm, pose | [j1..j6]) — set the joints. armBlend(arm, A, B, k) — eased blend between two poses. */
export function armPose(arm, p) { p = typeof p === 'string' ? POSES[p] : p; for (let i = 0; i < 6; i++) { const j = arm.getObjectByName('j' + (i + 1)); if (!j) continue; const ax = ['y', 'x', 'x', 'x', 'z', 'y'][i]; j.rotation[ax] = p[i]; } }
export function armBlend(arm, A, B, k) { A = typeof A === 'string' ? POSES[A] : A; B = typeof B === 'string' ? POSES[B] : B; const e = ease(clamp(k)); armPose(arm, A.map((a, i) => lerp(a, B[i], e))); }
/** chop(arm, t, {rate=1.4}) — the cutting loop: lift → cut → lift (rate cuts per second). Returns the phase u 0..1 (u≈.5 = blade on the board). */
export function chop(arm, t, {rate = 1.4} = {}) { const u = (t * rate) % 1, k = u < .5 ? u * 2 : 2 - u * 2; armBlend(arm, 'lift', 'cut', k); return u; }
/** rings(arm, colorHex) — all six joint status rings to one colour (0x8ea6ff ok · 0xf0502a stop). */
export function rings(arm, c) { for (let i = 1; i <= 6; i++) { const r = arm.getObjectByName('ring' + i); if (r) r.material.color.setHex(c); } }
/** ghost(arm, k) — x-ray: the white shell + caps fade to see-through (k 0 solid → 1 ghost), the graphite parts stay. Call once per frame. */
export function ghost(arm, k) { arm.traverse(m => { if (!m.isMesh || !m.material) return; if (!m.userData.gm) { if (m.material.name !== 'cobotShell') return; m.userData.gm = m.material.clone(); m.userData.gm.userData.real = true; m.material = m.userData.gm; }
  const mt = m.userData.gm, tr = k > .001; if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; } mt.opacity = 1 - .85 * k; mt.depthWrite = k < .5; m.castShadow = k < .5; }); }

/** currentTrace(st, screenMesh, {label}) — live motor-current graph on any 'screen' (meter, floating plane). update(t, {spike, stop}) — spike 0..1 = how far into the collision jump (the line jumps over the dashed
 *  limit line), stop 0..1 = the red 'עצירה' tag. The baseline wiggles with the chopping (t). Hebrew labels: 'זרם' + 'צפוי'. */
export function currentTrace(st, screenMesh, {label = 'זרם המנוע'} = {}) {
  const hist = [];
  return st.screen(screenMesh, (c, t, W, H) => {
    c.fillStyle = '#0c1220'; c.fillRect(0, 0, W, H); const P = W * .06, gx0 = P, gx1 = W - P, gy0 = H * .28, gy1 = H - P;
    c.fillStyle = '#c9d3ea'; c.font = `bold ${H * .1}px Heebo, Arial`; c.fillText(label, W - P, H * .16);
    c.strokeStyle = 'rgba(142,166,255,.25)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { const y = gy0 + (gy1 - gy0) * i / 4; c.beginPath(); c.moveTo(gx0, y); c.lineTo(gx1, y); c.stroke(); }
    const lim = gy0 + (gy1 - gy0) * .35; c.setLineDash([W * .02, W * .015]); c.strokeStyle = '#f0502a'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx0, lim); c.lineTo(gx1, lim); c.stroke(); c.setLineDash([]);
    const sp = c._spike || 0, N = 120; c.strokeStyle = '#8ea6ff'; c.lineWidth = H * .02; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N, x = gx0 + (gx1 - gx0) * u, tt = (c._t || 0) - (1 - u) * 2.2;
      let v = .32 + .1 * Math.sin(tt * 8.8) + .03 * Math.sin(tt * 23); if (u > .78) v += sp * Math.min(1, (u - .78) / .05) * .62;
      const y = gy1 - (gy1 - gy0) * clamp(v); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    if ((c._stop || 0) > .01) { c.globalAlpha = c._stop; c.fillStyle = '#f0502a'; const bw = W * .3, bh = H * .16; c.beginPath(); c.roundRect(P, H * .05, bw, bh, bh * .3); c.fill();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `bold ${bh * .62}px Heebo, Arial`; c.fillText('עצירה', P + bw / 2, H * .05 + bh * .72); c.globalAlpha = 1; }
  }, {light: .5});
}
/** wrap: tr = currentTrace(...); each frame: traceSet(tr, t, spike, stop) */
export function traceSet(tr, t, spike = 0, stop = 0) { tr.ctx._t = t; tr.ctx._spike = spike; tr.ctx._stop = stop; tr.update(t); }

/** forceGauge(st, screenMesh) — the test-rig gauge: big number in newtons + a pain bar. update(t) after setting .N (newtons) and .pain (0..1 → 'כואב' tag). */
export function forceGauge(st, screenMesh) {
  const o = {N: 0, pain: 0}; const s = st.screen(screenMesh, (c, t, W, H) => {
    c.fillStyle = '#0c1220'; c.fillRect(0, 0, W, H); c.fillStyle = '#e9eefb'; c.textAlign = 'center'; c.font = `bold ${H * .36}px Heebo, Arial`; c.direction = 'ltr'; c.fillText(Math.round(o.N) + ' N', W / 2, H * .5); c.direction = 'rtl';
    const bx = W * .1, bw = W * .8, by = H * .66, bh = H * .1; c.fillStyle = '#26304a'; c.fillRect(bx, by, bw, bh); c.fillStyle = o.pain > .99 ? '#f0502a' : '#8ea6ff'; c.fillRect(bx + bw * (1 - clamp(o.N / 200)), by, bw * clamp(o.N / 200), bh);
    if (o.pain > .01) { c.globalAlpha = o.pain; c.fillStyle = '#f0502a'; c.font = `bold ${H * .14}px Heebo, Arial`; c.fillText('כואב', W / 2, H * .93); c.globalAlpha = 1; }
  }, {light: .5}); o.update = t => s.update(t); return o;
}
/** padHeat(rig, k, {ci=2.5, cj=1.5, r=1.3}) — paint the pressure pad cells: k 0..1 = pressure; a heat spot (grey → light blue → deep blue → red at k 1) around cell (ci, cj). */
export function padHeat(rig, k, {ci = 2.5, cj = 1.5, r = 1.3} = {}) { const base = new THREE.Color(0x39404c), a = new THREE.Color(0x8ea6ff), b = new THREE.Color(0x4f6fe0), red = new THREE.Color(0xf0502a);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const c = rig.getObjectByName('cell' + (j * 6 + i)); if (!c) continue; const d = Math.hypot(i - ci, (j - cj) * 1.2), v = k * Math.exp(-((d / r) ** 2));
    const col = base.clone(); if (v < .5) col.lerp(a, v * 2); else if (v < .85) col.copy(a).lerp(b, (v - .5) / .35); else col.copy(b).lerp(red, (v - .85) / .15); c.material.color.copy(col); } }

/** viewCone(scene, cam) — the safety camera's field of view: a see-through matte cone from cam 'eye' toward 'aim' (+ a thin rim ring where it meets the counter). .set(k 0..1, tripped 0..1) — tripped turns it red. */
export function viewCone(scene, cam, {len = .62, spread = .3} = {}) {
  cam.updateMatrixWorld(true); const e = cam.getObjectByName('eye').getWorldPosition(new THREE.Vector3()), a = cam.getObjectByName('aim').getWorldPosition(new THREE.Vector3());
  const dir = a.clone().sub(e).normalize(); const m = mat(0x8ea6ff, .08); m.depthWrite = false; const geo = new THREE.ConeGeometry(len * spread, len, 48, 1, true); geo.translate(0, -len / 2, 0);
  const cone = new THREE.Mesh(geo, m); cone.position.copy(e); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); cone.castShadow = cone.receiveShadow = false; scene.add(cone);
  const rm = mat(0x8ea6ff, .8); const ring = new THREE.Mesh(new THREE.TorusGeometry(len * spread, .004, 8, 64), rm); ring.position.set(0, -len, 0); ring.rotation.x = Math.PI / 2; cone.add(ring);
  const red = new THREE.Color(0xf0502a), blue = new THREE.Color(0x8ea6ff);
  return { cone, set(k, tripped = 0) { cone.visible = k > .01; m.opacity = .08 * k + .05 * tripped * k; rm.opacity = .8 * k; m.color.copy(blue).lerp(red, tripped); rm.color.copy(m.color); } };
}
/** guardFlash(guard, k) — guard frame edges light-blue → red (k 1). */
export function guardFlash(guard, k) { const f = guard.getObjectByName('frame'); f.traverse(m => { if (m.isMesh) m.material.color.setHex(0x8ea6ff).lerp(new THREE.Color(0xf0502a), clamp(k)); }); }
/** coilPhase(xray, t, {strain=0}) — stator coils light deep blue in a rotating phase pattern, rotor spins; strain 0..1 brightens the phase + turns the current sensor dot red (the jump). */
export function coilPhase(xray, t, {strain = 0, spin = 1} = {}) { const off = new THREE.Color(0xb8733e), on = new THREE.Color(0x4f6fe0), hot = new THREE.Color(0x8ea6ff);
  const ro = xray.getObjectByName('rotor'); if (ro) ro.rotation.z = t * 6 * spin; const ge = xray.getObjectByName('gear'); if (ge) ge.rotation.z = t * .3 * spin;
  for (let i = 0; i < 12; i++) { const c = xray.getObjectByName('coilBody' + i); if (!c) continue; const ph = Math.cos(i / 12 * Math.PI * 4 - t * 12 * spin), k = clamp(ph) * (.6 + .4 * strain);
    c.material.color.copy(off).lerp(strain > .5 ? hot : on, k); }
  const d = xray.getObjectByName('sensorDot'); if (d) d.material.color.setHex(strain > .5 ? 0xf0502a : 0x8ea6ff); }

/** armReach(arm, target, {spot='bladeMid', yaw=true}) — simple IK: finds j1 (yaw), j2, j3 so the blade middle (or 'tcp') lands on the world point `target`, tool kept vertical (j4 = π − j2 − j3).
 *  Returns the pose array [j1..j6] (cache it — ~0.5 ms). Example: const CUT = armReach(arm, S(board,'cutSpot')), UP = armReach(arm, S(board,'cutSpot').add(V(0,.12,0))); then armBlend(arm, UP, CUT, k). */
export function armReach(arm, target, {spot = 'bladeMid', start = POSES.cut, j6 = Math.PI} = {}) {
  const sp = arm.getObjectByName(spot), w = new THREE.Vector3(); let p = [start[0], start[1], start[2]];
  const f = q => { armPose(arm, [q[0], q[1], q[2], Math.PI - q[1] - q[2], 0, j6]); arm.updateMatrixWorld(true); sp.getWorldPosition(w); return w.distanceToSquared(target); };
  let best = f(p), h = .2; for (let it = 0; it < 120 && h > 1e-4; it++) { let imp = false;
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const q = p.slice(); q[i] += s * h; const v = f(q); if (v < best) { best = v; p = q; imp = true; } }
    if (!imp) h *= .5; }
  const pose = [p[0], p[1], p[2], Math.PI - p[1] - p[2], 0, j6]; armPose(arm, pose); arm.updateMatrixWorld(true); return pose;
}
