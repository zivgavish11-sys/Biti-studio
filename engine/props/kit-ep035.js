// Media pro 2026-12-02 run 22 — ep035-crib kit (pro-v3): a nursery at 3 AM (night window, small warm night light, nursing chair, dresser, door to the hallway with the parents' bedroom across),
// an ORIGINAL robotic bassinet (oak arch-sled stand, soft mesh tub, drive console with speaker grille + 4-step level bar, a moving platform with side safety clips + mics),
// a swaddled baby in a sleep sack with wings, and a phone for the parents' nightstand. Generic, no brand/logo (not a SNOO look-alike: no splayed legs / white mesh box), our own work → CC0.
// Real metres, y-up, front = +z. REAL colours. No glow (night light = matte warm emissive only — add a PointLight at 'nightLightSpot').
// Export: PORT=8792 python3 tools/make_props.py 35
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
function tex(draw, w = 256, h = 256, rep = [1, 1]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
const meshTex = () => tex((c, w, h) => { c.fillStyle = '#d9d6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8b4ab'; for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 4; x < w; x += 8) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } }, 128, 128, [8, 3]);
const grille = () => tex((c, w, h) => { c.fillStyle = '#4a4e55'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2f34'; for (let y = 6; y < h; y += 10) for (let x = 6 + (y / 10 % 2) * 5; x < w; x += 10) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } }, 256, 128, [1, 1]);
const planks = () => tex((c, w, h) => { for (let i = 0; i < 8; i++) { const v = .9 + ((i * 37) % 11) / 60; c.fillStyle = `rgb(${Math.round(170 * v)},${Math.round(132 * v)},${Math.round(96 * v)})`; c.fillRect(0, i * h / 8, w, h / 8 - 2); c.fillStyle = 'rgba(80,55,35,.25)'; c.fillRect(((i * 97) % 7) / 7 * w, i * h / 8, 2, h / 8); } }, 256, 256, [3, 3]);
const K = { wall: R(0xc9cfc4, .92), wallB: R(0xd8d2c4, .92), white: R(0xf3f0ea, .5), oak: R(0xc39a68, .5), oakD: R(0x93704b, .55), floor: R(0xffffff, .6, 0, {map: planks()}),
  rug: R(0xd9cbb4, 1), rugB: R(0x9fb0c2, 1), curtain: R(0x5e6c80, .95, 0, {side: THREE.DoubleSide}), sheer: R(0xe6e9ee, .9, 0, {transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false}),
  sky: R(0x1a2742, 1), skyLow: R(0x2b3550, 1), bldg: R(0x151b2a, .9), winWarm: R(0xd9a35f, .6, 0, {emissive: 0xc8893f, emissiveIntensity: .55}), moonless: R(0x2a3654, 1),
  glass: R(0x9fb6c8, .05, .1, {transparent: true, opacity: .14, depthWrite: false}), lampShade: R(0xffe2b0, .6, 0, {emissive: 0xffb866, emissiveIntensity: .85}), lampBase: R(0xe9e3d8, .5),
  fabric: R(0x8b9aa8, .95), fabricW: R(0xe8e2d6, .95), cushion: R(0xc7b9a2, .95), star: R(0xd8c08a, .5), toyA: R(0xc98f6a, .9), toyB: R(0x8ea6ff, .9), toyC: R(0xe0d2b6, .9),
  doorW: R(0xeeeae2, .5), handle: R(0xb9bec4, .3, .85), bed: R(0xe4e7ec, .95), bedB: R(0x6f7f95, .95), headboard: R(0x7d6a55, .7), warmFloor: R(0xb08860, .6),
  shell: R(0xf1ede6, .4), shellD: R(0xd9d3c8, .45), mesh: R(0xffffff, .95, 0, {map: meshTex(), side: THREE.DoubleSide}), rim: R(0xf6f3ee, .85), grille: R(0xffffff, .9, 0, {map: grille()}),
  sheet: R(0xf4f1ea, .95), mattress: R(0xe8e4dc, .9), clip: R(0xdfe3e8, .35), clipAcc: R(0x8ea6ff, .45), lvlOff: R(0x4a4e55, .5), micDot: R(0x26292e, .5),
  skin: R(0xb5b0ab, .75), dark: R(0x4a4542, .8), cheek: R(0xc4a9a2, .8), hair: R(0x8f8984, .9), sack: R(0xdfe5ec, .95), sackB: R(0xc6d0db, .95), wing: R(0xb7c4d3, .95), velcro: R(0xb9c3cf, .9),
  phone: R(0x16181c, .35, .4), screenOff: R(0x07080b, .3) };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name, seg = 3) => at(mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const sc = (o, x, y, z) => (o.scale.set(x, y, z), o);
const sph = (r, m, name, ws = 24, hs = 16) => mesh(new THREE.SphereGeometry(r, ws, hs), m, name);
const tube = (pts, r, m, name, seg = 32) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, name);
const rrShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };

