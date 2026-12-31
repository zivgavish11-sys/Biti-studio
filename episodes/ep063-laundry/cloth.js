// ep063 — a small deterministic towel cloth simulator (Verlet + distance constraints + table/floor contact + cheap self-repulsion).
// Everything is PRE-SIMULATED at page load into frames at 30 fps, so any render time t (any chunk, any order) shows the same cloth.
// Our own code (CC0).
import * as THREE from 'three';

export const NX = 25, NY = 17;                     // grid (u along the 0.74 m length, v along the 0.5 m width)
export const LX = .74, LY = .5;
const N = NX * NY;
export const IDX = (i, j) => j * NX + i;
export const CORNERS = [IDX(0, 0), IDX(NX - 1, 0), IDX(NX - 1, NY - 1), IDX(0, NY - 1)];

// ground(x, z) → support height (table top or floor)
export function makeSim({ground, seed = 1}) {
  const p = new Float32Array(N * 3), q = new Float32Array(N * 3);
  const cons = [];
  const dx = LX / (NX - 1), dy = LY / (NY - 1);
  const add = (a, b, k) => cons.push([a, b, 0, k]);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (i < NX - 1) add(IDX(i, j), IDX(i + 1, j), 1);
    if (j < NY - 1) add(IDX(i, j), IDX(i, j + 1), 1);
    if (i < NX - 1 && j < NY - 1) { add(IDX(i, j), IDX(i + 1, j + 1), .9); add(IDX(i + 1, j), IDX(i, j + 1), .9); }
    if (i < NX - 2) add(IDX(i, j), IDX(i + 2, j), .12);
    if (j < NY - 2) add(IDX(i, j), IDX(i, j + 2), .12);
  }
  // rest lengths from the flat grid
  const flat = (k) => { const i = k % NX, j = (k / NX) | 0; return [i * dx, j * dy]; };
  for (const c of cons) { const [ax, ay] = flat(c[0]), [bx, by] = flat(c[1]); c[2] = Math.hypot(ax - bx, ay - by); }
  const pins = new Map();                           // vertex → THREE.Vector3 (world target)
  let rnd = seed * 9301 + 49297;
  const R = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  const S = {p, q, pins, cons,
    setFromFn(fn) { for (let k = 0; k < N; k++) { const i = k % NX, j = (k / NX) | 0; const v = fn(i / (NX - 1), j / (NY - 1)); p[k * 3] = q[k * 3] = v.x; p[k * 3 + 1] = q[k * 3 + 1] = v.y; p[k * 3 + 2] = q[k * 3 + 2] = v.z; } },
    setFrom(arr) { p.set(arr); q.set(arr); },
    step(h, iters = 10) {
      const g = -9.81 * h * h;
      for (let k = 0; k < N; k++) { const o = k * 3; const vx = (p[o] - q[o]) * .992, vy = (p[o + 1] - q[o + 1]) * .992, vz = (p[o + 2] - q[o + 2]) * .992;
        q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; p[o] += vx; p[o + 1] += vy + g; p[o + 2] += vz; }
      const r = .011;                                // cloth half-thickness
      for (let it = 0; it < iters; it++) {
        for (const [a, b, L, k] of cons) { const ao = a * 3, bo = b * 3; const ex = p[bo] - p[ao], ey = p[bo + 1] - p[ao + 1], ez = p[bo + 2] - p[ao + 2];
          const d = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-9; if (k < .5 && d < L) continue;   // bend springs only resist stretching apart (lets folds form)
          const f = (d - L) / d * .5 * k; p[ao] += ex * f; p[ao + 1] += ey * f; p[ao + 2] += ez * f; p[bo] -= ex * f; p[bo + 1] -= ey * f; p[bo + 2] -= ez * f; }
        for (const [k, v] of pins) { p[k * 3] = v.x; p[k * 3 + 1] = v.y; p[k * 3 + 2] = v.z; }
        for (let k = 0; k < N; k++) { const o = k * 3; const gy = ground(p[o], p[o + 2]) + r; if (p[o + 1] < gy) { p[o + 1] = gy;
          // friction: kill most horizontal motion while touching
          q[o] = p[o] + (q[o] - p[o]) * .25; q[o + 2] = p[o + 2] + (q[o + 2] - p[o + 2]) * .25; q[o + 1] = Math.min(q[o + 1], p[o + 1]); } }
      }
      // self-repulsion (spatial hash) — keeps layers of the heap from passing through each other
      const cell = .03, H = new Map(), key = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791));
      for (let k = 0; k < N; k++) { const o = k * 3; const kk = key(Math.floor(p[o] / cell), Math.floor(p[o + 1] / cell), Math.floor(p[o + 2] / cell)); let a = H.get(kk); if (!a) H.set(kk, a = []); a.push(k); }
      const md = .022;
      for (let k = 0; k < N; k++) { const o = k * 3; const cx = Math.floor(p[o] / cell), cy = Math.floor(p[o + 1] / cell), cz = Math.floor(p[o + 2] / cell); const ki = k % NX, kj = (k / NX) | 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = H.get(key(cx + a, cy + b, cz + c)); if (!L) continue;
          for (const m of L) { if (m <= k) continue; const mi = m % NX, mj = (m / NX) | 0; if (Math.abs(mi - ki) < 3 && Math.abs(mj - kj) < 3) continue;
            const mo = m * 3; const ex = p[mo] - p[o], ey = p[mo + 1] - p[o + 1], ez = p[mo + 2] - p[o + 2]; const d2 = ex * ex + ey * ey + ez * ez; if (d2 > md * md || d2 < 1e-12) continue;
            const d = Math.sqrt(d2), f = (md - d) / d * .5; p[o] -= ex * f; p[o + 1] -= ey * f; p[o + 2] -= ez * f; p[mo] += ex * f; p[mo + 1] += ey * f; p[mo + 2] += ez * f; } } }
      for (const [k, v] of pins) { p[k * 3] = v.x; p[k * 3 + 1] = v.y; p[k * 3 + 2] = v.z; }
    },
    jitter(a) { for (let k = 0; k < N * 3; k++) p[k] += (R() - .5) * a; },
  };
  return S;
}

