// Media pro 2026-12-12 run 27 — home-humanoid pose set for pro/humanoidSoft (also pro/humanoid, humanoidPro — same joint names).
// Inbox 10.12 [from news]: NEO-like poses — carrying a laundry basket, opening a door. Our own work → CC0. No product replica.
//
// News (engine/news/index.html): hero entry  {name:'pro/humanoidSoft', raw:true, pose:'basketCarry'}   ← pose as a STRING = preset from here
//   presets that hold something add it by themselves (e.g. basketCarry → everyday/laundryBasketFull between the hands); hold:false = empty hands.
// Reels: import {applyPose, POSES} from '../props/poses-soft.js';  applyPose(robot, 'doorPull', k)  (k 0..1 blends from the rest pose; call every frame)
//
// Presets (all standing, feet on the floor, robot faces +z):
//   basketCarry  — laundry basket held in front at the waist, both hands on the side handles, slight lean back
//   basketWalk   — same, mid-stride (left leg forward)
//   doorReach    — right hand on a door handle in front of it (frontDoor: robot at x .58, z .5, ry π, camera az −1.0; door closed)
//   doorPull     — door pulled open toward it, right hand still on the handle, half-turned to the guest (frontDoor: robot x .62, z .95, ry π, camera az −1.1; door {door:{y:-.75}})
//   doorWelcome  — host at the open door, facing the guest/camera: left hand on the door edge, right palm open (frontDoor: robot x .3, z .8, ry −.2, camera az .25; door {door:{y:-1.35}})
//   towelFold    — a towel held up by two corners at chest height (holds everyday/towelHeld)
//   shelfPlace   — right arm reaches forward-up to put something on a shelf (~1.6 m), left arm relaxed
//   handOver     — right hand offers an object forward at chest height (palm up), head tilted to the person
//   wave         — friendly wave hello (right arm up)
const S = (x = 0, y = 0, z = 0) => ({x, y, z});
const arms = (side, sh, el, wr = S()) => ({['shoulder' + side]: sh, ['elbow' + side]: el, ['wrist' + side]: wr});
const legsRest = {hipL: S(), hipR: S(), kneeL: S(.06), kneeR: S(.06), ankleL: S(-.06), ankleR: S(-.06)};

export const POSES = {
  basketCarry: { ...legsRest, torso: S(-.06), neck: S(.12), head: S(.06),
    ...arms('L', S(-.42, 0, -.2), S(-1.12), S(0, 0, 0)), ...arms('R', S(-.42, 0, .2), S(-1.12), S(0, 0, 0)),
    _grip: .8, _hold: {item: 'everyday/laundryBasketFull', between: ['palmL', 'palmR'], drop: .02} },
  basketWalk: { torso: S(-.06, .05), neck: S(.1), head: S(.04),
    hipL: S(-.32), kneeL: S(.32), ankleL: S(-.02), hipR: S(.2), kneeR: S(.3), ankleR: S(-.45),
    ...arms('L', S(-.42, 0, -.2), S(-1.12)), ...arms('R', S(-.42, 0, .2), S(-1.12)),
    _lift: -.025, _grip: .8, _hold: {item: 'everyday/laundryBasketFull', between: ['palmL', 'palmR'], drop: .02} },
  doorReach: { ...legsRest, torso: S(.06, -.12), neck: S(.18, .1), head: S(.08),
    ...arms('R', S(-.78, 0, -.05), S(-.42), S(0, -.4, 0)), ...arms('L', S(.06, 0, -.08), S(-.25)), _gripR: .7 },
  doorPull: { torso: S(-.02, .35), neck: S(.05, -.25), head: S(0, -.1),
    hipL: S(.12), kneeL: S(.1), ankleL: S(-.2), hipR: S(-.18), kneeR: S(.22), ankleR: S(-.06),
    ...arms('R', S(-.95, 0, .35), S(-.55), S(0, -.6, 0)), ...arms('L', S(.1, 0, -.1), S(-.3)), _gripR: .7 },
  doorWelcome: { ...legsRest, torso: S(0, .15), neck: S(.04, -.2), head: S(0, 0, .06),
    ...arms('L', S(-.35, 0, -1.05), S(-.3), S(0, .3, 0)), ...arms('R', S(-.7, 0, .55), S(-.5), S(0, -1.2, 0)), _gripL: .6, _gripR: .1 },
  towelFold: { ...legsRest, torso: S(.02), neck: S(.22), head: S(.08),
    ...arms('L', S(-1.05, 0, -.12), S(-.75), S(0, 0, 0)), ...arms('R', S(-1.05, 0, .12), S(-.75), S(0, 0, 0)),
    _grip: .9, _hold: {item: 'everyday/towelHeld', between: ['palmL', 'palmR'], drop: -.01} },
  shelfPlace: { ...legsRest, torso: S(-.04, -.1), neck: S(-.25), head: S(-.05),
    ...arms('R', S(-2.35, 0, .12), S(-.55), S(0, 0, 0)), ...arms('L', S(.05, 0, -.08), S(-.3)), _gripR: .6 },
  handOver: { ...legsRest, torso: S(.05), neck: S(.15, -.15), head: S(.05, 0, .08),
    ...arms('R', S(-1.25, 0, .08), S(-.3), S(0, -1.4, 0)), ...arms('L', S(.04, 0, -.08), S(-.22)), _gripR: .25 },
  // run 31 (2026-12-24, inbox 24.12 [from news]): dish loading, parts box, piano
  dishLoad: { torso: S(.55), neck: S(.25), head: S(.1), hipL: S(-.35), hipR: S(-.25), kneeL: S(.55), kneeR: S(.45), ankleL: S(-.2), ankleR: S(-.2),
    ...arms('L', S(-.55, 0, -.12), S(-.55), S(0, 0, 0)), ...arms('R', S(-.55, 0, .12), S(-.55), S(0, 0, 0)),
    _lift: -.06, _grip: .55, _hold: {item: 'everyday/plate31', between: ['palmL', 'palmR'], drop: .01} },
  boxCarry: { ...legsRest, torso: S(-.04), neck: S(.14), head: S(.06),
    ...arms('L', S(-.5, 0, -.12), S(-1.0), S(0, 0, 0)), ...arms('R', S(-.5, 0, .12), S(-1.0), S(0, 0, 0)),
    _grip: .75, _hold: {item: 'pro/partBox31', between: ['palmL', 'palmR'], drop: .0} },
  pianoPlay: { ...legsRest, torso: S(.18), neck: S(.25), head: S(.1),
    ...arms('L', S(-.3, 0, -.08), S(-1.05), S(.35, 0, 0)), ...arms('R', S(-.3, 0, .08), S(-1.05), S(.35, 0, 0)), _grip: .3 },
  wave: { ...legsRest, neck: S(.02, -.08), head: S(0, 0, .1),
    ...arms('R', S(-.25, 0, 2.35), S(-1.2, 0, 0), S(0, 0, 0)), ...arms('L', S(.04, 0, -.08), S(-.22)), _gripR: 0 },
};