// ---------------------------------------------------------------------------------------------
function nightLight35() { const g = grp('nightLight'); g.add(at(cyl(.05, .06, .03, K.lampBase, 'nightBase', 32), 0, .015, 0));
  const sh = mesh(new THREE.SphereGeometry(.075, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55), own(K.lampShade), 'nightShade'); sc(sh, 1, .9, 1); at(sh, 0, .03, 0); g.add(sh);
  g.add(at(mesh(new THREE.CircleGeometry(.07, 32), own(K.lampShade)), 0, .052, 0, Math.PI / 2)); return g; }
/** **buildings/nursery35** — a small Israeli nursery at 3 AM, 4.0 × 3.6 m, corner cutaway (back wall + left wall, open front/right). Night window (navy sky, dark neighbour blocks with a few warm windows) with a
 * blue-grey blackout curtain half drawn + sheer, sage walls with small gold star decals, oak plank floor, round rug, white dresser/changing top, nursing armchair + footstool, a low oak nightstand with a small warm
 * mushroom **'nightLight'** ('nightShade' = own warm matte emissive — dim/brighten with emissiveIntensity), a soft-toy shelf. The left wall has an open door to a dark hallway; across it the PARENTS' door stands ajar
 * ('parentsDoor', .rotation.y) with a slice of their bedroom (bed corner, nightstand, dim warm lamp 'parentsLamp').
 * Origin = floor centre, front = +z. Spots: **'bassinetSpot'** (floor, centre-back — robots/smartBassinet35, long axis along x), **'nightLightSpot'** (put a warm PointLight ~0.35 intensity, dist 3 here),
 * **'parentsPhoneSpot'** (on the parents' nightstand — everyday/phoneNight35), 'parentsLampSpot', 'chairSpot', 'doorSpot' (nursery doorway), 'hallSpot', 'windowSpot', 'eyeSpot' (frame-0 eye level 1.6 m at the open front). */
