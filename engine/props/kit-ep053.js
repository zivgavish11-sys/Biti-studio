// Media pro 2026-12-24 run 31 — kit for ep053-rubblesnake ("כשטיל פוגע בבניין, כל דקה מתחת להריסות חשובה").
// Fresh world: a collapsed Israeli-style residential block in daylight (no real place): pancaked slabs, broken columns, rebar, grey dust; the torn edge of the
// still-standing neighbour block; a CUTAWAY front that shows a narrow void tunnel snaking between two slabs; outside, an operator's folding table + rugged laptop.
// Our own work → CC0. The snake is a generic modular snake robot (orange modules, light-blue joint rings) — NOT a copy of any lab's design.
//  buildings/rubble53 · robots/snake53 · animals/searchDog53. Pairs with fx-ep053.js (snakeAlong, tether, camCone, rescueDress, cards).
// Export: PORT=8811 python3 tools/make_props.py 53
import {THREE, R, tex, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane} from './kitlib.js';

const noise = (base, cols, n = 1600, s = 3) => tex((c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect((i * 97) % w, (i * 53 + i * i) % h, s, s); } }, 256, 256, [6, 6]);
const K = {
  dust: R(0xffffff, .97, 0, {map: noise('#8c877f', ['#7f7a72', '#9a958c', '#75716a', '#a29d94'], 2200, 3)}),
  conc: R(0x96918a, .92), concD: R(0x7f7b75, .93), concL: R(0xa6a198, .9), cut: R(0x5f5b56, .95),
  rebar: R(0x7a4a2e, .55, .5), plaster: R(0xcfc6b4, .9), plasterD: R(0xb5ad9c, .9), win: R(0x2a2f38, .35, .2), frame: R(0xd9d9d4, .5, .1),
  shutter: R(0xb7b2a6, .7), tile: R(0x8c7f70, .9), pipe: R(0x8f9399, .45, .4),
  table: R(0x3b3f46, .6, .3), tableTop: R(0x5c6068, .7), laptop: R(0x2f3338, .55, .2), bumper: R(0xe8a23a, .7), screenM: R(0x111318, .3),
  reel: R(0xe8742a, .6), reelHub: R(0x3a3e45, .5, .3), cable: R(0x24262b, .6),
  tape: R(0xf2c230, .6), tapeR: R(0xe0402a, .6), post: R(0x3a3e45, .5, .4),
  // snake
  shell: R(0xe8742a, .55), bracket: R(0x3a3e45, .45, .5), motor: R(0x2b2e34, .5, .3), ring: R(0x8ea6ff, .45), head: R(0x2b2e34, .45, .3), lens: R(0x0d0f14, .15, .3), led: R(0xf4f6ff, .3, 0, {emissive: 0x9aa4c0, emissiveIntensity: .35}),
  // dog
  fur: R(0xa8773f, .9), furD: R(0x2f2620, .9), vest: R(0xe8742a, .7), nose: R(0x1a1a1a, .4)
};
const own = m => { const c = m.clone(); c.userData.real = true; return c; };
const chunk = (s, m, seed) => { const g = new THREE.DodecahedronGeometry(s, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .28 * Math.sin(seed * 7.3 + i * 1.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .7, p.getZ(i) * k); } g.computeVertexNormals(); return mesh(g, m); };

/** The void tunnel centre line (local metres, y = snake centre ~3 cm above the floor slab). Mouth at the right front, winds left and back under the pile. */
export const VOID53 = [[5.6, .05, 3.0], [4.6, .05, 2.35], [3.6, .14, 1.75], [2.6, .22, 1.35], [1.6, .3, 1.2], [.6, .4, 1.35], [-.4, .5, 1.15], [-1.4, .56, .7], [-2.3, .6, .1], [-3.1, .62, -.6]];

