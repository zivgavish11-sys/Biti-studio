// ep050-bionichand — generic myoelectric arm (in-house CC0, no brand / not a replica of a real product).
// Local frame of every part: origin = elbow, +z = along the forearm to the fingers, +y = back of the hand (dorsal), −y = palm. Left arm (thumb at −x).
// bionicArm()  → {g, socket, hand, fingers[5], set({close, grip, xray, socketOn}), sensors[2], board, motors[5], button, wires}
// residualLimb() → {g, skin, muscles: {flex, ext}, set({contract: {flex, ext}, xray})}
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));
export const ACC = 0x8ea6ff, DEEP = 0x4f6fe0;
const M = (color, rough = .55, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, p, parent, name) => { const o = new THREE.Mesh(g, m); if (p) o.position.copy(p); o.castShadow = o.receiveShadow = true; if (name) o.name = name; parent.add(o); return o; };

// tapered, slightly flattened forearm tube (z 0 → len), radius r0 → r1
function taper(r0, r1, len, seg = 40, flat = .82) {
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 6, true); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2); g.scale(1.12, flat, 1); g.computeVertexNormals(); return g;
}

export function residualLimb({len = .245, r0 = .046, r1 = .031} = {}) {
  const g = new THREE.Group(); g.name = 'residualLimb';
  const skinM = M(0xc58f6a, .6, 0, {transparent: true, opacity: 1}); skinM.userData.skin = true;
  const skin = mesh(taper(r0, r1, len), skinM, null, g, 'skin');
  const cap = mesh(new THREE.SphereGeometry(r1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skinM, V(0, 0, len), g, 'skinCap'); cap.rotation.x = Math.PI / 2; cap.scale.set(1.12, .82, .9);
  // inside: two bones + two muscle groups (flexors on the palm side −y, extensors on the back +y)
  const ins = new THREE.Group(); ins.name = 'insides'; g.add(ins);
  const boneM = M(0xf1ece2, .7);
  for (const x of [-.012, .013]) { const b = mesh(new THREE.CylinderGeometry(.0055, .0065, len * .97, 12), boneM, V(x, 0, len * .49), ins); b.rotation.x = Math.PI / 2; }
  const musM = () => M(DEEP, .5, 0, {transparent: true, opacity: 1});
  const muscle = (y, name) => { const o = mesh(new THREE.SphereGeometry(1, 36, 20), musM(), V(0, y, len * .42), ins, name); o.userData.y = y; o.userData.base = V(.017, .0125, len * .34); o.scale.copy(o.userData.base);
    // tendon toward the wrist
    const tn = mesh(new THREE.CylinderGeometry(.003, .004, len * .34, 8), M(0xe9e4f2, .5), V(0, y * .8, len * .8), ins); tn.rotation.x = Math.PI / 2; return o; };
  const flex = muscle(-.016, 'flex'), ext = muscle(.016, 'ext');
  return {g, skin, cap, ins, muscles: {flex, ext}, len, r0, r1,
    set({contract = {flex: 0, ext: 0}, xray = 0} = {}) {
      const xr = ease(xray); skinM.opacity = 1 - .7 * xr; skinM.depthWrite = xr < .5; skinM.transparent = true; ins.visible = xr > .02;
      for (const [k, o] of [['flex', flex], ['ext', ext]]) { const c = ease(contract[k] || 0), b = o.userData.base; o.scale.set(b.x * (1 + .22 * c), b.y * (1 + .3 * c), b.z * (1 - .14 * c)); o.position.z = len * (.42 - .03 * c);
        o.material.color.setHex(DEEP).lerp(new THREE.Color(ACC), .55 * c); }
    }};
}

export function bionicArm({len = .245} = {}) {
  const g = new THREE.Group(); g.name = 'bionicArm';
  const shellM = M(0x2a2f38, .42, .15), shell2 = M(0xe9eaec, .38, .05), jointM = M(0x40454e, .4, .5), padM = M(0x55595f, .85), accM = M(ACC, .45);
  const shells = []; const S = (o) => { shells.push(o); return o; };
  // ---- socket (sleeve) over the forearm: slides along z with socketOn ----
  const socket = new THREE.Group(); socket.name = 'socket'; g.add(socket);
  S(mesh(taper(.054, .037, len - .02, 48, .84), shellM, V(0, 0, .02), socket, 'socketShell')).material = shellM;
  const shellIn = mesh(taper(.0515, .0345, len - .02, 48, .84), M(0x15181d, .8, 0, {side: THREE.BackSide}), V(0, 0, .02), socket); S(shellIn);
  const rim = mesh(new THREE.TorusGeometry(.054, .0045, 10, 48), accM, V(0, 0, .022), socket, 'rim'); rim.scale.set(1.12, .84, 1); S(rim);
  // a light-blue side stripe (brand accent)
  { const st = mesh(new THREE.BoxGeometry(.004, .012, len * .62), accM, V(.058, .006, len * .5), socket); st.rotation.y = -.06; S(st); }
  // EMG sensors on the inner wall (flexor −y, extensor +y), wires to the wrist board
  const sensors = []; for (const [y, n] of [[-1, 'sensFlex'], [1, 'sensExt']]) {
    const s = new THREE.Group(); s.name = n; s.position.set(0, y * .029, .115); socket.add(s);
    const d = mesh(new THREE.CylinderGeometry(.011, .011, .004, 28), M(0xb9bec6, .25, .9), V(0, 0, 0), s);
    const c = mesh(new THREE.CylinderGeometry(.005, .005, .0045, 20), M(ACC, .4, 0, {emissive: ACC, emissiveIntensity: 0}), V(0, 0, 0), s); c.name = n + 'Led';
    s.userData.led = c.material; sensors.push(s); }
  const wireM = M(ACC, .5, 0, {emissive: ACC, emissiveIntensity: 0}); const wires = [];
  for (const [i, y] of [[0, -.03], [1, .03]]) { const pts = [V(0, y, .118), V(.012 * (i ? 1 : -1), y * .9, .18), V(.008, y * .6, .245), V(0, 0, .262)];
    const w = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .0018, 6), wireM, null, socket); w.userData.path = pts; wires.push(w); }
  // battery under the forearm, inside the socket
  const battery = new THREE.Group(); battery.name = 'battery'; battery.position.set(0, -.024, .06); socket.add(battery);
  for (let i = 0; i < 2; i++) { const c = mesh(new THREE.CylinderGeometry(.008, .008, .05, 16), M(0x6d7480, .4, .3), V((i - .5) * .018, 0, 0), battery); c.rotation.x = Math.PI / 2; }
  // ---- wrist + hand ----
  const hand = new THREE.Group(); hand.name = 'hand'; hand.position.set(0, 0, len + .012); socket.add(hand);
  const wrist = mesh(new THREE.CylinderGeometry(.033, .035, .026, 36), jointM, V(0, 0, .006), hand, 'wrist'); wrist.rotation.x = Math.PI / 2; wrist.scale.set(1.12, .84, 1); S(wrist);
  const wristRing = mesh(new THREE.TorusGeometry(.0345, .0025, 8, 40), accM, V(0, 0, .019), hand); wristRing.scale.set(1.12, .84, 1); S(wristRing);
  const palmL = .095, palmW = .084, palmT = .03;
  const palm = mesh(new RoundedBoxGeometry(palmW, palmT, palmL, 4, .012), shellM, V(0, -.002, .02 + palmL / 2), hand, 'palm'); S(palm);
  const back = mesh(new RoundedBoxGeometry(palmW * .96, .012, palmL * .9, 4, .006), shell2, V(0, palmT / 2 + .002, .02 + palmL / 2), hand, 'backCover'); S(back);
  const stripe = mesh(new THREE.BoxGeometry(palmW * .7, .0025, .006), accM, V(0, palmT / 2 + .0085, .02 + palmL * .2), hand); S(stripe);
  // grip button on the back of the hand
  const button = new THREE.Group(); button.name = 'button'; button.position.set(.018, palmT / 2 + .009, .02 + palmL * .55); hand.add(button);
  { const b = mesh(new THREE.CylinderGeometry(.0085, .0085, .004, 28), M(0x1b1e24, .4), V(0, 0, 0), button); const r = mesh(new THREE.TorusGeometry(.0085, .0016, 8, 30), accM, V(0, .002, 0), button); r.rotation.x = Math.PI / 2; S(b); S(r); }
  // insides of the hand: board + five motors (one per finger + thumb)
  const hIns = new THREE.Group(); hIns.name = 'handInsides'; hand.add(hIns);
  const board = mesh(new THREE.BoxGeometry(palmW * .7, .003, palmL * .42), M(0x1d2a44, .5), V(0, .006, .02 + palmL * .3), hIns, 'board');
  const chipM = M(ACC, .4, 0, {emissive: ACC, emissiveIntensity: 0}); const chip = mesh(new THREE.BoxGeometry(.014, .003, .014), chipM, V(0, .0085, .02 + palmL * .3), hIns, 'chip');
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(.004, .0025, .003), M(0x9aa3b0, .4, .6), V(-.022 + i * .009, .008, .02 + palmL * .4), hIns);
  const motors = []; const FX = [.031, .011, -.009, -.028];   // finger roots: pinky (+x) … index (−x)  [left hand, palm down: thumb at −x]
  const FL = [[.034, .026], [.04, .03], [.044, .032], [.041, .031]];   // pinky, ring, middle, index (proximal, distal) — index slightly shorter than middle
  for (let i = 0; i < 4; i++) { const m = mesh(new THREE.CylinderGeometry(.0065, .0065, .042, 18), M(DEEP, .45, .2), V(FX[i], -.006, .02 + palmL * .62), hIns, 'motor' + i); m.rotation.x = Math.PI / 2; motors.push(m); }
  { const m = mesh(new THREE.CylinderGeometry(.0065, .0065, .03, 18), M(DEEP, .45, .2), V(-.03, -.006, .045), hIns, 'motor4'); m.rotation.x = Math.PI / 2; m.rotation.z = .5; motors.push(m); }
  // fingers: two segments each, knuckle joints rotate about x
  const fingers = [];
  const seg = (L, w, parent, z0) => { const j = new THREE.Group(); j.position.z = z0; parent.add(j);
    const s = mesh(new RoundedBoxGeometry(w, w * .9, L, 3, w * .42), shellM, V(0, 0, L / 2), j); S(s);
    const kn = mesh(new THREE.CylinderGeometry(w * .48, w * .48, w * 1.05, 18), jointM, V(0, 0, 0), j); kn.rotation.z = Math.PI / 2; S(kn); return j; };
  for (let i = 0; i < 4; i++) { const root = new THREE.Group(); root.position.set(FX[i], -.002, .02 + palmL + .002); hand.add(root);
    const w = i === 0 ? .0145 : .0165; const p = seg(FL[i][0], w, root, 0); const d = seg(FL[i][1], w * .93, p, FL[i][0] + .002);
    const tip = mesh(new RoundedBoxGeometry(w * .8, w * .4, FL[i][1] * .55, 2, w * .18), padM, V(0, -w * .38, FL[i][1] * .55), d); S(tip);
    root.rotation.y = (i - 1.5) * -.035; fingers.push({root, p, d, L: FL[i]}); }
  // thumb: base on the palm side near the wrist (−x), rotates toward the palm
  const tRoot = new THREE.Group(); tRoot.position.set(-palmW / 2 + .006, -.011, .052); hand.add(tRoot);
  tRoot.rotation.set(0, -.75, 0);
  const tp = seg(.042, .019, tRoot, 0), td = seg(.032, .017, tp, .044);
  { const tip = mesh(new RoundedBoxGeometry(.014, .007, .016, 2, .003), padM, V(0, -.007, .017), td); S(tip); }
  fingers.push({root: tRoot, p: tp, d: td, thumb: true});
  shells.forEach(o => { const ms = Array.isArray(o.material) ? o.material : [o.material]; o.userData.m0 = ms.map(x => ({op: x.opacity, tr: x.transparent})); });
  const insides = [hIns, battery, ...sensors, ...wires];
  const ghostMats = new Map();
  const ghost = (o, xr) => { if (!ghostMats.has(o)) { const src = o.material; const c = src.clone(); c.transparent = true; c.depthWrite = false; ghostMats.set(o, {src, c}); }
    const G = ghostMats.get(o); if (xr < .01) { o.material = G.src; return; } o.material = G.c; G.c.opacity = 1 - .86 * xr; };
  let state = {};
  return {g, socket, hand, fingers, sensors, board, chip, motors, button, wires, battery, len,
    /** close 0..1 per finger (number or [5]); grip: 'power' | 'pinch' | 'fist' | 'point'; xray 0..1; socketOn 0..1 (0 = slid off past the fingers) */
    set({close = 0, grip = 'power', xray = 0, xrayHand = null, glow = {}, socketOff = 0} = {}) {
      state = {close, grip, xray};
      const cl = i => Array.isArray(close) ? close[i] : close;
      for (let i = 0; i < 4; i++) { const c = cl(i), F = fingers[i];
        if (grip === 'pinch' && i === 3) { F.p.rotation.x = 1.2 * c; F.d.rotation.x = 1.0 * c; }          // index meets the thumb
        else { F.p.rotation.x = 1.45 * c; F.d.rotation.x = (grip === 'fist' ? 1.5 : 1.25) * c; } }
      { const c = cl(4), T = fingers[4]; const TG = {power: [.75, .25, .25, .3], fist: [1.0, 1.2, .3, .5], pinch: [.55, .15, .25, .3], point: [1.0, 1.2, .3, .5]}[grip] || [.75, .25, .25, .3];
        T.root.rotation.set(TG[0] * c, -.75 + (TG[1] + .75) * c, 0); T.p.rotation.x = TG[2] * c; T.d.rotation.x = TG[3] * c; }
      const xr = ease(xray), xh = ease(xrayHand ?? xray); const inHand = o => { for (let q = o; q; q = q.parent) if (q === hand) return true; return false; };
      shells.forEach(o => ghost(o, inHand(o) ? xh : xr)); hIns.visible = xh > .02; battery.visible = xr > .02; wires.forEach(w => w.visible = xr > .02);
      sensors.forEach((s, i) => { s.visible = xr > .02; s.userData.led.emissiveIntensity = (glow.sens?.[i] ?? 0) * 1.4; });
      wireM.emissiveIntensity = (glow.wire ?? 0) * 1.2; chipM.emissiveIntensity = (glow.chip ?? 0) * 1.6;
      motors.forEach((m, i) => { const k = glow.motor?.[i] ?? glow.motorAll ?? 0; m.material.color.setHex(DEEP).lerp(new THREE.Color(ACC), .6 * k); });
      socket.position.z = socketOff;
    },
    /** world positions of a point along a wire (0..1) */
    wirePoint(i, u) { const p = wires[i].userData.path; const c = new THREE.CatmullRomCurve3(p); return socket.localToWorld(c.getPoint(u)); },
  };
}

// a soft dissolve for the lost natural hand: dots that drift off + fade
export function dust(scene, n = 160) {
  const geo = new THREE.SphereGeometry(.0025, 6, 4); const m = new THREE.MeshBasicMaterial({color: 0xe9c2a2, transparent: true, toneMapped: false}); m.userData.real = true;
  const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; scene.add(im); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const rnd = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.55; return s - Math.floor(s); };
  return {im, set(k, pts) {   // pts(i) → start world pos
    im.visible = k > .001 && k < .999; if (!im.visible) return;
    for (let i = 0; i < n; i++) { const p0 = pts(i), u = ease((k - rnd(i, 1) * .35) / .65); if (u <= 0 || u >= 1) { im.setMatrixAt(i, zero); continue; }
      const p = p0.clone().add(V((rnd(i, 2) - .5) * .12 * u, .12 * u + (rnd(i, 3)) * .05 * u, (rnd(i, 4) - .2) * .1 * u)); im.setMatrixAt(i, m4.compose(p, q, one.clone().setScalar(1 - u))); }
    im.instanceMatrix.needsUpdate = true; m.opacity = 1 - k * .5; }};
}
