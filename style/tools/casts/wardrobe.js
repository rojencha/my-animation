// WARDROBE: build modern outfits, hair, hats, glasses, bags and props for INK-PILL presets from small specs, so a new
// character is one readable object. Fabrics come from ../fabrics.js (FAB).
//   outfit({ base: [col, fab, accent], neck, under, layer: { kind, col, fab, accent, lapel, long }, scarf, bag, chain, hem, skirt })
//     -> { cloth, texture, detail, over, behind, propBack, skirt } to spread into a preset
//   hairdo(style, col, extra) -> { hair, hairBack, hairOver }
//   HATS.<kind>(...) / GLASSES.<kind>(...) -> a hat(cx, hy, W, H) / glasses(cx, hy, W, H) function
//   PROPS.<kind>(...) -> a prop(hands, W) function
import { INK, TAU, glossHair, formShade, eggPath, ink, rnd, rgba } from '../cast2d.js';
import { FAB } from '../fabrics.js';
import { g, line, fillInk, circle, cap } from './kit.js';

const fab = (name, cx, top, tw, T, a) => name && FAB[name] && FAB[name](cx, top, tw, T, a ?? undefined);
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const clipTo = (path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };

// ======================================================================================================
// garments
// ======================================================================================================
export const outfit = (o) => {
  const [bc, bf, ba] = o.base, Ly = o.layer, under = o.under || '#f4efe6';
  const res = { cloth: Ly && Ly.kind === 'closed' ? Ly.col : bc };
  res.texture = (cx, top, tw, T) => { if (!(Ly && Ly.kind === 'closed')) fab(bf, cx, top, tw, T, ba); };
  res.detail = (cx, top, tw, T, W) => {
    const closed = Ly && Ly.kind === 'closed';
    if (closed) { g.fillStyle = Ly.col; g.fillRect(cx - tw, top - 8, 2 * tw, T * 1.3); fab(Ly.fab, cx, top, tw, T, Ly.accent); }
    // necklines on the base garment
    if (!closed) {
      if (o.neck === 'v') fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.18, top - 4); g.lineTo(cx, top + T * 0.3); g.lineTo(cx + tw * 0.18, top - 4); g.closePath(); }, under, 1.6);
      if (o.neck === 'square') fillInk(() => { g.beginPath(); g.rect(cx - tw * 0.22, top - 4, tw * 0.44, T * 0.16); }, under, 1.6);
      if (o.neck === 'crew' || o.neck === 'hood') fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.01, tw * 0.22, T * 0.07, 0, 0, Math.PI); }, shade(bc, 0.8), 1.6);
      if (o.neck === 'zip') { line([[cx, top], [cx, top + T * 1.1]], W * 0.014, shade(bc, 0.6)); fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.012, top + T * 0.22, W * 0.024, W * 0.06, 3); }, '#d8dbe0', 1); }
      if (o.neck === 'hood') for (const s of [-1, 1]) { line([[cx + s * W * 0.07, top + T * 0.04], [cx + s * W * 0.08, top + T * 0.4]], W * 0.016, '#f6f4ee'); }
      if (o.neck === 'buttons') { line([[cx, top + T * 0.1], [cx, top + T * 1.1]], 1.6, 'rgba(0,0,0,0.3)'); for (let i = 0; i < 4; i++) circle(cx + W * 0.025, top + T * (0.22 + i * 0.2), W * 0.014, '#f2ece0', 1); }
    }
    // an open layer: two front panels, optional lapels
    if (Ly && (Ly.kind === 'open' || Ly.kind === 'vest')) for (const s of [-1, 1]) {
      const inner = Ly.kind === 'vest' ? 0.16 : 0.12;
      const path = () => { g.beginPath(); g.moveTo(cx + s * tw * 0.7, top - 8); g.lineTo(cx + s * tw * inner, top - 8); g.lineTo(cx + s * tw * (inner + (Ly.kind === 'vest' ? 0 : 0.04)), top + T * (Ly.kind === 'vest' ? 0.3 : 0.2)); g.lineTo(cx + s * tw * (inner + 0.06), top + T * 1.2); g.lineTo(cx + s * tw * 0.7, top + T * 1.2); g.closePath(); };
      if (Ly.kind === 'vest') { const v = () => { g.beginPath(); g.moveTo(cx + s * tw * 0.7, top + T * 0.02); g.lineTo(cx + s * tw * 0.24, top - 4); g.lineTo(cx, top + T * 0.42); g.lineTo(cx, top + T * 1.2); g.lineTo(cx + s * tw * 0.7, top + T * 1.2); g.closePath(); }; v(); g.fillStyle = Ly.col; g.fill(); clipTo(v, () => fab(Ly.fab, cx, top, tw, T, Ly.accent)); v(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); continue; }
      path(); g.fillStyle = Ly.col; g.fill(); clipTo(path, () => fab(Ly.fab, cx, top, tw, T, Ly.accent));
      path(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
      if (Ly.lapel) fillInk(() => { g.beginPath(); g.moveTo(cx + s * tw * 0.12, top - 6); g.lineTo(cx + s * tw * 0.42, top + T * 0.06); g.lineTo(cx + s * tw * 0.32, top + T * 0.18); g.lineTo(cx + s * tw * 0.17, top + T * 0.44); g.closePath(); }, Ly.lapelCol || shade(Ly.col, 0.82), 2);
      if (Ly.pocket) fillInk(() => { g.beginPath(); g.rect(cx + s * tw * 0.26 - tw * 0.08, top + T * 0.62, tw * 0.16, T * 0.14); }, shade(Ly.col, 0.88), 1.4);
    }
    if (closed && Ly.zip !== false) { line([[cx, top + T * 0.05], [cx, top + T * 1.1]], W * 0.016, shade(Ly.col, 0.55)); }
    if (closed && Ly.buttons) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) circle(cx + s * tw * 0.12, top + T * (0.3 + i * 0.22), W * 0.017, shade(Ly.col, 0.6), 1);
    if (o.hem) { g.fillStyle = o.hem; g.fillRect(cx - tw, top + T * 0.92, 2 * tw, T * 0.2); for (let x = cx - tw; x < cx + tw; x += 6) line([[x, top + T * 0.92], [x, top + T * 1.12]], 1, 'rgba(0,0,0,0.16)'); }
    if (o.belt) { g.fillStyle = o.belt; g.fillRect(cx - tw, top + T * 0.66, 2 * tw, T * 0.07); fillInk(() => { g.beginPath(); g.rect(cx - W * 0.035, top + T * 0.65, W * 0.07, T * 0.09); }, '#e2b545', 1.2); }
  };
  res.behind = (cx, top, tw, T, W) => {
    if (o.neck === 'hood') fillInk(() => { g.beginPath(); g.ellipse(cx, top + 6, tw * 0.5, T * 0.16, 0, 0, TAU); }, shade(bc, 0.85), W * 0.03);
    if (Ly && Ly.kind === 'cape') { const p = () => { g.beginPath(); g.moveTo(cx - tw * 0.3, top - 4); g.lineTo(cx + tw * 0.3, top - 4); g.lineTo(cx + tw * 0.68, top + T * 0.95); g.lineTo(cx - tw * 0.68, top + T * 0.95); g.closePath(); }; p(); g.fillStyle = shade(Ly.col, 0.8); g.fill(); p(); ink(W * 0.03); }
  };
  res.over = (cx, top, tw, T, W) => {
    // a cape over the shoulders (under the arms)
    if (Ly && Ly.kind === 'cape') { const p = () => { g.beginPath(); g.moveTo(cx - tw * 0.3, top - 4); g.quadraticCurveTo(cx, top - 10, cx + tw * 0.3, top - 4); g.lineTo(cx + tw * 0.64, top + T * 0.72); g.quadraticCurveTo(cx, top + T * 0.82, cx - tw * 0.64, top + T * 0.72); g.closePath(); }; p(); g.fillStyle = Ly.col; g.fill(); clipTo(p, () => { fab(Ly.fab, cx, top, tw * 1.3, T, Ly.accent); formShade(cx - tw, top, tw * 2, T * 0.8, 0.9, 0); }); p(); ink(W * 0.032); line([[cx, top + T * 0.02], [cx, top + T * 0.78]], 2, 'rgba(0,0,0,0.3)'); }
    // stand-up necks: turtle, funnel, shirt collar, sherpa collar
    if (o.neck === 'turtle' || o.neck === 'funnel') { const fw = o.neck === 'funnel' ? 0.36 : 0.3, col = o.neckCol || (Ly && Ly.kind === 'closed' ? Ly.col : bc), y0 = top + W * (o.neck === 'funnel' ? 0.02 : 0.06), y1 = top + W * 0.2;
      const p = () => { g.beginPath(); g.roundRect(cx - tw * fw, y0, tw * fw * 2, y1 - y0, W * 0.05); }; p(); g.fillStyle = col; g.fill(); clipTo(p, () => { for (let x = -fw; x < fw; x += 0.05) line([[cx + tw * x, y0], [cx + tw * x, y1]], 1.4, 'rgba(0,0,0,0.16)'); formShade(cx - tw * fw, y0, tw * fw * 2, y1 - y0, 0.8, 0); }); p(); ink(W * 0.022); }
    if (o.neck === 'collar') for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, top + T * 0.12); g.lineTo(cx + s * tw * 0.05, top - 4); g.lineTo(cx + s * tw * 0.32, top - 5); g.lineTo(cx + s * tw * 0.26, top + T * 0.12); g.closePath(); }, o.collarCol || shade(bc, 0.92), 1.8);
    if (Ly && Ly.collar) for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx + s * tw * 0.06, top + T * 0.16); g.lineTo(cx + s * tw * 0.08, top - 6); g.lineTo(cx + s * tw * 0.48, top - 2); g.lineTo(cx + s * tw * 0.36, top + T * 0.22); g.closePath(); }, Ly.collar, 2);
    if (o.chain) for (let i = 0; i <= 8; i++) { const u = i / 8, x = cx - tw * 0.15 + tw * 0.3 * u, y = top + T * (0.08 + 0.14 * Math.sin(u * Math.PI)); g.beginPath(); g.ellipse(x, y, W * 0.016, W * 0.011, i % 2 ? 0.6 : -0.6, 0, TAU); g.lineWidth = W * 0.008; g.strokeStyle = o.chain; g.stroke(); }
    // a scarf: a wrap round the neck and a tail down the chest
    if (o.scarf) { const [sc, sf, sa] = o.scarf, wrap = () => { g.beginPath(); g.roundRect(cx - tw * 0.42, top + W * 0.04, tw * 0.84, W * 0.17, W * 0.08); }, tail = () => { g.beginPath(); g.moveTo(cx + tw * 0.08, top + W * 0.16); g.lineTo(cx + tw * 0.32, top + W * 0.16); g.lineTo(cx + tw * 0.3, top + T * 0.72); g.lineTo(cx + tw * 0.06, top + T * 0.7); g.closePath(); };
      for (const p of [tail, wrap]) { p(); g.fillStyle = sc; g.fill(); clipTo(p, () => { fab(sf, cx, top - W * 0.1, tw, T, sa); formShade(cx - tw * 0.4, top - W * 0.1, tw * 0.8, T * 0.8, 0.6, 0); }); p(); ink(W * 0.022); }
      for (let i = 0; i < 4; i++) line([[cx + tw * (0.08 + i * 0.07), top + T * 0.7], [cx + tw * (0.08 + i * 0.07), top + T * 0.79]], 2.4, sc); }
  };
  if (o.bag) res.propBack = BAGS[o.bag[0]](...o.bag.slice(1));
  if (Ly && Ly.long) res.skirt = { col: Ly.col, len: Ly.long, flare: 0.1, texture: (x, y, w, h) => fab(Ly.fab, x + w / 2, y, w / 1.4, h, Ly.accent) };
  if (o.skirt) { const [col, f, a, len = 0.5, pleats = 0] = o.skirt; res.skirt = { col, len, flare: 0.14, pleats, texture: (x, y, w, h) => fab(f, x + w / 2, y, w / 1.4, h, a) }; }
  return res;
};

