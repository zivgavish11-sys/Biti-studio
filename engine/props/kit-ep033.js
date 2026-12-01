// Media pro 2026-12-02 run 22 — ep033-grandma kit: an older Israeli couple's apartment (living corner with the armchair + vitrina, terrazzo hallway, old blue-tiled bathroom with the tub edge),
// an elderly woman mannequin (faceless grey, 1.58 m, short hair with a bun, skirt + cardigan, a little stooped) and an ORIGINAL fall-catching walker robot (inspired by the idea of MIT's E-BAR, not a replica:
// heavy low U-base on wheels, parallelogram lift, two curved handlebars around her from behind, airbags inside the bars). Our own work → CC0. Real metres, y-up, front = +z. REAL colours, no glow.
// Export: PORT=8791 python3 tools/make_props.py elderApt33 · people/mannequin-elder · robots/fallCatcher     Poses/animation: fx-ep033.js
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mannequin} from './kit.js';
const R = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (name, ...k) => { const g = new THREE.Group(); if (name) g.name = name; k.forEach(c => g.add(c)); return g; };
const RB = (w, h, d, r, m, x, y, z, name) => at(mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * .999), m, name), x, y, z);
const B = (w, h, d, m, x, y, z, name) => at(mesh(new THREE.BoxGeometry(w, h, d), m, name), x, y, z);
const cyl = (rt, rb, h, m, name, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, name);
const tube = (pts, r, m, name, n = 64) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 12), m, name);
const spot = (name, x, y, z, ry = 0) => at(grp(name), x, y, z, 0, ry, 0);
const tex = (w, h, draw, rep = [1, 1]) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- textures ----------
// Israeli terrazzo floor tiles ('balatot') 20 × 20 cm, warm beige with chips, thin grout
const terrazzo = (rep) => tex(512, 512, (c, W, H) => { const n = 4, s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = 196 + ((i * 3 + j * 5) % 4) * 3; c.fillStyle = `rgb(${l},${l - 12},${l - 30})`; c.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 90; k++) { const r = 1 + rnd() * 3.2, col = ['#8d7f6b', '#6b6258', '#b9a98f', '#f1e8d6', '#7f5f46'][k % 5]; c.fillStyle = col; c.beginPath(); c.ellipse(i * s + rnd() * s, j * s + rnd() * s, r, r * (.5 + rnd() * .5), rnd() * 3, 0, 7); c.fill(); } }
  c.strokeStyle = 'rgba(80,70,60,.55)'; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, H); c.moveTo(0, i * s); c.lineTo(W, i * s); c.stroke(); } }, rep);
// old bathroom wall tiles: 15 × 15 light blue with white grout
const blueTiles = (rep) => tex(256, 256, (c, W, H) => { const n = 4, s = W / n; c.fillStyle = '#e9eef0'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = ((i + j * 3) % 3) * 4; c.fillStyle = `rgb(${128 + l},${168 + l},${186 + l})`; c.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); } }, rep);
const smallTiles = (rep) => tex(256, 256, (c, W, H) => { const n = 8, s = W / n; c.fillStyle = '#8b8f92'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = 150 + ((i * 7 + j * 3) % 5) * 4; c.fillStyle = `rgb(${l},${l + 3},${l + 5})`; c.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); } }, rep);
const wallpaper = () => tex(256, 256, (c, W, H) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160,140,105,.28)'; c.lineWidth = 3;
  for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.fillStyle = 'rgba(150,125,90,.22)'; for (let x = 16; x < W; x += 32) for (let y = 16; y < H; y += 40) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } }, [6, 3]);
