// ep033-grandma FX (Media pro 2026-12-02 run 22). Our own code → CC0. Matte, light-blue accent, no glow. For people/mannequin-elder + robots/fallCatcher (+ buildings/elderApt33).
//   elderPose(elder, name, k, {t, seat})  blend the rest pose (a little stooped) → a named pose, k 0..1:
//        'walk' (cycle with t, slow short steps) · 'slip' (right foot shoots forward on the mat, body tips back, arms fly up) · 'caught' (sagging into the airbags, hands on the bars)
//        'sit' (armchair: put the elder's origin at chairSpot with y = 0; seat top = seat, default .46) · 'reach' (right arm up to the high shelf) · 'bend' (bends to pick something off the floor)
//        Chain two poses: elderPose(e, 'slip', 1) then elderPose(e, 'caught', k2, {add: true}) — 'add' blends from the CURRENT pose instead of the rest pose.
//   lift(bot, k)        k 0 = low (bars .72 m, carrier back) → 1 = standing height (bars 1.05 m, carrier forward over her hips) — the parallelogram keeps the bars level.
//   arms(bot, k)        k 0 = closed around her → 1 = swung open (to step in / out).
//   airbags(bot, k)     k 0 = packed in the pods → 1 = inflated (eased with a small overshoot: pass k straight from a 0..1 ramp; 'fast' ≈ .25 s ramp).
//   roll(bot, dist)     turn all wheels for a travelled distance (m) — call with the robot's path length.
//   statusLight(bot, hex) recolour the small light-blue status bar (e.g. 0xffa53a = alert). No glow.
import * as THREE from 'three';
const J = (r, n) => r.getObjectByName(n);
const S = 1.58 / 1.72;
const POSES = {
  slip: {pelvis: [0, -.16, -.12], pelvisR: [-.3, 0, .05], torso: [-.35, 0, 0], head: [.25, 0, 0], hipR: [-1.0, 0, -.05], kneeR: [.05, 0, 0], hipL: [.15, 0, .05], kneeL: [.75, 0, 0],
    shoulderL: [-1.7, 0, .7], elbowL: [-.5, 0, 0], shoulderR: [-1.5, 0, -.8], elbowR: [-.4, 0, 0]},
  caught: {pelvis: [0, -.14, -.05], pelvisR: [-.12, 0, .03], torso: [.1, 0, 0], head: [.15, 0, 0], hipR: [-.45, 0, -.04], kneeR: [.55, 0, 0], hipL: [-.3, 0, .04], kneeL: [.6, 0, 0],
    shoulderL: [-.55, 0, .45], elbowL: [-1.0, 0, 0], shoulderR: [-.55, 0, -.45], elbowR: [-1.0, 0, 0]},
  sit: {pelvis: [0, 0, 0], pelvisR: [0, 0, 0], torso: [.12, 0, 0], head: [-.05, 0, 0], hipR: [-1.5, 0, -.06], kneeR: [1.45, 0, 0], hipL: [-1.5, 0, .06], kneeL: [1.45, 0, 0],
    shoulderL: [.15, 0, .3], elbowL: [-.95, 0, 0], shoulderR: [.15, 0, -.3], elbowR: [-.95, 0, 0]},
  reach: {pelvis: [0, .01, 0], pelvisR: [0, 0, 0], torso: [-.04, 0, -.06], head: [-.4, 0, 0], hipR: [0, 0, 0], kneeR: [0, 0, 0], hipL: [0, 0, 0], kneeL: [0, 0, 0],
    shoulderR: [-2.75, 0, -.12], elbowR: [-.15, 0, 0], shoulderL: [.05, 0, .1], elbowL: [-.4, 0, 0]},
  bend: {pelvis: [0, -.14, -.12], pelvisR: [.35, 0, 0], torso: [.55, 0, 0], head: [.1, 0, 0], hipR: [-.9, 0, -.05], kneeR: [.85, 0, 0], hipL: [-.75, 0, .05], kneeL: [.75, 0, 0],
    shoulderR: [-1.0, 0, -.05], elbowR: [-.1, 0, 0], shoulderL: [-.3, 0, .2], elbowL: [-.6, 0, 0]},
};
const NAMES = ['torso', 'head', 'hipL', 'hipR', 'kneeL', 'kneeR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR'];
function rest(e) { if (e.userData.rest) return e.userData.rest; const r = {}; for (const n of [...NAMES, 'pelvis']) { const o = J(e, n); r[n] = {rot: o.rotation.toArray().slice(0, 3)}; } r.pelvisPos = J(e, 'pelvis').position.toArray(); return (e.userData.rest = r); }
export function elderPose(e, name, k = 1, {t = 0, seat = .46, add = false} = {}) {
  const r = rest(e), pel = J(e, 'pelvis');
  const cur = n => add ? J(e, n).rotation.toArray().slice(0, 3) : r[n].rot;
  const lerp3 = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
  let P = POSES[name];
  if (name === 'walk') { const w = Math.sin(t * 5.2), w2 = Math.sin(t * 5.2 + Math.PI);
    P = {pelvis: [0, -.005 * Math.abs(w), 0], pelvisR: [0, .04 * w, 0], torso: [.22, 0, 0], head: [-.1, 0, 0], hipL: [-.25 * w, 0, 0], hipR: [-.25 * w2, 0, 0], kneeL: [.1 + .35 * Math.max(0, w2), 0, 0], kneeR: [.1 + .35 * Math.max(0, w), 0, 0],
      shoulderL: [.15 * w2, 0, .1], shoulderR: [.15 * w, 0, -.1], elbowL: [-.4, 0, 0], elbowR: [-.4, 0, 0]}; }
  if (!P) return e;
  for (const n of NAMES) if (P[n]) J(e, n).rotation.set(...lerp3(cur(n), P[n]));
  const p0 = add ? pel.position.toArray() : r.pelvisPos, pr0 = add ? pel.rotation.toArray().slice(0, 3) : r.pelvis.rot;
  let tgt = [r.pelvisPos[0] + P.pelvis[0], r.pelvisPos[1] + P.pelvis[1], r.pelvisPos[2] + P.pelvis[2]];
  if (name === 'sit') tgt = [r.pelvisPos[0], (seat + .05) / S, r.pelvisPos[2]];
  pel.position.set(...p0.map((v, i) => v + (tgt[i] - v) * k)); pel.rotation.set(...lerp3(pr0, P.pelvisR));
  return e;
}

