// fx-ep059-video (video agent, ep059 nightly build; media kit fx-ep059.js arrived after the build) — generic consumer camera drone (folding-arm quad, no brand), hand controller with phone screen, procedural Israeli apartment blocks.
// Our own code → CC0. Real metres (drone ~.36 m motor-to-motor; scale it up in the episode for readability). Matte, no glow.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (color, rough = .6, metal = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.userData.real = true; return m; };
const ACC = 0x8ea6ff, DEEP = 0x4f6fe0;

/** drone59: nodes 'shell' (group of outer parts that fade in x-ray), 'insides' (battery 'battery', flight computer 'fc', GPS 'gps'), prop0..3 (spin .rotation.y) with disc{i}/blades{i},
 *  'cam' (gimbal camera, looks +z and down), 'downEye' (bottom sensors), 'led0..3'. Front = +z. api returned: {root, spin(t, rate), xray(k), parked(on)} */
export function drone59() {
  const root = new THREE.Group(); root.name = 'drone59';
  const shell = new THREE.Group(); shell.name = 'shell'; root.add(shell);
  const ins = new THREE.Group(); ins.name = 'insides'; root.add(ins);
  const grey = mat(0x5b6068, .45), dark = mat(0x2a2d33, .5), light = mat(0x9aa0a8, .4), glass = mat(0x0b0d12, .15, .2);
  const shellMats = [];
  const sh = (m) => { const c = m.clone(); c.transparent = true; c.userData.real = true; shellMats.push(c); return c; };
  // body: lower dark tub + light-grey top cover
  const body = new THREE.Mesh(new RoundedBoxGeometry(.095, .05, .2, 4, .02), sh(grey)); body.position.y = .045; shell.add(body);
  const top = new THREE.Mesh(new RoundedBoxGeometry(.085, .018, .16, 3, .008), sh(light)); top.position.set(0, .074, -.01); shell.add(top);
  const nose = new THREE.Mesh(new RoundedBoxGeometry(.07, .035, .04, 3, .012), sh(dark)); nose.position.set(0, .05, .1); shell.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .004, 16), glass); e.rotation.x = Math.PI / 2; e.position.set(s * .017, .055, .121); shell.add(e); }   // front vision sensors
  const down = new THREE.Group(); down.name = 'downEye'; down.position.set(0, .018, .02); root.add(down);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .004, 16), glass); e.position.set(s * .014, 0, 0); down.add(e); }
  // gimbal camera under the nose
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(.03, .022, .01), dark); yoke.position.set(0, .027, .112); shell.add(yoke);
  const cam = new THREE.Group(); cam.name = 'cam'; cam.position.set(0, .018, .12); root.add(cam);
  const cb = new THREE.Mesh(new RoundedBoxGeometry(.03, .026, .03, 3, .006), dark); cam.add(cb);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .006, 20), glass); lens.rotation.x = Math.PI / 2; lens.position.z = .016; cam.add(lens);
  cam.rotation.x = .35;
  // arms + motors + props (front arms fold forward, back arms back)
  const armPts = [[.15, .12], [-.15, .12], [-.15, -.12], [.15, -.12]];
  armPts.forEach(([x, z], i) => {
    const a = V(x, 0, z), base = V(Math.sign(x) * .04, 0, Math.sign(z) * .05), L = a.distanceTo(base);
    const arm = new THREE.Mesh(new RoundedBoxGeometry(.018, .014, L, 2, .005), sh(grey)); arm.position.copy(base.clone().lerp(a, .5)).setY(.042); arm.lookAt(V(x, .042, z)); shell.add(arm);
    const mot = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, .022, 20), sh(dark)); mot.position.set(x, .055, z); shell.add(mot);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.005, 8, 6), mat(i < 2 ? 0xe9eefc : ACC, .5)); led.name = 'led' + i; led.position.set(x, .036, z); shell.add(led);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.004, .006, .036, 8), sh(dark)); leg.position.set(x, .02, z); shell.add(leg);
    const p = new THREE.Group(); p.name = 'prop' + i; p.position.set(x, .07, z); root.add(p);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(.075, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: 0xdfe5f5, roughness: .9, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide}));
    disc.material.userData.real = true; disc.name = 'disc' + i; p.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.075, .0018, 6, 48).rotateX(Math.PI / 2), mat(ACC, .5)); rim.name = 'rim' + i; p.add(rim);
    const bl = new THREE.Group(); bl.name = 'blades' + i; p.add(bl);
    for (const s of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.07, .003, .014), dark); b.position.x = Math.cos(s) * .036; b.rotation.y = s; b.rotation.x = .12 * (s ? -1 : 1); bl.add(b); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .008, 12), dark); p.add(hub);
  });
  // insides (x-ray): battery (back, deep blue = energy/matter), flight computer + GPS (light blue = signal)
  const bat = new THREE.Mesh(new RoundedBoxGeometry(.06, .03, .085, 2, .006), mat(DEEP, .55)); bat.name = 'battery'; bat.position.set(0, .046, -.045); ins.add(bat);
  const cells = new THREE.Group(); cells.name = 'cells'; bat.add(cells);
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.052, .004, .016), mat(0xdfe6ff, .5)); c.position.set(0, .017, -.03 + k * .02); cells.add(c); }
  const fc = new THREE.Mesh(new THREE.BoxGeometry(.06, .006, .06), mat(ACC, .5)); fc.name = 'fc'; fc.position.set(0, .058, .04); ins.add(fc);
  const gps = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .008, 20), mat(0xe9eefc, .5)); gps.name = 'gps'; gps.position.set(0, .08, -.005); ins.add(gps);
  ins.visible = false;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  const props = [0, 1, 2, 3].map(i => root.getObjectByName('prop' + i));
  return {root, cam, down, battery: bat, fc, gps,
    spin(t, rate = 1) { props.forEach((p, i) => { p.rotation.y = (i % 2 ? -1 : 1) * t * 60 * rate; const on = rate > .25; p.getObjectByName('disc' + i).visible = on; p.getObjectByName('rim' + i).visible = on; p.getObjectByName('blades' + i).visible = !on; }); },
    xray(k) { shellMats.forEach(m => { m.opacity = 1 - .9 * k; m.depthWrite = k < .05; }); ins.visible = k > .05; },
    ghost(on, color = ACC) { root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = on ? .72 : 1; o.material.color = new THREE.Color(color); o.material.userData.real = true; o.castShadow = false; } }); }};
}