// run a sim over [t0, t1] (render time) with a control function ctl(t, S) that sets pins etc.; returns {t0, frames: Float32Array[]}
export function record(S, t0, t1, ctl, {fps = 30, sub = 8} = {}) {
  const frames = []; const n = Math.ceil((t1 - t0) * fps) + 1; const h = 1 / fps / sub;
  for (let f = 0; f < n; f++) { const t = t0 + f / fps; if (f > 0) for (let s = 0; s < sub; s++) { ctl(t - 1 / fps + (s + 1) * h, S); S.step(h); } else ctl(t, S); frames.push(S.p.slice()); }
  return {t0, t1, fps, frames, last: frames[frames.length - 1]};
}
export function sample(rec, t, out) { const u = Math.max(0, Math.min(rec.frames.length - 1.0001, (t - rec.t0) * rec.fps)); const i = Math.floor(u), f = u - i; const a = rec.frames[i], b = rec.frames[i + 1] || a;
  for (let k = 0; k < a.length; k++) out[k] = a[k] + (b[k] - a[k]) * f; return out; }

// towel mesh (double-sided, thickness by offsetting a back sheet) — geometry positions are written each frame
export function towelMesh(mat, matBack) {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2); const ind = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = IDX(i, j); uv[k * 2] = i / (NX - 1); uv[k * 2 + 1] = j / (NY - 1);
    if (i < NX - 1 && j < NY - 1) { const a = k, b = IDX(i + 1, j), c = IDX(i + 1, j + 1), d = IDX(i, j + 1); ind.push(a, b, d, b, c, d); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ind);
  const front = new THREE.Mesh(g, mat); front.castShadow = true; front.receiveShadow = true;
  const gb = g.clone(); gb.setIndex(ind.slice().reverse()); const back = new THREE.Mesh(gb, matBack || mat); back.castShadow = true; back.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(front, back); grp.frustumCulled = false; front.frustumCulled = back.frustumCulled = false;
  grp.userData.set = (arr) => { const pa = g.attributes.position.array; pa.set(arr); g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    const pb = gb.attributes.position.array, na = g.attributes.normal.array; for (let k = 0; k < N * 3; k++) pb[k] = pa[k] - na[k] * .006; gb.attributes.position.needsUpdate = true; gb.computeVertexNormals(); };
  grp.userData.geo = g;
  return grp;
}

// terry-towel texture: warm off-white with a light-blue woven band near both short ends + fine loop noise
export function towelTextures(base = '#ece4d6', band = '#8ea6ff') {
  const W = 512, H = 352; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (const u of [.1, .86]) { x.fillStyle = band; x.fillRect(u * W, 0, W * .05, H); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect((u + .058) * W, 0, W * .008, H); }
  const img = x.getImageData(0, 0, W, H), d = img.data; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 256; const y = c2.getContext('2d'); y.fillStyle = '#8080ff'; y.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const px = R() * 256, py = R() * 256; y.fillStyle = `rgba(${100 + R() * 60},${100 + R() * 60},255,.6)`; y.fillRect(px, py, 2, 2); }
  const nrm = new THREE.CanvasTexture(c2); nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping; nrm.repeat.set(6, 4);
  return {map, nrm};
}