export function nursery35() {
  const g = grp('nursery35'), W = 4.0, D = 3.6, H = 2.7, z0 = -D / 2, x0 = -W / 2;
  g.add(at(B(W, .04, D, K.floor, 0, -.02, 0, 'floor')));
  // back wall with the window
  const wx = .55, ww = 1.3, wy0 = .95, wy1 = 2.25, wb = grp('wallBack'); g.add(wb);
  wb.add(B(wx - ww / 2 - x0, H, .12, K.wall, (x0 + wx - ww / 2) / 2, H / 2, z0 - .06), B(W / 2 - wx - ww / 2, H, .12, K.wall, (W / 2 + wx + ww / 2) / 2, H / 2, z0 - .06),
    B(ww, wy0, .12, K.wall, wx, wy0 / 2, z0 - .06), B(ww, H - wy1, .12, K.wall, wx, (H + wy1) / 2, z0 - .06));
  const win = grp('window'); at(win, wx, wy0, z0 - .06); wb.add(win); const wh = wy1 - wy0;
  win.add(B(ww, .05, .14, K.white, 0, 0, 0), B(ww, .05, .14, K.white, 0, wh, 0), B(.05, wh, .14, K.white, -ww / 2, wh / 2, 0), B(.05, wh, .14, K.white, ww / 2, wh / 2, 0), B(.04, wh, .06, K.white, 0, wh / 2, 0), B(ww + .12, .04, .2, K.white, 0, -.01, .08, 'sill'));
  win.add(at(mesh(new THREE.PlaneGeometry(ww, wh), K.glass, 'windowGlass'), 0, wh / 2, .02));
  const out = grp('outside'); at(out, 0, 0, -2.5); win.add(out);
  const skyG = new THREE.PlaneGeometry(12, 7, 1, 8), cols = []; const c0 = new THREE.Color(0x2e3a58), c1 = new THREE.Color(0x0f1628);
  for (let i = 0; i < skyG.attributes.position.count; i++) { const y = skyG.attributes.position.getY(i); const c = c0.clone().lerp(c1, Math.min(1, Math.max(0, (y + 1) / 4))); cols.push(c.r, c.g, c.b); }
  skyG.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); const skyM = R(0xffffff, 1, 0, {vertexColors: true}); out.add(at(mesh(skyG, skyM, 'outSky'), 0, 1.5, -3));
  const bl = [[-2.6, 3.2, 2.2], [-.9, 2.2, 1.6], [.6, 3.8, 1.9], [2.4, 2.6, 2.0]]; bl.forEach(([x, h, w], i) => { const b = grp('block' + i); at(b, x, -2.2, -1.2 - (i % 2) * .6); out.add(b); b.add(B(w, h, .4, K.bldg, 0, h / 2, 0));
    for (let r = 0; r < Math.floor(h / .55); r++) for (let c = 0; c < 3; c++) { const lit = ((i * 7 + r * 3 + c * 5) % 9) === 0; b.add(B(.32, .26, .02, lit ? K.winWarm : K.moonless, (c - 1) * w / 3.2, .4 + r * .55, .21)); } });
  for (const s of [-1, 1]) { const c = grp(s < 0 ? 'curtainL' : 'curtainR'); at(c, wx + s * (ww / 2 + (s < 0 ? .05 : .25)), 0, z0 + .1); wb.add(c);
    const cw = s < 0 ? .75 : .45, geo = new THREE.PlaneGeometry(cw, H - .25, 40, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .035 * Math.sin(p.getX(i) * 30));
    geo.computeVertexNormals(); c.add(at(mesh(geo, K.curtain, 'curtain'), 0, (H - .25) / 2 + .05, 0)); }
  wb.add(at(cyl(.012, .012, ww + 1.2, K.oakD, 'rod', 12), wx, H - .15, z0 + .1, 0, 0, Math.PI / 2));
  { const geo = new THREE.PlaneGeometry(.6, H - .3, 30, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .02 * Math.sin(p.getX(i) * 40)); geo.computeVertexNormals(); wb.add(at(mesh(geo, K.sheer, 'sheer'), wx + .3, (H - .3) / 2 + .1, z0 + .06)); }
  for (let i = 0; i < 14; i++) { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? .016 : .04; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const st = mesh(new THREE.ShapeGeometry(s), K.star, 'star'); const x = x0 + .25 + ((i * 53) % 100) / 100 * 1.15, y = 1.25 + ((i * 37) % 100) / 100 * 1.15; at(st, x, y, z0 + .002, 0, 0, i * .7); sc(st, .6 + (i % 3) * .3, .6 + (i % 3) * .3, 1); wb.add(st); }
  // left wall with the nursery door (opening at z dz) → hallway → parents' door
  const dz = .75, dw = .9, dh = 2.1, wl = grp('wallLeft'); g.add(wl);
  wl.add(B(.12, H, dz - dw / 2 - z0, K.wallB, x0 - .06, H / 2, (z0 + dz - dw / 2) / 2), B(.12, H, D / 2 - dz - dw / 2, K.wallB, x0 - .06, H / 2, (D / 2 + dz + dw / 2) / 2), B(.12, H - dh, dw, K.wallB, x0 - .06, (H + dh) / 2, dz));
  wl.add(B(.14, .06, dw + .12, K.white, x0 - .06, dh + .03, dz), B(.14, dh, .06, K.white, x0 - .06, dh / 2, dz - dw / 2 - .03), B(.14, dh, .06, K.white, x0 - .06, dh / 2, dz + dw / 2 + .03));
  const nd = grp('nurseryDoor'); at(nd, x0 - .06, 0, dz - dw / 2, 0, -1.25, 0); wl.add(nd); nd.add(RB(.04, dh - .02, dw - .02, .005, K.doorW, 0, dh / 2, dw / 2)); nd.add(at(RB(.03, .02, .13, .008, K.handle), .035, 1.02, dw - .1));
  const hall = grp('hall'); g.add(hall); const HW = 1.3; hall.add(B(HW, .04, 3.0, K.warmFloor, x0 - .12 - HW / 2, -.02, dz));
  // parents' doorway on the far hall wall, opposite the nursery door
  const px = x0 - .12 - HW - .06, pz = dz + .1;
  hall.add(B(.12, H, 1.5 - dw / 2, K.wallB, px, H / 2, dz - 1.5 + (1.5 - dw / 2) / 2 + .1), B(.12, H, 1.5 - dw / 2, K.wallB, px, H / 2, dz + 1.5 - (1.5 - dw / 2) / 2 + .1), B(.12, H - dh, dw, K.wallB, px, (H + dh) / 2, pz));
  const pd = grp('parentsDoor'); at(pd, px, 0, pz - dw / 2, 0, -.9, 0); hall.add(pd); pd.add(RB(.04, dh - .02, dw - .02, .005, K.doorW, 0, dh / 2, dw / 2)); pd.add(at(RB(.03, .02, .13, .008, K.handle), -.035, 1.02, dw - .1));
  const pr = grp('parentsRoom'); at(pr, px - .06, 0, pz); hall.add(pr);
  pr.add(B(2.4, .04, 2.6, K.warmFloor, -1.2, -.02, 0), B(.1, H, 2.6, K.wallB, -2.4, H / 2, 0), B(2.4, H, .1, K.wallB, -1.2, H / 2, -1.3));
  const bed = grp('bed'); at(bed, -1.25, 0, -.35); pr.add(bed); bed.add(RB(1.6, .35, 2.0, .04, K.bed, 0, .32, .0), RB(1.62, .14, 1.4, .06, K.bedB, 0, .55, .3), RB(1.6, 1.0, .08, .02, K.headboard, 0, .6, -1.0));
  bed.add(sc(at(sph(.3, K.bed), -.4, .56, -.75), 1, .35, .6), sc(at(sph(.3, K.bed), .4, .56, -.75), 1, .35, .6));
  const ns = grp('parentsNightstand'); at(ns, -.25, 0, -.62); pr.add(ns); ns.add(RB(.42, .5, .38, .01, K.oak, 0, .25, 0));
  const pl = grp('parentsLamp'); at(pl, -.08, .5, -.06); ns.add(pl); pl.add(at(cyl(.015, .05, .3, K.lampBase, null, 16), 0, .15, 0), at(cyl(.08, .11, .14, own(K.lampShade), 'parentsShade', 24), 0, .33, 0));
  pl.getObjectByName('parentsShade').material.emissiveIntensity = .35;
  ns.add(spot('parentsPhoneSpot', .09, .5, .06, -.3)); ns.add(spot('parentsLampSpot', -.08, .8, -.06));
  // furniture: rug, dresser + changing top, chair + stool, nightstand with the night light, toy shelf
  g.add(at(cyl(1.0, 1.0, .012, K.rug, 'rug', 64), .1, .006, -.2), at(mesh(new THREE.RingGeometry(.82, .86, 64), K.rugB), .1, .0125, -.2, -Math.PI / 2));
  const dr = grp('dresser'); at(dr, 1.45, 0, z0 + .3); g.add(dr); dr.add(RB(.95, .85, .52, .01, K.white, 0, .425 + .08, 0)); for (let i = 0; i < 3; i++) { dr.add(B(.9, .004, .005, K.shellD, 0, .25 + i * .25, .262), at(cyl(.015, .015, .02, K.oak, null, 12), 0, .37 + i * .25 - .12, .27, Math.PI / 2)); }
  for (const s of [-1, 1]) dr.add(at(cyl(.02, .015, .08, K.oak, null, 10), s * .42, .04, .2), at(cyl(.02, .015, .08, K.oak, null, 10), s * .42, .04, -.2));
  dr.add(RB(.8, .1, .5, .04, K.fabricW, 0, .98, .0, 'changePad')); dr.add(B(.8, .08, .02, K.white, 0, .97, -.25));
  dr.add(sc(at(sph(.08, K.toyA), .35, 1.1, -.1), 1, 1.1, 1), at(sph(.04, K.toyA), .3, 1.2, -.1), at(sph(.04, K.toyA), .4, 1.2, -.1));
  const ch = grp('armchair'); at(ch, 1.35, 0, .55, 0, -.6, 0); g.add(ch);
  ch.add(RB(.8, .42, .78, .1, K.fabric, 0, .3, 0), RB(.8, .6, .2, .1, K.fabric, 0, .75, -.32), RB(.16, .28, .74, .07, K.fabric, -.36, .58, 0), RB(.16, .28, .74, .07, K.fabric, .36, .58, 0), RB(.6, .12, .55, .06, K.cushion, 0, .55, .05));
  for (const s of [-1, 1]) ch.add(at(cyl(.02, .02, .14, K.oak, null, 10), s * .32, .05, .3), at(cyl(.02, .02, .14, K.oak, null, 10), s * .32, .05, -.3));
  g.add(RB(.42, .3, .34, .08, K.fabric, .85, .17, 1.15, 'footstool'));
  const nst = grp('nightstand'); at(nst, -1.05, 0, z0 + .45); g.add(nst); nst.add(RB(.4, .48, .36, .02, K.oak, 0, .24, 0), B(.36, .004, .01, K.oakD, 0, .3, .18));
  const nl = nightLight35(); at(nl, -.06, .48, 0); nst.add(nl); nst.add(spot('nightLightSpot', -.06, .62, .05));
  nst.add(at(RB(.12, .03, .09, .01, K.fabricW), .1, .495, .05), at(RB(.12, .03, .09, .01, K.fabricW), .1, .525, .05));
  const sh = grp('toyShelf'); at(sh, -1.2, 1.55, z0 + .1); g.add(sh); sh.add(B(.8, .03, .18, K.oak, 0, 0, 0));
  sh.add(sc(at(sph(.07, K.toyC), -.25, .08, 0), 1, 1.1, .9), at(sph(.035, K.toyC), -.29, .16, 0), at(sph(.035, K.toyC), -.21, .16, 0), RB(.09, .09, .09, .01, K.toyB, .02, .06, 0), RB(.07, .07, .07, .01, K.toyA, .12, .05, 0), RB(.12, .14, .04, .01, K.white, .27, .085, 0));
  g.add(spot('bassinetSpot', -.25, 0, z0 + .75), spot('chairSpot', 1.35, .5, .55), spot('doorSpot', x0, 0, dz), spot('hallSpot', x0 - .12 - HW / 2, 0, dz), spot('windowSpot', wx, 1.6, z0 + .2), spot('eyeSpot', .6, 1.6, 1.6));
  return g;
}