// ======================================================================================================
// bags (drawn over the torso, under the arms)
// ======================================================================================================
const strap = (cx, top, tw, T, W, x1, y1, col, w = 0.035) => { g.beginPath(); g.moveTo(cx - tw * 0.36, top + T * 0.02); g.lineTo(x1, y1); g.lineWidth = W * (w + 0.02); g.strokeStyle = INK; g.stroke(); g.lineWidth = W * w; g.strokeStyle = col; g.stroke(); };
export const BAGS = {
  /** a netted string bag (SS26), oranges inside */
  net: (col = '#2f5fd0') => (cx, top, tw, T, W) => { const x = cx + tw * 0.5, y = top + T * 0.62; strap(cx, top, tw, T, W, x, y, col, 0.016);
    for (const [dx, dy] of [[0.0, 0.1], [0.12, 0.13], [0.06, 0.02]]) circle(x + W * dx, y + W * dy, W * 0.07, '#f39a2c', 1.4);
    g.save(); g.beginPath(); g.ellipse(x + W * 0.06, y + W * 0.08, W * 0.17, W * 0.15, 0, 0, TAU); g.clip(); g.strokeStyle = col; g.lineWidth = 1.6; for (let d = -0.4; d < 0.5; d += 0.06) { line([[x + W * d, y - W * 0.1], [x + W * (d + 0.25), y + W * 0.25]], 1.6, col); line([[x + W * (d + 0.25), y - W * 0.1], [x + W * d, y + W * 0.25]], 1.6, col); } g.restore(); },
  /** a canvas tote */
  tote: (col = '#ece4d2', print = '#2f5fd0') => (cx, top, tw, T, W) => { const x = cx + tw * 0.52, y = top + T * 0.5; strap(cx, top, tw, T, W, x, y, '#2a2420', 0.025);
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.12, y + W * 0.04, W * 0.28, W * 0.32, 5); }, col, W * 0.014); circle(x + W * 0.02, y + W * 0.2, W * 0.06, print, 1.2); },
  /** a small shoulder bag, a chain strap */
  mini: (col = '#1b1517') => (cx, top, tw, T, W) => { const x = cx + tw * 0.5, y = top + T * 0.58; strap(cx, top, tw, T, W, x, y, '#e2b545', 0.012);
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.1, y, W * 0.22, W * 0.14, 6); }, col, W * 0.014); fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.1, y, W * 0.22, W * 0.07, 6); }, shade(col.startsWith('#') ? col : '#333333', 1.2), 1); circle(x + W * 0.01, y + W * 0.07, W * 0.015, '#e2b545', 1); },
  /** a sling / belt bag worn across the chest */
  sling: (col = '#2a2e35') => (cx, top, tw, T, W) => { line([[cx + tw * 0.4, top + T * 0.02], [cx - tw * 0.5, top + T * 0.66]], W * 0.05, INK); line([[cx + tw * 0.4, top + T * 0.02], [cx - tw * 0.5, top + T * 0.66]], W * 0.035, '#3b414b');
    g.save(); g.translate(cx - tw * 0.06, top + T * 0.36); g.rotate(-0.6); fillInk(() => { g.beginPath(); g.roundRect(-W * 0.17, -W * 0.07, W * 0.34, W * 0.14, W * 0.07); }, col, W * 0.014); line([[-W * 0.13, -W * 0.01], [W * 0.13, -W * 0.01]], 1.6, '#c9ccd2'); g.restore(); },
  /** a backpack: straps in front, the bag shows past the shoulders */
  backpack: (col = '#e8783a') => (cx, top, tw, T, W) => { for (const s of [-1, 1]) line([[cx + s * tw * 0.36, top - 2], [cx + s * tw * 0.3, top + T * 0.7]], W * 0.05, shade(col, 0.7)); },
};

