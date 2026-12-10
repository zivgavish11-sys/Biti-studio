// ep040-knees FX (Media pro 2026-12-10). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = information (height line, graph), deep blue #4f6fe0 = force/muscle/motor, red #f0502a = 'stuck' zone.
// Pairs with kit-ep040.js (gaitLab40, bigBiped40, legRig40) + pro/humanoid + people/mannequin-walk. Call from st.frame(t => ...).
import * as THREE from 'three';
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .6, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide}); m.userData.real = true; return m; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** legIK(fz, h, L1, L2) → [hip, knee] angles (hip − = forward, knee + = bend) that put the foot fz forward and h below the hip. Knee bends backward like a human. */
export function legIK(fz, h, L1, L2) { const c1 = x => Math.max(-1, Math.min(1, x)), r = Math.max(.05, Math.min(L1 + L2 - 1e-4, Math.hypot(fz, h)));
  const k = Math.PI - Math.acos(c1((L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2))), a = Math.acos(c1((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r))), phi = Math.atan2(fz, h); return [-phi - a, k]; }

/** walker(body, {L1, L2, hipY, speed}) — walking for any rig with pelvis/hipL/R/kneeL/R (+ ankleL/R, toeL/R if present).
 * Presets: pro/humanoid {L1:.44, L2:.43, hipY:.90} · people/mannequin-walk {L1:.44, L2:.47, hipY:.94} · robots/bigBiped40 {L1:.48, L2:.47, hipY:1.04}.
 * .pose(t, {mode:'bent'|'straight'|'stand', crouch=.12, stride=.28, period=1.0, lift=.07, k=1}) → returns {dist (move the root forward by it), hipH}.
 *   'bent' = pelvis stays at ONE height (hipY − crouch) → knees always bent (the robot way, and 'try walking like this' for the person);
 *   'straight' = knees almost straight, pelvis rises and falls each step (human way) + heel strike + toe push-off (toe joint bends at the end of stance);
 *   'stand' = still, with knee bend `crouch` (0 = straight legs, bones carry the weight). Arms swing a little. */
export function walker(body, {L1 = .44, L2 = .43, hipY = .9} = {}) { const J = n => body.getObjectByName(n), pel = J('pelvis'), y0 = pel.position.y, dHip = y0 - hipY;
  const set = (n, x) => { const o = J(n); if (o) o.rotation.x = x; };
  return { pose(t, {mode = 'bent', crouch = .12, stride = .28, period = 1.0, lift = .07} = {}) {
    const out = {dist: 0, hipH: hipY};
    if (mode === 'stand') { const h = hipY - crouch; const [a, k] = legIK(0, h - .0, L1, L2); for (const s of ['L', 'R']) { set('hip' + s, a); set('knee' + s, k); set('ankle' + s, -(a + k)); set('toe' + s, 0); } pel.position.y = h + dHip; out.hipH = h; return out; }
    const ph = (t / period) % 1, v = 2 * stride / (period / 2) / 2; out.dist = (t / period) * 2 * stride;
    const foot = u => { // u 0..1 over a full cycle for one leg: 0...5 stance (foot +s → −s), .5..1 swing (−s → +s, lifted)
      if (u < .5) { const w = u / .5; return [lerp(stride, -stride, w), 0, w]; } const w = (u - .5) / .5; return [lerp(-stride, stride, ease(w)), lift * Math.sin(Math.PI * w), -1]; };
    const legs = {L: foot(ph), R: foot((ph + .5) % 1)};
    let h; if (mode === 'bent') h = hipY - crouch; else { const st = legs.L[2] >= 0 ? legs.L : legs.R; h = Math.sqrt(Math.max(0, (L1 + L2 - .02) ** 2 - st[0] ** 2)); }
    pel.position.y = h + dHip; out.hipH = h;
    for (const s of ['L', 'R']) { const [fz, up, w] = legs[s]; let [a, k] = legIK(fz, h - up, L1, L2);
      let toe = 0, ank = -(a + k); if (mode === 'straight' && w >= 0) { if (w < .12) ank += .25 * (1 - w / .12); if (w > .7) { const p = (w - .7) / .3; ank += .45 * p; toe = -.6 * p; } }
      set('hip' + s, a); set('knee' + s, k); set('ankle' + s, ank); set('toe' + s, toe); }
    const sw = Math.sin(ph * Math.PI * 2); set('shoulderL', .25 * sw); set('shoulderR', -.25 * sw); set('elbowL', -.25); set('elbowR', -.25);
    return out; } }; }