// ---------------------------------------------------------------------------------------------
/** **robots/smartBassinet35** — an ORIGINAL robotic bassinet (our design): oval-ended soft tub 0.88 × 0.5 m (knit mesh sides, padded rim) sitting on a warm-white **drive console**, carried by two pale-oak ARCH frames
 * (a sled stand, no splayed legs). Mattress top at y .74. Long axis = x (head end −x), front = +z.
 * Nodes: **'platform'** (mattress + sheet + clips — the part that rocks: .position.z side-to-side ±.01–.03 and/or .rotation.x ±.03; at level 4 small fast jiggles), **'clipL'** (z −) / **'clipR'** (z +) on the platform edges
 * (each with 'latchL'/'latchR' — .rotation.x 0 = closed, −1.2 = open; 'clipLedL'/'clipLedR' own material: grey = open, light blue = locked), **'mic0'/'mic1'** (on the rim at the head end), **'speaker'** (grille on
 * the console front), **'lvl1'..'lvl4'** (level bar on the console front, each OWN material: off 0x4a4e55 → on 0x8ea6ff, level 4 can go 0xf0502a for the timeout), 'console', 'tub', 'rim', 'standL/R'.
 * Spots: **'babySpot'** (mattress top centre — people/mannequin-babySwaddle35, head toward −x), **'micSpot'**, **'speakerSpot'** (sound waves start here, facing +z), 'levelSpot', 'eyeSpot' (a good 3/4 camera point). Origin = floor centre. */
