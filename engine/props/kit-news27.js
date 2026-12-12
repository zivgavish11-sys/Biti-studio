// Media pro 2026-12-12 run 27 — props for the home-humanoid pose set (engine/props/poses-soft.js), inbox 10.12 [from news].
//  everyday/laundryBasketFull — plastic laundry basket (.54×.38×.28 m) heaped with clothes; handle slots at the short ends; 'gripSpot' = handle height centre.
//  everyday/towelHeld         — a bath towel hanging from two corners (.56 wide × .5 drop) with soft folds; 'gripSpot' = mid-point between the two held corners.
//  everyday/towelStack        — 4 folded towels, stacked (.34×.24, ~.2 m) — the "done" pile next to the robot.
// Our own work → CC0. Real metres, y-up, front = +z. REAL colours (userData.real). No glow.
// Export: PORT=8795 python3 tools/make_props.py everyday/laundryBasketFull  (…/towelHeld, …/towelStack)
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = name => { const g = new THREE.Group(); g.name = name; return g; };
const RB = (w, h, d, r, m, name) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name);
const TC = {};
function terry(base) { if (TC[base]) return TC[base]; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 700; i++) { const v = (i * 53) % 40 - 20; c.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 260})`; c.fillRect((i * 97) % 64, (i * 61 + (i >> 3)) % 64, 2, 2); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return TC[base] = t; }
const CM = {}; const cloth = (hex, base) => CM[base] ??= R(0xffffff, .95, 0, {map: terry(base)});

export function laundryBasketFull() {
  const g = grp('laundryBasketFull'); const W = .54, D = .38, H = .28, t = .012;
  const pl = R(0x8fb3c9, .45), plD = R(0x6f93aa, .5);   // light blue-grey plastic
  // walls with slot pattern: build each wall from horizontal bars + posts (see-through slots)
  const wall = (len, name) => { const w = grp(name); for (let k = 0; k < 5; k++) w.add(at(mesh(new THREE.BoxGeometry(len, .028, t), pl), 0, .03 + k * .055, 0));
    for (let i = 0; i <= 8; i++) w.add(at(mesh(new THREE.BoxGeometry(.022, H - .02, t), pl), -len / 2 + .02 + i * (len - .04) / 8, H / 2, 0)); return w; };
  g.add(at(wall(W, 'wallF'), 0, 0, D / 2 - t / 2), at(wall(W, 'wallB'), 0, 0, -D / 2 + t / 2));
  g.add(at(wall(D, 'wallL'), -W / 2 + t / 2, 0, 0, 0, Math.PI / 2), at(wall(D, 'wallR'), W / 2 - t / 2, 0, 0, 0, Math.PI / 2));
  g.add(at(RB(W, .012, D, .006, plD, 'bottom'), 0, .006, 0));
  // rim + handle slots at the short ends
  const rim = new THREE.Shape(); rim.moveTo(-W / 2 - .012, -D / 2 - .012); rim.lineTo(W / 2 + .012, -D / 2 - .012); rim.lineTo(W / 2 + .012, D / 2 + .012); rim.lineTo(-W / 2 - .012, D / 2 + .012);
  const hole = new THREE.Path(); hole.moveTo(-W / 2 + .01, -D / 2 + .01); hole.lineTo(W / 2 - .01, -D / 2 + .01); hole.lineTo(W / 2 - .01, D / 2 - .01); hole.lineTo(-W / 2 + .01, D / 2 - .01); rim.holes.push(hole);
  const rm = mesh(new THREE.ExtrudeGeometry(rim, {depth: .03, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2}), pl, 'rim'); at(rm, 0, H, 0, Math.PI / 2); g.add(rm);
  for (const s of [-1, 1]) { const hb = RB(.03, .045, .2, .012, plD, s < 0 ? 'handleL' : 'handleR'); at(hb, s * (W / 2 + .004), H - .045, 0); g.add(hb); }
  // heaped clothes: soft lumps in household colours, a sleeve and a sock hanging over the rim
  const cols = [[0xffffff, '#e9e6df'], [0xffffff, '#5d7392'], [0xffffff, '#c96f5a'], [0xffffff, '#d9c9a8'], [0xffffff, '#3e4450'], [0xffffff, '#9fb59a'], [0xffffff, '#f2f0ea']];
  const lumps = [[-.15, .02, -.06, .17], [.12, .03, .05, .18], [0, .07, -.02, .16], [-.06, .02, .1, .14], [.17, .0, -.09, .13], [-.19, .0, .09, .12], [.05, .1, .07, .12]];
  lumps.forEach(([x, y, z, r], i) => { const m = mesh(new THREE.SphereGeometry(1, 16, 10), cloth(0, cols[i % cols.length][1]), 'clothes' + i); m.scale.set(r * 1.25, r * .55, r);
    at(m, x, H - .03 + y, z, (i % 3) * .2, i * .7, (i % 2) * .15); g.add(m); });
  const sleeve = mesh(new THREE.CapsuleGeometry(.035, .16, 6, 14), cloth(0, '#5d7392'), 'sleeve'); at(sleeve, .1, H - .04, D / 2 + .03, .35, 0, .1); g.add(sleeve);
  const sock = mesh(new THREE.CapsuleGeometry(.022, .09, 6, 12), cloth(0, '#e9e6df'), 'sock'); at(sock, -.2, H - .02, D / 2 + .02, .5, 0, -.2); g.add(sock);
  g.add(at(grp('gripSpot'), 0, H - .045, 0)); return g;
}

export function towelHeld() {
  const g = grp('towelHeld'); const w = .56, h = .5;
  const geo = new THREE.PlaneGeometry(w, h, 40, 30); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), v = (h / 2 - y) / h;   // v 0 top → 1 bottom
    const sag = Math.cos(x / w * Math.PI) * .03 * (1 - v);            // the top edge sags between the two held corners
    p.setY(i, y - sag); p.setZ(i, Math.sin(x * 26) * .012 * v + Math.sin(x * 9 + 1) * .02 * v); }   // folds open toward the bottom
  geo.computeVertexNormals(); const m = mesh(geo, R(0xffffff, .95, 0, {map: terry('#e8ded0'), side: THREE.DoubleSide}), 'towel'); at(m, 0, -h / 2, 0); g.add(m);
  const band = mesh(new THREE.PlaneGeometry(w, .04), R(0xffffff, .9, 0, {map: terry('#8ea6ff'), side: THREE.DoubleSide}), 'band'); at(band, 0, -h + .07, .015); g.add(band);
  g.add(at(grp('gripSpot'), 0, 0, 0)); return g;
}

export function towelStack() {
  const g = grp('towelStack'); const cs = ['#e8ded0', '#8ea6ff', '#f2f0ea', '#9fb59a']; let y = 0;
  cs.forEach((c, i) => { const hh = .045; const t = RB(.34, hh, .24, .02, R(0xffffff, .95, 0, {map: terry(c)}), 'towel' + i); at(t, (i % 2) * .008 - .004, y + hh / 2, (i % 3) * .005, 0, (i - 1.5) * .025, 0); g.add(t); y += hh; });
  g.add(at(grp('topSpot'), 0, y, 0)); return g;
}

export const KITX = { 'everyday/laundryBasketFull': laundryBasketFull, 'everyday/towelHeld': towelHeld, 'everyday/towelStack': towelStack };
