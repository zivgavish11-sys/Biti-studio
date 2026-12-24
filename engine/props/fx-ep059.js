// ep059-rth FX (Media pro 2026-12-24 run 31). Our own code → CC0. Matte, no glow. Light blue #8ea6ff = the drone's own knowledge (home, path, satellites); red #f0502a = problem.
// Pairs with kit-ep059.js (outdoor/park59, drone/camDrone59, everyday/remote59) + space/gpsSatellite + people/mannequin-walk (dressPerson).
// Script kept honest (factcheck 16.12): 'ברחפנים רבים', 'בחלק מהדגמים', 'כמעט באותה נקודה' — no seconds/metres numbers on screen.
import * as THREE from 'three';
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = 1) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: .55, transparent: o < 1, opacity: o, depthWrite: o >= 1}); m.userData.real = true; return m; };
const ACC = 0x8ea6ff, RED = 0xf0502a;

/** dashes(scene, {color, r, max}) — capsule dashes along a polyline that read at 1080 (1-px lines don't). .set(points[V3], k = drawn fraction 0..1, {opacity, gap:[u0,u1]} gap = hidden part of the length). */
export function dashes(scene, {color = ACC, r = .03, max = 400, dash = null, count = null} = {}) {
  const m = mat(color, .95); const geo = new THREE.CylinderGeometry(1, 1, 1, 10); const im = new THREE.InstancedMesh(geo, m, max); im.castShadow = false; im.frustumCulled = false; im.count = 0; scene.add(im);
  const q = new THREE.Quaternion(), up = V(0, 1, 0), M = new THREE.Matrix4(), s = new THREE.Vector3();
  return { mesh: im, set(pts, k = 1, {opacity = .95, gap = null, radius = r} = {}) {
    const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
    im.visible = k > .002 && tot > 0; if (!im.visible) return 0; m.opacity = opacity;
    const step = dash || (count ? tot / count : Math.max(radius * 5, tot / (max - 2))), len = step * .55; let n = 0, acc = 0;
    for (let i = 0; i < L.length; i++) { const a = pts[i], b = pts[i + 1], dir = b.clone().sub(a).normalize(); q.setFromUnitVectors(up, dir);
      for (let u = (Math.ceil(acc / step) * step - acc); u < L[i] && n < max; u += step) { const g = (acc + u) / tot; if (g > k) break; if (gap && g > gap[0] && g < gap[1]) continue;
        const p = a.clone().addScaledVector(dir, Math.min(L[i], u + len / 2)); s.set(radius, len, radius); M.compose(p, q, s); im.setMatrixAt(n++, M); }
      acc += L[i]; }
    im.count = n; im.instanceMatrix.needsUpdate = true; return tot; } };
}

/** homePin(scene) — the home point the drone saves at takeoff: flat ring on the ground + pin (cone + ball) above it, matte light blue. .set(pos, k) (pops up with k; gentle bob). */
export function homePin(scene, {size = 1} = {}) { const g = new THREE.Group(); const m = mat(ACC, .95);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.45, .03, 8, 48), m); ring.rotation.x = Math.PI / 2; ring.position.y = .03;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(.7, .018, 8, 56), mat(ACC, .5)); ring2.rotation.x = Math.PI / 2; ring2.position.y = .03;
  const pin = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 20), m); cone.rotation.x = Math.PI; cone.position.y = .2; const ball = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16), m); ball.position.y = .5;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), mat(0xffffff)); dot.position.set(0, .5, 0); dot.scale.set(1, 1, 1.7); pin.add(cone, ball, dot);
  g.add(ring, ring2, pin); g.scale.setScalar(size); g.traverse(o => o.castShadow = false); scene.add(g); g.visible = false;
  return { group: g, set(pos, k = 1, t = 0) { g.visible = k > .01; if (!g.visible) return; g.position.copy(pos); const e = ease(k); ring.scale.setScalar(.3 + .7 * e); ring2.scale.setScalar(.2 + .8 * ease(k * 1.4 - .4));
    pin.position.y = lerp(.6, .05, e) + .04 * Math.sin(t * 3); pin.scale.setScalar(Math.max(.01, e)); } };
}