export function smartBassinet35() {
  const g = grp('smartBassinet35'), L = .88, Wd = .5, TOP = .74;
  // oak arch stands at both ends (extruded arch with feet)
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) { const sh = new THREE.Shape(); const w = .56, h = .5, t = .045; sh.moveTo(-w / 2 - .04, 0); sh.lineTo(-w / 2 + t + .02, 0); sh.quadraticCurveTo(-w / 2 + t, h * .7, 0, h - t);
    sh.quadraticCurveTo(w / 2 - t, h * .7, w / 2 - t - .02, 0); sh.lineTo(w / 2 + .04, 0); sh.lineTo(w / 2 + .04, .02); sh.quadraticCurveTo(w / 2, h * .75, 0, h); sh.quadraticCurveTo(-w / 2, h * .75, -w / 2 - .04, .02); sh.lineTo(-w / 2 - .04, 0);
    const geo = new THREE.ExtrudeGeometry(sh, {depth: .035, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 24}); geo.translate(0, 0, -.0175);
    const a = mesh(geo, K.oak, 'stand' + k); at(a, s * (L / 2 - .08), 0, 0, 0, Math.PI / 2, 0); g.add(a); }
  g.add(at(cyl(.018, .018, L - .1, K.oakD, 'stretcher', 16), 0, .07, 0, 0, 0, Math.PI / 2));
  // drive console (sits on the arches)
  const co = grp('console'); at(co, 0, .5, 0); g.add(co); co.add(RB(L - .02, .14, Wd - .02, .05, K.shell, 0, 0, 0, 'consoleBody', 4));
  const sp = mesh(new THREE.ExtrudeGeometry(rrShape(.36, .075, .03), {depth: .004, bevelEnabled: false}), K.grille, 'speaker'); at(sp, -.08, -.005, Wd / 2 - .012); co.add(sp);
  const lv = grp('levelBar'); at(lv, .27, 0, Wd / 2 - .008); co.add(lv); for (let i = 1; i <= 4; i++) lv.add(RB(.022, .012 + i * .006, .006, .003, own(K.lvlOff), (i - 2.5) * .032, -.02 + (.012 + i * .006) / 2, 0, 'lvl' + i));
  // tub: rounded mesh wall + padded rim (fixed); bottom sits on the console
  const tub = grp('tub'); at(tub, 0, .57, 0); g.add(tub); const tw = mesh(new THREE.ExtrudeGeometry((() => { const o = rrShape(L, Wd, .22); o.holes.push(rrShape(L - .03, Wd - .03, .205)); return o; })(), {depth: .27, bevelEnabled: false, curveSegments: 24}), K.mesh, 'tubWall');
  at(tw, 0, 0, 0, -Math.PI / 2, 0, 0); tub.add(tw); tub.add(at(mesh(new THREE.ExtrudeGeometry(rrShape(L - .02, Wd - .02, .21), {depth: .015, bevelEnabled: false, curveSegments: 24}), K.shellD, 'tubFloor'), 0, 0, 0, -Math.PI / 2, 0, 0));
  const rim = mesh(new THREE.ExtrudeGeometry((() => { const o = rrShape(L + .03, Wd + .03, .235); o.holes.push(rrShape(L - .045, Wd - .045, .2)); return o; })(), {depth: .03, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 3, curveSegments: 24}), K.rim, 'rim');
  at(rim, 0, .27, 0, -Math.PI / 2, 0, 0); tub.add(rim);
  for (let i = 0; i < 2; i++) { const m = grp('mic' + i); at(m, -L / 2 + .02, .312, (i - .5) * .16); tub.add(m); m.add(at(cyl(.009, .009, .004, K.micDot, 'micBody' + i, 20), 0, 0, 0)); for (let k = 0; k < 3; k++) m.add(at(B(.012, .0015, .0015, K.shellD), 0, .0022, (k - 1) * .004)); }
  // moving platform: mattress + sheet + safety clips
  const pf = grp('platform'); at(pf, 0, TOP - .06, 0); g.add(pf);
  pf.add(RB(L - .06, .05, Wd - .06, .02, K.mattress, 0, .025, 0, 'mattress'), RB(L - .07, .012, Wd - .07, .006, K.sheet, 0, .05, 0, 'sheet'));
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) { const c = grp('clip' + k); at(c, -.02, .055, s * (Wd / 2 - .055)); pf.add(c);
    c.add(RB(.07, .016, .03, .006, K.clip, 0, .008, 0, 'clipBase' + k)); const la = grp('latch' + k); at(la, 0, .016, -s * .015); c.add(la); la.add(RB(.06, .008, .03, .004, K.clip, 0, .004, s * .015));
    c.add(at(cyl(.004, .004, .003, own(K.clipAcc), 'clipLed' + k, 12), .025, .017, s * .006)); }
  g.add(spot('babySpot', 0, TOP, 0), spot('micSpot', -L / 2 + .02, TOP + .14, 0), spot('speakerSpot', -.08, .5, Wd / 2 + .01), spot('levelSpot', .27, .5, Wd / 2 + .01), spot('eyeSpot', .55, 1.25, 1.05));
  return g;
}

