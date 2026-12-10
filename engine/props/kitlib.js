// Media pro 2026-12-10 — shared tiny helpers for the per-episode prop kits (kit-ep039.js …). Our own code → CC0.
// Real metres, y-up, front = +z. Materials made with R() carry userData.real (proLook keeps their colours). No glow.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
export function tex(draw, w = 256, h = 256, rep = [1, 1]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
/** tile grid texture: a/b alternating tile colours, grout colour g, n×n tiles per repeat. */
export const tiles = (a, b, rep, g = '#9a968f', n = 4) => tex((c, w, h) => { c.fillStyle = g; c.fillRect(0, 0, w, h); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = ((x * 7 + y * 3) % 5) / 40; c.fillStyle = (x + y) % 2 ? a : b; c.globalAlpha = 1 - v; c.fillRect(x * w / n + 2, y * h / n + 2, w / n - 4, h / n - 4); } c.globalAlpha = 1; }, 256, 256, rep);
/** wood planks (parquet / oak). */
export const planks = (base, dark, rep) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const y = i * h / 8; c.fillStyle = dark; c.globalAlpha = .18 + (i % 3) * .06; c.fillRect(0, y, w, 2); c.fillRect(((i * 97) % w), y, 2, h / 8);
  for (let k = 0; k < 6; k++) { c.globalAlpha = .05; c.fillRect(0, y + 4 + k * 4, w, 1); } } c.globalAlpha = 1; }, 256, 256, rep);
export const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
export const RB = (w, h, d, r, m, x, y, z, name, seg = 3) => at(mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
export const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
export const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
export const sph = (r, m, name, ws = 24, hs = 16) => mesh(new THREE.SphereGeometry(r, ws, hs), m, name);
export const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
export const sc = (o, x, y, z) => (o.scale.set(x, y, z), o);
export const tube = (pts, r, m, name, seg = 24) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, name);
export const plane = (w, h, m, name) => mesh(new THREE.PlaneGeometry(w, h), m, name);
/** lathe from [r,y] profile */
export const lathe = (pts, m, name, seg = 40) => mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), m, name);
/** a matte lamp shade + bulb disc (a 'practical' light source you can see; add a real PointLight at the spot in the scene). */
export function lampShade(name, r0, r1, h, mShade, mBulb) { const g = grp(name); const s = lathe([[r1, 0], [r0, h]], mShade, name + 'Shade'); s.material.side = THREE.DoubleSide; g.add(s);
  g.add(at(mesh(new THREE.CircleGeometry(r1 * .92, 32), mBulb, name + 'Glow'), 0, .005, 0, Math.PI / 2)); return g; }