// ======================================================================================================
// hair (inside the head clip unless noted; the hairline stays above the brows at -0.27 H)
// ======================================================================================================
const blob = (pts, col, W) => fillInk(() => { g.beginPath(); pts.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }); }, col, W * 0.016);
const longBack = (cx, hy, W, H, col, len, wav = 0, width = 0.6) => { const p = () => { g.beginPath(); g.moveTo(cx - W * 0.56, hy - H * 0.1); g.bezierCurveTo(cx - W * 0.7, hy - H * 0.85, cx + W * 0.7, hy - H * 0.85, cx + W * 0.56, hy - H * 0.1);
  for (let i = 0; i <= 6; i++) { const u = i / 6, y = hy - H * 0.1 + (H * len) * u; g.lineTo(cx + W * (width + Math.sin(u * 9) * wav), y); }
  g.quadraticCurveTo(cx + W * width * 0.9, hy + H * (len + 0.1), cx + W * 0.3, hy + H * (len - 0.1)); g.lineTo(cx - W * 0.3, hy + H * (len - 0.1)); g.quadraticCurveTo(cx - W * width * 0.9, hy + H * (len + 0.1), cx - W * width, hy - H * 0.1 + H * len);
  for (let i = 6; i >= 0; i--) { const u = i / 6, y = hy - H * 0.1 + (H * len) * u; g.lineTo(cx - W * (width + Math.sin(u * 9 + 1) * wav), y); } g.closePath(); };
  p(); glossHair(cx, hy, W, H * 1.6, col); p(); ink(W * 0.034); };