// ---------------------------------------------------------------------------------------------
/** **people/mannequin-babySwaddle35** — newborn (~0.58 m, our light grey matte mannequin) on its BACK in a zip-up sleep sack (arms inside, soft light-blue-grey), with two wide side **wings** that run out
 * to the bassinet clips. Readable calm face (closed-eye arcs, small nose, cheeks, ears, hair tuft). Long axis = x, head at −x, face up. Origin = bottom centre (put it on babySpot).
 * Nodes: 'head' (+ 'face', **'mouth'** calm arc, **'mouthCry'** open cry mouth — scale 0 by default (GLTF drops hidden nodes); swap them + 'browL/R' for crying), **'chest'** (breathing: scale.y 1↔1.05), 'sack', **'wingL'** (z −) / **'wingR'** (z +) (pivot at the sack
 * side: .rotation.x = 0 lying flat out to the clips; fold onto the chest = ∓1.6), 'strapL/R' (ends that slip into the clips). Spots 'mouthSpot' (cry waves start), 'chestSpot'. Wings reach z ±.195 (= bassinet clips). */
export function mannequinBabySwaddle35() {
  const g = grp('mannequinBabySwaddle35'), S = K.skin, b = grp('body'); at(b, 0, 0, 0, 0, Math.PI / 2, 0); g.add(b);   // built along z (head −z), turned so head → −x
  const head = grp('head'); at(head, 0, .072, -.215); b.add(head);
  const sk = sph(.07, S, 'skull', 32, 24); sk.scale.set(1, .95, 1.08); head.add(sk);
  const face = grp('face'); head.add(face);
  for (const s of [-1, 1]) { const lid = []; for (let i = 0; i <= 10; i++) { const a = -.55 + 1.1 * i / 10; lid.push([s * .025 + Math.sin(a) * .012, .064 - (1 - Math.cos(a)) * .004, .012]); }
    face.add(tube(lid, .0021, K.dark, 'eye' + (s < 0 ? 'R' : 'L'), 12));
    const br = []; for (let i = 0; i <= 6; i++) { const u = i / 6; br.push([s * (.012 + .026 * u), .064 - .004 * u * u, -.014 - .01 * u]); } const brow = tube(br, .0018, K.dark, 'brow' + (s < 0 ? 'R' : 'L'), 8); brow.scale.setScalar(.0001); face.add(brow);
    face.add(sc(at(sph(.016, K.cheek, null, 12, 8), s * .036, .052, .022), 1, .35, 1));
    head.add(sc(at(sph(.016, S, 'ear' + (s < 0 ? 'R' : 'L'), 12, 8), s * .068, .0, .0), .45, 1, .8)); }
  face.add(at(sph(.009, S, 'nose', 12, 8), 0, .07, .02));
  const mo = []; for (let i = 0; i <= 8; i++) { const a = -.6 + 1.2 * i / 8; mo.push([Math.sin(a) * .009, .061 - (1 - Math.cos(a)) * .003, .034]); } face.add(tube(mo, .0016, K.dark, 'mouth', 8));
  const cry = sc(at(sph(.016, R(0x2a2020, .8), 'mouthCry', 16, 10), 0, .058, .034), .0001, .0001, .0001); face.add(cry);   // hidden by scale (GLTF drops invisible nodes); fx cry() opens it
  face.add(spot('mouthSpot', 0, .07, .036));
  head.add(sc(at(sph(.03, K.hair, 'hair', 12, 8), 0, .03, -.05), 1.1, .5, .9));
  b.add(at(cyl(.034, .038, .035, S, 'neck', 16), 0, .07, -.16, Math.PI / 2));
  // sleep sack: shoulders → feet, arms inside (a soft rounded body)
  const sack = grp('sack'); b.add(sack);
  const sk2 = mesh(new THREE.CapsuleGeometry(.085, .26, 8, 24), K.sack, 'sackBody'); sk2.scale.set(1.12, 1, .62); at(sk2, 0, .056, .04, Math.PI / 2); sack.add(sk2);
  const ch = mesh(new THREE.SphereGeometry(.088, 24, 16), K.sack, 'chest'); ch.scale.set(1.12, .72, .9); at(ch, 0, .05, -.075); sack.add(ch);
  sack.add(at(mesh(new THREE.TorusGeometry(.05, .008, 8, 24, Math.PI), K.sackB, 'collar'), 0, .06, -.15, -Math.PI / 2 + .2, 0, 0));
  sack.add(tube([[0, .1, -.13], [0, .11, -.03], [0, .108, .1], [0, .09, .2]], .0025, K.sackB, 'zip', 16));
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) { const w = grp('wing' + k); at(w, s * .085, .045, -.06); b.add(w);
    // in body coords x = sideways; after the body turn x → world z, so wingL reaches world z −, wingR z + (mirror sign below)
    const wl = mesh(new THREE.BoxGeometry(.125, .007, .11), K.wing, 'wingPanel' + k); at(wl, s * .058, -.02, 0, 0, 0, s * -.36); w.add(wl);
    const stp = RB(.03, .008, .05, .003, K.velcro, s * .118, -.043, 0, 'strap' + k); w.add(stp); }
  // wing order fix: body turn maps body +x → world −z, so the body's +x wing is the world z− = 'wingL'
  const wL = b.getObjectByName('wingL'), wR = b.getObjectByName('wingR'); wL.name = 'wingR'; wR.name = 'wingL';
  b.getObjectByName('strapL').name = 'tmpS'; b.getObjectByName('strapR').name = 'strapL'; b.getObjectByName('tmpS').name = 'strapR';
  g.add(spot('chestSpot', 0, .13, 0));
  return g;
}

/** **everyday/phoneNight35** — a smartphone lying face-up on a nightstand (7.2 × 15.2 × 0.8 cm, black, thin alu edge). Long axis = z. Origin = bottom centre. Node **'screen'** (faces +y, aspect .47 portrait → st.screen
 * for the alert; light .5 at night reads without glow). Spot 'glowSpot' (5 cm above the screen — a tiny cool PointLight there lights the ceiling/nightstand when it wakes). */
export function phoneNight35() {
  const g = grp('phoneNight35'); g.add(RB(.072, .008, .152, .009, K.phone, 0, .004, 0, 'phoneBody'), RB(.074, .006, .154, .01, R(0x9aa0a8, .3, .8), 0, .004, 0, 'edge'));
  const s = mesh(new THREE.PlaneGeometry(.066, .144), K.screenOff, 'screen'); s.userData.aspect = .066 / .144; at(s, 0, .0085, 0, -Math.PI / 2); g.add(s); g.add(spot('glowSpot', 0, .06, 0)); return g;
}

export const KITX = { 'buildings/nursery35': nursery35, 'robots/smartBassinet35': smartBassinet35, 'people/mannequin-babySwaddle35': mannequinBabySwaddle35, 'everyday/phoneNight35': phoneNight35 };