/** Blend robot joints from the rest pose to preset `name` (k 0..1). Hands curl with _grip/_gripL/_gripR. Returns the preset. */
export function applyPose(robot, name, k = 1) {
  const P = typeof name === 'string' ? POSES[name] : name; if (!P) return null;
  const R0 = robot.userData.rest ??= (() => { const r = {}; robot.traverse(o => { if (o.name) r[o.name] = o.rotation.clone(); }); return r; })();
  for (const [n, v] of Object.entries(P)) { if (n[0] === '_') continue; const o = robot.getObjectByName(n); if (!o || !R0[n]) continue; const r = R0[n];
    o.rotation.set(r.x + (v.x - r.x) * k, r.y + (v.y - r.y) * k, r.z + (v.z - r.z) * k); }
  const pel = robot.getObjectByName('pelvis'); if (pel) { pel.userData.y0 ??= pel.position.y; pel.position.y = pel.userData.y0 + (P._lift || 0) * k; }
  for (const side of ['L', 'R']) { const g = (P['_grip' + side] ?? P._grip ?? 0) * k;
    robot.traverse(o => { if ((o.name.startsWith('f' + side) || o.name.startsWith('thumb' + side)) && R0[o.name]) o.rotation.x = R0[o.name].x - (o.name.startsWith('thumb') ? .55 : .8) * g; }); }
  return P;
}

/** Put a held item (Object3D with a 'gripSpot' child) between the two palms of a posed robot. Item becomes a child of the robot root. */
export function attachHeld(robot, item, hold) {
  robot.updateMatrixWorld(true);
  const a = robot.getObjectByName(hold.between[0]).getWorldPosition(new THREE_V()), b = robot.getObjectByName(hold.between[1]).getWorldPosition(new THREE_V());
  const mid = a.add(b).multiplyScalar(.5); robot.worldToLocal(mid);
  const gs = item.getObjectByName('gripSpot'); const off = gs ? gs.position : {x: 0, y: 0, z: 0};
  const sc = robot.scale.x || 1; item.scale.setScalar(1 / sc * (item.scale.x || 1));
  item.position.set(mid.x - off.x, mid.y - off.y - (hold.drop || 0), mid.z - off.z); robot.add(item); return item;
}
// tiny local Vector3 so this module has no 'three' import (works in news + reels importmaps alike)
class THREE_V { constructor() { this.x = this.y = this.z = 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; } multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  applyMatrix4(m) { const e = m.elements, x = this.x, y = this.y, z = this.z, w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w; return this; }
  setFromMatrixPosition(m) { const e = m.elements; return this.set(e[12], e[13], e[14]); } }
