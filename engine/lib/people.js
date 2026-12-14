// People v2 = style D (Ziv 2026-12-15): dressed mannequins with a simple calm face + hair. Our own code → CC0. Matte, no glow.
// Usage: import {dressPerson, CAST} from '/engine/lib/people.js';
//   const mom = (await st.model('people/mannequin-walk')).object; dressPerson(mom, 'mom');   // AFTER proLook, and do NOT pass people to proLook people:[]
// Presets (CAST): boy · girl · teen · dad · mom · grandpa · grandma · doctor · therapist  — or pass your own {skin, shirt, pants, shoes, hair, hairStyle, extra}
// Bodies: adults = people/mannequin-walk | -sit | -reach | -scan …, kids = people/mannequin-child | -childKneel | -schoolkid, elders = people/mannequin-elder (hide 'skirt' for grandpa → dressPerson does it).
import * as THREE from 'three';
const mat = (c, r = .65, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: r, ...extra}); m.userData.real = true; return m; };

export const CAST = {
  boy:       {skin: 0xd9a983, shirt: 0xf2c14e, pants: 0x3d5a80, shoes: 0xe8e8e8, hair: 0x3b2a20, hairStyle: 'short'},
  girl:      {skin: 0xe8bf9c, shirt: 0xe07a8f, pants: 0x5b6fa8, shoes: 0xf2f2f2, hair: 0x5a3a24, hairStyle: 'pigtails'},
  teen:      {skin: 0xc8946c, shirt: 0x2f8f83, pants: 0x2b2f38, shoes: 0xe9e9e9, hair: 0x1f1813, hairStyle: 'short', scale: .93},
  dad:       {skin: 0xc58f6a, shirt: 0x4d6e8f, pants: 0x3a3f49, shoes: 0x3a2e28, hair: 0x2a211b, hairStyle: 'short', beard: true},
  mom:       {skin: 0xe2b694, shirt: 0xc96a4a, pants: 0x2f3440, shoes: 0x5a4034, hair: 0x6b4226, hairStyle: 'long'},
  grandpa:   {skin: 0xe0b896, shirt: 0xd9d4c8, pants: 0x5c5f66, shoes: 0x2b2b2b, hair: 0xd8d4ce, hairStyle: 'bald', glasses: true, cardigan: 0x7a6a55},
  grandma:   {skin: 0xe6c2a4, shirt: 0x8c6d8f, pants: 0x4a4f5a, shoes: 0x2b2b2b, hair: 0xcfcac4, hairStyle: 'bun', glasses: true, cardigan: 0x5d4a63},
  doctor:    {skin: 0xb98260, shirt: 0x7fa9c9, pants: 0x7fa9c9, shoes: 0xeeeeee, hair: 0x1c1714, hairStyle: 'short', coat: 0xf6f6f3, stethoscope: true},   // Israeli hospital look: white coat over light-blue scrubs
  nurse:     {skin: 0xd9a983, shirt: 0x5aa6a0, pants: 0x5aa6a0, shoes: 0xf2f2f2, hair: 0x3a2618, hairStyle: 'long'},   // teal scrubs
  courier:   {skin: 0xc08a62, shirt: 0x19b5e0, pants: 0x2b2f38, shoes: 0x2b2b2b, hair: 0x1f1813, hairStyle: 'short', bag: 0x19b5e0, capHat: 0x19b5e0},   // food courier: light-blue shirt + cube bag, NO logo/brand name
  baby:      {skin: 0xf0cbb0, shirt: 0xf7d9a6, hair: 0x8a5a34},   // use people/mannequin-baby (dressPerson routes to dressBaby)
  therapist: {skin: 0xd8a57f, shirt: 0x6f8f7a, pants: 0x2f3440, shoes: 0x3a2e28, hair: 0x2b1d16, hairStyle: 'long'},
};