/** satLinks(scene, n=4) — dashed lines from the drone up to n satellites (space/gpsSatellite placed by you). .set(drone, sats[Object3D], k, t) (lines grow up one after another; a small bead runs down each = signal). */
export function satLinks(scene, n = 4, {radius = .035, count = 70} = {}) { const L = Array.from({length: n}, () => dashes(scene, {r: radius, max: count + 4, count})); const beads = L.map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), mat(ACC)); scene.add(b); return b; });
  return { set(drone, sats, k, t = 0) { const d = (drone.isVector3 ? drone : drone.getWorldPosition(V(0, 0, 0)));
    sats.forEach((s, i) => { if (i >= n) return; const p = s.isVector3 ? s : s.getWorldPosition(V(0, 0, 0)); const ki = clamp(k * 1.6 - i * .2); L[i].set([p, d], ease(ki), {radius});
      beads[i].visible = ki >= 1; if (beads[i].visible) { const u = (t * .5 + i * .27) % 1; beads[i].position.lerpVectors(p, d, u); beads[i].scale.setScalar(radius / .035 * .5); } }); } };
}

/** rcLink(scene) — dashed link remote ↔ drone. .set(rc, drone, k, {cut, face, t}) cut 0..1 = the link breaks in the middle (gap opens) + red X there (face = camera pos, so the X faces you). */
export function rcLink(scene) { const D = dashes(scene, {r: .035, max: 120, count: 90}); const X = new THREE.Group(); const xm = mat(RED);
  for (const a of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.12, 1, .06), xm); b.rotation.z = a * Math.PI / 4; X.add(b); } scene.add(X); X.visible = false;
  return { set(rc, drone, k, {cut = 0, face = null, t = 0, xSize = 1, box = null, radius = null} = {}) { const a = rc.isVector3 ? rc : rc.getWorldPosition(V(0, 0, 0)), b = drone.isVector3 ? drone : drone.getWorldPosition(V(0, 0, 0));
    let gu = .5; if (box) { const bx = box.isBox3 ? box : new THREE.Box3(V(box[0], box[1], box[2]), V(box[3], box[4], box[5])); const hp = new THREE.Ray(a, b.clone().sub(a).normalize()).intersectBox(bx, V(0, 0, 0)); if (hp) gu = hp.distanceTo(a) / a.distanceTo(b); }
    const c = ease(cut), tot = D.set([a, b], ease(k), {gap: c > .01 ? [gu - .12 * c, gu + .12 * c] : null, radius: radius ?? (.035 + a.distanceTo(b) * .0016)});
    X.visible = c > .05 && k > .5; if (X.visible) { X.position.lerpVectors(a, b, gu); if (face) X.lookAt(face); X.scale.setScalar(xSize * (.4 + .6 * ease(c * 1.5)) * (1 + .03 * Math.sin(t * 6))); } } };
}

/** rthPath(scene) — the return-home route: climb straight up to the RTH height → straight line at that height → down to home. .set(start, alt, home, u, {box, drawAhead}) →
 * {pos, hit, leg}: pos = where the drone is at progress u (0..1 of the whole route); the dashed line is drawn up to u (drawAhead = full route faint ahead).
 * box = Box3 / [x0,y0,z0,x1,y1,z1] (park59 userData.towerBox): if the straight leg at alt passes through it, the route ends at the wall → hit = true (red ring + red X on the wall). */