export const hairdo = (style, col, x = {}) => {
  const hl = x.front ?? -0.34;
  const base = (cx, hy, W, H) => cap(cx, hy, W, H, col, hl, x.side ?? 0.05);
  switch (style) {
    case 'crop': return { hair: (cx, hy, W, H) => { base(cx, hy, W, H); for (let i = 0; i < 6; i++) { const xx = cx - W * 0.26 + i * W * 0.1; fillInk(() => { g.beginPath(); g.moveTo(xx - W * 0.05, hy - H * 0.37); g.quadraticCurveTo(xx, hy - H * 0.27, xx + W * 0.06, hy - H * 0.37); g.closePath(); }, col, W * 0.01); } } };
    case 'buzz': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.38, -0.05); g.save(); eggPath(cx, hy, W, H); g.clip(); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(cx + (rnd() - 0.5) * W, hy - H * 0.5 + rnd() * H * 0.12, 2, 2); } g.restore(); } };
    case 'slick': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.38, 0.0); for (let i = 0; i < 5; i++) line([[cx - W * 0.25 + i * W * 0.12, hy - H * 0.4], [cx - W * 0.2 + i * W * 0.12, hy - H * 0.68]], 2, 'rgba(255,255,255,0.3)'); } };
    case 'sidepart': return { hair: (cx, hy, W, H) => { base(cx, hy, W, H); fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.2, hy - H * 0.5); g.quadraticCurveTo(cx + W * 0.2, hy - H * 0.55, cx + W * 0.5, hy - H * 0.2); g.quadraticCurveTo(cx + W * 0.2, hy - H * 0.36, cx - W * 0.2, hy - H * 0.36); g.closePath(); }, col, W * 0.014); line([[cx - W * 0.2, hy - H * 0.68], [cx - W * 0.2, hy - H * 0.4]], 2, 'rgba(255,255,255,0.35)'); } };
    case 'curtain': return { hair: base, hairBack: x.long ? (cx, hy, W, H) => longBack(cx, hy, W, H, col, x.long) : undefined,
      hairOver: (cx, hy, W, H) => { for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, hy - H * 0.36); g.quadraticCurveTo(cx + s * W * 0.32, hy - H * 0.36, cx + s * W * 0.46, hy + H * 0.05); g.quadraticCurveTo(cx + s * W * 0.3, hy - H * 0.22, cx + s * W * 0.04, hy - H * 0.3); g.closePath(); }, col, W * 0.012); } };
    case 'bob': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, hl, 0.3), hairBack: (cx, hy, W, H) => longBack(cx, hy, W, H, col, 0.52, 0, 0.62),
      hairOver: x.bangs ? (cx, hy, W, H) => fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.42, hy - H * 0.3); g.quadraticCurveTo(cx, hy - H * 0.62, cx + W * 0.42, hy - H * 0.3); g.lineTo(cx + W * 0.4, hy - H * 0.28); g.lineTo(cx - W * 0.4, hy - H * 0.28); g.closePath(); }, col, W * 0.012) : undefined };
    case 'long': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, hl, 0.35), hairBack: (cx, hy, W, H) => longBack(cx, hy, W, H, col, x.len ?? 1.0, x.wave ?? 0) };
    case 'ponytail': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.36, 0.0), hairBack: (cx, hy, W, H) => {
      fillInk(() => { g.beginPath(); g.moveTo(cx + W * 0.3, hy - H * 0.6); g.quadraticCurveTo(cx + W * 0.85, hy - H * 0.5, cx + W * 0.7, hy + H * 0.3); g.quadraticCurveTo(cx + W * 0.62, hy - H * 0.2, cx + W * 0.22, hy - H * 0.46); g.closePath(); }, col, W * 0.02);
      fillInk(() => { g.beginPath(); g.ellipse(cx + W * 0.34, hy - H * 0.58, W * 0.07, W * 0.05, 0.5, 0, TAU); }, x.tie || '#f4a6b8', W * 0.014); } };
    case 'bun': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.36, 0.0), hairBack: (cx, hy, W, H) => blob([[cx, hy - H * 0.68, W * 0.18]], col, W) };
    case 'lowbun': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.36, 0.0), hairBack: (cx, hy, W, H) => blob([[cx - W * 0.44, hy + H * 0.12, W * 0.16]], col, W) };
    case 'spacebuns': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.34, 0.05), hairBack: (cx, hy, W, H) => blob([[cx - W * 0.36, hy - H * 0.58, W * 0.15], [cx + W * 0.36, hy - H * 0.58, W * 0.15]], col, W) };
    case 'afro': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.34, 0.1), hairBack: (cx, hy, W, H) => { const pts = []; for (let i = 0; i < 16; i++) { const a = Math.PI * (0.92 + i / 15 * 1.16); pts.push([cx + Math.cos(a) * W * 0.62, hy - H * 0.12 + Math.sin(a) * H * 0.75, W * 0.14]); } pts.push([cx, hy - H * 0.3, W * 0.6]); blob(pts, col, W); } };
    case 'puff': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.36, 0.0), hairBack: (cx, hy, W, H) => { const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; pts.push([cx + Math.cos(a) * W * 0.2, hy - H * 0.78 + Math.sin(a) * W * 0.17, W * 0.1]); } blob(pts, col, W); } };
    case 'curls': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.33, 0.05), hairBack: (cx, hy, W, H) => blob([[-0.44, -0.2], [-0.32, -0.5], [-0.1, -0.64], [0.14, -0.64], [0.34, -0.5], [0.46, -0.2]].map(([dx, dy]) => [cx + W * dx, hy + H * dy, W * 0.13]), col, W) };
    case 'twists': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.34, 0.02); for (let i = 0; i < 6; i++) { const x = cx - W * 0.3 + i * W * 0.12; fillInk(() => { g.beginPath(); g.ellipse(x, hy - H * 0.36, W * 0.05, H * 0.07, 0, 0, TAU); }, col, W * 0.01); } },
      hairBack: (cx, hy, W, H) => { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.0 + i / 8), x = cx + Math.cos(a) * W * 0.5, y = hy - H * 0.15 + Math.sin(a) * H * 0.62; fillInk(() => { g.beginPath(); g.ellipse(x, y, W * 0.07, W * 0.1, 0, 0, TAU); }, col, W * 0.014); } } };
    case 'braids': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.36, 0.2); for (let i = 0; i < 7; i++) line([[cx - W * 0.3 + i * W * 0.1, hy - H * 0.36], [cx - W * 0.3 + i * W * 0.1, hy - H * 0.68]], 2, 'rgba(255,255,255,0.18)'); },
      hairBack: (cx, hy, W, H) => { for (let i = 0; i < 9; i++) { const xx = cx - W * 0.56 + i * W * 0.14; fillInk(() => { g.beginPath(); g.roundRect(xx - W * 0.045, hy - H * 0.4, W * 0.09, H * (x.len ?? 1.2), W * 0.04); }, col, W * 0.012); for (let y = 0; y < (x.len ?? 1.2); y += 0.1) line([[xx - W * 0.04, hy + H * (y - 0.35)], [xx + W * 0.04, hy + H * (y - 0.3)]], 1.2, 'rgba(255,255,255,0.2)'); } if (x.cuff) for (let i = 0; i < 9; i += 2) circle(cx - W * 0.56 + i * W * 0.14, hy + H * ((x.len ?? 1.2) - 0.45), W * 0.03, x.cuff, 1); } };
    case 'twobraids': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.36, 0.25); line([[cx, hy - H * 0.7], [cx, hy - H * 0.36]], 2, 'rgba(255,255,255,0.3)'); },
      hairBack: (cx, hy, W, H) => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) fillInk(() => { g.beginPath(); g.ellipse(cx + s * W * 0.5, hy + H * (0.05 + k * 0.15), W * 0.08, H * 0.09, s * 0.3, 0, TAU); }, col, W * 0.012); } };
    case 'pixie': return { hair: (cx, hy, W, H) => { cap(cx, hy, W, H, col, -0.36, -0.05); fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.44, hy - H * 0.28); g.quadraticCurveTo(cx - W * 0.1, hy - H * 0.6, cx + W * 0.36, hy - H * 0.34); g.lineTo(cx + W * 0.1, hy - H * 0.3); g.closePath(); }, col, W * 0.012); } };
    case 'mullet': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.33, 0.1), hairBack: (cx, hy, W, H) => fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.46, hy + H * 0.05); g.quadraticCurveTo(cx - W * 0.52, hy + H * 0.42, cx - W * 0.34, hy + H * 0.56); g.lineTo(cx - W * 0.22, hy + H * 0.44); g.lineTo(cx + W * 0.22, hy + H * 0.44); g.lineTo(cx + W * 0.34, hy + H * 0.56); g.quadraticCurveTo(cx + W * 0.52, hy + H * 0.42, cx + W * 0.46, hy + H * 0.05); g.closePath(); }, col, W * 0.03) };
    case 'locs': return { hair: (cx, hy, W, H) => cap(cx, hy, W, H, col, -0.34, 0.15), hairBack: (cx, hy, W, H) => { blob([[cx, hy - H * 0.72, W * 0.2]], col, W); for (let i = 0; i < 6; i++) fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.5 + i * W * 0.2, hy - H * 0.3, W * 0.09, H * 0.75, W * 0.04); }, col, W * 0.012); } };
    default: return { hair: base };
  }
};

