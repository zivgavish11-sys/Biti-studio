// ep036-gate FX (Media pro 2026-12-02). Our own code → CC0. Matte, no glow. For buildings/gateEntrance, outdoor/slidingGate, people/mannequin-schoolkid.
//   const ent = await M('buildings/gateEntrance'); const G = gateRig(ent); G.set(k)          // 0 closed → 1 open (1.25 rad), aims the ram
//   const bm = beam(scene, S(ent,'beamA'), S(ent,'beamB')); bm.set(1, {cut: kidPoint|null, t})  // dashed invisible-beam line (light blue; red #f0502a after the cut point = interrupted)
//   const gm = gapMeter(scene, ent); gm.update(1) → mm                                           // the hinge-side gap: deep-blue dashed bar pillar face ↔ spine + returns the gap in mm (→ st.callout)
//   edgePress(ent).set(k)   // squash the rubber safety edge (k 0..1) + the yellow strip turns red at k > .5
//   kidPose(kid, 'walk'|'stand'|'reach'|'freeze'|'lookUp', t)
import * as THREE from 'three';
const ACC = 0x8ea6ff, DEEP = 0x4f6fe0, RED = 0xf0502a;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const WP = (o, n) => o.getObjectByName(n).getWorldPosition(V());

/** dashes along a segment: InstancedMesh of short capsules. api .draw(a, b, {vis, cut, t, speed}) */
function dashes(scene, {r = .012, dash = .07, gap = .05, max = 200, color = ACC} = {}) {
  const geo = new THREE.CylinderGeometry(r, r, dash, 8); geo.rotateX(Math.PI / 2);
  const mk = c => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .5}); m.userData.real = true; const im = new THREE.InstancedMesh(geo, m, max); im.count = 0; im.castShadow = false; im.frustumCulled = false; scene.add(im); return im; };
  const A = mk(color), Bm = mk(RED), d = new THREE.Object3D();
  return { meshA: A, meshB: Bm,
    draw(a, b, {vis = 1, cut = null, t = 0, speed = .4} = {}) {
      const L = a.distanceTo(b), dir = b.clone().sub(a).normalize(), step = dash + gap, off = (t * speed) % step; let na = 0, nb = 0;
      const cutD = cut ? Math.max(0, Math.min(L, cut.clone().sub(a).dot(dir))) : L + 1;
      if (vis > .01) for (let s = off; s < L * vis - dash / 2 && na + nb < max; s += step) { d.position.copy(a).addScaledVector(dir, s + dash / 2); d.lookAt(d.position.clone().add(dir)); d.updateMatrix();
        if (s < cutD) A.setMatrixAt(na++, d.matrix); else Bm.setMatrixAt(nb++, d.matrix); }
      A.count = na; Bm.count = nb; A.instanceMatrix.needsUpdate = Bm.instanceMatrix.needsUpdate = true; return L; } };
}

/** swing gate rig: set(k) → leaf .rotation.y = k * open, ram aimed at the leaf bracket with the rod stretched. */
export function gateRig(ent, {open = 1.25} = {}) {
  const leaf = ent.getObjectByName('leaf'), ram = ent.getObjectByName('motorArm'), rod = ent.getObjectByName('ramRod'), br = leaf.getObjectByName('ramBracket');
  return { leaf, set(k) { leaf.rotation.y = k * open; ent.updateMatrixWorld(true);
    const p = br.getWorldPosition(V()), q = ram.parent.worldToLocal(p.clone()); ram.lookAt(p); ram.updateMatrixWorld(true);
    rod.scale.z = Math.max(.05, ram.position.distanceTo(q) - .62); ent.updateMatrixWorld(true); } };
}
/** sliding gate rig: set(k) → leaf x 0 → −5.2, pinion turns. */
export function slideRig(g) { const leaf = g.getObjectByName('leaf'), pn = g.getObjectByName('pinion'); return { set(k) { leaf.position.x = -5.2 * k; pn.rotation.y = k * 5.2 / .04; } }; }

/** the photocell beam as a dashed line A→B (light blue). opts.cut = a world point where the beam is interrupted (the rest turns red). */
export function beam(scene, a, b, opts = {}) { const D = dashes(scene, {r: .016, dash: .07, gap: .045, ...opts});
  return { set(vis, {cut = null, t = 0} = {}) { D.draw(a, b, {vis, cut, t}); }, move(na, nb) { a = na; b = nb; } }; }

/** hinge-side gap meter: a deep-blue dashed bar from the hinge pillar face to the leaf spine, at the spine's height. update(vis) → gap in mm (call after gateRig.set). */
export function gapMeter(scene, ent, {y = 1.0} = {}) { const D = dashes(scene, {r: .008, dash: .02, gap: .012, color: DEEP});
  const face = ent.getObjectByName('pillarHinge').getWorldPosition(V()).x + .25;   // inner face of the hinge pillar (opening side)
  return { update(vis = 1, t = 0) { const e = WP(ent, 'spineEdge'); e.y = y; const f = V(face, y, e.z); D.draw(f, e, {vis, t: 0}); return Math.round(Math.abs(e.x - face) * 1000); },
    world() { const e = WP(ent, 'spineEdge'); return V((e.x + face) / 2, y, e.z); } };
}

/** rubber safety edge squash + the sensor strip turns red when pressed (k > .5). */
export function edgePress(ent) { const se = ent.getObjectByName('safetyEdge'), line = se.getObjectByName('edgeLine'); const m0 = line.material, mR = m0.clone(); mR.color.setHex(RED); mR.userData.real = true;
  return { set(k) { se.scale.x = 1 - .45 * k; line.material = k > .5 ? mR : m0; } }; }

/** kid poses (people/mannequin-schoolkid). 'walk' cycles with t (≈1.1 steps/s); 'reach' = right arm forward + up into the gap; 'freeze' = stopped mid-step, startled; 'lookUp' = head up at the gate. */
export function kidPose(kid, mode = 'stand', t = 0) { const P = (n, x, y = 0, z = 0) => { const o = kid.getObjectByName(n); if (o) o.rotation.set(x, y, z); };
  ['pelvis', 'torso', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'hipL', 'hipR', 'kneeL', 'kneeR'].forEach(n => P(n, 0));
  P('shoulderR', .05, 0, -.08); P('shoulderL', .05, 0, .08); P('elbowR', -.25); P('elbowL', -.25);
  if (mode === 'walk') { const a = Math.sin(t * Math.PI * 2.2); P('hipL', -.42 * a); P('hipR', .42 * a); P('kneeL', .55 * Math.max(0, a) + .1); P('kneeR', .55 * Math.max(0, -a) + .1);
    P('shoulderL', .35 * a, 0, .08); P('shoulderR', -.35 * a, 0, -.08); P('torso', .05); }
  if (mode === 'freeze') { P('hipL', -.35); P('hipR', .3); P('kneeR', .35); P('kneeL', .05); P('shoulderL', -.6, 0, .35); P('shoulderR', -.5, 0, -.35); P('elbowL', -.9); P('elbowR', -.9); P('head', -.05, .5); P('torso', -.05); }
  if (mode === 'reach') { P('shoulderR', -1.45, 0, -.05); P('elbowR', -.1); P('torso', .22, -.25); P('head', .05, .3); P('hipL', -.2); P('kneeL', .25); P('shoulderL', .2, 0, .25); }
  if (mode === 'lookUp') { P('head', -.35); P('shoulderL', .05, 0, .1); P('shoulderR', .05, 0, -.1); }
}