export function dressPerson(p, preset) {
  const P = typeof preset === 'string' ? CAST[preset] : preset;
  if (p.getObjectByName('mannequinBaby') || p.getObjectByName('skull')) return dressBaby(p, P);
  const part = n => p.getObjectByName(n);
  const paint = (names, m) => names.map(part).filter(Boolean).forEach(o => [o, ...o.children].forEach(x => { if (x.isMesh) { x.material = m; x.castShadow = true; } }));   // shallow: 'pelvis' is the parent of the whole body
  p.traverse(x => { if (x.isMesh && x.name !== 'screen') { x.material = mat(P.shirt); x.castShadow = true; } });
  paint(['thighL', 'thighR', 'shinL', 'shinR', 'pelvis', 'skirt'], mat(P.pants, .8));
  paint(['footL', 'footR'], mat(P.shoes, .5));
  paint(['headMesh', 'neck', 'handL', 'handR'], mat(P.skin, .55));
  paint(['cardigan', 'sleeveL', 'sleeveR'], mat(P.cardigan ?? P.shirt, .85));
  paint(['hair', 'bun'], mat(P.hair, .7));
  if (P.hairStyle !== 'bun') for (const n of ['hair', 'bun']) { const o = part(n); if (o) o.visible = false; }   // elder body reused for grandpa
  if (P === CAST.grandpa || preset === 'grandpa') { const s = part('skirt'); if (s) s.visible = false; }
  if (P.scale) p.scale.multiplyScalar(P.scale);
  const h = part('headMesh'); if (!h) return p;
  h.geometry.computeBoundingSphere(); const R = h.geometry.boundingSphere.radius, c0 = h.geometry.boundingSphere.center;
  const F = (x, y, z) => new THREE.Vector3(c0.x + x * R, c0.y + y * R, c0.z + z * R), add = (g, m, pos, s) => { const o = new THREE.Mesh(g, m); o.position.copy(pos); if (s) o.scale.set(...s); h.add(o); return o; };
  const eye = mat(0x1a1a1f, .4), hm = mat(P.hair, .75);
  const rc = new THREE.Raycaster(); h.updateMatrixWorld(true);
  const SF = (x, y, dz = .015) => { const o = h.localToWorld(F(x, y, 3)), d = h.localToWorld(F(x, y, 0)).sub(o).normalize(); rc.set(o, d); const hit = rc.intersectObject(h, true)[0];
    if (!hit) return F(x, y, .9); const L = h.worldToLocal(hit.point.clone()); L.z += dz * R; return L; };
  if (P.beard) { const bm = mat(new THREE.Color(P.hair).lerp(new THREE.Color(P.skin), .2).getHex(), .95), B_ = R * 1.03;
    const sec = (p0, pl, t0, tl) => add(new THREE.SphereGeometry(B_, 32, 18, Math.PI * p0, Math.PI * pl, Math.PI * t0, Math.PI * tl), bm, F(0, 0, 0));
    // real beard: jaw + chin below the lower lip, cheeks on the sides up to the sideburns — the lips stay free (Ziv 15.12)
    sec(.08, .84, .665, .28);                 // chin + under the jaw
    sec(.08, .3, .55, .16); sec(.62, .3, .55, .16);   // left / right cheeks (front around the mouth stays skin)
    add(new THREE.CapsuleGeometry(R * .045, R * .3, 4, 8), bm, F(0, -.205, .985)).rotation.z = Math.PI / 2;                                   // moustache above the upper lip
    for (const sx of [-1, 1]) { const c_ = add(new THREE.CapsuleGeometry(R * .045, R * .2, 4, 8), bm, F(sx * .24, -.37, .93)); c_.rotation.z = sx * .25; }   // corners: moustache → chin
    for (const sx of [-1, 1]) add(new THREE.CapsuleGeometry(R * .08, R * .3, 4, 8), bm, F(sx * .88, -.1, .25)).rotation.x = .2; }            // sideburns
  // face (expression-ready): eyes, brows, 7 mouths — switch with setExpression(p, 'smile' | 'happy' | 'sad' | 'surprised' | 'worried' | 'angry' | 'neutral' | 'calm')
  const browM = mat(P.hairStyle === 'bald' || P.hairStyle === 'bun' ? 0x9a948c : P.hair, .7), lip = mat(0x7a3d36, .5), mouthIn = mat(0x5a2423, .6);
  const eyes = [-1, 1].map(sx => add(new THREE.SphereGeometry(R * .085, 12, 10), eye, SF(sx * .32, .08, 0), [1, 1.15, .5]));
  const browBase = [-1, 1].map(sx => SF(sx * .32, .28, .02)); const brows = browBase.map(b => add(new THREE.CapsuleGeometry(R * .035, R * .2, 4, 8), browM, b));
  const M_ = {}, fz = P.beard ? .14 : 0;
  M_.smile = add(new THREE.TorusGeometry(R * .15, R * .025, 6, 16, Math.PI * .8), lip, SF(0, -.32, .01)); M_.smile.rotation.z = Math.PI * 1.1;
  M_.calm = add(new THREE.TorusGeometry(R * .2, R * .02, 6, 16, Math.PI * .4), lip, SF(0, -.22, .01)); M_.calm.rotation.z = Math.PI * 1.3;
  M_.happy = add(new THREE.CircleGeometry(R * .17, 20, Math.PI, Math.PI), mouthIn, SF(0, -.27, .01)); M_.happy.scale.set(1.1, 1, 1);
  M_.sad = add(new THREE.TorusGeometry(R * .14, R * .025, 6, 16, Math.PI * .8), lip, SF(0, -.44, .05)); M_.sad.rotation.z = Math.PI * .1;
  M_.surprised = add(new THREE.CircleGeometry(R * .085, 18), mouthIn, SF(0, -.36, .01)); M_.surprised.scale.set(1, 1.35, 1);
  M_.neutral = add(new THREE.CapsuleGeometry(R * .022, R * .18, 4, 8), lip, SF(0, -.34, .01)); M_.neutral.rotation.z = Math.PI / 2;
  M_.worried = add(new THREE.TorusGeometry(R * .2, R * .022, 6, 16, Math.PI * .35), lip, SF(0, -.36, .04)); M_.worried.position.y -= R * .12; M_.worried.rotation.z = Math.PI * .32;
  M_.angry = add(new THREE.CapsuleGeometry(R * .028, R * .2, 4, 8), lip, SF(0, -.36, .01)); M_.angry.rotation.z = Math.PI / 2;
  p.userData.face = {eyes, brows, browBase, M: M_, R, F};
  setExpression(p, P.mood || 'smile');
  // hair
  const cap = (k = 1.05, open = .5) => { const c = add(new THREE.SphereGeometry(R * k, 24, 16, 0, Math.PI * 2, 0, Math.PI * open), hm, F(0, .12, -.08)); c.rotation.x = -.42; return c; };
  if (P.hairStyle === 'short') cap();
  if (P.hairStyle === 'long') { cap(1.08, .56); add(new THREE.CapsuleGeometry(R * .62, R * 1.0, 6, 14), hm, F(0, -.5, -.35), [1.35, 1, .7]); for (const sx of [-1, 1]) add(new THREE.CapsuleGeometry(R * .2, R * .9, 6, 10), hm, F(sx * .86, -.35, .1), [1, 1, 1.1]); }
  if (P.hairStyle === 'pigtails') { cap(1.06, .52); for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(R * .36, 14, 10), hm, F(sx * 1.12, -.2, -.1), [.75, 1.3, .75]); add(new THREE.SphereGeometry(R * .12, 10, 8), mat(0xf0c94e, .5), F(sx * 1.02, .12, -.05)); } }
  if (P.hairStyle === 'bald') { const ring = add(new THREE.TorusGeometry(R * .9, R * .16, 8, 24, Math.PI * 1.15), hm, F(0, -.05, -.12)); ring.rotation.set(Math.PI / 2, 0, Math.PI * -.07); ring.scale.set(1.05, 1, .8); }
  if (P.glasses) { const gm = mat(0x2a2a30, .35); for (const sx of [-1, 1]) { const r = add(new THREE.TorusGeometry(R * .17, R * .025, 6, 18), gm, F(sx * .32, .08, .97)); }
    add(new THREE.CylinderGeometry(R * .02, R * .02, R * .26, 6), gm, F(0, .1, .99)).rotation.z = Math.PI / 2; }
  // role outfits (Ziv 2026-12-15: every new role gets what fits it — doctor = white coat, courier = light-blue shirt + cube bag, …)
  const layer = (names, color, sc = [1.12, 1, 1.12], r = .7) => { const m = mat(color, r); for (const n of names) { const o = part(n); if (!o) continue; for (const x of [o, ...o.children]) if (x.isMesh) { const c = new THREE.Mesh(x.geometry, m); c.position.copy(x.position); c.quaternion.copy(x.quaternion); c.scale.copy(x.scale).multiply(new THREE.Vector3(...sc)); c.castShadow = true; x.parent.add(c); } } };
  if (P.coat) { layer(['chest', 'torso'], P.coat, [1.1, 1.04, 1.12]); layer(['upperArmL', 'upperArmR', 'foreArmL', 'foreArmR'], P.coat, [1.18, 1, 1.18]); layer(['pelvis'], P.coat, [1.14, 1.05, 1.14]); layer(['thighL', 'thighR'], P.coat, [1.2, .62, 1.2]); }
  const chest = part('chest') || part('torso');
  if (P.stethoscope && chest) { chest.geometry && chest.geometry.computeBoundingBox(); const bb = (chest.geometry ? chest.geometry.boundingBox : new THREE.Box3().setFromObject(chest)); const top = bb.max.y, cz = bb.max.z;
    const sm_ = mat(0x2a2d33, .4), t = new THREE.Mesh(new THREE.TorusGeometry(.085, .007, 8, 24, Math.PI * 1.2), sm_); t.position.set(0, top - .05, cz * .55); t.rotation.set(Math.PI * .5 - .3, 0, Math.PI * -.1); chest.add(t);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .01, 16), mat(0xb8bcc4, .25, {metalness: .6})); d.position.set(.05, top - .2, cz + .01); d.rotation.x = Math.PI / 2; chest.add(d); }
  if (P.bag && chest) { const bb = new THREE.Box3().setFromObject(chest); const box = new THREE.Mesh(new THREE.BoxGeometry(.38, .4, .3), mat(P.bag, .6)); chest.updateMatrixWorld(true);
    const back = chest.worldToLocal(new THREE.Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2 + .02, bb.min.z - .14)); box.position.copy(back); box.castShadow = true; chest.add(box);
    const band = new THREE.Mesh(new THREE.BoxGeometry(.385, .04, .305), mat(0xf4f4f4, .6)); band.position.copy(back).add(new THREE.Vector3(0, .08, 0)); chest.add(band); }
  if (P.capHat) { const c2 = add(new THREE.SphereGeometry(R * 1.08, 24, 14, 0, Math.PI * 2, 0, Math.PI * .45), mat(P.capHat, .6), F(0, .12, -.04)); c2.rotation.x = -.25;
    const brim = add(new THREE.CylinderGeometry(R * .55, R * .55, R * .05, 20, 1, false, -Math.PI * .5, Math.PI), mat(P.capHat, .6), F(0, .42, .72)); brim.rotation.x = .25; }
  return p;
}