export function rthPath(scene) { const done = dashes(scene, {r: .3, max: 160, count: 140}), ahead = dashes(scene, {r: .2, max: 160, count: 140}); const hitM = new THREE.Group(); const rm = mat(RED);
  hitM.add(new THREE.Mesh(new THREE.TorusGeometry(1.4, .14, 8, 40), rm)); for (const a of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.3, 2, .1), rm); b.rotation.z = a * Math.PI / 4; hitM.add(b); } scene.add(hitM); hitM.visible = false;
  return { set(start, alt, home, u, {box = null, drawAhead = true, face = null, radius = .3} = {}) {
    const A = start.clone(), Bp = V(start.x, alt, start.z), Cp = V(home.x, alt, home.z), Dp = home.clone(); let pts = [A, Bp, Cp, Dp], hit = null;
    if (box) { const bx = box.isBox3 ? box : new THREE.Box3(V(box[0], box[1], box[2]), V(box[3], box[4], box[5])); if (alt < bx.max.y) {
      const ray = new THREE.Ray(Bp, Cp.clone().sub(Bp).normalize()), p = ray.intersectBox(bx, V(0, 0, 0)); if (p && p.distanceTo(Bp) < Bp.distanceTo(Cp)) { hit = p; pts = [A, Bp, p]; } } }
    const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { L.push(pts[i].distanceTo(pts[i - 1])); tot += L[i - 1]; }
    let d = clamp(u) * tot, pos = pts[0].clone(), leg = 0; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { pos.lerpVectors(pts[i], pts[i + 1], clamp(d / L[i])); leg = i; break; } d -= L[i]; }
    done.set(pts, clamp(u), {opacity: .95, radius}); ahead.set(pts, drawAhead && u > 0 ? 1 : 0, {opacity: .35, radius: radius * .7});
    hitM.visible = !!hit && u >= .999; if (hitM.visible) { hitM.position.copy(hit).addScaledVector(Bp.clone().sub(hit).normalize(), .4); hitM.scale.setScalar(radius / .3 * 1.6); if (face) hitM.lookAt(face); }
    return {pos, hit: !!hit && u >= .999, leg, points: pts}; } };
}

/** groundPhoto(scene, {size}) — the photo of the ground the drone took at takeoff (grass + the pad from straight above, in a light-blue frame).
 * .set(k, {mode:'capture'|'match', home, drone}) capture: the tile flies from the ground up into the drone (k 0→1) · match: it comes down from the drone and lies on the ground exactly over the pad (k 1 = aligned → frame turns solid + check mark). */
export function groundPhoto(scene, {size = 2.2} = {}) { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  const paint = (ok) => { c.fillStyle = '#5f8a3c'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1800; i++) { c.fillStyle = ['#557d35', '#76a04d', '#4f7431', '#6a9443'][i % 4]; c.fillRect((i * 83) % 512, (i * 47 + i * i * 3) % 512, 4, 5); }
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 4; i++) c.fillRect(0, i * 128, 512, 64);
    c.fillStyle = '#ef7d2d'; c.beginPath(); c.arc(256, 256, 66, 0, 7); c.fill(); c.fillStyle = '#2b2e34'; c.beginPath(); c.arc(256, 256, 47, 0, 7); c.fill(); c.strokeStyle = '#8ea6ff'; c.lineWidth = 3; c.beginPath(); c.arc(256, 256, 40, 0, 7); c.stroke();
    c.strokeStyle = '#8ea6ff'; c.lineWidth = ok ? 26 : 14; c.setLineDash(ok ? [] : [40, 24]); c.strokeRect(13, 13, 486, 486); c.setLineDash([]);
    for (const [x, y] of [[40, 40], [472, 40], [40, 472], [472, 472]]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
    if (ok) { c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(430, 82, 46, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(408, 82); c.lineTo(424, 100); c.lineTo(454, 64); c.stroke(); } };
  paint(false); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({map: tx, roughness: .8, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false}); m.userData.real = true;
  const tile = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); tile.rotation.x = -Math.PI / 2; tile.renderOrder = 5; tile.castShadow = false; scene.add(tile); tile.visible = false; let last = null;
  return { mesh: tile, set(k, {mode = 'match', home, drone} = {}) { tile.visible = k > .01; if (!tile.visible) return; const ok = mode === 'match' && k > .97; if (ok !== last) { paint(ok); tx.needsUpdate = true; last = ok; }
    const hp = home.clone().add(V(0, .03, 0)), dp = (drone.isVector3 ? drone : drone.getWorldPosition(V(0, 0, 0))).clone().add(V(0, -.15, 0)); const e = ease(k);
    if (mode === 'capture') { tile.position.lerpVectors(hp, dp, e); tile.scale.setScalar(lerp(1, .15, e)); m.opacity = lerp(.95, .4, e); tile.rotation.set(-Math.PI / 2, 0, 0); }
    else { tile.position.lerpVectors(dp, hp, e); tile.scale.setScalar(lerp(.2, 1, e)); m.opacity = lerp(.5, .9, e); tile.rotation.set(-Math.PI / 2, 0, lerp(.5, 0, e)); } } };
}

