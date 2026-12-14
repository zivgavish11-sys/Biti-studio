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
  doctor:    {skin: 0xb98260, shirt: 0xf4f4f2, pants: 0x3f6f8f, shoes: 0xeeeeee, hair: 0x1c1714, hairStyle: 'short'},
  therapist: {skin: 0xd8a57f, shirt: 0x6f8f7a, pants: 0x2f3440, shoes: 0x3a2e28, hair: 0x2b1d16, hairStyle: 'long'},
};

export function dressPerson(p, preset) {
  const P = typeof preset === 'string' ? CAST[preset] : preset;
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
  // face: eyes, brows, small smile
  for (const sx of [-1, 1]) {
    add(new THREE.SphereGeometry(R * .085, 12, 10), eye, F(sx * .32, .08, .9), [1, 1.15, .5]);
    const b = add(new THREE.CapsuleGeometry(R * .03, R * .2, 4, 8), mat(P.hairStyle === 'bald' || P.hairStyle === 'bun' ? 0x9a948c : P.hair, .7), F(sx * .32, .3, .86)); b.rotation.z = Math.PI / 2 + sx * .12;
  }
  const mo = add(new THREE.TorusGeometry(R * .15, R * .025, 6, 16, Math.PI * .8), mat(0x7a3d36, .5), F(0, -.32, .88)); mo.rotation.z = Math.PI * 1.1;
  // hair
  const cap = (k = 1.05, open = .5) => { const c = add(new THREE.SphereGeometry(R * k, 24, 16, 0, Math.PI * 2, 0, Math.PI * open), hm, F(0, .08, -.08)); c.rotation.x = -.35; return c; };
  if (P.hairStyle === 'short') cap();
  if (P.hairStyle === 'long') { cap(1.08, .56); add(new THREE.CapsuleGeometry(R * .62, R * 1.0, 6, 14), hm, F(0, -.5, -.35), [1.35, 1, .7]); for (const sx of [-1, 1]) add(new THREE.CapsuleGeometry(R * .2, R * .9, 6, 10), hm, F(sx * .86, -.35, .1), [1, 1, 1.1]); }
  if (P.hairStyle === 'pigtails') { cap(1.06, .52); for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(R * .36, 14, 10), hm, F(sx * 1.12, -.2, -.1), [.75, 1.3, .75]); add(new THREE.SphereGeometry(R * .12, 10, 8), mat(0xf0c94e, .5), F(sx * 1.02, .12, -.05)); } }
  if (P.hairStyle === 'bald') { const ring = add(new THREE.TorusGeometry(R * .9, R * .16, 8, 24, Math.PI * 1.15), hm, F(0, -.05, -.12)); ring.rotation.set(Math.PI / 2, 0, Math.PI * -.07); ring.scale.set(1.05, 1, .8); }
  if (P.beard) { const c1 = new THREE.Color(P.skin).lerp(new THREE.Color(P.hair), .55); add(new THREE.SphereGeometry(R * 1.012, 28, 16, Math.PI * .15, Math.PI * .7, Math.PI * .6, Math.PI * .32), mat(c1.getHex(), .9), F(0, 0, 0)); }   // short beard on the lower face (front sector only)
  if (P.glasses) { const gm = mat(0x2a2a30, .35); for (const sx of [-1, 1]) { const r = add(new THREE.TorusGeometry(R * .17, R * .025, 6, 18), gm, F(sx * .32, .08, .97)); }
    add(new THREE.CylinderGeometry(R * .02, R * .02, R * .26, 6), gm, F(0, .1, .99)).rotation.z = Math.PI / 2; }
  return p;
}

/** restPose(p) — arms down, relaxed (for line-ups / standing; mannequin-walk and -child have a raised arm by default). */
export function restPose(p) { for (const [s, sg] of [['L', 1], ['R', -1]]) { const sh = p.getObjectByName('shoulder' + s), el = p.getObjectByName('elbow' + s); if (sh) sh.rotation.set(0, 0, sg * .08); if (el) el.rotation.set(-.12, 0, 0); }
  for (const n of ['phone']) { const o = p.getObjectByName(n); if (o) o.visible = false; } return p; }