export function lift(bot, k) {
  const L = .72, a = THREE.MathUtils.degToRad(30 + 42 * Math.min(1, Math.max(0, k)));
  for (const s of ['L', 'R']) for (const j of [0, 1]) J(bot, 'link' + s + j).rotation.x = a;
  J(bot, 'carrier').position.set(0, .36 + L * Math.sin(a), -.02 - L * Math.cos(a));
  return bot;
}
export function arms(bot, k) { J(bot, 'armL').rotation.y = -.75 * k; J(bot, 'armR').rotation.y = .75 * k; return bot; }
export function airbags(bot, k) {
  const x = Math.min(1, Math.max(0, k)), e = x < 1 ? 1 - Math.pow(1 - x, 3) + .12 * Math.sin(x * Math.PI) : 1;   // fast start, small overshoot
  for (const s of ['L', 'R']) { const a = J(bot, 'airbag' + s); a.visible = x > .001; a.scale.set(Math.max(.001, e), Math.max(.001, .35 + .65 * e), Math.max(.001, .45 + .55 * e)); }
  return bot;
}
export function roll(bot, dist) { for (const n of ['wheel0', 'wheel1']) J(bot, n).rotation.x = dist / .05; for (const n of ['drive0', 'drive1']) J(bot, n).rotation.x = dist / .09; return bot; }
export function statusLight(bot, hex = 0x8ea6ff) { const m = J(bot, 'statusLight'); if (m && m.material) { m.material = m.material.clone(); m.material.color.setHex(hex); m.material.emissive.setHex(hex); } return bot; }