/** holdRemote(man, rc) — a people/mannequin-* holds everyday/remote59 in both hands in front of the chest, screen tilted up to the face (mannequin faces +z). Hides the mannequin's phone. */
export function holdRemote(man, rc) { const P = (n, x, y = 0, z = 0) => { const o = man.getObjectByName(n); if (o) o.rotation.set(x, y, z); };
  const ph = man.getObjectByName('phone'); if (ph) ph.visible = false;
  P('shoulderL', -.55, 0, -.22); P('shoulderR', -.55, 0, .22); P('elbowL', -1.05, .5, 0); P('elbowR', -1.05, -.5, 0); P('head', .38); P('torso', .04); for (const n of ['hipL', 'hipR', 'kneeL', 'kneeR']) P(n, 0);
  const tor = man.getObjectByName('torso'); tor.add(rc); rc.position.set(0, .28, .48); rc.rotation.set(0, Math.PI, 0); rc.rotateX(-.95); }

/** spin(drone, t, on=1) — props spin (0&2 / 1&3 opposite), discs visible while on; parked (on 0) shows still blades. */
export function spin(drone, t, on = 1) { for (let i = 0; i < 4; i++) { const p = drone.getObjectByName('prop' + i); if (!p) continue; p.rotation.y = (i % 2 ? -1 : 1) * t * 40 * on + i * .7;
  const d = drone.getObjectByName('disc' + i), b = drone.getObjectByName('blades' + i); if (d) d.visible = on > .2; if (b) b.visible = on <= .2; } }

/** xrayDrone(drone, k) — top shell + nose fade, the battery pack (+ cells, board) stays. */
export function xrayDrone(drone, k) { for (const n of ['shell', 'nose']) { const o = drone.getObjectByName(n); if (!o) continue; o.material.transparent = true; o.material.opacity = lerp(1, .12, ease(k)); o.material.depthWrite = k < .5; } }

// ---------- device screen (st.screen, W×H) ----------
/** drawRC(c,t,W,H,{state:'fly'|'lost'|'rth'|'battery'|'land', batt 0..100, view}) — the remote's own screen (16:9): live camera view (sky, rooftops), top bar (signal bars + battery %),
 * and a big status pill: 'fly' none · 'lost' 'אין קליטה' (red, view frozen + grey) · 'rth' 'חוזר הביתה' (light blue, house icon) · 'battery' 'סוללה לחזרה בלבד' (orange) · 'land' 'נוחת' (light blue). */