/** setExpression(p, mood) — 'smile' (default) · 'happy' (open laugh, squint) · 'calm' · 'sad' · 'surprised' · 'worried' · 'angry' · 'neutral'. Cheap: call any frame. */
export function setExpression(p, mood = 'smile') {
  const f = p.userData.face; if (!f) return p; const {eyes, brows, browBase, M, R, F} = f;
  for (const k in M) M[k].visible = k === mood; if (!M[mood]) M.smile.visible = true;
  const E = {happy: [1, .45], surprised: [1.25, 1.3], sad: [1, .85], worried: [1, 1.05], angry: [1, .8], calm: [1, .7]}[mood] || [1, 1.15];
  eyes.forEach(e => e.scale.set(E[0], E[1], .5));
  brows.forEach((b, i) => { const sx = i ? 1 : -1, base = browBase[i];
    const [dy, tilt] = {surprised: [.1, .12], worried: [.04, -.45], sad: [0, -.35], angry: [-.06, .5], happy: [.04, .12], calm: [0, .05]}[mood] || [0, .12];
    b.position.copy(base).add(new THREE.Vector3(0, dy * R, 0)); b.rotation.set(0, 0, Math.PI / 2 + sx * tilt); });
  return p;
}

/** dressBaby(p, P) — people/mannequin-baby: skin on face/head/hands, onesie on body, hair tuft, dark eyes, pink mouth. */
export function dressBaby(p, P = CAST.baby) {
  const part = n => p.getObjectByName(n), set = (names, m) => names.map(part).filter(Boolean).forEach(o => [o, ...o.children].forEach(x => { if (x.isMesh) { x.material = m; x.castShadow = true; } }));
  p.traverse(x => { if (x.isMesh) { x.material = mat(P.shirt, .85); x.castShadow = true; } });
  set(['skull', 'face', 'earL', 'earR', 'neck', 'handL', 'handR', 'nose', 'head'], mat(P.skin, .55));
  set(['eyeL', 'eyeR'], mat(0x1a1a1f, .35)); set(['mouth'], mat(0xc06a6a, .5)); set(['hair'], mat(P.hair, .8));
  return p;
}

/** restPose(p) — arms down, relaxed (for line-ups / standing; mannequin-walk and -child have a raised arm by default). */
export function restPose(p) { for (const [s, sg] of [['L', 1], ['R', -1]]) { const sh = p.getObjectByName('shoulder' + s), el = p.getObjectByName('elbow' + s); if (sh) sh.rotation.set(0, 0, sg * .08); if (el) el.rotation.set(-.12, 0, 0); }
  for (const n of ['phone']) { const o = p.getObjectByName(n); if (o) o.visible = false; } return p; }