/** **buildings/rubble53** — collapsed 4-storey block (pile ~10 × 8 m, ~3.8 m high) on a dusty lot, origin = ground centre, the open (cutaway) side faces +z/+x.
 * **'pile'** (pancaked slabs 'slab0..N' at angles, broken 'column0..N', 'rebar' groups, debris chunks), **'tunnelFloor'** + **'tunnelRoof'** (the two slabs with the narrow void between them, gap ~.35 m),
 * **'cutFront'** (debris in front of the tunnel — HIDE it to look inside; keep it for wide shots), **'neighbour'** (still-standing block at x −8.5, torn edge toward the pile: windows, shutters, balconies, exposed slab ends),
 * **'operator'** area at x 7, z 5: folding **'table'** (top .74) + rugged **'laptop'** (lid with **'opScreen'** plane, aspect 1.6 → st.screen drawCamView) + **'reel'** (cable reel; 'cableSpot' = cable exit),
 * tape line 'tape' (yellow/red) on posts. Spots **entrySpot** (tunnel mouth), **void0..9** (tunnel centre line, same as VOID53 / userData.path), **opSpot** (operator standing at the table, faces −x),
 * **dogSpot** + **personSpot** (at the mouth, for the 'too narrow' scale compare), **eyeSpot**, **highSpot**, **wideSpot**, **insideSpot** (camera for the cutaway look into the tunnel). */