export function drawRC(c, t, Wd, H, {state = 'fly', batt = 64} = {}) { const p = Wd / 100, lost = state === 'lost';
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lost ? '#6d737a' : '#8fb4d8'); g.addColorStop(.62, lost ? '#9aa0a5' : '#e8d7bd'); g.addColorStop(.63, lost ? '#5c6166' : '#5f8a3c'); g.addColorStop(1, lost ? '#4d5257' : '#4f7431'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
  const ox = lost ? 0 : (t * 4) % 30; c.fillStyle = lost ? '#7f858b' : '#e4ddd0'; for (let i = -1; i < 5; i++) { const x = (i * 30 - ox) * p, h = (12 + (i * 7) % 14) * p; c.fillRect(x, H * .63 - h, 18 * p, h); }
  if (lost) { c.fillStyle = 'rgba(20,24,30,.35)'; c.fillRect(0, 0, Wd, H); }
  c.fillStyle = 'rgba(10,12,18,.55)'; c.fillRect(0, 0, Wd, 9 * p);   // top bar
  for (let i = 0; i < 4; i++) { c.fillStyle = lost ? (i ? 'rgba(255,255,255,.25)' : '#f0502a') : '#ffffff'; c.fillRect((6 + i * 2.6) * p, (7 - i * 1.3) * p, 1.8 * p, (1.3 + i * 1.3) * p); }
  const bc = batt < 30 ? '#ffa53a' : '#ffffff'; c.strokeStyle = bc; c.lineWidth = .5 * p; c.strokeRect(81 * p, 2.4 * p, 9 * p, 4.2 * p); c.fillStyle = bc; c.fillRect(81.6 * p, 3 * p, 7.8 * p * clamp(batt / 100), 3 * p); c.fillRect(90.2 * p, 3.6 * p, .8 * p, 1.8 * p);
  c.font = `700 ${4.6 * p}px Rubik, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(Math.round(batt) + '%', 79.5 * p, 4.6 * p);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .4 * p; c.beginPath(); c.moveTo(46 * p, H / 2 + 3 * p); c.lineTo(54 * p, H / 2 + 3 * p); c.moveTo(50 * p, H / 2 - 1 * p); c.lineTo(50 * p, H / 2 + 7 * p); c.stroke();
  const pill = {lost: ['אין קליטה', '#f0502a'], rth: ['חוזר הביתה', '#8ea6ff'], battery: ['סוללה לחזרה בלבד', '#ffa53a'], land: ['נוחת', '#8ea6ff']}[state]; if (!pill) return;
  c.font = `700 ${8.5 * p}px Rubik, sans-serif`; c.direction = 'rtl'; const tw = c.measureText(pill[0]).width + (state === 'rth' ? 12 * p : 0) + 12 * p;
  const blink = state === 'lost' || state === 'battery' ? .75 + .25 * Math.sin(t * 7) : 1; c.globalAlpha = blink; c.fillStyle = pill[1]; c.beginPath(); c.roundRect(50 * p - tw / 2, H * .3, tw, 15 * p, 4 * p); c.fill();
  c.fillStyle = state === 'battery' ? '#1b1e24' : '#ffffff'; c.textAlign = 'center'; c.fillText(pill[0], 50 * p - (state === 'rth' ? 5 * p : 0), H * .3 + 7.8 * p);
  if (state === 'rth') { const hx = 50 * p + tw / 2 - 9 * p, hy = H * .3 + 8.5 * p; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(hx - 3.5 * p, hy - .5 * p); c.lineTo(hx, hy - 4 * p); c.lineTo(hx + 3.5 * p, hy - .5 * p); c.fill(); c.fillRect(hx - 2.5 * p, hy - .6 * p, 5 * p, 3.8 * p); }
  c.globalAlpha = 1; }

// ---------- Card v2 content (glassCard draw: (c, t, r) — r = {x, y, w, h, p} content rect). Light text, big, few words. Titles go in glassCard({title}). ----------
/** drawBattery(c,t,r,{k, need=.35, level}) — one big battery bar: the light-blue 'לחזרה' share on the left grows with distance (need), the level drops (k 0..1 → level from .8 down to need);
 * at the meeting point the bar turns orange + 'מספיק רק לחזרה'. Suggested title: 'סוללה'. */
export function drawBattery(c, t, r, {k = 1, need = .35, level = null} = {}) { const {x, y, w, h, p} = r; const lv = level ?? lerp(.82, need, ease(k)), at = lv <= need + .01;
  const bx = x + 4 * p, bw = w - 14 * p, by = y + h * .2, bh = h * .38; c.strokeStyle = '#ffffff'; c.lineWidth = 1.3 * p; c.beginPath(); c.roundRect(bx, by, bw, bh, 3 * p); c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(bx + bw + 1.2 * p, by + bh * .3, 2.6 * p, bh * .4);
  c.fillStyle = at ? '#ffa53a' : 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(bx + 1.6 * p, by + 1.6 * p, (bw - 3.2 * p) * lv, bh - 3.2 * p, 2 * p); c.fill();
  c.fillStyle = 'rgba(142,166,255,.9)'; c.fillRect(bx + 1.6 * p, by + 1.6 * p, (bw - 3.2 * p) * need, bh - 3.2 * p); c.strokeStyle = '#8ea6ff'; c.setLineDash([2 * p, 1.5 * p]); c.beginPath(); c.moveTo(bx + 1.6 * p + (bw - 3.2 * p) * need, by - 3 * p); c.lineTo(bx + 1.6 * p + (bw - 3.2 * p) * need, by + bh + 3 * p); c.stroke(); c.setLineDash([]);
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${7 * p}px Rubik, sans-serif`; c.fillStyle = '#c9d3ff'; c.fillText('לחזרה', bx + (bw - 3.2 * p) * need / 2 + 1.6 * p, by + bh + 9 * p);
  if (at) { c.fillStyle = '#ffa53a'; c.font = `700 ${9 * p}px Rubik, sans-serif`; c.fillText('מספיק רק לחזרה', x + w / 2 + 12 * p, by + bh + 9 * p); } }