/** controller59: hand remote with folded antennas + phone clamped on top ('screen' mesh, aspect 2:1). Origin = between the grips. */
export function controller59() {
  const g = new THREE.Group(); g.name = 'controller59';
  const dark = mat(0x2c2f35, .5), grey = mat(0x5b6068, .45);
  const body = new THREE.Mesh(new RoundedBoxGeometry(.17, .035, .085, 4, .014), grey); g.add(body);
  for (const s of [-1, 1]) { const grip = new THREE.Mesh(new RoundedBoxGeometry(.04, .03, .09, 3, .012), dark); grip.position.set(s * .07, -.012, -.02); g.add(grip);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .016, 8), dark); stick.position.set(s * .045, .025, -.012); g.add(stick);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .005, 16), dark); cap.position.set(s * .045, .034, -.012); g.add(cap);
    const ant = new THREE.Mesh(new RoundedBoxGeometry(.03, .1, .008, 2, .003), dark); ant.name = 'ant' + (s > 0 ? 'R' : 'L'); ant.position.set(s * .075, .06, -.03); ant.rotation.x = .2; g.add(ant); }
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(.16, .012, .012), dark); clamp.position.set(0, .03, .045); g.add(clamp);
  const phone = new THREE.Mesh(new RoundedBoxGeometry(.155, .078, .008, 3, .006), mat(0x15171c, .35)); phone.position.set(0, .075, .05); phone.rotation.x = -.35; g.add(phone);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.146, .07), new THREE.MeshBasicMaterial({color: 0x000000})); scr.name = 'screen'; scr.position.set(0, 0, .0045); phone.add(scr);
  const antTip = new THREE.Object3D(); antTip.name = 'antTip'; antTip.position.set(0, .11, .05); g.add(antTip);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/** Israeli apartment blocks, instanced. blocks: [{x, z, w, d, floors, ry, col, heaters}] → Group; also returns boxes (Box3 per block, world) for line-of-sight tests. */