export function rubble53() {
  const g = grp('rubble53'); g.userData.path = VOID53;
  const ground = plane(34, 30, K.dust, 'ground'); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const pile = grp('pile'); g.add(pile);
  // tunnel floor + roof (segment per path leg) — floor top 3 cm below the centre line, roof underside ~.32 m above it
  const tf = grp('tunnelFloor'), tr = grp('tunnelRoof'); pile.add(tf, tr);
  for (let i = 0; i < VOID53.length - 1; i++) {
    const a = new THREE.Vector3(...VOID53[i]), b = new THREE.Vector3(...VOID53[i + 1]), d = b.clone().sub(a), L = d.length() + .25, mid = a.clone().add(b).multiplyScalar(.5);
    const ry = Math.atan2(d.x, d.z), rx = -Math.atan2(d.y, Math.hypot(d.x, d.z));
    if (i > 0) { const f = B(1.2, .22, L, i % 2 ? K.conc : K.concD, 0, 0, 0); at(f, mid.x, mid.y - .03 - .11, mid.z, rx, ry, .04 * Math.sin(i)); f.name = 'floor' + i; tf.add(f); }
    const r = B(1.7, .24, L + .1, i % 2 ? K.concL : K.conc, 0, 0, 0); at(r, mid.x - Math.cos(ry) * .25, mid.y + .33 + .12, mid.z + Math.sin(ry) * .25, rx + .05, ry, -.07 + .05 * Math.cos(i * 1.3)); r.name = 'roof' + i; tr.add(r);
    // side walls of the void (debris + slab edges) on the back side so it reads as a narrow channel
    const n = new THREE.Vector3(d.z, 0, -d.x).normalize();
    for (let k = 0; k < 3; k++) { const p = mid.clone().add(n.clone().multiplyScalar(-.38 - k * .05)).add(d.clone().multiplyScalar((k - 1) * .3)); const c = chunk(.12 + (k % 2) * .05, k % 2 ? K.concD : K.cut, i * 3 + k); at(c, p.x, p.y + .05, p.z, i, k, 0); tf.add(c); }
  }
  // tunnel MOUTH: a heavy slab lintel resting on broken blocks, the low dark gap under it (~.35 m), dark backing so the hole reads black
  const mo = grp('mouth'); g.add(mo); { const a0 = new THREE.Vector3(...VOID53[1]), d = new THREE.Vector3(...VOID53[0]).sub(a0).normalize(), ry = Math.atan2(d.x, d.z);
    at(mo, a0.x + d.x * .35, 0, a0.z + d.z * .35, 0, ry, 0);
    mo.add(at(B(2.3, .32, 1.5, K.concL, 0, 0, 0), 0, .55, -.3, .06, 0, .05), at(B(2.32, .08, .05, K.cut, 0, 0, 0), 0, .41, .44, .06, 0, .05));
    for (const x of [-.85, .85]) { const c = chunk(.32, K.concD, x * 9); at(c, x, .2, -.2, 0, x, 0); mo.add(c); mo.add(at(B(.5, .42, 1.2, K.conc, 0, 0, 0), x * 1.1, .21, -.4, 0, .1 * x, 0)); }
    mo.add(at(B(1.3, .36, .02, R(0x0b0c0e, .95), 0, 0, 0), 0, .2, -.75)); }
  g.add(spot('entrySpot', ...VOID53[0])); VOID53.forEach((p, i) => g.add(spot('void' + i, ...p)));
  // big pancaked slabs above the tunnel roof, stepping up toward the back (−z); all stay behind the tunnel front edge so the cutaway is open
  const S = [[-.5, .95, -.4, 7.5, 5.2, .1, .05], [.2, 1.45, -1.2, 7.8, 5.6, -.08, .1], [-.8, 2.0, -1.9, 7.0, 4.8, .14, -.06], [.4, 2.55, -2.4, 6.4, 4.2, -.1, .12], [-1.2, 3.1, -2.8, 5.2, 3.6, .2, .05], [1.6, 3.4, -3.3, 3.4, 2.6, -.18, -.15]];
  S.forEach(([x, y, z, w, d, rx, rz], i) => { const s = B(w, .26, d, i % 2 ? K.conc : K.concL, 0, 0, 0); at(s, x, y, z, rx, .12 * Math.sin(i * 2.1), rz); s.name = 'slab' + i; pile.add(s);
    const e = B(w + .02, .08, .06, K.cut, 0, 0, 0); at(e, x, y - .1, z + d / 2 - .02, rx, .12 * Math.sin(i * 2.1), rz); pile.add(e); });   // dark broken edge line
  // collapsed floor ends hanging down at the back + broken columns
  [[-4.2, 1.6, -3.6, .9], [3.9, 1.8, -3.9, -.8], [-2.5, 2.6, -4.3, .5]].forEach(([x, y, z, rz], i) => { const s = B(3.2, .24, 2.6, K.concD, 0, 0, 0); at(s, x, y, z, .5, 0, rz); s.name = 'hang' + i; pile.add(s); });
  [[-3.6, -2.8, 2.6, .15], [3.2, -3.1, 3.4, -.25], [-1.0, -4.2, 3.9, .05], [4.6, -1.0, 1.8, .5], [-4.8, -.6, 1.5, -.6]].forEach(([x, z, h, rz], i) => { const c = grp('column' + i); at(c, x, 0, z, 0, i, rz); pile.add(c);
    c.add(B(.35, h, .35, K.concL, 0, h / 2, 0)); const top = mesh(new THREE.ConeGeometry(.28, .35, 5), K.cut); at(top, 0, h + .12, 0, Math.PI, .4, 0); c.add(top);
    const rb = grp('rebarC' + i); c.add(rb); for (let k = 0; k < 4; k++) { const sx = k % 2 ? .12 : -.12, sz = k > 1 ? .12 : -.12; rb.add(tube([[sx, h - .1, sz], [sx * 1.4, h + .35, sz * 1.3], [sx * 2.8 + .1 * Math.sin(k), h + .6, sz * 2.4]], .009, K.rebar, null, 10)); } });
  // rebar out of the slab edges
  const rebar = grp('rebar'); pile.add(rebar);
  for (let i = 0; i < 26; i++) { const s = S[i % S.length], x = s[0] + (((i * 37) % 100) / 100 - .5) * s[3] * .9, z = s[2] + s[4] / 2 - .05, y = s[1];
    const bend = .25 + (i % 4) * .12; rebar.add(tube([[x, y, z - .1], [x + .05 * Math.sin(i), y + .02, z + .25], [x + bend * Math.sin(i * 1.7), y + bend * .6 * Math.cos(i), z + .45 + bend * .4]], .008, K.rebar, null, 10)); }
  // debris skirt round the pile (not in front of the tunnel mouth)
  const deb = grp('debris'); pile.add(deb);
  for (let i = 0; i < 140; i++) { const a = i * 2.399, rr = 3.2 + (i % 13) * .28; const x = Math.cos(a) * rr * 1.25, z = Math.sin(a) * rr * .95 - 1.2;
    if (z > .2 && x > -1.5) continue; const c = chunk(.12 + (i % 5) * .07, [K.conc, K.concD, K.concL, K.cut][i % 4], i); at(c, x, .05 + (i % 3) * .05, z, i, i * .7, 0); deb.add(c); }
  for (let i = 0; i < 18; i++) { const c = chunk(.2 + (i % 3) * .12, [K.conc, K.concD][i % 2], i + 99); at(c, -4.5 + i * .5, 3.0 + (i % 4) * .25 - Math.abs(i - 9) * .12, -2.2 - (i % 3) * .6, i, i, 0); deb.add(c); }
  // cutFront: rubble in front of the tunnel (hide for the inside look)
  const cf = grp('cutFront'); g.add(cf);
  for (let i = 0; i < VOID53.length - 1; i++) { const a = VOID53[i], b = VOID53[i + 1]; for (let k = 0; k < 3; k++) { const u = k / 3, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u + .7 + (k % 2) * .25, y = a[1] + (b[1] - a[1]) * u;
    if (i === 0) continue; const c = chunk(.32 + (k % 2) * .12, [K.conc, K.concD, K.cut][(i + k) % 3], i * 5 + k); at(c, x, y + .2, z, i, k, 0); cf.add(c); } }
  cf.add(at(B(6.5, .24, 1.0, K.concD, 0, 0, 0), 0.8, .75, 2.2, .35, .08, .05));
  // neighbour block — still standing, torn edge toward the pile (+x side)
  const nb = grp('neighbour'); at(nb, -8.6, 0, -1.5); g.add(nb);
  const W = 5, D = 9, Hs = 3.0, nF = 4;
  nb.add(B(W, Hs * nF, D, K.plaster, 0, Hs * nF / 2, 0, 'nbBody'));
  for (let f = 0; f < nF; f++) { const y = f * Hs; nb.add(B(W + .04, .12, D + .04, K.plasterD, 0, y + .06, 0));
    for (let j = 0; j < 3; j++) { const z = -3 + j * 3; const w = grp('win' + f + '_' + j); at(w, W / 2 + .01, y + 1.5, z); nb.add(w); w.add(B(.04, 1.3, 1.2, K.win), B(.06, 1.4, .06, K.frame, 0, 0, -.63), B(.06, 1.4, .06, K.frame, 0, 0, .63), B(.06, .06, 1.3, K.frame, 0, .68, 0));
      if ((f + j) % 2 === 0) w.add(B(.05, .7, 1.22, K.shutter, .02, .3, 0)); }
    if (f > 0) { const bal = grp('balcony' + f); at(bal, W / 2 + .6, y, 1.8); nb.add(bal); bal.add(B(1.2, .14, 2.6, K.plasterD, 0, .07, 0), B(.08, .9, 2.6, K.plaster, .56, .5, 0)); } }
  // torn edge: exposed slab ends + rebar on the +x face near the back, darker scar
  nb.add(B(.04, Hs * nF - .5, 2.4, K.cut, W / 2 + .02, Hs * nF / 2, -3.4, 'scar'));
  for (let f = 1; f <= nF; f++) { nb.add(at(B(1.1, .22, 2.2, K.concD, 0, 0, 0), W / 2 + .5, f * Hs - .3, -3.4, 0, 0, -.22 - .05 * f)); for (let k = 0; k < 4; k++) nb.add(tube([[W / 2 + 1.0, f * Hs - .38, -4.2 + k * .5], [W / 2 + 1.35, f * Hs - .55 - .1 * k, -4.2 + k * .5 + .05], [W / 2 + 1.5, f * Hs - .9, -4.1 + k * .5]], .008, K.rebar, null, 8)); }
  nb.add(B(W + .3, .3, D + .3, K.plasterD, 0, Hs * nF + .15, 0, 'roofParapet'));
  for (let k = 0; k < 3; k++) nb.add(at(cyl(.03, .03, Hs * nF, K.pipe, null, 8), W / 2 + .06, Hs * nF / 2, 3.9 - k * .2));
  // operator area
  const op = grp('operator'); at(op, 7.2, 0, 5.2, 0, -Math.PI / 2, 0); g.add(op);
  const tb = grp('table'); op.add(tb); tb.add(B(1.2, .04, .7, K.tableTop, 0, .72, 0)); for (const [x, z] of [[-.55, -.3], [.55, -.3], [-.55, .3], [.55, .3]]) tb.add(B(.035, .72, .035, K.table, x, .36, z));
  tb.add(B(1.1, .025, .025, K.table, 0, .2, -.3), B(1.1, .025, .025, K.table, 0, .2, .3));
  const lp = grp('laptop'); at(lp, 0, .74, 0); tb.add(lp);
  lp.add(RB(.44, .05, .32, .02, K.laptop, 0, .025, 0, 'lapBase')); for (const [x, z] of [[-.22, -.16], [.22, -.16], [-.22, .16], [.22, .16]]) lp.add(RB(.07, .06, .07, .02, K.bumper, x, .03, z));
  lp.add(B(.34, .004, .14, K.motor, 0, .052, .06, 'keys'));
  const lid = grp('lid'); at(lid, 0, .05, -.15, -.32); lp.add(lid); lid.add(RB(.44, .3, .03, .02, K.laptop, 0, .15, 0, 'lidCase')); for (const [x, y] of [[-.22, 0], [.22, 0], [-.22, .3], [.22, .3]]) lid.add(RB(.07, .07, .045, .02, K.bumper, x, y, 0));
  const scr = plane(.38, .2375, K.screenM, 'opScreen'); at(scr, 0, .155, .017); lid.add(scr);
  const reel = grp('reel'); at(reel, .4, 0, 1.0); op.add(reel); reel.add(B(.06, .5, .5, K.reelHub, -.2, .25, 0), B(.06, .5, .5, K.reelHub, .2, .25, 0)); const dr = at(cyl(.22, .22, .38, K.reel, 'drum', 28), 0, .3, 0, 0, 0, Math.PI / 2); reel.add(dr);
  reel.add(at(mesh(new THREE.TorusGeometry(.2, .03, 8, 28), K.cable), -.08, .3, 0, 0, Math.PI / 2, 0), at(mesh(new THREE.TorusGeometry(.2, .03, 8, 28), K.cable), .08, .3, 0, 0, Math.PI / 2, 0));
  reel.add(spot('cableSpot', 0, .1, -.25));
  // cable from the reel to the tunnel mouth (rough, on the ground)
  const rw = new THREE.Vector3(); g.updateMatrixWorld(true); reel.getObjectByName('cableSpot').getWorldPosition(rw);
  g.add(tube([[rw.x, .1, rw.z], [rw.x - .4, .03, rw.z - .8], [6.6, .03, 3.6], [VOID53[0][0] + .3, .03, VOID53[0][2] + .2], [VOID53[0][0], .04, VOID53[0][2]]], .012, K.cable, 'cable', 40));
  // tape line on posts behind the operator area
  const tp = grp('tape'); g.add(tp); const P = [[10.5, 8.5], [11.5, 3], [11, -3], [9.5, -7]]; P.forEach(([x, z], i) => { tp.add(at(cyl(.025, .03, 1.0, K.post, null, 8), x, .5, z)); if (i) { const [x0, z0] = P[i - 1], dx = x - x0, dz = z - z0, L = Math.hypot(dx, dz);
    for (let k = 0; k < 8; k++) tp.add(at(B(.006, .06, L / 8, k % 2 ? K.tape : K.tapeR, 0, 0, 0), x0 + dx * (k + .5) / 8, .92, z0 + dz * (k + .5) / 8, 0, Math.atan2(dx, dz), 0)); } });
  g.add(spot('opSpot', 6.6, 0, 5.2, Math.PI / 2), spot('dogSpot', 6.75, 0, 2.55, -2.3), spot('personSpot', 6.0, 0, 1.75, -1.4),
    spot('eyeSpot', 9.2, 1.6, 7.8), spot('highSpot', 10, 7.5, 11), spot('wideSpot', 13, 5, 14), spot('insideSpot', 2.2, 1.1, 4.4));
  return g;
}