/** drawMatch(c,t,r,{k}) — two ground photos: 'בהמראה' (taken at takeoff) and 'עכשיו' (landing); with k they slide together and overlap → light-blue ✓ 'אותה נקודה'. Suggested title: 'משווה תמונה'. */
export function drawMatch(c, t, r, {k = 1} = {}) { const {x, y, w, h, p} = r; const e = ease(k), s = Math.min(h * .62, w * .36), cy = y + h * .08;
  const ph = (cx, lab, off) => { c.save(); c.translate(cx, cy + s / 2); c.rotate(off); c.fillStyle = '#5f8a3c'; c.fillRect(-s / 2, -s / 2, s, s); c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 4; i++) c.fillRect(-s / 2, -s / 2 + i * s / 4, s, s / 8);
    c.fillStyle = '#ef7d2d'; c.beginPath(); c.arc(0, 0, s * .16, 0, 7); c.fill(); c.fillStyle = '#2b2e34'; c.beginPath(); c.arc(0, 0, s * .11, 0, 7); c.fill(); c.strokeStyle = '#8ea6ff'; c.lineWidth = .9 * p; c.strokeRect(-s / 2, -s / 2, s, s); c.restore();
    c.fillStyle = '#ffffff'; c.font = `700 ${6.5 * p}px Rubik, sans-serif`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText(lab, cx, cy + s + 7 * p); };
  const L = x + w * .27, Rr = x + w * .73, lab = e < .45; c.globalAlpha = 1; ph(lerp(Rr, x + w / 2, e), lab ? 'בהמראה' : '', 0); c.globalAlpha = lerp(1, .55, e); ph(lerp(L, x + w / 2, e), lab ? 'עכשיו' : '', lerp(.35, 0, e)); c.globalAlpha = 1;
  if (e > .9) { c.globalAlpha = (e - .9) * 10; c.fillStyle = '#8ea6ff'; c.beginPath(); c.arc(x + w / 2 + s * .5, cy + s * .05, 6 * p, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6 * p; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + w / 2 + s * .5 - 3 * p, cy + s * .05); c.lineTo(x + w / 2 + s * .5 - .8 * p, cy + s * .05 + 2.4 * p); c.lineTo(x + w / 2 + s * .5 + 3.2 * p, cy + s * .05 - 2.6 * p); c.stroke();
    c.fillStyle = '#ffffff'; c.font = `700 ${7 * p}px Rubik, sans-serif`; c.textAlign = 'center'; c.fillText('כמעט אותה נקודה', x + w / 2, cy + s + 7 * p); c.globalAlpha = 1; } }
/** drawWarn(c,t,r,{k}) — side view: a building + the drone's dashed straight line at a LOWER height running into it → red X; text 'גובה החזרה נמוך מהבניין'. Suggested title: 'שימו לב'. */
export function drawWarn(c, t, r, {k = 1} = {}) { const {x, y, w, h, p} = r; const gy = y + h * .7, bx = x + w * .58, bw = w * .2, bt = y + h * .06, ly = y + h * .32, e = ease(k);
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, gy, w, .8 * p); c.fillStyle = '#e8e2d6'; c.fillRect(bx, bt, bw, gy - bt); c.fillStyle = '#7d8a98'; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) c.fillRect(bx + bw * (.18 + j * .44), bt + 3 * p + i * (gy - bt - 4 * p) / 6, bw * .22, 2.6 * p);
  const x0 = x + w * .06, x1 = lerp(x0, bx, e); c.strokeStyle = '#8ea6ff'; c.lineWidth = 1.4 * p; c.setLineDash([3 * p, 2 * p]); c.beginPath(); c.moveTo(x0, ly); c.lineTo(x1, ly); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x1, ly, 2.2 * p, 0, 7); c.fill();
  if (e > .95) { c.strokeStyle = '#f0502a'; c.lineWidth = 2 * p; c.lineCap = 'round'; const X = bx, s = 4 * p; c.beginPath(); c.moveTo(X - s, ly - s); c.lineTo(X + s, ly + s); c.moveTo(X + s, ly - s); c.lineTo(X - s, ly + s); c.stroke(); }
  c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = `700 ${7.2 * p}px Rubik, sans-serif`; c.fillText('גובה החזרה נמוך מהבניין', x + w / 2, gy + 9 * p); }