const photo = (k) => tex(128, 160, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#c9b48f', '#9fb0b8', '#b9a98a'][k % 3]); g.addColorStop(1, '#6d6152'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(60,50,40,.75)'; for (let p = 0; p < 1 + k % 3; p++) { const x = 30 + p * 34; c.beginPath(); c.arc(x, 70, 13, 0, 7); c.fill(); c.fillRect(x - 17, 86, 34, 74); } });
const velvet = () => tex(128, 128, (c, W, H) => { c.fillStyle = '#5e6b45'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},0,.035)`; c.fillRect(rnd() * W, rnd() * H, 3, 3); } }, [2, 2]);

const K = {
  plaster: R(0xefe9df, .92), skirt: R(0xd9d2c4, .5), wood: R(0x6e4b33, .5), woodL: R(0x9b7452, .55), woodD: R(0x4a3222, .5), brass: R(0xb89a5a, .35, .8), chrome: R(0xd2d6da, .2, .9),
  enamel: R(0xf3f1ec, .25), enamelIn: R(0xeae7e1, .3), water: R(0xb9d2dc, .05, 0, {transparent: true, opacity: .55}), mat: R(0x8a6a8f, 1), towel: R(0xd9b48a, 1), towel2: R(0x8aa6b5, 1),
  glass: R(0xc7d3d8, .05, .1, {transparent: true, opacity: .25, depthWrite: false}), china: R(0xf4f1ea, .3), chinaB: R(0x5a77a8, .4), doily: R(0xf5f1e6, .95), lampW: R(0xfff1d8, .5, 0, {emissive: 0xffe2b5, emissiveIntensity: .7}),
  shade: R(0xe9d8b8, .9), rug: R(0x8c3b33, 1), rug2: R(0xd9b46a, 1), black: R(0x1b1c1f, .5), radio: R(0x7a5a3c, .45), plant: R(0x4e6b47, .8), pot: R(0xa2593b, .8), curtain: R(0xd8cbb0, .95), metal: R(0x9a9ea3, .4, .6) };

/** **buildings/elderApt33** — an older Israeli couple's apartment, 7.4 × 5.2 m, 2.7 m high, corner cutaway (back + left walls; front open). Front = +z.
 * LEFT: living corner on terrazzo tiles — olive velvet **armchair** (wooden arms, lace doily, cushion), side table with a radio, glasses + framed photos, standing lamp ('lampBulb'), a glass-front **vitrina** with china, a small Persian-style rug,
 *       and a **high shelf** over the sideboard (things to reach up for). MIDDLE: a terrazzo **hallway** (1.5 m wide) between two partition walls with family photos and a wood front door at its end ('hallDoor').
 * RIGHT: an old **bathroom** (light-blue tiles to 1.5 m, small grey floor tiles, 6 cm step up) — enamel **bathtub** along the back wall (edge 0.55 m, water inside), shower rail + curtain, towel rail, a lilac **bath mat** (the slip spot), sink + mirror; doorway from the hall.
 * Spots (y = floor): **'chairSpot'** (armchair seat centre, seat top y .46, sitter faces +z) · **'standSpot'** (just in front of the chair, where she stands up) · **'hallStart'** / **'hallEnd'** (hallway walk, faces −z) ·
 * **'tubSpot'** (beside the tub on the mat, facing the tub = −z) · **'slipSpot'** (centre of the bath mat) · **'shelfSpot'** (standing point under the high shelf; reach target 'shelfTop') · **'pickSpot'** (fallen glasses case on the floor) ·
 * **'doorEye'** (camera position: hallway entrance, eye level 1.6 m) · 'lampSpot' (warm PointLight) · 'bathLight' (ceiling light position in the bathroom). */
export function elderApt33() {
  const g = grp('elderApt33'), W = 7.4, D = 5.2, H = 2.7, T = .14, x0 = -W / 2, zb = -D / 2;
  // floors: terrazzo (living + hall), small grey tiles (bath, 6 cm higher)
  const tz = R(0xffffff, .45, 0, {map: terrazzo([W * 2.5 / 4 * .8, D * 2.5 / 4])}); g.add(B(W - 2.9, .02, D, tz, x0 + (W - 2.9) / 2, -.006, 0, 'floorTerrazzo'));
  const bx0 = 1.0, bw = W / 2 - bx0;   // bathroom spans x 1.0 … 3.7
  g.add(B(bw + .5, .02, D, R(0xffffff, .5, 0, {map: smallTiles([bw * 2, D * 2])}), bx0 + (bw + .5) / 2 - .25, .05, 0, 'floorBath'));
  g.add(B(.08, .06, D, K.skirt, bx0 - .25, .03, 0, 'bathStep'));
  // walls
  const wp = R(0xffffff, .92, 0, {map: wallpaper()});
  g.add(B(W, H, T, K.plaster, 0, H / 2, zb - T / 2, 'wallBack'));
  const lw = B(T, H, D + T, wp, x0 - T / 2, H / 2, -T / 2, 'wallLeft'); g.add(lw);
  g.add(B(W, .09, .015, K.skirt, 0, .045, zb + .008), B(.015, .09, D, K.skirt, x0 + .008, .045, 0));
  // hallway partitions: x −1.15 (living | hall) from the back to z −.7, x +.75 (hall | bath) from the back to z +1.3 with a bath doorway (z −1.45 … −.65)
  const pw = (x, z0, z1, name) => g.add(B(.12, H, z1 - z0, K.plaster, x, H / 2, (z0 + z1) / 2, name));
  pw(-1.15, zb, -.7, 'wallHallL');
  pw(.75, zb, -1.45, 'wallHallR0'); pw(.75, -.65, 1.3, 'wallHallR1'); g.add(B(.12, H - 2.05, .8, K.plaster, .75, 2.05 + (H - 2.05) / 2, -1.05));
  for (const z of [-1.45, -.65]) g.add(B(.16, 2.05, .05, K.woodL, .75, 1.025, z + (z < -1 ? .025 : -.025)));
  g.add(B(.16, .05, .85, K.woodL, .75, 2.07, -1.05, 'bathDoorFrame'));
  // tiles in the bathroom up to 1.5 m (back wall section + the partition's bath face)
  const tl = R(0xffffff, .3, 0, {map: blueTiles([bw / .6, 1.5 / .6])}); g.add(B(bw - .03, 1.5, .012, tl, bx0 + bw / 2 - .2, .75 + .05, zb + .006, 'tilesBack'));
  const tl2 = R(0xffffff, .3, 0, {map: blueTiles([3.8 / .6, 1.5 / .6])}); g.add(B(.012, 1.5, 1.0, tl2, .82, .8, -2.1), B(.012, 1.5, 1.95, tl2, .82, .8, .33));
  g.add(B(bw - .03, .03, .03, R(0xe9eef0, .4), bx0 + bw / 2 - .2, 1.56, zb + .02));
  // bathroom right wall (closes the room for cameras looking in from the hall door)
  g.add(B(T, H, 3.9, K.plaster, W / 2 + T / 2, H / 2, zb + 1.95, 'wallBathR')); const tl3 = R(0xffffff, .3, 0, {map: blueTiles([3.9 / .6, 1.5 / .6])}); g.add(B(.012, 1.5, 3.9, tl3, W / 2 - .006, .8, zb + 1.95));
  // hall: front door at the end + photos + a coat hook rail
  const hd = grp('hallDoor'); at(hd, -.2, 0, zb + .02); g.add(hd); hd.add(B(1.02, 2.12, .06, K.woodD, 0, 1.06, 0), B(.9, 2.05, .05, K.wood, 0, 1.03, .03));
  for (const y of [.55, 1.45]) hd.add(B(.7, .6, .012, K.woodL, 0, y, .058)); hd.add(B(.16, .03, .04, K.brass, .34, 1.02, .08), at(cyl(.012, .012, .02, K.brass, 'peephole', 12), 0, 1.55, .06, Math.PI / 2));
  for (let i = 0; i < 4; i++) { const f = grp('photo' + i); at(f, -1.08, 1.35 + (i % 2) * .38, -2.0 + i * .38, 0, Math.PI / 2, 0); g.add(f); f.add(B(.26, .32, .02, i % 2 ? K.woodD : K.brass, 0, 0, 0)); f.add(at(mesh(new THREE.PlaneGeometry(.2, .26), R(0xffffff, .8, 0, {map: photo(i)})), 0, 0, .011)); }
  const hook = grp('coatRail'); at(hook, .68, 1.65, .4); g.add(hook); hook.add(B(.03, .08, .7, K.woodL, 0, 0, 0)); for (let i = 0; i < 4; i++) hook.add(at(cyl(.008, .008, .06, K.brass, null, 10), -.03, 0, -.27 + i * .18, 0, 0, Math.PI / 2));
  hook.add(at(mesh(new THREE.CapsuleGeometry(.09, .6, 4, 12), R(0x5a4c63, .95), 'coat'), -.08, -.35, -.09));
  // bathroom: tub, shower rail + curtain, mat, sink, towel rail, mirror
  const tub = grp('bathtub'); at(tub, 2.45, .05, zb + .4); g.add(tub); const TW = 1.6, TD = .72, TH = .5;
  tub.add(RB(TW, TH, TD, .06, K.enamel, 0, TH / 2, 0, 'tubShell'));
  tub.add(RB(TW - .14, .04, TD - .14, .05, K.enamelIn, 0, TH - .005, 0, 'tubInner'));
  tub.add(RB(TW - .16, .02, TD - .16, .04, K.water, 0, TH - .12, 0, 'tubWater'));
  tub.add(RB(TW - .15, .01, TD - .15, .05, R(0xd5dde0, .3), 0, TH - .26, 0));
  const fau = grp('faucet'); at(fau, TW / 2 - .12, TH + .05, -TD / 2 + .04); tub.add(fau); fau.add(tube([[0, 0, 0], [0, .1, 0], [0, .14, .08], [0, .1, .14]], .012, K.chrome, 'spout'));
  for (const s of [-1, 1]) fau.add(at(cyl(.02, .02, .04, K.chrome, null, 16), s * .09, .04, 0));
  g.add(spot('tubEdge', 2.45, .05 + TH, zb + .4 + TD / 2));
  const rail = grp('showerRail'); at(rail, 2.45, 1.95, zb + .4 + TD / 2 - .02); g.add(rail); rail.add(at(cyl(.01, .01, TW + .1, K.chrome, 'rail', 12), 0, 0, 0, 0, 0, Math.PI / 2));
  const cgeo = new THREE.PlaneGeometry(.5, 1.35, 30, 4), cp = cgeo.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, .03 * Math.sin(cp.getX(i) * 40)); cgeo.computeVertexNormals();
  const cm = K.curtain.clone(); cm.side = THREE.DoubleSide; cm.userData.real = true; rail.add(at(mesh(cgeo, cm, 'showerCurtain'), TW / 2 - .25, -.68, 0));
  const mat = RB(.75, .015, .5, .01, K.mat, 2.3, .058, zb + .4 + TD / 2 + .32, 'bathMat'); g.add(mat);
  const sk = grp('sink'); at(sk, 3.42, .05, -.5, 0, -Math.PI / 2, 0); g.add(sk);
  sk.add(at(cyl(.05, .08, .78, K.enamel, 'pedestal', 24), 0, .43, -.1), RB(.55, .14, .42, .06, K.enamel, 0, .85, -.04, 'basin'), at(tube([[0, 0, 0], [0, .1, 0], [0, .12, .07]], .01, K.chrome), 0, .92, -.22));
  sk.add(B(.5, .62, .02, R(0xcfdbe0, .05, .6), 0, 1.45, -.23, 'mirror'), B(.54, .66, .015, K.chrome, 0, 1.45, -.24));
  const tr = grp('towelRail'); at(tr, 3.6, 1.1, .4, 0, -Math.PI / 2, 0); g.add(tr); tr.add(at(cyl(.012, .012, .6, K.chrome, null, 12), 0, 0, .06, 0, 0, Math.PI / 2));
  const tw = RB(.42, .55, .03, .01, K.towel, 0, -.24, .06, 'towel'); tr.add(tw); tr.add(RB(.42, .1, .05, .02, K.towel, 0, .01, .06));
  // living corner: armchair, side table + radio + photos, lamp, vitrina, sideboard + high shelf, rug, plant, curtain-window on the left wall
  g.add(at(mesh(new THREE.CircleGeometry(1, 48), R(0xffffff, 1, 0, {map: tex(256, 256, (c, w, h) => { c.fillStyle = '#7b2f2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b46a'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 3; c.strokeStyle = '#1f3550'; c.strokeRect(34, 34, w - 68, h - 68);
    c.fillStyle = '#c98f5a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(60 + i * 28, 60 + j * 28, 6, 0, 7); c.fill(); } })}), 'rug'), -2.45, .006, .4, -Math.PI / 2));
  g.children.at(-1).scale.set(1.25, .85, 1);
  const ch = armchair(); at(ch, -2.55, 0, -.35, 0, .35, 0); g.add(ch);
  const st = grp('sideTable'); at(st, -3.25, 0, -.95); g.add(st); st.add(at(cyl(.24, .24, .03, K.wood, null, 32), 0, .58, 0), at(cyl(.03, .04, .56, K.woodD, null, 16), 0, .29, 0), at(cyl(.18, .2, .025, K.woodD, null, 24), 0, .012, 0));
  st.add(at(mesh(new THREE.CircleGeometry(.18, 32), K.doily), 0, .597, 0, -Math.PI / 2));
  st.add(RB(.24, .13, .1, .02, K.radio, -.03, .66, -.06, 'radio')); st.add(at(mesh(new THREE.CircleGeometry(.035, 24), R(0xcdb98f, .8)), -.08, .67, -.009)); st.add(B(.08, .03, .005, R(0xe8dcc0, .5), .04, .69, -.008));
  st.add(RB(.11, .14, .015, .004, K.brass, .12, .67, .06, 'framedPhoto')); st.children.at(-1).rotation.set(-.2, -.5, 0);
  st.add(at(mesh(new THREE.TorusGeometry(.022, .003, 6, 20), K.black, 'glasses'), .06, .6, .1, -Math.PI / 2 + .1));
  const lp = grp('lamp'); at(lp, -3.35, 0, -1.9); g.add(lp); lp.add(at(cyl(.13, .15, .03, K.brass), 0, .015, 0), at(cyl(.012, .012, 1.42, K.brass), 0, .72, 0));
  const sm = K.shade.clone(); sm.side = THREE.DoubleSide; sm.userData.real = true; lp.add(at(mesh(new THREE.CylinderGeometry(.16, .24, .3, 32, 1, true), sm, 'lampShade'), 0, 1.5, 0), at(mesh(new THREE.SphereGeometry(.05, 12, 8), K.lampW, 'lampBulb'), 0, 1.45, 0));
  g.add(spot('lampSpot', -3.35, 1.45, -1.9));
  const vt = grp('vitrina'); at(vt, -2.1, 0, zb + .23); g.add(vt); vt.add(RB(1.0, 1.85, .44, .02, K.wood, 0, .925, 0)); vt.add(B(.9, 1.0, .02, K.glass, 0, 1.28, .222));
  for (const y of [.88, 1.22, 1.55]) { vt.add(B(.9, .015, .38, R(0xd8e0e3, .1, .1, {transparent: true, opacity: .5}), 0, y, .02));
    for (let i = 0; i < 5; i++) { const pl = at(cyl(.07, .05, .015, i % 2 ? K.chinaB : K.china, 'plate', 24), -.34 + i * .17, y + .085, -.12, Math.PI / 2 - .2); vt.add(pl); vt.add(at(cyl(.035, .028, .07, K.china, null, 16), -.3 + i * .16, y + .045, .06)); } }
  vt.add(B(.9, .55, .02, K.woodL, 0, .38, .222)); for (const s of [-1, 1]) vt.add(at(cyl(.012, .012, .03, K.brass, null, 10), s * .06, .5, .24, Math.PI / 2));
  // sideboard + the HIGH shelf above it (left wall)
  const sb = grp('sideboard'); at(sb, x0 + .24, 0, -.9 + 1.7, 0, Math.PI / 2, 0); g.add(sb); sb.add(RB(1.2, .8, .44, .02, K.wood, 0, .4, 0)); for (const s of [-1, 1]) sb.add(B(.56, .66, .015, K.woodL, s * .29, .42, .222));
  sb.add(at(cyl(.09, .07, .16, K.pot), -.4, .88, 0), at(mesh(new THREE.SphereGeometry(.14, 16, 12), K.plant), -.4, 1.05, 0));
  const hs = grp('highShelf'); at(hs, 0, 1.85, -.05); sb.add(hs); hs.add(B(1.1, .03, .28, K.woodL, 0, 0, 0)); for (const s of [-1, 1]) hs.add(B(.03, .14, .2, K.woodD, s * .45, -.08, -.03));
  hs.add(RB(.24, .18, .18, .02, R(0xcbb38a, .7), -.3, .105, 0, 'shelfBox'), at(cyl(.06, .06, .2, R(0x9a5a3c, .6), 'shelfJar', 20), .05, .115, 0), RB(.2, .24, .05, .01, K.brass, .32, .135, -.05));
  g.add(spot('shelfTop', x0 + .24 + .05, 1.95, -.9 + 1.7 + .3));
  // window on the left wall (cut-in look: frame + curtain + bright day)
  const wn = grp('window'); at(wn, x0 + .02, 1.0, .1 + 1.55, 0, Math.PI / 2, 0); wn.position.z = -1.55 + 0; g.add(wn);
  wn.add(B(1.3, 1.25, .03, R(0xdfe9ef, .6, 0, {emissive: 0xdfe9ef, emissiveIntensity: .35}), 0, .6, -.01, 'windowLight'));
  for (const [w, h, x, y] of [[1.36, .06, 0, -.03], [1.36, .06, 0, 1.23], [.06, 1.3, -.65, .6], [.06, 1.3, .65, .6], [.04, 1.25, 0, .6]]) wn.add(B(w, h, .06, K.chrome, x, y, .02));
  for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(.45, 1.9, 24, 3), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .03 * Math.sin(p.getX(i) * 36)); cg.computeVertexNormals(); const cmm = K.curtain.clone(); cmm.side = THREE.DoubleSide; cmm.userData.real = true; wn.add(at(mesh(cg, cmm, 'curtain'), s * .82, .45, .1)); }
  // a fallen glasses case on the hall floor (bend-to-pick moment)
  g.add(RB(.16, .035, .06, .015, R(0x7a2f3a, .7), -.15, .018, -.35, 'glassesCase'));
  // spots
  g.add(spot('chairSpot', -2.55 + Math.sin(.35) * .05, .46, -.35 + Math.cos(.35) * .05, .35), spot('standSpot', -2.55 + Math.sin(.35) * .55, 0, -.35 + Math.cos(.35) * .55, .35),
    spot('hallStart', -.2, 0, .9, Math.PI), spot('hallEnd', -.2, 0, -1.7, Math.PI), spot('tubSpot', 2.25, .065, zb + .4 + TD / 2 + .42, Math.PI), spot('slipSpot', 2.3, .065, zb + .4 + TD / 2 + .32),
    spot('shelfSpot', x0 + .75, 0, -.9 + 1.7 + .3, -Math.PI / 2), spot('pickSpot', -.15, 0, -.35), spot('doorEye', -.2, 1.6, 2.6), spot('bathLight', 2.4, 2.5, -1.2));
  return g;
}
function armchair() { const g = grp('armchair'), V = R(0xffffff, .95, 0, {map: velvet()});
  g.add(RB(.78, .2, .72, .06, V, 0, .32, 0, 'seatBase'), RB(.62, .12, .6, .05, V, 0, .44, .04, 'seatCushion'));
  const back = RB(.74, .62, .18, .08, V, 0, .78, -.3, 'chairBack'); back.rotation.x = -.14; g.add(back);
  for (const s of [-1, 1]) { g.add(RB(.1, .3, .7, .04, V, s * .36, .5, 0, 'armPad')); g.add(RB(.08, .04, .74, .02, K.woodL, s * .37, .66, .01, 'armWood'));
    for (const z of [-.3, .3]) g.add(at(cyl(.022, .016, .22, K.woodD, 'leg', 12), s * .33, .11, z)); }
  const d = mesh(new THREE.PlaneGeometry(.4, .3), K.doily, 'doily'); at(d, 0, .98, -.36, -.14 - Math.PI / 2 + Math.PI / 2, 0, 0); d.position.z = -.385 + .1; d.rotation.x = -.14; g.add(d);
  g.add(RB(.36, .3, .12, .05, R(0xb08a5a, .95), .12, .62, -.17, 'pillow')); g.children.at(-1).rotation.set(-.3, -.3, .15);
  return g; }

/** **people/mannequin-elder** — elderly woman, faceless grey mannequin style (like our other people), 1.58 m, a little stooped (rest pose), short hair with a small bun, knee-length skirt + a soft cardigan line.
 * Origin = floor between the feet, faces +z. Same joints as people/mannequin-*: pelvis, torso, head, shoulderL/R, elbowL/R, hipL/R, kneeL/R (rotate .x fwd/back, .z sideways), all under 'scaleRoot' (×.92).
 * Extra nodes: 'bun', 'hair', **'skirt'** (on the pelvis — follows the hips), 'cardigan'. Poses: fx-ep033.js elderPose(g, 'stand'|'walk'|'slip'|'sit'|'reach'|'bend'|'caught', k, {t}).
 * Pass it to proLook people:[elder] (body = grey silhouette; skirt/cardigan are REAL darker greys so the shape reads). */
export function mannequinElder() {
  const m = mannequin('stand'); const ph = m.getObjectByName('phone'); ph.parent.remove(ph);
  const S = m.getObjectByName('headMesh').material;
  const hair = R(0x9ea2a8, .85), skirt = R(0x5d6470, .9), card = R(0x77808c, .95);
  const hd = m.getObjectByName('head');
  const hr = mesh(new THREE.SphereGeometry(.118, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), hair, 'hair'); hr.scale.set(.92, 1.12, 1.04); at(hr, 0, .12, -.008, -.2); hd.add(hr);
  hd.add(at(mesh(new THREE.SphereGeometry(.05, 16, 12), hair, 'bun'), 0, .19, -.1));
  const pel = m.getObjectByName('pelvis');
  const sk = mesh(new THREE.LatheGeometry([[0, .08], [.19, .08], [.205, .02], [.235, -.2], [.27, -.42], [0, -.42]].map(([r, y]) => new THREE.Vector2(r, y)), 40), skirt, 'skirt'); sk.scale.z = .8; pel.add(sk);
  const tor = m.getObjectByName('torso');
  const cg = mesh(new THREE.CapsuleGeometry(.185, .3, 6, 18), card, 'cardigan'); cg.scale.set(1.14, 1, .76); at(cg, 0, .27, -.004); tor.add(cg);
  for (const k of ['L', 'R']) { const ua = m.getObjectByName('upperArm' + k); const sl = mesh(new THREE.CapsuleGeometry(.058, .24, 4, 12), card, 'sleeve' + k); sl.position.copy(ua.position); m.getObjectByName('shoulder' + k).add(sl); }
  // rest pose: slightly stooped, head forward, soft knees
  const P = (n, x, y = 0, z = 0) => m.getObjectByName(n).rotation.set(x, y, z);
  P('torso', .18); P('head', -.08); P('shoulderL', .12, 0, .1); P('shoulderR', .12, 0, -.1); P('elbowL', -.35); P('elbowR', -.35); P('hipL', -.05); P('hipR', -.05); P('kneeL', .1); P('kneeR', .1);
  const out = grp('mannequinElder'), s = grp('scaleRoot'); s.scale.setScalar(1.58 / 1.72); s.add(m); out.add(s);
  out.userData.pose = 'stand';
  return out;
}

/** **robots/fallCatcher** — generic fall-catching walker robot (our own design; the idea of a robot "handrail" that follows from behind — not a replica of any lab robot).
 * ~0.95 m wide, 1.15 m long, handlebar height 0.68–1.0 m. Origin = floor centre of the U (where the person's feet go), faces +z (the person faces +z too, the robot is behind and around her).
 * **'base'**: heavy low U-frame (rear **'ballast'** block ~100 kg, ribbed, + two side rails, open at the front) on **wheels** 'wheel0..3' (front casters, rotate .x to roll) + 'drive0/1' (big rear wheels, rotate .x).
 * **'lift'**: parallelogram linkage on each side — bars 'linkL0','linkL1','linkR0','linkR1' (rotate .x) carrying **'carrier'** (the rear yoke behind her back). Drive it with fx-ep033.js lift(bot, k): k 0 = low (sit-to-stand start, bars .68 m) → 1 = standing (bars 1.0 m).
 * On the carrier: **'armL' / 'armR'** — curved handlebars that wrap around her sides from behind, padded grips 'gripL/R' (pivot at the yoke corner; .rotation.y opens them outward, fx arms(bot, k)),
 * each with an airbag pod and **'airbagL' / 'airbagR'** (soft white cushions, origin at the pod, inflate INWARD toward her: scale 0 → 1, fx airbags(bot, k)).
 * Spots: 'personSpot' (where she stands, floor), 'ballastSpot' (top of the ballast — '100 ק"ג' tag), 'statusLight' (small light-blue bar on the yoke, own material). Look: warm white shell, graphite frame, black rubber, one light-blue accent. */
export function fallCatcher() {
  const g = grp('fallCatcher'), Wh = R(0xeeece7, .38), Wh2 = R(0xdcd9d2, .45), Gr = R(0x3a3d44, .45, .35), Ru = R(0x141518, .9), Al = R(0xb9bec4, .3, .75), Acc = R(0x8ea6ff, .45, 0, {emissive: 0x8ea6ff, emissiveIntensity: .25});
  const base = grp('base'); g.add(base); const RX = .44, ZR = -.82, ZF = .3;
  // ballast block at the back
  const bl = grp('ballast'); at(bl, 0, 0, ZR + .17); base.add(bl); bl.add(RB(1.0, .26, .38, .06, Gr, 0, .17, 0, 'ballastBody'), RB(.96, .05, .34, .03, Wh, 0, .315, 0, 'ballastTop'));
  for (let i = 0; i < 9; i++) bl.add(RB(.8, .012, .012, .004, R(0x23252a, .6), 0, .07 + i * .022, .193));
  // side rails (low, open front) + front casters
  for (const s of [-1, 1]) { base.add(RB(.11, .09, ZF - ZR, .03, Gr, s * RX, .1, (ZR + ZF) / 2, 'rail' + (s < 0 ? 'L' : 'R'))); base.add(RB(.115, .02, ZF - ZR - .2, .01, Wh, s * RX, .15, (ZR + ZF) / 2 + .05)); }
  for (const [i, s] of [[0, -1], [1, 1]]) { const w = grp('wheel' + i); at(w, s * RX, .05, ZF - .06); base.add(w); w.add(at(cyl(.05, .05, .035, Ru, 'tyre', 24), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.025, .025, .04, Al, null, 16), 0, 0, 0, 0, 0, Math.PI / 2));
    base.add(B(.05, .06, .06, Al, s * RX, .1, ZF - .06)); }
  for (const [i, s] of [[0, -1], [1, 1]]) { const w = grp('drive' + i); at(w, s * (RX + .085), .09, ZR + .17); base.add(w); w.add(at(cyl(.09, .09, .05, Ru, 'tyre', 32), 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.055, .055, .055, Al, null, 24), 0, 0, 0, 0, 0, Math.PI / 2));
    for (let k = 0; k < 5; k++) w.add(at(B(.056, .012, .05, Gr), 0, 0, 0, k * Math.PI / 5, 0, 0)); }
  // pivot towers on the rails (front) — the lift bars start here
  for (const s of [-1, 1]) base.add(RB(.09, .34, .12, .03, Wh2, s * RX, .27, -.02, 'tower' + (s < 0 ? 'L' : 'R')));
  // lift: two parallel bars per side, pivots at (y .36 / .26, z −.02), bars point BACK and up to the carrier
  const lift = grp('lift'); g.add(lift); lift.userData.L = .72; lift.userData.p0 = [.36, -.02]; lift.userData.dy = .1;
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) for (const j of [0, 1]) { const b = grp('link' + k + j); at(b, s * (RX + .065 - j * .0), .36 - j * .1, -.02); lift.add(b);
    b.add(RB(.035, .05, .72, .015, j ? Gr : Wh, s * .0, 0, -.36, 'bar')); b.add(at(cyl(.03, .03, .05, Al, null, 20), 0, 0, 0, 0, 0, Math.PI / 2)); }
  // carrier (yoke) — its origin = the upper bar end; fx places it
  const car = grp('carrier'); lift.add(car);
  car.add(RB(.98, .08, .1, .035, Wh, 0, -.05, 0, 'yoke'), RB(.98, .02, .06, .01, Gr, 0, -.1, 0));
  for (const s of [-1, 1]) car.add(RB(.08, .2, .1, .03, Wh2, s * (RX + .065), -.06, 0, 'yokeEnd'));
  car.add(RB(.16, .018, .008, .004, Acc, 0, -.03, .052, 'statusLight'));
  // handlebars: from each yoke corner forward along her side, curling in at the front
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) { const a = grp('arm' + k); at(a, s * .38, -.02, .02); car.add(a);
    const path = [[0, 0, 0], [s * .02, 0, .14], [s * -.0, 0, .32], [s * -.05, 0, .48], [s * -.15, 0, .58]];
    a.add(tube(path, .028, Wh, 'bar' + k, 60));
    a.add(tube(path.slice(1, 4).map(([x, y, z]) => [x * 1.0, y, z]), .034, R(0x2a2c31, .85), 'grip' + k, 40));
    a.add(at(mesh(new THREE.SphereGeometry(.032, 16, 12), Wh), s * -.15, 0, .58));
    // airbag pod on the inside of the bar + the airbag (origin at the pod, cushion grows inward = −s·x)
    const pod = RB(.05, .16, .26, .02, Wh2, s * -.03, .02, .3, 'pod' + k); a.add(pod);
    const ab = grp('airbag' + k); at(ab, s * -.055, .03, .3); a.add(ab);
    const cushion = mesh(new THREE.SphereGeometry(1, 32, 20), R(0xf3f2ee, .9), 'cushion' + k); cushion.scale.set(.1, .2, .21); cushion.position.x = s * -.095; ab.add(cushion);
    for (const yy of [-.08, 0, .08]) { const seam = mesh(new THREE.TorusGeometry(1, .006, 6, 40), R(0xd6d4ce, .9)); seam.scale.set(.1, .21, .1); seam.rotation.y = Math.PI / 2; seam.position.set(s * -.095, yy, 0); seam.scale.set(.205, .2 - Math.abs(yy), 1); ab.add(seam); }
    ab.scale.setScalar(1); }
  g.add(spot('personSpot', 0, 0, -.05), spot('ballastSpot', 0, .35, ZR + .17));
  return g;
}

export const KITX = { 'buildings/elderApt33': elderApt33, 'people/mannequin-elder': mannequinElder, 'robots/fallCatcher': fallCatcher };