/** **robots/snake53** — generic modular snake robot, 16 modules (Ø 5 cm, 6 cm pitch) + head, axis = local +z (head at +z, origin = head nose). Built STRAIGHT; fx snakeAlong() moves every segment.
 * **'head'** (dark module: **'cam'** lens + 'ledL'/'ledR' solid white, 'camSpot' just ahead of the lens), **'seg0..15'** (each: orange **'shell'+i** own material (x-ray fade), dark 'yoke' brackets that
 * alternate yaw/pitch, small dark **'motor'+i** housing on the side, light-blue joint **'ring'+i** at its rear), **'tether'** short stub at the tail (fx tether() draws the long cable). userData.L = .06 pitch. */
export function snake53() {
  const g = grp('snake53'); const L = .06, r = .025; g.userData.L = L; g.userData.n = 16;
  const hd = grp('head'); at(hd, 0, 0, -.035); g.add(hd);
  hd.add(at(cyl(r, r, .055, own(K.head), 'headShell', 24), 0, 0, 0, Math.PI / 2), at(sph(r, own(K.head), 'nose', 20, 12), 0, 0, .0275), at(cyl(.011, .011, .012, K.lens, 'cam', 20), 0, 0, .05, Math.PI / 2));
  hd.add(at(mesh(new THREE.TorusGeometry(.012, .0025, 6, 20), K.bracket), 0, 0, .053));
  for (const [x, n] of [[-.016, 'ledL'], [.016, 'ledR']]) hd.add(at(sph(.004, K.led, n, 10, 8), x, .012, .045));
  hd.add(spot('camSpot', 0, 0, .07));
  for (let i = 0; i < 16; i++) {
    const s = grp('seg' + i); at(s, 0, 0, -.035 - (i + 1) * L); g.add(s); const yaw = i % 2 === 0;
    s.add(at(cyl(r, r, .042, own(K.shell), 'shell' + i, 24), 0, 0, 0, Math.PI / 2));
    const y = grp('yoke' + i); s.add(y); if (!yaw) y.rotation.z = Math.PI / 2;
    y.add(B(.006, .036, .03, K.bracket, -.019, 0, .028), B(.006, .036, .03, K.bracket, .019, 0, .028));
    s.add(RB(.02, .014, .026, .004, K.motor, 0, r + .004, 0, 'motor' + i));
    s.add(at(mesh(new THREE.TorusGeometry(r * .98, .0035, 6, 24), own(K.ring), 'ring' + i), 0, 0, -.024));
  }
  g.add(at(cyl(.006, .006, .3, K.cable, 'tether', 8), 0, 0, -.035 - 16.5 * L - .15, Math.PI / 2));
  return g;
}

