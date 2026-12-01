// ep037-rewalk FX (Media pro 2026-12-02). Our own code → CC0. Matte, no glow. For people/mannequin-exo (+ street/rewalkStreet, everyday/wheelchair).
//   const ex = exoWalk(man, {step: 2.0}); each frame: const s = ex.pose(t, {mode: 'walk'}); man.position.copy(start).addScaledVector(dir, s.dist);
//   s = {dist (m walked), n (step #), side 'L'|'R' (swinging leg), u (0..1 in the step), phase 'lean'|'swing'|'settle', lean (torso rad), trigger (true while the lean is past the threshold)}
//   The lean → step rule (the episode's idea): each step starts with the torso leaning forward; when the lean passes the threshold the tilt sensor dot turns light blue and the swing leg's hip + knee
//   motors turn deep blue (#4f6fe0) while that leg swings. Modes: 'walk' | 'stand' | 'sit' | 'standUp' (u = 0..1 progress, pass {k}) | 'sitDown'.
//   leanArc(scene, man) → a light-blue dashed arc + needle beside the torso showing the tilt angle: .update(lean, vis).
import * as THREE from 'three';
const ACC = 0x8ea6ff, DEEP = 0x4f6fe0;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

export function exoWalk(man, {step = 2.0, len = .42, thr = .14} = {}) {
  const J = n => man.getObjectByName(n), P = (n, x, y = 0, z = 0) => { const o = J(n); if (o) o.rotation.set(x, y, z); };
  const pel = J('pelvis'), y0 = pel.position.y;
  // own materials for highlights
  const own = (o, hex) => { if (!o) return null; const ms = []; o.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === hex) { m.material = m.material.clone(); m.material.userData.real = true; ms.push(m.material); } }); return ms; };
  const dot = J('tiltDot'); dot.material = dot.material.clone(); dot.material.userData.real = true; const dot0 = dot.material.color.getHex();
  const cans = {}; for (const k of ['L', 'R']) { cans[k] = ['motorHipCan' + k, 'motorKneeCan' + k].map(n => { const m = J(n); m.material = m.material.clone(); m.material.userData.real = true; return m.material; }); }
  const can0 = cans.L[0].color.getHex();
  const shafts = {L: J('crutchShaftL'), R: J('crutchShaftR')}, tips = {L: J('tipL'), R: J('tipR')};
  const plant = () => { man.updateMatrixWorld(true); for (const k of ['L', 'R']) { const sh = shafts[k]; const c = sh.parent; // keep each crutch near vertical (slight forward tilt) and reaching the ground
      const q = new THREE.Quaternion(); c.parent.getWorldQuaternion(q); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); c.rotation.set(-e.x - .12, 0, 0); c.updateMatrixWorld(true);
      const p = c.getWorldPosition(new THREE.Vector3());
      const gy = man.getWorldPosition(new THREE.Vector3()).y; sh.scale.y = Math.max(.3, (p.y - gy) / Math.cos(.12) / (man.scale.y * 1.78 / 1.72) - .02); } };
  const base = () => { ['torso', 'head', 'hipL', 'hipR', 'kneeL', 'kneeR'].forEach(n => P(n, 0)); pel.position.y = y0; pel.rotation.set(0, 0, 0);
    P('shoulderR', -.22, 0, -.12); P('shoulderL', -.22, 0, .12); P('elbowR', -.35); P('elbowL', -.35); };
  const light = (side, k) => { for (const s of ['L', 'R']) cans[s].forEach(m => m.color.setHex(s === side && k ? DEEP : can0)); };
  return {
    pose(t, {mode = 'walk', k = 0} = {}) {
      base(); let out = {dist: 0, n: 0, side: null, u: 0, phase: 'stand', lean: .05, trigger: false};
      if (mode === 'walk') {
        const n = Math.floor(t / step), u = t / step - n, side = n % 2 ? 'L' : 'R', other = side === 'L' ? 'R' : 'L';
        const lean = u < .3 ? lerp(.05, .24, sm(u / .3)) : u < .85 ? .24 : lerp(.24, .05, sm((u - .85) / .15));
        const w = sm((u - .3) / .55), sw = u >= .3 && u < .85 ? Math.sin(Math.PI * (u - .3) / .55) : 0;
        P('torso', lean); P('head', -lean * .6);
        P('hip' + side, lerp(.22, -.22, w) - .18 * sw); P('knee' + side, .95 * sw + .05);
        P('hip' + other, lerp(-.22, .22, w)); P('knee' + other, .05);
        pel.position.y = y0 - .015 * sw; pel.rotation.z = (side === 'L' ? 1 : -1) * .03 * sw;
        // crutch on the side opposite the swing leg goes forward during the lean
        const cf = u < .3 ? sm(u / .3) : 1; P('shoulder' + other, lerp(-.22, -.45, cf) * (u < .85 ? 1 : 1 - sm((u - .85) / .15)) + (u >= .85 ? -.22 * sm((u - .85) / .15) : 0), 0, (other === 'L' ? 1 : -1) * .12);
        const trigger = lean > thr; dot.material.color.setHex(trigger ? ACC : dot0); light(side, u >= .3 && u < .85);
        out = {dist: (n + w) * len, n, side, u, phase: u < .3 ? 'lean' : u < .85 ? 'swing' : 'settle', lean, trigger};
      } else if (mode === 'sit' || mode === 'standUp' || mode === 'sitDown') {
        const s = mode === 'sit' ? 1 : mode === 'standUp' ? 1 - sm(k) : sm(k);   // s = how seated
        P('hipL', -1.45 * s); P('hipR', -1.45 * s); P('kneeL', 1.5 * s + .05); P('kneeR', 1.5 * s + .05); P('torso', .05 + .25 * s * (1 - s) * 4 * .5 + .1 * s);
        pel.position.y = y0 - .46 * s; dot.material.color.setHex(dot0); light(null, 0); out.phase = mode;
        if (mode !== 'sit') { for (const k2 of ['L', 'R']) cans[k2].forEach(m => m.color.setHex(k > 0 && k < 1 ? DEEP : can0)); }
      } else { dot.material.color.setHex(dot0); light(null, 0); }
      plant(); return out; },
  };
}

/** tilt gauge beside the torso: dashed arc (0 … 25°) + a needle at the current lean, light blue; turns deep blue past the threshold. */
export function leanArc(scene, man, {r = .45, thr = .14} = {}) {
  const g = new THREE.Group(); scene.add(g); const mA = new THREE.MeshStandardMaterial({color: ACC, roughness: .5}), mD = new THREE.MeshStandardMaterial({color: DEEP, roughness: .5}); mA.userData.real = mD.userData.real = true;
  for (let i = 0; i <= 10; i++) { const a = i / 10 * .44, d = new THREE.Mesh(new THREE.BoxGeometry(.008, .03, .008), a > thr ? mD : mA); d.position.set(0, Math.cos(a) * r, Math.sin(a) * r); d.rotation.x = a; g.add(d); }
  const nd = new THREE.Group(); g.add(nd); const bar = new THREE.Mesh(new THREE.BoxGeometry(.012, r, .012), mA); bar.position.y = r / 2; nd.add(bar);
  return { update(lean, vis = 1) { g.visible = vis > .01; const p = man.getObjectByName('pelvis').getWorldPosition(new THREE.Vector3()); g.position.copy(p).add(new THREE.Vector3(.3, .08, 0));
    g.quaternion.copy(man.getWorldQuaternion(new THREE.Quaternion())); nd.rotation.x = lean; bar.material = lean > thr ? mD : mA; } };
}