// ======================================================================================================
// hats (drawn after the face; keep clear of the brows)
// ======================================================================================================
const dome = (cx, hy, W, H, y0, y1, wd) => { g.beginPath(); g.moveTo(cx - W * wd, hy - H * y0); g.bezierCurveTo(cx - W * wd, hy - H * y1, cx + W * wd, hy - H * y1, cx + W * wd, hy - H * y0); g.closePath(); };
const shaded = (path, col, f, a, box) => { path(); g.fillStyle = col; g.fill(); clipTo(path, () => { if (f) FAB[f](...box, a); formShade(box[0] - box[2], box[1], box[2] * 2, box[3], 0.8, 0); }); };
export const HATS = {
  beanie: (col, f = 'ribbing', pom) => (cx, hy, W, H) => { const p = () => dome(cx, hy, W, H, 0.2, 0.95, 0.53); shaded(p, col, f === 'ribbing' ? 'corduroy' : f, '#ffffff', [cx, hy - H * 0.8, W * 0.7, H * 0.7]); p(); ink(W * 0.035);
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.56, hy - H * 0.33, W * 1.12, H * 0.16, H * 0.07); }, shade(col, 0.85), W * 0.03); if (pom) circle(cx, hy - H * 0.78, W * 0.11, pom, W * 0.025); },
  bucket: (col, f, a) => (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.5, hy - H * 0.3); g.lineTo(cx - W * 0.68, hy - H * 0.12); g.quadraticCurveTo(cx, hy - H * 0.05, cx + W * 0.68, hy - H * 0.12); g.lineTo(cx + W * 0.5, hy - H * 0.3); g.closePath(); }, shade(col, 0.88), W * 0.03);
    const p = () => { g.beginPath(); g.moveTo(cx - W * 0.5, hy - H * 0.28); g.lineTo(cx - W * 0.4, hy - H * 0.78); g.quadraticCurveTo(cx, hy - H * 0.86, cx + W * 0.4, hy - H * 0.78); g.lineTo(cx + W * 0.5, hy - H * 0.28); g.closePath(); }; shaded(p, col, f, a, [cx, hy - H * 0.86, W * 0.6, H * 0.6]); p(); ink(W * 0.032); },
  cap: (col, front = '#ffffff') => (cx, hy, W, H) => { const p = () => dome(cx, hy, W, H, 0.28, 0.98, 0.52); shaded(p, col, null, null, [cx, hy - H * 0.86, W * 0.7, H * 0.6]); p(); ink(W * 0.034);
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.1, hy - H * 0.3); g.quadraticCurveTo(cx + W * 0.5, hy - H * 0.42, cx + W * 0.8, hy - H * 0.24); g.quadraticCurveTo(cx + W * 0.4, hy - H * 0.2, cx - W * 0.1, hy - H * 0.26); g.closePath(); }, shade(col, 0.8), W * 0.026); circle(cx, hy - H * 0.82, W * 0.03, shade(col, 0.7), 1); fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.09, hy - H * 0.6, W * 0.18, H * 0.1, 3); }, front, 1.2); },
  beret: (col) => (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx - W * 0.06, hy - H * 0.52, W * 0.6, H * 0.24, -0.12, 0, TAU); }, col, W * 0.032); g.save(); g.beginPath(); g.ellipse(cx - W * 0.06, hy - H * 0.52, W * 0.6, H * 0.24, -0.12, 0, TAU); g.clip(); formShade(cx - W * 0.66, hy - H * 0.76, W * 1.2, H * 0.48, 0.8, 0); g.restore(); line([[cx - W * 0.04, hy - H * 0.76], [cx - W * 0.02, hy - H * 0.86]], W * 0.03, col); },
  earmuffs: (col) => (cx, hy, W, H) => { g.beginPath(); g.arc(cx, hy - H * 0.05, W * 0.55, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = W * 0.06; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.035; g.strokeStyle = '#c9ccd2'; g.stroke(); for (const s of [-1, 1]) { fillInk(() => { g.beginPath(); g.arc(cx + s * W * 0.5, hy + H * 0.02, W * 0.15, 0, TAU); }, col, W * 0.025); FAB.fauxfur && clipTo(() => { g.beginPath(); g.arc(cx + s * W * 0.5, hy + H * 0.02, W * 0.15, 0, TAU); }, () => FAB.fauxfur(cx + s * W * 0.5, hy - H * 0.1, W * 0.3, H * 0.3)); } },
  headscarf: (col, f, a) => (cx, hy, W, H) => { const p = () => { g.beginPath(); g.moveTo(cx - W * 0.56, hy + H * 0.1); g.bezierCurveTo(cx - W * 0.64, hy - H * 0.95, cx + W * 0.64, hy - H * 0.95, cx + W * 0.56, hy + H * 0.1); g.quadraticCurveTo(cx + W * 0.44, hy - H * 0.42, cx, hy - H * 0.36); g.quadraticCurveTo(cx - W * 0.44, hy - H * 0.42, cx - W * 0.56, hy + H * 0.1); g.closePath(); }; shaded(p, col, f, a, [cx, hy - H * 0.9, W * 0.8, H]); p(); ink(W * 0.03);
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx + s * W * 0.5, hy + H * 0.12); g.quadraticCurveTo(cx + s * W * 0.32, hy + H * 0.5, cx + s * W * 0.06, hy + H * 0.56); g.lineTo(cx + s * W * 0.1, hy + H * 0.48); g.quadraticCurveTo(cx + s * W * 0.3, hy + H * 0.4, cx + s * W * 0.44, hy + H * 0.08); g.closePath(); }, col, W * 0.014);
    fillInk(() => { g.beginPath(); g.ellipse(cx, hy + H * 0.56, W * 0.06, W * 0.045, 0, 0, TAU); }, shade(col, 0.85), W * 0.012); },
  cowboy: (col) => (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.85, hy - H * 0.42); g.quadraticCurveTo(cx - W * 0.6, hy - H * 0.22, cx, hy - H * 0.24); g.quadraticCurveTo(cx + W * 0.6, hy - H * 0.22, cx + W * 0.85, hy - H * 0.42); g.quadraticCurveTo(cx + W * 0.6, hy - H * 0.3, cx, hy - H * 0.32); g.quadraticCurveTo(cx - W * 0.6, hy - H * 0.3, cx - W * 0.85, hy - H * 0.42); g.closePath(); }, shade(col, 0.9), W * 0.03);
    const p = () => { g.beginPath(); g.moveTo(cx - W * 0.4, hy - H * 0.3); g.lineTo(cx - W * 0.36, hy - H * 0.86); g.quadraticCurveTo(cx - W * 0.18, hy - H * 0.95, cx, hy - H * 0.82); g.quadraticCurveTo(cx + W * 0.18, hy - H * 0.95, cx + W * 0.36, hy - H * 0.86); g.lineTo(cx + W * 0.4, hy - H * 0.3); g.closePath(); }; shaded(p, col, 'suede', null, [cx, hy - H * 0.95, W * 0.6, H * 0.7]); p(); ink(W * 0.032); g.fillStyle = '#3a2620'; g.fillRect(cx - W * 0.39, hy - H * 0.42, W * 0.78, H * 0.07); },
  trapper: (col, fur = '#e9dccb') => (cx, hy, W, H) => { for (const s of [-1, 1]) { const p = () => { g.beginPath(); g.roundRect(cx + s * W * 0.52 - W * 0.13, hy - H * 0.3, W * 0.26, H * 0.62, W * 0.12); }; shaded(p, fur, 'fauxfur', null, [cx + s * W * 0.52, hy - H * 0.3, W * 0.2, H * 0.62]); p(); ink(W * 0.026); }
    const p = () => dome(cx, hy, W, H, 0.22, 0.98, 0.55); shaded(p, col, 'ripstop', null, [cx, hy - H * 0.86, W * 0.7, H * 0.7]); p(); ink(W * 0.035); const b = () => { g.beginPath(); g.roundRect(cx - W * 0.58, hy - H * 0.4, W * 1.16, H * 0.18, H * 0.08); }; shaded(b, fur, 'fauxfur', null, [cx, hy - H * 0.4, W * 0.8, H * 0.2]); b(); ink(W * 0.028); },
  sunhat: (col, band = '#1b1517') => (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx, hy - H * 0.34, W * 0.95, H * 0.18, 0, 0, TAU); }, col, W * 0.03); const p = () => dome(cx, hy, W, H, 0.34, 1.0, 0.45); shaded(p, col, 'linen', null, [cx, hy - H * 0.86, W * 0.6, H * 0.6]); p(); ink(W * 0.032); g.fillStyle = band; g.fillRect(cx - W * 0.44, hy - H * 0.46, W * 0.88, H * 0.08); },
  sunnies: (col = '#1b1517') => (cx, hy, W, H) => { for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.roundRect(cx + s * W * 0.2 - W * 0.14, hy - H * 0.56, W * 0.28, H * 0.14, W * 0.06); }, col, W * 0.018); line([[cx - W * 0.06, hy - H * 0.52], [cx + W * 0.06, hy - H * 0.52]], W * 0.018); },
};
/** two hats at once (e.g. a hat over sunglasses on the head) */
export const both = (...fs) => (...a) => fs.forEach((f) => f && f(...a));