/** heightLine(scene, {color}) — a dashed horizontal line (light blue) that follows the hip height + a dot on the pelvis: 'the centre of the body stays at one height'.
 * .set(pelvisWorldPos, k, {from, to}) — from/to = x range of the line. trail(): keeps a ribbon of past heights to show the bob of straight-leg walking. */
export function heightLine(scene, {color = 0x8ea6ff} = {}) { const g = new THREE.Group(); scene.add(g); const m = mat(color, .95); m.depthTest = false;
  const dashes = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.11, .024, .024), m); d.renderOrder = 7; g.add(d); dashes.push(d); }
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.035, 20, 14), mat(color)); g.add(dot); const hist = []; const trailM = new THREE.Mesh(new THREE.BufferGeometry(), mat(0x4f6fe0, .9)); g.add(trailM);
  return { set(p, k, {from = -5, to = 5, z = null, trail = false} = {}) { g.visible = k > .01; m.opacity = .95 * clamp(k); dot.position.copy(p);
      dashes.forEach((d, i) => { const x = from + (i + .5) * (to - from) / 40; d.position.set(x, p.y, z ?? p.z); d.visible = i % 2 === 0; });
      if (trail) { hist.push(p.clone()); if (hist.length > 160) hist.shift(); if (hist.length > 2) { trailM.geometry.dispose(); trailM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hist), Math.min(200, hist.length * 2), .008, 6); } }
      trailM.visible = trail; } }; }

/** boneMuscle(scene, man, {L2}) — overlays for the standing person: light 'bone' capsules along thigh + shin (carry the weight when straight) and a deep-blue 'muscle' on the front of the thigh
 * that swells + darkens as the knee bends. .set(boneK, muscleK) every frame (after posing). Works with pro/humanoid or mannequins (uses hipL/R, kneeL/R world positions). */
export function boneMuscle(scene, man, {L2 = .45} = {}) { const g = new THREE.Group(); scene.add(g); const bm = mat(0xf2efe6, .92), mm = mat(0x4f6fe0, .9);
  const mk = (r, m) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 6, 14), m); o.renderOrder = 6; o.material.depthTest = false; g.add(o); return o; };
  const parts = {}; for (const s of ['L', 'R']) parts[s] = {femur: mk(.018, bm), tibia: mk(.016, bm), quad: mk(.028, mm)};
  const seg = (o, a, b, r = 1) => { const d = b.clone().sub(a), L = d.length(); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.scale.set(r, Math.max(.01, L - .04), r); };
  return { set(boneK, muscleK, bend = 0) { g.visible = boneK > .01 || muscleK > .01; man.updateMatrixWorld(true); for (const s of ['L', 'R']) {
      const H = man.getObjectByName('hip' + s).getWorldPosition(V()), Kn = man.getObjectByName('knee' + s), Kp = Kn.getWorldPosition(V()), A = V(0, -L2, 0).applyMatrix4(Kn.matrixWorld);
      const p = parts[s]; seg(p.femur, H, Kp); seg(p.tibia, Kp, A); p.femur.visible = p.tibia.visible = boneK > .01; bm.opacity = .92 * clamp(boneK);
      const fwd = V(0, 0, 1).applyQuaternion(man.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(.05); seg(p.quad, H.clone().lerp(Kp, .15).add(fwd), Kp.clone().lerp(H, .1).add(fwd), 1 + .3 * clamp(bend));
      p.quad.visible = muscleK > .01; mm.opacity = .9 * clamp(muscleK); } } }; }

