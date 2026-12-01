// ep032-poweroff FX (Media pro 2026-12-02 run 22). Our own code → CC0. Matte, light-blue accent, no glow.
// Poses for pro/humanoidSoft (same joints as pro/humanoid: pelvis, torso, neck, head, shoulder/elbow/wrist/hip/knee/ankle L|R) — feet stay planted, the pelvis is solved so nothing floats.
//   collapse(robot, k, {base, side})  k 0 = standing → .55 knees buckle (doll falls, knees forward) → .85 knees ~2 cm above the floor (episode: cut here, "one frame before contact") → 1 kneeling, slumped forward.
//                                       Freeze for the brake beat = keep calling collapse(robot, kHeld) (e.g. .12 — the knees catch and lock).
//   sitPose(robot, k, {seat})           k 0 stand → 1 sitting on a seat of height `seat` (default .40 = playroom32 benchSpot). Place the robot ~.18 m in front of the seat centre (fx moves the pelvis back onto it).
//   sway(robot, t, amp)                 tiny balance correction (ankle/hip wobble of a few mm) — call after the pose, every frame.
//   brake(kneeBrake) → .set(power 0..1, t)   power 1 = coil on (light blue), armature pulled back, springs compressed, gap open, disc free; power 0 = springs push → disc clamped, still. Returns {gap}.
//   powerGauge(c, t, W, H, {pct, alarm})    st.screen painter: battery gauge card (Hebrew %), turns red-orange when alarm = 1 (no glow).
import * as THREE from 'three';
const J = (r, n) => r.getObjectByName(n);
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const TH = .44, SH = .43, PEL = .98, HIP = -.08;   // pro/humanoid leg geometry (thigh, shin, pelvis height, hip offset)

// sagittal two-link: hip angle a (rotation.x, − = thigh forward), knee angle b (+ = shin back). Returns the ankle offset from the hip (y, z).
const leg = (a, b) => ({ y: -TH * Math.cos(a) - SH * Math.cos(a + b), z: -TH * Math.sin(a) - SH * Math.sin(a + b) });
function base(robot) { return robot.userData.pelBase ??= J(robot, 'pelvis').position.clone(); }

export function collapse(robot, k, {lean = 1} = {}) {
  const p = J(robot, 'pelvis'), b = base(robot);
  const fold = sm(0, .85, k), slump = sm(.55, 1, k) * lean;
  const kn = 2.25 * fold, hp = -.55 * fold - .15 * slump;       // knee flex, hip flex
  const L = leg(hp, kn), L0 = leg(0, .06);
  // ankles stay where they were: move the pelvis so the ankle offset is cancelled
  const dy = L.y - L0.y, dz = L.z - L0.z; p.position.set(b.x, b.y - dy, b.z - dz);
  // pelvis tilts forward as the body folds; torso slumps; head drops; arms go limp and swing forward
  p.rotation.x = .35 * fold + .25 * slump;
  for (const s of ['L', 'R']) { J(robot, 'hip' + s).rotation.set(hp - p.rotation.x * 0, 0, (s === 'L' ? -1 : 1) * .06 * fold); J(robot, 'knee' + s).rotation.x = .06 + kn;
    J(robot, 'ankle' + s).rotation.x = -.06 - (hp + kn) - p.rotation.x + .35 * sm(.8, 1, k);   // sole flat → toes curl under at the end
    J(robot, 'shoulder' + s).rotation.set(.04 - .5 * fold - .3 * slump, 0, (s === 'L' ? -1 : 1) * (.06 + .12 * fold));
    J(robot, 'elbow' + s).rotation.x = -.18 - .25 * fold; }
  // the hips also hinge: subtract the pelvis tilt from the hip so the thighs keep the solved angle
  for (const s of ['L', 'R']) J(robot, 'hip' + s).rotation.x = hp - p.rotation.x;
  J(robot, 'torso').rotation.x = .15 * fold + .35 * slump; J(robot, 'neck').rotation.x = .1 * fold + .4 * slump;
  return robot;
}