// ======================================================================================================
// glasses (drawn over the face, centred on the eyes)
// ======================================================================================================
export const GLASSES = {
  oversized: (col = '#1b1517', lens = 'rgba(30,25,35,0.85)') => (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * W * 0.19 - W * 0.16, hy - H * 0.06, W * 0.32, H * 0.27, W * 0.08); g.fillStyle = lens; g.fill(); g.lineWidth = W * 0.03; g.strokeStyle = col; g.stroke(); g.beginPath(); g.moveTo(cx + s * W * 0.19 - W * 0.09, hy - H * 0.01); g.lineTo(cx + s * W * 0.19 - W * 0.02, hy - H * 0.01); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.stroke(); } line([[cx - W * 0.04, hy], [cx + W * 0.04, hy]], W * 0.025, col); },
  cateye: (col = '#1b1517', lens = 'rgba(40,20,30,0.8)') => (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.04, hy - H * 0.02); g.lineTo(cx + s * W * 0.36, hy - H * 0.1); g.quadraticCurveTo(cx + s * W * 0.32, hy + H * 0.16, cx + s * W * 0.16, hy + H * 0.15); g.quadraticCurveTo(cx + s * W * 0.04, hy + H * 0.12, cx + s * W * 0.04, hy - H * 0.02); g.closePath(); g.fillStyle = lens; g.fill(); g.lineWidth = W * 0.026; g.strokeStyle = col; g.stroke(); } },
  round: (col = '#8a5a34') => (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * W * 0.16, hy + H * 0.06, W * 0.1, 0, TAU); g.fillStyle = 'rgba(200,230,255,0.15)'; g.fill(); g.lineWidth = W * 0.018; g.strokeStyle = col; g.stroke(); } line([[cx - W * 0.06, hy + H * 0.04], [cx + W * 0.06, hy + H * 0.04]], W * 0.014, col); },
  rect: (col = '#1b1517') => (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * W * 0.17 - W * 0.12, hy - H * 0.02, W * 0.24, H * 0.17, 4); g.fillStyle = 'rgba(200,230,255,0.12)'; g.fill(); g.lineWidth = W * 0.022; g.strokeStyle = col; g.stroke(); } line([[cx - W * 0.05, hy + H * 0.03], [cx + W * 0.05, hy + H * 0.03]], W * 0.016, col); },
};

