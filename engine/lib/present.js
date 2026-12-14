// Object presentation move (Ziv 2026-12-15, grouper reference): when the script explains an object, it lifts off its place, turns to the
// camera at a nice 3/4 angle, floats, then "opens" (x-ray to the part we talk about, or explode into layers) — and goes back at the end.
// Usage:
//   import {presenter} from '/engine/lib/present.js';
//   const PR = presenter(box, {lift: .22, yaw: .5, tilt: -.12, scale: 1.0});
//   in st.frame (BEFORE computing the camera):  PR.set(t, {k: win(t, a, b, .45), toward: camPos /* V3, where the object should look */, explode: 0..1, xray: 0..1, keep: ['carousel', 'sorter']});
//   PR.center() → current world centre (aim the camera at it while presenting).
import * as THREE from 'three';
const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function presenter(obj, {lift = .2, yaw = .45, tilt = -.1, scale = 1, spinIn = .6} = {}) {
  obj.updateMatrixWorld(true);
  const rest = {p: obj.position.clone(), q: obj.quaternion.clone(), s: obj.scale.clone()};
  const box = new THREE.Box3().setFromObject(obj), c0 = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const pivotOff = c0.clone().sub(obj.getWorldPosition(new THREE.Vector3()));            // world offset origin → centre
  // parts for explode / x-ray: direct children (meshes or groups)
  const parts = obj.children.map(ch => ({o: ch, p0: ch.position.clone(), dir: (() => { const b = new THREE.Box3().setFromObject(ch); if (b.isEmpty()) return V(0, 0, 0); const d = b.getCenter(new THREE.Vector3()).sub(c0); return obj.worldToLocal(d.add(obj.getWorldPosition(new THREE.Vector3()))).sub(obj.worldToLocal(obj.getWorldPosition(new THREE.Vector3()))); })()}));
  const mats = new Map(); obj.traverse(m => { if (m.isMesh) { const ms = Array.isArray(m.material) ? m.material : [m.material]; mats.set(m, ms.map(x => ({x, op: x.opacity, tr: x.transparent, dw: x.depthWrite}))); } });
  const kept = (m, keep) => { for (let q = m; q && q !== obj; q = q.parent) if (keep.includes(q.name)) return true; return false; };
  let center = c0.clone();
  return {
    center: () => center.clone(), size,
    set(t, {k = 0, toward = null, explode = 0, xray = 0, keep = []} = {}) {
      const e = ease(k);
      // position: lift + gentle float
      const up = lift * e + .012 * e * Math.sin(t * 1.7);
      obj.position.copy(rest.p).add(V(0, up, 0));
      // rotation: turn so the front faces `toward` with a 3/4 yaw + tilt, plus a soft sway while presented
      if (toward && e > 0) { const cw = rest.p.clone().add(pivotOff).add(V(0, up, 0)); const dir = toward.clone().sub(cw); const ang = Math.atan2(dir.x, dir.z);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt * e, ang + yaw + .06 * Math.sin(t * .9) - spinIn * (1 - e), 0, 'YXZ'));
        obj.quaternion.copy(rest.q).slerp(q, e); } else obj.quaternion.copy(rest.q);
      obj.scale.copy(rest.s).multiplyScalar(1 + (scale - 1) * e);
      // explode: children move out along their offset from the centre
      const ex = ease(explode); for (const P of parts) P.o.position.copy(P.p0).addScaledVector(P.dir, .9 * ex);
      // x-ray: everything except `keep` fades to a ghost
      const xr = ease(xray); for (const [m, arr] of mats) { const on = keep.length && kept(m, keep); arr.forEach(({x, op, tr, dw}) => { if (on || xr < .01) { x.opacity = op; x.transparent = tr; x.depthWrite = dw; } else { x.transparent = true; x.opacity = op * (1 - .88 * xr); x.depthWrite = xr < .5; } x.needsUpdate = true; }); }
      obj.updateMatrixWorld(true); center = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
    },
  };
}

/** flyIn(obj, cam, k, {side, dist, spin, rest}) — smooth entrance/exit like grouper's eye (Ziv 2026-12-15): instead of popping in/out, the object
 *  slides into frame from a screen edge while the camera moves (k 0 = off-frame, 1 = at rest), with a little turn; use 1-k to leave the same way.
 *  side: 'left' | 'right' | 'up' | 'down' (screen direction it comes from). Call every frame; pass the same `rest` (its resting world position, saved once). */
export function flyIn(obj, cam, k, {side = 'left', dist = 1.2, spin = .8, rest} = {}) {
  const e = ease(k), r = new THREE.Vector3(), u = new THREE.Vector3(), f = new THREE.Vector3(); cam.matrixWorld.extractBasis(r, u, f);
  const dir = {left: r.clone().negate(), right: r, up: u, down: u.clone().negate()}[side];
  obj.position.copy(rest).addScaledVector(dir, dist * (1 - e)); obj.rotation.y = (obj.userData.ry0 ??= obj.rotation.y) + spin * (1 - e); obj.visible = e > .001;
}