export function blocks(scene, list, {heater = null} = {}) {
  const G = new THREE.Group(); G.name = 'blocks'; scene.add(G);
  const FH = 3.05, bucket = {}; const add = (key, m4, col) => { (bucket[key] = bucket[key] || []).push([m4.clone(), col]); };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Sc = new THREE.Vector3();
  const boxes = [], tops = [];
  const rnd = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
  list.forEach((b, bi) => {
    const H = b.floors * FH + .9, ry = b.ry || 0; const base = new THREE.Matrix4().compose(V(b.x, 0, b.z), Q.setFromEuler(E.set(0, ry, 0)), V(1, 1, 1));
    const L = (x, y, z, sx, sy, sz, r = 0) => base.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r, 0)), V(sx, sy, sz)));
    const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, H, b.d), mat(b.col ?? 0xdcd0b8, .92)); body.applyMatrix4(L(0, H / 2, 0, 1, 1, 1)); body.castShadow = body.receiveShadow = true; body.name = b.name || 'block' + bi; G.add(body);
    // pilotis/lobby: dark recessed ground strip on the front
    add('glass', L(0, 1.4, b.d / 2 + .01, b.w * .35, 2.4, .05), null);
    // floor bands (white trim)
    for (let f = 1; f <= b.floors; f++) add('trim', L(0, f * FH, 0, b.w + .14, .16, b.d + .14), null);
    // windows on 4 faces + shutter boxes; balconies on front/back
    const faces = [[0, b.d / 2, b.w, 0], [0, -b.d / 2, b.w, Math.PI], [b.w / 2, 0, b.d, Math.PI / 2], [-b.w / 2, 0, b.d, -Math.PI / 2]];
    faces.forEach(([fx, fz, len, r], fi) => { const n = Math.max(1, Math.floor(len / 3.3)); const nx = Math.sin(r), nz = Math.cos(r), tx = Math.cos(r), tz = -Math.sin(r);
      for (let f = 1; f < b.floors + 1; f++) for (let k = 0; k < n; k++) { const u = (k + .5) / n * len - len / 2; const x = fx + tx * u, z = fz + tz * u, y = (f - 1) * FH + 1.65;
        if (f === 1 && fi === 0) continue;
        const balc = fi < 2 && (k % 2 === (bi % 2)) && f > 1;
        add('glass', L(x + nx * .02, y - (balc ? .25 : 0), z + nz * .02, balc ? 2.0 : 1.35, balc ? 2.2 : 1.45, .06, r), null);
        add('shutter', L(x + nx * .07, y + (balc ? .95 : .85), z + nz * .07, balc ? 2.1 : 1.45, .2, .14, r), null);
        if (balc) { const bx = x + nx * .65, bz = z + nz * .65; add('slab', L(bx, y - 1.4, bz, 2.9, .14, 1.3, r), null);
          add('rail', L(x + nx * 1.28, y - .85, z + nz * 1.28, 2.9, 1.0, .05, r), null);
          if (rnd(bi * 100 + f * 10 + k, fi) > .55) add('plant', L(x + nx * .9 + tx * .9, y - 1.1, z + nz * .9 + tz * .9, .45, .5, .45, r), null); }
        else if (fi >= 2 && rnd(bi * 100 + f * 10 + k, 3) > .6) add('ac', L(x + nx * .2 + tx * 1.05, y - .6, z + nz * .2 + tz * 1.05, .8, .55, .3, r), null);
      } });
    // roof: parapet, stair room, water tanks, solar heaters
    add('trim', L(0, H + .45, b.d / 2 - .1, b.w, .9, .2), null); add('trim', L(0, H + .45, -b.d / 2 + .1, b.w, .9, .2), null);
    add('trim', L(b.w / 2 - .1, H + .45, 0, .2, .9, b.d), null); add('trim', L(-b.w / 2 + .1, H + .45, 0, .2, .9, b.d), null);
    add('room', L(-b.w * .25, H + 1.3, -b.d * .15, 3.2, 2.6, 3.0), null);
    for (let k = 0; k < (b.heaters ?? 4); k++) { const hx = b.w * (.05 + k * .12) - b.w * .1, hz = b.d * .18; tops.push({x: hx, z: hz, base, y: H}); add('tank', L(hx + .6, H + .55, hz - 1.6, 1, 1, 1), null); }
    const bb = new THREE.Box3().setFromObject(body); boxes.push(bb); b.box = bb; b.H = H;
  });
  const geos = {glass: new THREE.BoxGeometry(1, 1, 1), shutter: new THREE.BoxGeometry(1, 1, 1), trim: new THREE.BoxGeometry(1, 1, 1), slab: new THREE.BoxGeometry(1, 1, 1), rail: new THREE.BoxGeometry(1, 1, 1),
    plant: new THREE.IcosahedronGeometry(.6, 1), ac: new THREE.BoxGeometry(1, 1, 1), room: new THREE.BoxGeometry(1, 1, 1), tank: new THREE.CylinderGeometry(.55, .55, 1.1, 14)};
  const mats = {glass: mat(0x2d3a48, .22, .3), shutter: mat(0xeeebe4, .7), trim: mat(0xf1eee8, .85), slab: mat(0xe9e5dd, .85), rail: mat(0x9fb4c4, .2, .1, {transparent: true, opacity: .5}),
    plant: mat(0x4d7a3e, .9), ac: mat(0xf2f2ef, .6), room: mat(0xe2dccf, .9), tank: mat(0xdedad2, .6)};
  for (const k in bucket) { const arr = bucket[k]; const im = new THREE.InstancedMesh(geos[k], mats[k], arr.length); arr.forEach(([m], i) => im.setMatrixAt(i, m)); im.castShadow = k !== 'rail' && k !== 'glass'; im.receiveShadow = true; im.name = 'bl_' + k; G.add(im); }
  return {group: G, boxes, tops};
}