// ======================================================================================================
// props (held in a hand: hands[-1] = left, hands[1] = right)
// ======================================================================================================
export const PROPS = {
  icedCoffee: (side = 1) => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.07, y - W * 0.2); g.lineTo(x + W * 0.07, y - W * 0.2); g.lineTo(x + W * 0.055, y + W * 0.04); g.lineTo(x - W * 0.055, y + W * 0.04); g.closePath(); }, 'rgba(240,240,250,0.9)', W * 0.012); g.fillStyle = '#a87a52'; g.fillRect(x - W * 0.058, y - W * 0.1, W * 0.116, W * 0.13); line([[x + W * 0.02, y - W * 0.2], [x + W * 0.05, y - W * 0.3]], W * 0.02, '#2f9e5a'); circle(x, y, W * 0.04, INK, 0); },
  hotCup: (side = 1, sleeve = '#a8612f') => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.07, y - W * 0.16); g.lineTo(x + W * 0.07, y - W * 0.16); g.lineTo(x + W * 0.055, y + W * 0.06); g.lineTo(x - W * 0.055, y + W * 0.06); g.closePath(); }, '#fbf8f0', W * 0.012); fillInk(() => { g.beginPath(); g.rect(x - W * 0.068, y - W * 0.08, W * 0.13, W * 0.07); }, sleeve, 1); fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.08, y - W * 0.2, W * 0.16, W * 0.05, 3); }, '#ffffff', W * 0.01); },
  phone: (side = 1, col = '#2a2a34') => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.05, y - W * 0.16, W * 0.1, W * 0.18, 4); }, col, W * 0.012); g.fillStyle = '#7ee0ff'; g.fillRect(x - W * 0.038, y - W * 0.145, W * 0.076, W * 0.14); },
  umbrella: (side = -1, col = '#e5473b') => (h, W) => { const [x, y] = h[side]; line([[x, y], [x + W * 0.02, y + W * 0.62]], W * 0.022); g.beginPath(); g.arc(x + W * 0.06, y + W * 0.62, W * 0.05, 0, Math.PI); ink(W * 0.022); fillInk(() => { g.beginPath(); g.moveTo(x, y - W * 0.08); g.quadraticCurveTo(x - W * 0.08, y + W * 0.2, x - W * 0.03, y + W * 0.5); g.lineTo(x + W * 0.05, y + W * 0.5); g.quadraticCurveTo(x + W * 0.08, y + W * 0.2, x, y - W * 0.08); g.closePath(); }, col, W * 0.016); },
  bouquet: (side = 1) => (h, W) => { const [x, y] = h[side]; for (const [dx, dy, c] of [[-0.07, -0.22, '#f4a6b8'], [0.06, -0.24, '#f6d55c'], [0, -0.3, '#e5677a'], [-0.1, -0.12, '#b7a1dc'], [0.1, -0.13, '#ffffff']]) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(x + W * dx + Math.cos(a) * W * 0.03, y + W * dy + Math.sin(a) * W * 0.03, W * 0.03, c, 1); } circle(x + W * dx, y + W * dy, W * 0.018, '#f6d55c', 0.8); } fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.12, y - W * 0.1); g.lineTo(x + W * 0.12, y - W * 0.1); g.lineTo(x + W * 0.02, y + W * 0.12); g.lineTo(x - W * 0.02, y + W * 0.12); g.closePath(); }, '#e8dcc0', W * 0.012); },
  iceCream: (side = 1) => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.06, y - W * 0.1); g.lineTo(x + W * 0.06, y - W * 0.1); g.lineTo(x, y + W * 0.06); g.closePath(); }, '#d9a96a', W * 0.012); circle(x, y - W * 0.15, W * 0.07, '#ffb3c6', W * 0.012); circle(x + W * 0.02, y - W * 0.24, W * 0.06, '#9fe0c8', W * 0.012); },
  bottle: (side = 1, col = '#9fd3f5') => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.045, y - W * 0.24, W * 0.09, W * 0.3, 8); }, col, W * 0.012); fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.035, y - W * 0.29, W * 0.07, W * 0.06, 3); }, '#2a2a34', W * 0.01); },
  camera: (side = 1) => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.13, y - W * 0.12, W * 0.26, W * 0.16, 5); }, '#2a2a34', W * 0.012); g.fillStyle = '#c9ccd2'; g.fillRect(x - W * 0.13, y - W * 0.12, W * 0.26, W * 0.05); circle(x + W * 0.02, y - W * 0.03, W * 0.055, '#4a5060', W * 0.012); circle(x + W * 0.02, y - W * 0.03, W * 0.025, '#7ee0ff', 0.8); },
  book: (side = -1, col = '#2f9e5a') => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.rect(x - W * 0.1, y - W * 0.18, W * 0.2, W * 0.26); }, col, W * 0.012); g.fillStyle = '#fbf8f0'; g.fillRect(x + W * 0.08, y - W * 0.16, W * 0.02, W * 0.22); },
  leaf: (side = 1) => (h, W) => { const [x, y] = h[side]; g.save(); g.translate(x, y - W * 0.1); g.rotate(-0.4); fillInk(() => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; g.lineTo(Math.cos(a) * W * 0.14, Math.sin(a) * W * 0.14); g.lineTo(Math.cos(a + 0.27) * W * 0.06, Math.sin(a + 0.27) * W * 0.06); } g.lineTo(0, W * 0.04); g.closePath(); }, '#d9682f', W * 0.012); line([[0, W * 0.04], [0, W * 0.12]], 2.4, '#7a4020'); g.restore(); },
  gift: (side = 1, col = '#c7323a') => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.rect(x - W * 0.12, y - W * 0.2, W * 0.24, W * 0.22); }, col, W * 0.012); g.fillStyle = '#e2b545'; g.fillRect(x - W * 0.02, y - W * 0.2, W * 0.04, W * 0.22); g.fillRect(x - W * 0.12, y - W * 0.11, W * 0.24, W * 0.04); for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.ellipse(x + s * W * 0.05, y - W * 0.23, W * 0.05, W * 0.03, s * 0.5, 0, TAU); }, '#e2b545', 1); },
  cocoa: (side = 1) => (h, W) => { const [x, y] = h[side]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.08, y - W * 0.14, W * 0.16, W * 0.16, 6); }, '#e5473b', W * 0.012); g.beginPath(); g.arc(x + W * 0.09, y - W * 0.06, W * 0.04, -1.4, 1.4); ink(W * 0.012); for (const dx of [-0.03, 0.03]) line([[x + W * dx, y - W * 0.18], [x + W * (dx + 0.015), y - W * 0.26]], 2, 'rgba(255,255,255,0.8)'); circle(x - W * 0.02, y - W * 0.15, W * 0.022, '#fbf8f0', 0.8); },
  bracelets: (side = -1, col = '#e2b545') => (h, W) => { const [x, y] = h[side]; for (let i = 0; i < 3; i++) fillInk(() => { g.beginPath(); g.ellipse(x, y - W * (0.05 + i * 0.035), W * 0.05, W * 0.018, 0, 0, TAU); }, col, 1); },
  mittens: (col = '#c7323a') => (h, W) => { for (const s of [-1, 1]) { const [x, y] = h[s]; fillInk(() => { g.beginPath(); g.ellipse(x, y, W * 0.055, W * 0.07, 0, 0, TAU); }, col, W * 0.012); fillInk(() => { g.beginPath(); g.ellipse(x - s * W * 0.04, y - W * 0.02, W * 0.022, W * 0.035, s * 0.4, 0, TAU); }, col, W * 0.01); } },
};
/** two props at once */
export const props = (...fs) => (...a) => fs.forEach((f) => f && f(...a));
/** gear carried on the back, drawn behind the body (skateboard, tennis racket, yoga mat) */
export const BACK = {
  skateboard: (col = '#e5473b') => (cx, top, tw, T, W) => { g.save(); g.translate(cx - tw * 0.46, top + T * 0.5); g.rotate(-0.22); fillInk(() => { g.beginPath(); g.roundRect(-W * 0.11, -W * 0.95, W * 0.22, W * 1.5, W * 0.11); }, col, W * 0.022); for (const y of [-0.75, 0.35]) for (const s of [-1, 1]) circle(s * W * 0.1, y * W, W * 0.045, '#f2ece0', W * 0.014); g.restore(); },
  racket: () => (cx, top, tw, T, W) => { g.save(); g.translate(cx + tw * 0.3, top + T * 0.2); g.rotate(0.4); line([[0, 0], [0, -W * 0.5]], W * 0.05, '#2a2a34'); fillInk(() => { g.beginPath(); g.ellipse(0, -W * 0.8, W * 0.2, W * 0.28, 0, 0, TAU); }, 'rgba(255,255,255,0.4)', W * 0.03); g.restore(); },
  yogamat: (col = '#9fe0c8') => (cx, top, tw, T, W) => { g.save(); g.translate(cx - tw * 0.46, top + T * 0.5); g.rotate(-0.22); fillInk(() => { g.beginPath(); g.roundRect(-W * 0.1, -W * 0.6, W * 0.2, W * 1.1, W * 0.1); }, col, W * 0.02); g.restore(); },
};
export { shade };

/** one character from parts: person({ name, role, skin, ..., outfit: {...}, hair: [style, col, extra], hat, glasses, prop, back, bag }) */
export const person = ({ outfit: of, hair, back, bag, ...rest }) => {
  const o = outfit({ ...of, bag: bag || of.bag }), h = hair ? hairdo(...hair) : {};
  const behind = back && o.behind ? both(back, o.behind) : back || o.behind;
  return { tw: 0.66, torso: 0.98, legs: 1.04, dir: 1, ...o, ...h, ...rest, behind };
};