export function sitPose(robot, k, {seat = .40} = {}) {
  const p = J(robot, 'pelvis'), b = base(robot), f = sm(0, 1, k);
  const hp = -1.45 * f, kn = 1.5 * f; const L = leg(hp, kn), L0 = leg(0, .06);
  p.position.set(b.x, b.y - (L.y - L0.y), b.z - (L.z - L0.z)); p.rotation.x = 0;
  // the solved pelvis lands at ~.47 m when fully sat — nudge it onto the seat
  if (f > 0) p.position.y = THREE.MathUtils.lerp(p.position.y, seat + .08, f * .6);
  for (const s of ['L', 'R']) { J(robot, 'hip' + s).rotation.set(hp, 0, 0); J(robot, 'knee' + s).rotation.x = .06 + kn; J(robot, 'ankle' + s).rotation.x = -.06 - (hp + kn);
    J(robot, 'shoulder' + s).rotation.set(.04 - .35 * f, 0, (s === 'L' ? -1 : 1) * .08); J(robot, 'elbow' + s).rotation.x = -.18 - .9 * f; }
  J(robot, 'torso').rotation.x = .05 * f; J(robot, 'neck').rotation.x = .08 * f;
  return robot;
}

export function sway(robot, t, amp = 1) {
  const a = amp * (.012 * Math.sin(t * 5.3) + .006 * Math.sin(t * 11.7 + 1));
  for (const s of ['L', 'R']) { J(robot, 'ankle' + s).rotation.x += a; J(robot, 'hip' + s).rotation.x -= a * .6; }
  J(robot, 'torso').rotation.z = amp * .008 * Math.sin(t * 3.1);
}

export function brake(b) {
  const arm = J(b, 'armature'), disc = J(b, 'disc'), shaft = J(b, 'shaft'), field = J(b, 'field'), springs = [], cms = []; J(b, 'coil').traverse(o => { if (o.isMesh && o.material.color.r > o.material.color.b * 1.3) { o.material = o.material.clone(); o.material.userData.base = o.material.color.getHex(); cms.push(o.material); } });
  b.traverse(o => { if (/^spring\d+$/.test(o.name)) springs.push(o); });
  const cu = new THREE.Color(0xb8743d), on = new THREE.Color(0x8ea6ff); let ang = 0, lastT = null;
  const GAP = .006;                                              // visual gap (exaggerated ×5 for legibility)
  return { set(power, t = 0) {
    const g = GAP * power; arm.position.y = g;                  // local +y of 'axisY' = world +x (toward the magnet body)
    springs.forEach(s => { const L = s.userData.L; s.scale.y = (L - g) / L; });
    cms.forEach(m => { m.color.setHex(m.userData.base).lerp(on, .75 * power); m.emissive.setHex(0x8ea6ff); m.emissiveIntensity = .15 * power; });
    field.visible = power > .5;
    const dt = lastT === null ? 0 : Math.max(0, t - lastT); lastT = t; ang += dt * 3.5 * power;   // the joint turns only while released
    return {gap: g}; } };
}

export function powerGauge(c, t, W, H, {pct = 20, alarm = 0} = {}) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  const r = H * .16; c.fillStyle = 'rgba(14,17,30,.92)'; c.beginPath(); c.roundRect(0, 0, W, H, r); c.fill();
  const bx = W * .1, by = H * .3, bw = W * .62, bh = H * .4; c.strokeStyle = '#e8ecf7'; c.lineWidth = H * .035; c.beginPath(); c.roundRect(bx, by, bw, bh, bh * .18); c.stroke();
  c.fillStyle = '#e8ecf7'; c.fillRect(bx + bw + H * .02, by + bh * .3, H * .05, bh * .4);
  const col = alarm > .5 ? '#f0502a' : pct <= 25 ? '#ffa53a' : '#8ea6ff'; c.fillStyle = col; const inner = H * .05;
  c.fillRect(bx + inner, by + inner, Math.max(0, (bw - 2 * inner) * pct / 100), bh - 2 * inner);
  c.fillStyle = '#ffffff'; c.font = `700 ${H * .3}px Rubik, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.round(pct) + '%', bx + bw / 2, by + bh / 2 + H * .01);
  c.font = `500 ${H * .14}px Rubik, sans-serif`; c.direction = 'rtl'; c.fillStyle = alarm > .5 ? '#f0502a' : '#b9c3e0'; c.fillText(alarm > .5 ? 'אין חשמל' : 'סוללה', W * .86, H * .5);
}
