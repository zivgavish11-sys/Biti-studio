// Card v2 (Ziv 2026-12-15: "the boxes look like an ugly square") — one fixed style for every info card in the scene:
// dark glass panel (rounded, semi-transparent), thin light-blue border, soft shadow, BIG title + small icon dot, clean content area,
// a dashed light-blue leader from the card to the exact point it explains, and a short pop-in (scale + fade). No glow.
// Usage:  import {glassCard} from '/engine/lib/card.js';
//   const K = glassCard(st, {w: .34, h: .24, title: 'אינפרה אדום', draw: (c, t, r) => {...}});   // r = {x, y, w, h, p} content rect in canvas px (p = 1% of width)
//   in st.frame:  K.set(t, {show: 0..1, pos: V3, face: V3 (camera pos), target: V3 or null})
//   in overlay:   K.leader(t2)   (draws the dashed line + target dot on the 2D layer)
import * as THREE from 'three';
const ACC = '#8ea6ff';
const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));

export function glassCard(st, {w = .34, h = .24, title = '', draw = null, px = 1024, name = ''} = {}) {
  const pad = .07;                                   // canvas margin for the shadow
  const S = st.screen([w * (1 + 2 * pad), h * (1 + 2 * pad * w / h)], (c, t, W, H) => paint(c, t, W, H), {light: 1, px});
  const m = S.mesh;
  m.material = new THREE.MeshBasicMaterial({map: S.tex, transparent: true, depthTest: false, depthWrite: true, toneMapped: false});   // depthWrite: post passes (AO/DOF) see the card, not the set behind it
  m.renderOrder = 20; m.name = name || 'card:' + title; st.scene.add(m);
  let state = {show: 0, target: null};
  function paint(c, t, W, H) {
    c.clearRect(0, 0, W, H);
    const mx = W * pad / (1 + 2 * pad), my = mx, x = mx, y = my, cw = W - 2 * mx, ch = H - 2 * my, p = cw / 100, rad = 7 * p;
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5 * p; c.shadowOffsetY = 1.6 * p;
    c.fillStyle = 'rgba(16,20,36,1)'; c.beginPath(); c.roundRect(x, y, cw, ch, rad); c.fill(); c.restore();
    const g = c.createLinearGradient(0, y, 0, y + ch * .45); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.roundRect(x, y, cw, ch, rad); c.fill();            // glass sheen on top
    c.strokeStyle = ACC; c.globalAlpha = .9; c.lineWidth = .7 * p; c.beginPath(); c.roundRect(x + .35 * p, y + .35 * p, cw - .7 * p, ch - .7 * p, rad); c.stroke(); c.globalAlpha = 1;
    // title row: big bold white + light-blue dot
    const th = 9.5 * p; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = `700 ${th}px Rubik`;
    c.fillText(title, x + cw - 6 * p - 4.5 * p, y + 9 * p);
    c.fillStyle = ACC; c.beginPath(); c.arc(x + cw - 6 * p, y + 9 * p, 1.6 * p, 0, 7); c.fill();
    if (draw) { const r = {x: x + 5 * p, y: y + 17 * p, w: cw - 10 * p, h: ch - 22 * p, p}; c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 4 * p); c.clip(); draw(c, t, r); c.restore(); }
  }
  return {
    mesh: m, canvas: S.canvas,
    set(t, {show = 1, pos, face, target = null}) {
      state = {show, target}; const k = ease(show);
      m.visible = k > .01; if (!m.visible) return;
      if (pos) m.position.copy(pos); if (face) m.lookAt(face);
      m.scale.setScalar(.9 + .1 * k); m.material.opacity = k; S.update(t);
    },
    leader(t2) {
      if (!state.target || !m.visible) return; const k = ease(state.show); if (k < .05) return;
      const [tx, ty, tz] = st.proj(state.target); if (tz >= 1) return;
      // nearest point on the card's bottom edge
      const bl = m.localToWorld(new THREE.Vector3(-w / 2, -h / 2, 0)), br = m.localToWorld(new THREE.Vector3(w / 2, -h / 2, 0));
      const [x0, y0] = st.proj(bl), [x1, y1] = st.proj(br); const u = Math.max(.12, Math.min(.88, (tx - x0) / ((x1 - x0) || 1)));
      const sx = x0 + (x1 - x0) * u, sy = y0 + (y1 - y0) * u;
      const c = st.ctx; c.save(); c.globalAlpha = k; c.strokeStyle = ACC; c.lineWidth = 4; c.setLineDash([12, 9]); c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke(); c.setLineDash([]);
      c.fillStyle = ACC; c.beginPath(); c.arc(tx, ty, 9, 0, 7); c.fill(); c.strokeStyle = 'rgba(142,166,255,.45)'; c.lineWidth = 4; c.beginPath(); c.arc(tx, ty, 18 + 4 * Math.sin(t2 * 4), 0, 7); c.stroke();
      c.restore();
    },
  };
}

/** cardFrom(st, {w, h, title, fn, state}) — re-skins an older flat card (draw fn (c, t, W, H, state) made for a w×h st.screen) as a Card v2 glass card
 *  (Ziv 2026-12-15): same content inside the clean content area, glass frame + big title + leader around it. Size is chosen so the content keeps its aspect. */
export function cardFrom(st, {w, h, title = '', fn, state = {}, px = 1024, scale = 1}) {
  w *= scale; h *= scale;
  const W2 = w * 1.08, contentW = W2 * .9, H2 = contentW * h / w + .22 * W2;   // glassCard content = 90% of the width, title row + margins = 22%
  return glassCard(st, {w: W2, h: H2, title, px, draw: (c, t, r) => { c.save(); c.translate(r.x, r.y); fn(c, t, r.w, r.h, state); c.restore(); }});
}