/** legRig(rig) — lab/legRig40: .set(kneeBend 0..2.4) bends the knee, keeps the foot on the plate and slides the carriage (hip) to the right height; the dial pointer turns with the motor.
 * Returns the hip height above the foot (m). .spring(on) shows the coil. */
export function legRig(rig, {L1 = .26, L2 = .26} = {}) { const J = n => rig.getObjectByName(n), ca = J('carriage'), y0 = ca.position.y, top = L1 + L2;
  return { set(k) { const h = Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(k)); const [a, kk] = legIK(0, h, L1, L2); J('thigh').rotation.x = a; J('knee').rotation.x = kk; ca.position.y = y0 - (top - h); J('dial').rotation.x = -k * 2; return h; },
    spring(on) { J('spring').visible = !!on; } }; }

/** drawLegGraph(c, t, W, H, {k, stuck}) — Hebrew mini-graph for a floating screen: x = knee angle (מעלות), y = leg length (אורך הרגל). The curve flattens near a straight knee → red 'stuck' zone.
 * k = current knee bend (rad) → dot on the curve. stuck 0..1 fades the red zone + label 'כאן החשבון נתקע'. */
export function drawLegGraph(c, t, W, H, {k = .6, stuck = 1} = {}) { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); const u = W / 100, x0 = 12 * u, x1 = W - 6 * u, y0 = H - 14 * u, y1 = 16 * u;
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#1b1e24'; c.font = `bold ${6 * u}px sans-serif`; c.fillText('אורך הרגל', W - 4 * u, 8 * u); c.textAlign = 'center'; c.font = `${4.6 * u}px sans-serif`; c.fillText('כיפוף הברך', (x0 + x1) / 2, H - 3 * u);
  c.strokeStyle = '#9aa1a8'; c.lineWidth = .5 * u; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
  const L = bend => Math.sqrt(2 + 2 * Math.cos(bend)) / 2, X = b => x0 + (x1 - x0) * b / 2.4, Y = l => y0 - (y0 - y1) * (l - .3) / .7;
  c.globalAlpha = clamp(stuck) * .22; c.fillStyle = '#f0502a'; c.fillRect(x0, y1, X(.35) - x0, y0 - y1); c.globalAlpha = 1;
  c.strokeStyle = '#4f6fe0'; c.lineWidth = 1.2 * u; c.beginPath(); for (let i = 0; i <= 60; i++) { const b = 2.4 * i / 60; i ? c.lineTo(X(b), Y(L(b))) : c.moveTo(X(b), Y(L(b))); } c.stroke();
  c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(X(k), Y(L(k)), 2.6 * u, 0, 7); c.fill(); c.strokeStyle = '#1b1e24'; c.lineWidth = .5 * u; c.stroke();
  if (stuck > .01) { c.globalAlpha = clamp(stuck); c.fillStyle = '#f0502a'; c.font = `bold ${5.4 * u}px sans-serif`; c.textAlign = 'left'; c.fillText('כאן החשבון נתקע', x0 + 2 * u, y1 + 8 * u); c.globalAlpha = 1; } }

/** pushMark(scene) — a small deep-blue arc + arrow at the toe tip for the toe push-off ('דוחף מקצה כף הרגל'). .set(worldPos, k). */
export function pushMark(scene) { const g = new THREE.Group(), m = mat(0x4f6fe0, .95); scene.add(g);
  const a = new THREE.Mesh(new THREE.TorusGeometry(.09, .01, 8, 30, Math.PI * .9), m); a.rotation.y = Math.PI / 2; g.add(a); const h = new THREE.Mesh(new THREE.ConeGeometry(.025, .06, 16), m); h.position.set(0, .09, 0); h.rotation.x = -Math.PI / 2; g.add(h);
  return { set(p, k) { g.visible = k > .01; g.position.copy(p); g.scale.setScalar(.6 + .4 * ease(k)); m.opacity = .95 * clamp(k); } }; }