/** **animals/searchDog53** — generic search-and-rescue dog (~.6 m at the shoulder, tan/black shepherd type, orange vest), faces +z. Static stand pose (hips/knees named for light posing):
 * 'body', 'vest', 'neck' → 'head' (earL/R, snout, nose), legs legFL/FR/BL/BR (.rotation.x), 'tail'. Used for the 'too narrow — sometimes even for a dog' scale shot. */
export function searchDog53() {
  const g = grp('searchDog53');
  const body = sc(sph(.2, K.fur, 'body', 24, 16), .8, .75, 1.65); at(body, 0, .46, 0); g.add(body);
  g.add(at(sc(sph(.2, K.furD, 'saddle', 20, 12), .82, .5, 1.3), 0, .53, -.04));
  const v = sc(sph(.205, own(K.vest), 'vest', 20, 12), .9, .7, 1.05); at(v, 0, .48, .05); g.add(v);
  const nk = grp('neck'); at(nk, 0, .55, .27, -.75); g.add(nk); nk.add(at(sc(sph(.075, K.fur, null, 16, 12), 1, 1.5, 1), 0, .07, 0));
  const hd = grp('head'); at(hd, 0, .15, .02, .75); nk.add(hd); hd.add(sc(sph(.085, K.fur, 'skull', 18, 12), 1, .9, 1.1), at(sc(sph(.06, K.furD, 'snout', 14, 10), .8, .7, 1.4), 0, -.03, .11), at(sph(.018, K.nose, 'nose', 10, 8), 0, -.02, .19));
  for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(.03, .08, 10), K.furD); e.name = s < 0 ? 'earL' : 'earR'; at(e, s * .055, .1, -.02, -.1, 0, -s * .2); hd.add(e); hd.add(at(sph(.012, K.nose, null, 8, 6), s * .04, .02, .085)); }
  for (const [n, x, z] of [['legFL', -.09, .2], ['legFR', .09, .2], ['legBL', -.09, -.22], ['legBR', .09, -.22]]) { const l = grp(n); at(l, x, .42, z); g.add(l); l.add(at(cyl(.035, .026, .4, K.fur, null, 10), 0, -.2, 0), at(sc(sph(.033, K.furD, null, 10, 8), 1, .6, 1.4), 0, -.4, .02)); }
  const tl = grp('tail'); at(tl, 0, .5, -.31, 1.1); g.add(tl); tl.add(at(sc(cyl(.03, .015, .32, K.fur, null, 10), 1, 1, 1), 0, .16, 0));
  return g;
}

export const KITX = {'buildings/rubble53': rubble53, 'robots/snake53': snake53, 'animals/searchDog53': searchDog53};
