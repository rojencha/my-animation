// cast2d.js — the house character style ("ink-pill" cast), drawn with Canvas2D.
// Spec: style/STYLE_GUIDE.md. Every size is in head widths W, so a character scales cleanly.
//   useCtx(ctx)                      -> draw into this 2D context
//   figure(cx, soleY, W, preset)     -> one full character (preset = maya | dev | nani | leo | your own)
//   litCard(preset, opts)            -> a 600x900 canvas, the character drawn and lit for a shot (STYLE_GUIDE §8)
//   FACES / EXPRS                    -> the expression library (18 faces, see EXPRS for the order)
//   POSES                            -> named body poses (idle, walk, point, wave, cheer, shrug, think, crossed, hips, clasp)
// Presets carry: cloth, tw, torso, legs, dir, expr, pose{lean, step, tilt, arms}, texture, detail, over,
// hair, hairBack, hairOver, hat, glasses, blush, faceDy, skin (a SKINS name or a hex).

let g; export const useCtx = (c) => { g = c; };
const INK = '#1b1517', TAU = Math.PI * 2;

let seed = 3; export const reseed = (s = 3) => { seed = s; }; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const shadeHex = (h, k) => { const n = parseInt(h.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// ---------- shapes ----------
const eggPath = (cx, cy, w, h) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, x = Math.cos(a), y = Math.sin(a); const px = cx + x * (w / 2) * (1 - 0.04 * y), py = cy + y * (h / 2); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
const beanPath = (cx, top, tw, th) => {
  g.beginPath(); g.moveTo(cx - tw * 0.28, top);
  g.bezierCurveTo(cx - tw * 0.6, top + th * 0.08, cx - tw * 0.56, top + th * 0.86, cx - tw * 0.34, top + th);
  g.quadraticCurveTo(cx, top + th * 1.07, cx + tw * 0.34, top + th);
  g.bezierCurveTo(cx + tw * 0.56, top + th * 0.86, cx + tw * 0.6, top + th * 0.08, cx + tw * 0.28, top);
  g.quadraticCurveTo(cx, top - th * 0.05, cx - tw * 0.28, top); g.closePath();
};
const ink = (w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
/** rounded-form shading inside the current path: far edges darker, a lit core left of centre, occlusion at the top */
const formShade = (x0, y0, w, h, k = 1, top = 0.3) => {
  let gr = g.createLinearGradient(x0, 0, x0 + w, 0);
  gr.addColorStop(0, `rgba(20,10,30,${0.25 * k})`); gr.addColorStop(0.3, 'rgba(255,255,255,0.1)'); gr.addColorStop(0.58, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(20,10,30,${0.48 * k})`);
  g.fillStyle = gr; g.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
  gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, `rgba(20,10,30,${top * k})`); gr.addColorStop(0.18, 'rgba(0,0,0,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(20,10,30,${0.2 * k})`);
  g.fillStyle = gr; g.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
};

// ---------- fabric textures (drawn inside a clip) ----------
const ribbing = (cx, top, tw, th, col, step = 9) => {
  for (let x = -tw * 0.7; x <= tw * 0.7; x += step) {
    const bow = x * 0.25;
    g.beginPath(); g.moveTo(cx + x * 0.75, top); g.quadraticCurveTo(cx + x + bow, top + th * 0.5, cx + x * 0.8, top + th * 1.05);
    g.strokeStyle = rgba('#000000', 0.13); g.lineWidth = 2; g.stroke();
    g.beginPath(); g.moveTo(cx + x * 0.75 + 3, top); g.quadraticCurveTo(cx + x + bow + 3, top + th * 0.5, cx + x * 0.8 + 3, top + th * 1.05);
    g.strokeStyle = rgba('#ffffff', 0.09); g.lineWidth = 1.5; g.stroke();
  }
};
const cable = (cx, top, tw, th) => {
  for (let x = -tw * 0.5; x <= tw * 0.5; x += tw / 5) for (let y = top; y < top + th; y += 16) {
    g.beginPath(); g.ellipse(cx + x, y + 8, 6, 8, 0.5, 0, TAU); g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.ellipse(cx + x - 1.5, y + 6.5, 4, 5, 0.5, Math.PI, TAU); g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1.5; g.stroke();
  }
};
const quilt = (cx, top, tw, th) => {
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2;
  for (let d = -th; d < tw + th; d += 22) { g.beginPath(); g.moveTo(cx - tw / 2 + d, top); g.lineTo(cx - tw / 2 + d - th, top + th); g.stroke(); g.beginPath(); g.moveTo(cx - tw / 2 + d - th, top); g.lineTo(cx - tw / 2 + d, top + th); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.1)';
  for (let x = -tw; x < tw; x += 22) for (let y = 0; y < th; y += 22) { g.beginPath(); g.arc(cx + x + 11, top + y + 11, 6, 0, TAU); g.fill(); }
};
const stripes = (cx, top, tw, th, col2, n = 6) => {
  for (let i = 0; i < n; i++) { const y = top + (i + 0.5) * th / n; g.beginPath(); g.moveTo(cx - tw, y - 6); g.quadraticCurveTo(cx, y + 12, cx + tw, y - 6); g.lineTo(cx + tw, y + 8); g.quadraticCurveTo(cx, y + 26, cx - tw, y + 8); g.closePath(); g.fillStyle = col2; g.fill(); }
};
const tweed = (x0, y0, w, h, a, b) => { for (let i = 0; i < w * h / 18; i++) { g.fillStyle = rnd() < 0.5 ? a : b; g.fillRect(x0 + rnd() * w, y0 + rnd() * h, 3, 1.6); } };
const stitch = (pts, col = 'rgba(255,255,255,0.45)') => { g.save(); g.setLineDash([5, 5]); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = 2; g.stroke(); g.restore(); };

// ---------- face ----------
/** a tapered wedge brow, thick at the inner end. s: -1 left / +1 right of the face, raise: + lifts the inner end */
const brow = (x, y, s, w, raise, thick) => {
  const L = w * 0.23, xi = x - s * L * 0.5, xo = x + s * L * 0.5, yi = y - raise * L * 0.55, yo = y + raise * L * 0.15 - L * 0.06;
  const dx = xo - xi, dy = yo - yi, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, sgn = ny < 0 ? 1 : -1;
  const up = (px, py, k) => [px + nx * sgn * k, py + ny * sgn * k];
  const mx = (xi + xo) / 2, my = (yi + yo) / 2;
  g.beginPath(); g.moveTo(...up(xi, yi, thick * 0.55)); g.quadraticCurveTo(...up(mx, my, thick * 0.75), ...up(xo, yo, thick * 0.12));
  g.quadraticCurveTo(...up(xo + (xo - xi) * 0.06, yo, 0), ...up(xo, yo, -thick * 0.12)); g.quadraticCurveTo(...up(mx, my, -thick * 0.2), ...up(xi, yi, -thick * 0.5)); g.closePath();
  g.fillStyle = INK; g.fill();
};
const FACES = {
  neutral: { eye: 'dot', brow: [0.05, 0], mouth: 'smile' },
  cool: { eye: 'half', brow: [0.0, -0.1], mouth: 'smile' },
  smug: { eye: 'half', brow: [-0.15, 0.25], mouth: 'smirk', blush: 0 },
  shock: { eye: 'shock', brow: [0.35, 0.35], mouth: 'teeth', sweat: 1 },
  angry: { eye: 'half', brow: [-0.45, -0.45], mouth: 'frown' },
  sad: { eye: 'dot', brow: [0.4, 0.4], mouth: 'wobble', sad: 1 },
  laugh: { eye: 'happy', brow: [0.15, 0.15], mouth: 'grin', blush: 1 },
  sleep: { eye: 'closed', brow: [0.08, 0.08], mouth: 'smile' },
  tired: { eye: 'tired', brow: [0.3, 0.3], mouth: 'wobble' },
  // the expanded set (model sheets): same eyes / brows / mouth parts, new combinations and a few new parts
  surprised: { eye: 'shock', brow: [0.4, 0.4], mouth: 'o' },
  cry: { eye: 'closed', brow: [0.5, 0.5], mouth: 'frown', tears: 1 },
  think: { eye: 'look', brow: [0.3, -0.12], mouth: 'flat' },
  embarrassed: { eye: 'dot', brow: [0.3, 0.3], mouth: 'squiggle', blush: 1, sweat: 1 },
  worried: { eye: 'dot', brow: [0.48, 0.48], mouth: 'flat', sweat: 1 },
  determined: { eye: 'dot', brow: [-0.32, -0.32], mouth: 'flat' },
  wink: { eye: 'wink', brow: [0.1, 0.25], mouth: 'grin', blush: 1 },
  love: { eye: 'heart', brow: [0.2, 0.2], mouth: 'smile', blush: 1 },
  disgust: { eye: 'half', brow: [0.25, -0.35], mouth: 'squiggle' },
};
/** the expression names in sheet order */
export const EXPRS = Object.keys(FACES);
/** named body poses: { lean, step, tilt, arms: [[side, elbow, hand]] } in head widths from each shoulder (y down) */
export const POSES = {
  idle: { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] },
  walk: { lean: 6, step: 0.24, tilt: 2, arms: [[-1, [-0.04, 0.26], [0.12, 0.46]], [1, [0.16, 0.24], [0.26, 0.42]]] },
  point: { lean: -4, step: 0.1, tilt: -6, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.28, 0.02], [0.56, -0.08]]] },
  wave: { lean: 0, step: 0.06, tilt: 6, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.26, -0.02], [0.3, -0.32]]] },
  cheer: { lean: 0, step: 0.12, tilt: 0, arms: [[-1, [-0.24, -0.06], [-0.3, -0.38]], [1, [0.24, -0.06], [0.3, -0.38]]] },
  shrug: { lean: 0, step: 0.04, tilt: 9, arms: [[-1, [-0.26, 0.12], [-0.38, 0.0]], [1, [0.26, 0.12], [0.38, 0.0]]] },
  think: { lean: 2, step: 0.05, tilt: 7, arms: [[-1, [-0.04, 0.3], [0.26, 0.34]], [1, [0.08, 0.3], [-0.22, -0.08]]] },
  crossed: { lean: -2, step: 0.04, tilt: -4, arms: [[-1, [-0.04, 0.26], [0.3, 0.3]], [1, [0.04, 0.3], [-0.3, 0.26]]] },
  hips: { lean: -3, step: 0.12, tilt: -5, arms: [[-1, [-0.3, 0.2], [-0.06, 0.48]], [1, [0.3, 0.2], [0.06, 0.48]]] },
  clasp: { lean: 3, step: 0.05, tilt: 6, arms: [[-1, [-0.12, 0.28], [0.2, 0.44]], [1, [0.12, 0.28], [-0.2, 0.44]]] },
};
const heartAt = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.1, y + s * 0.2, x - s * 0.55, y + s * 0.05, x - s * 0.5, y - s * 0.22); g.bezierCurveTo(x - s * 0.45, y - s * 0.5, x - s * 0.08, y - s * 0.52, x, y - s * 0.22); g.bezierCurveTo(x + s * 0.08, y - s * 0.52, x + s * 0.45, y - s * 0.5, x + s * 0.5, y - s * 0.22); g.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.1, y + s * 0.2, x, y + s * 0.35); g.closePath(); };
const face = (cx, cy, w, h, expr, opt = {}) => {
  const F = opt.blink ? { ...FACES[expr], eye: 'closed' } : FACES[expr], ex = w * 0.15, ey = cy + h * 0.05, er = w * 0.062;
  if (F.blush ?? opt.blush) for (const s of [-1, 1]) { const gr = g.createRadialGradient(cx + s * w * 0.27, ey + h * 0.16, 2, cx + s * w * 0.27, ey + h * 0.16, w * 0.11); gr.addColorStop(0, `rgba(${lum(skinHex(opt.skin)) < 0.55 ? '200,70,80,0.38' : '255,120,140,0.45'})`); gr.addColorStop(1, 'rgba(255,120,140,0)'); g.fillStyle = gr; g.fillRect(cx - w, cy - h, 2 * w, 2 * h); }
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (F.eye === 'dot') { g.beginPath(); g.ellipse(x, ey + (F.sad ? h * 0.02 : 0), er * 0.9, er * 1.2, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - er * 0.3, ey - er * 0.45, er * 0.28, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
    if (F.eye === 'half') { g.save(); g.beginPath(); g.rect(x - er * 2, ey - er * 0.15 + (expr === 'angry' ? 0 : 0), er * 4, er * 3); g.clip(); g.beginPath(); g.ellipse(x, ey, er * 1.25, er * 1.05, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.restore(); g.beginPath(); g.moveTo(x - er * 1.4, ey - er * 0.15); g.lineTo(x + er * 1.4, ey - er * 0.15 + (expr === 'angry' ? -s * er * 0.5 : 0)); ink(w * 0.03); }
    if (F.eye === 'shock') { g.beginPath(); g.arc(x, ey, er * 1.6, 0, TAU); g.fillStyle = '#fff'; g.fill(); ink(w * 0.022); g.beginPath(); g.arc(x, ey, er * 0.42, 0, TAU); g.fillStyle = INK; g.fill(); }
    if (F.eye === 'closed') { g.beginPath(); g.arc(x, ey - er * 0.5, er * 1.05, Math.PI * 0.15, Math.PI * 0.85); ink(w * 0.03); }
    if (F.eye === 'tired') { g.save(); g.beginPath(); g.rect(x - er * 2, ey + er * 0.25, er * 4, er * 3); g.clip(); g.beginPath(); g.ellipse(x, ey, er * 1.2, er * 1.0, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.restore(); g.beginPath(); g.moveTo(x - er * 1.4, ey + er * 0.25); g.lineTo(x + er * 1.4, ey + er * 0.25); ink(w * 0.03);
      for (const k of [1.6, 2.3]) { g.beginPath(); g.arc(x, ey + er * (k - 1.2), er * 1.2, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = w * 0.014; g.strokeStyle = 'rgba(90,60,90,0.55)'; g.stroke(); } }
    if (F.eye === 'look') { g.beginPath(); g.ellipse(x + er * 0.45, ey - er * 0.45, er * 0.85, er * 1.1, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + er * 0.2, ey - er * 0.85, er * 0.26, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
    if (F.eye === 'wink') { if (s < 0) { g.beginPath(); g.arc(x, ey + er * 0.6, er * 1.05, Math.PI * 1.1, Math.PI * 1.9); ink(w * 0.035); } else { g.beginPath(); g.ellipse(x, ey, er * 0.9, er * 1.2, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - er * 0.3, ey - er * 0.45, er * 0.28, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }
    if (F.eye === 'heart') { heartAt(x, ey, er * 3.2); g.fillStyle = '#e5473b'; g.fill(); ink(w * 0.016); g.beginPath(); g.arc(x - er * 0.55, ey - er * 0.5, er * 0.3, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); }
    if (F.tears) { g.beginPath(); g.moveTo(x - er * 0.2, ey + er * 0.4); g.quadraticCurveTo(x - er * 1.0, ey + h * 0.2, x - er * 0.5, ey + h * 0.32); g.quadraticCurveTo(x + er * 0.4, ey + h * 0.2, x + er * 0.3, ey + er * 0.4); g.closePath(); g.fillStyle = '#9fd3f5'; g.fill(); g.lineWidth = w * 0.012; g.strokeStyle = INK; g.stroke(); }
    if (F.eye === 'happy') { g.beginPath(); g.arc(x, ey + er * 0.6, er * 1.05, Math.PI * 1.1, Math.PI * 1.9); ink(w * 0.035); }
    const [r0, r1] = F.brow, ang = s < 0 ? r0 : r1;
    brow(x, ey - h * 0.21 + (F.eye === 'shock' ? -h * 0.05 : 0), s, w, ang, w * 0.075);
  }
  const my = cy + h * 0.27, mw = w * 0.12;
  g.beginPath();
  if (F.mouth === 'smile') { g.moveTo(cx - mw * 0.6, my); g.quadraticCurveTo(cx, my + h * 0.06, cx + mw * 0.6, my); ink(w * 0.025); }
  if (F.mouth === 'smirk') { g.moveTo(cx - mw * 0.5, my + h * 0.01); g.quadraticCurveTo(cx + mw * 0.2, my + h * 0.04, cx + mw * 0.7, my - h * 0.03); ink(w * 0.025); }
  if (F.mouth === 'frown') { g.moveTo(cx - mw * 0.5, my + h * 0.03); g.quadraticCurveTo(cx, my - h * 0.02, cx + mw * 0.5, my + h * 0.03); ink(w * 0.028); }
  if (F.mouth === 'wobble') { g.moveTo(cx - mw * 0.5, my + h * 0.03); g.bezierCurveTo(cx - mw * 0.2, my - h * 0.02, cx + mw * 0.1, my + h * 0.04, cx + mw * 0.5, my); ink(w * 0.025); }
  if (F.mouth === 'o') { g.ellipse(cx, my + h * 0.04, mw * 0.32, h * 0.06, 0, 0, TAU); g.fillStyle = '#4a1620'; g.fill(); ink(w * 0.022); }
  if (F.mouth === 'flat') { g.moveTo(cx - mw * 0.5, my + h * 0.02); g.lineTo(cx + mw * 0.5, my + h * 0.015); ink(w * 0.025); }
  if (F.mouth === 'squiggle') { g.moveTo(cx - mw * 0.6, my + h * 0.02); for (let i = 1; i <= 4; i++) g.lineTo(cx - mw * 0.6 + i * mw * 0.3, my + h * (i % 2 ? -0.005 : 0.035)); ink(w * 0.022); }
  if (F.mouth === 'grin' || F.mouth === 'teeth') {
    const open = F.mouth === 'grin';
    g.moveTo(cx - mw, my - h * 0.01); g.quadraticCurveTo(cx, my + (open ? h * 0.01 : -h * 0.01), cx + mw, my - h * 0.01); g.quadraticCurveTo(cx + mw * 0.8, my + h * (open ? 0.13 : 0.08), cx, my + h * (open ? 0.14 : 0.08)); g.quadraticCurveTo(cx - mw * 0.8, my + h * (open ? 0.13 : 0.08), cx - mw, my - h * 0.01); g.closePath();
    g.fillStyle = '#4a1620'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(cx - mw, my - h * 0.03, 2 * mw, h * (open ? 0.045 : 0.035));
    if (!open) { g.fillRect(cx - mw, my + h * 0.05, 2 * mw, h * 0.04); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * mw * 0.35, my - h * 0.03); g.lineTo(cx + i * mw * 0.35, my + h * 0.1); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } }
    else { g.fillStyle = '#e86e78'; g.beginPath(); g.ellipse(cx, my + h * 0.13, mw * 0.6, h * 0.05, 0, 0, TAU); g.fill(); }
    g.restore(); g.beginPath(); g.moveTo(cx - mw, my - h * 0.01); g.quadraticCurveTo(cx, my + (open ? h * 0.01 : -h * 0.01), cx + mw, my - h * 0.01); g.quadraticCurveTo(cx + mw * 0.8, my + h * (open ? 0.13 : 0.08), cx, my + h * (open ? 0.14 : 0.08)); g.quadraticCurveTo(cx - mw * 0.8, my + h * (open ? 0.13 : 0.08), cx - mw, my - h * 0.01); ink(w * 0.025);
  }
  if (F.sweat) { const x = cx + w * 0.36, y = cy - h * 0.18; g.beginPath(); g.moveTo(x, y - 16); g.quadraticCurveTo(x + 11, y + 2, x, y + 8); g.quadraticCurveTo(x - 11, y + 2, x, y - 16); g.fillStyle = '#bfe6ff'; g.fill(); ink(w * 0.018); g.beginPath(); g.arc(x - 2, y + 1, 2.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
};

// ---------- head with shading ----------
const SKIN = '#f6f2ec';
/** skin tones: the house near-white plus five gentle variants. Only the fill changes; the face, ink and construction never do. */
const SKINS = { porcelain: '#f6f2ec', light: '#f4e2cf', warm: '#ecc9a6', tan: '#d8a77c', brown: '#b07a52', deep: '#7a4d33' };
const skinHex = (k) => SKINS[k] || (typeof k === 'string' && k.startsWith('#') ? k : SKIN);
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const headFill = (cx, cy, w, h, skin) => {
  const col = skinHex(skin), L = lum(col), hi = 0.25 + 0.45 * Math.max(0, (L - 0.3) / 0.65);   // a softer highlight on deeper tones
  eggPath(cx, cy, w, h); g.fillStyle = col; g.fill();
  g.save(); eggPath(cx, cy, w, h); g.clip();
  const gr = g.createRadialGradient(cx - w * 0.18, cy - h * 0.22, w * 0.1, cx - w * 0.05, cy - h * 0.05, w * 0.68);
  gr.addColorStop(0, `rgba(255,255,255,${hi.toFixed(2)})`); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(120,100,120,0.18)'); gr.addColorStop(1, 'rgba(100,80,105,0.42)');
  g.fillStyle = gr; g.fillRect(cx - w, cy - h, 2 * w, 2 * h); g.restore();
};

// ---------- hair / hats (each: back(), front() drawn inside the head clip) ----------
const glossHair = (cx, cy, w, h, col, clipHead = true) => {   // strands + a gloss band, inside the current path
  g.fillStyle = col; g.fill(); g.save(); g.clip();
  const gr = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 3); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(cx - w, cy - h, 2 * w, 2 * h);
  for (let i = 0; i < 26; i++) { const x = cx + (rnd() - 0.5) * w * 1.1; g.beginPath(); g.moveTo(x, cy - h * 0.55); g.quadraticCurveTo(x + (x - cx) * 0.3, cy - h * 0.1, x + (x - cx) * 0.45, cy + h * 0.5); g.strokeStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`; g.lineWidth = 1.5 + rnd() * 2.5; g.stroke(); }
  g.beginPath(); g.ellipse(cx - w * 0.1, cy - h * 0.3, w * 0.3, h * 0.07, -0.25, Math.PI * 1.05, Math.PI * 1.85); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = h * 0.05; g.stroke();
  g.restore();
};

// ---------- a body (proportions measured on the reference, in head widths W) ----------
// head h/w .84, overlaps the torso by .12W; torso a capsule .66W wide, .95W tall; legs 1.05W; limbs .036W; hands .04W blobs
const capsule = (cx, top, tw, T) => { g.beginPath(); g.roundRect(cx - tw / 2, top, tw, T, [tw * 0.42, tw * 0.42, tw * 0.5, tw * 0.5]); };
const HEAD_HW = 0.84;
/** a lower garment hanging from the waist: { col, len (W below the torso bottom), flare (W), pleats, hem, texture(x0,y0,w,h) } */
const skirtDraw = (cx, top, tw, T, W, k) => {
  const y0 = top + T * 0.62, y1 = top + T + (k.len ?? 0.45) * W, half0 = tw * 0.47, half1 = tw * 0.5 + (k.flare ?? 0.1) * W;
  const path = () => { g.beginPath(); g.moveTo(cx - half0, y0); g.lineTo(cx + half0, y0); g.lineTo(cx + half1, y1 - W * 0.03); g.quadraticCurveTo(cx + half1, y1, cx + half1 - W * 0.04, y1); g.lineTo(cx - half1 + W * 0.04, y1); g.quadraticCurveTo(cx - half1, y1, cx - half1, y1 - W * 0.03); g.closePath(); };
  path(); g.fillStyle = k.col; g.fill(); g.save(); path(); g.clip();
  k.texture && k.texture(cx - half1, y0, half1 * 2, y1 - y0);
  for (let i = 1; i < (k.pleats ?? 0); i++) { const u = i / (k.pleats); const xa = cx - half0 + 2 * half0 * u, xb = cx - half1 + 2 * half1 * u; g.beginPath(); g.moveTo(xa, y0); g.lineTo(xb, y1); g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(xa + 3, y0); g.lineTo(xb + 3, y1); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.stroke(); }
  if (k.hem) { g.fillStyle = k.hem; g.fillRect(cx - half1, y1 - W * 0.06, half1 * 2, W * 0.06); }
  formShade(cx - half1, y0, half1 * 2, y1 - y0, 1.1, 0.25); g.restore();
  outlineHeavy(path, W, 0.03);
};
const limb = (pts, W, w = 0.036) => { g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else pts.slice(1).forEach((q) => g.lineTo(...q)); ink(W * w); };
const outlineHeavy = (pathFn, W, k = 0.034) => { pathFn(); ink(W * k); g.save(); g.translate(W * 0.008, W * 0.012); pathFn(); ink(W * k * 0.8); g.restore(); };
const figure = (cx, y0, W, o) => {
  const H = W * HEAD_HW, T = W * (o.torso ?? 0.95), L = W * (o.legs ?? 1.05), tw = W * (o.tw ?? 0.66), dir = o.dir ?? 1;
  const P = o.pose || {}, lean = ((P.lean ?? 3) * Math.PI) / 180;
  // o.sit = hip height above the soles in head widths (0.85 W = a sofa seat for an adult): seated on a chair or sofa, knees out, shins down to the floor
  const top = o.sit ? y0 - o.sit * W - T * 0.86 : y0 - L - T + W * 0.1, hipY = top + T * 0.86;
  // ground shadow
  if (!o.noGround) g.save(), g.filter = 'blur(6px)', g.beginPath(), g.ellipse(cx + W * 0.12, y0 + 3, W * 0.5, W * 0.08, 0, 0, TAU), g.fillStyle = 'rgba(40,25,30,0.3)', g.fill(), g.restore();
  // legs: thin sticks, one knee softly bent, hooked feet pointing the same way
  const st = P.step ?? 0.08;
  if (o.sit) for (const s of [-1, 1]) {   // seated, seen from the front: thighs come toward us (short, angled out), shins straight down
    const hip = [cx + s * tw * 0.2, hipY], knee = [cx + s * tw * (0.64 + (s > 0 ? st : 0) * 0.6), hipY + W * 0.2], foot = [knee[0] - s * tw * 0.06 + (s > 0 ? st * W * 0.3 : 0), y0 - 3];
    limb([hip, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2 + W * 0.01], knee], W); limb([knee, foot], W);
    g.beginPath(); g.arc(...knee, W * 0.022, 0, TAU); g.fillStyle = INK; g.fill();
    limb([foot, [foot[0] + dir * W * 0.1, foot[1] + 1]], W, 0.04);
  }
  else for (const s of [-1, 1]) {
    const hip = [cx + s * tw * 0.2, hipY], foot = [cx + s * W * 0.15 + (s > 0 ? st : -st * 0.3) * W, y0 - 3];
    const knee = [(hip[0] + foot[0]) / 2 + (s > 0 ? st * 0.9 : -0.02) * W * dir, (hip[1] + foot[1]) / 2];
    limb([hip, knee, foot], W); limb([foot, [foot[0] + dir * W * 0.1, foot[1] + 1]], W, 0.04);
  }
  // the upper body leans a little from the hips
  g.save(); g.translate(cx, hipY); g.rotate(lean * dir); g.translate(-cx, -hipY);
  o.behind && o.behind(cx, top, tw, T, W);
  if (o.skirt) skirtDraw(cx, top, tw, T, W, o.skirt);
  capsule(cx, top, tw, T); g.fillStyle = o.cloth; g.fill();
  g.save(); capsule(cx, top, tw, T); g.clip();
  o.texture && o.texture(cx, top, tw, T);
  o.detail && o.detail(cx, top, tw, T, W);
  formShade(cx - tw / 2, top, tw, T, 1.1, 0);
  // the head's cast shadow on the chest
  g.filter = 'blur(5px)'; g.beginPath(); g.ellipse(cx + W * 0.05, top + W * 0.13, W * 0.42, W * 0.09, 0, 0, TAU); g.fillStyle = 'rgba(25,12,30,0.38)'; g.fill(); g.filter = 'none';
  g.restore(); outlineHeavy(() => capsule(cx, top, tw, T), W, 0.032);
  o.over && o.over(cx, top, tw, T, W);
  // arms from the shoulders, round ink hands
  const arms = P.arms || [[-1, [-0.1, 0.32], [-0.14, 0.62]], [1, [0.12, 0.3], [0.16, 0.6]]];
  const hands = {};
  o.propBack && o.propBack(cx, top, tw, T, W);
  for (const [s, e, h] of arms) { const sh = [cx + s * tw * 0.46, top + T * 0.24], el = [sh[0] + e[0] * W, sh[1] + e[1] * W], ha = [sh[0] + h[0] * W, sh[1] + h[1] * W]; hands[s] = ha; limb([sh, el, ha], W, 0.032); g.beginPath(); g.arc(...ha, W * 0.042, 0, TAU); g.fillStyle = INK; g.fill(); }
  o.prop && o.prop(hands, W, cx, top, tw, T);
  // head, tucked over the torso top, a slight tilt
  const hy = top + W * 0.12 - H / 2;
  g.save(); g.translate(cx, hy); g.rotate((P.tilt ?? -3) * Math.PI / 180 * dir); g.translate(-cx, -hy);
  o.hairBack && o.hairBack(cx, hy, W, H);
  headFill(cx, hy, W, H, o.skin);
  if (o.hair) { g.save(); eggPath(cx, hy, W, H); g.clip(); o.hair(cx, hy, W, H); g.restore(); }
  outlineHeavy(() => eggPath(cx, hy, W, H), W, 0.034);
  o.hairOver && o.hairOver(cx, hy, W, H);
  face(cx + dir * W * 0.03, hy + (o.faceDy || 0) * H, W, H, o.expr || 'neutral', o);
  o.hat && o.hat(cx, hy, W, H);
  o.glasses && o.glasses(cx + dir * W * 0.03, hy, W, H);
  g.restore(); g.restore();
};

// ---------- the cast (original) ----------
const MAYA_HAIR = '#2d1d17';
const maya = { skin: 'warm',
  cloth: '#3fae9e', tw: 0.66, torso: 1.0, legs: 1.05, expr: 'cool', pose: { lean: 5, step: 0.16, arms: [[-1, [-0.12, 0.3], [-0.2, 0.58]], [1, [0.1, 0.34], [0.03, 0.56]]] }, shoe: '#f4f1ea', blush: 1,
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 11),
  behind: (cx, top, tw, T, W) => { g.beginPath(); g.ellipse(cx, top + 4, tw * 0.42, T * 0.13, 0, 0, TAU); g.fillStyle = '#2b8577'; g.fill(); ink(W * 0.035); },
  detail: (cx, top, tw, T, W) => {
    // kangaroo pocket
    g.beginPath(); g.moveTo(cx - tw * 0.3, top + T * 0.62); g.lineTo(cx + tw * 0.3, top + T * 0.62); g.lineTo(cx + tw * 0.38, top + T * 0.92); g.lineTo(cx - tw * 0.38, top + T * 0.92); g.closePath(); g.fillStyle = '#35978a'; g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3; g.stroke();
    stitch([[cx - tw * 0.27, top + T * 0.65], [cx + tw * 0.27, top + T * 0.65]]);
    // ribbed hem band
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(cx - tw, top + T * 0.95, 2 * tw, T * 0.2);
    for (let x = -tw; x < tw; x += 6) { g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(cx + x, top + T * 0.95, 2, T * 0.2); }
  },
  over: (cx, top, tw, T, W) => {
    g.save(); capsule(cx, top, tw, T); g.clip();
    g.beginPath(); g.moveTo(cx - tw * 0.6, top + T * 0.2); g.lineTo(cx + tw * 0.6, top + T * 0.78); g.strokeStyle = INK; g.lineWidth = W * 0.085; g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = W * 0.06; g.stroke();
    g.beginPath(); g.moveTo(cx - tw * 0.6, top + T * 0.2 - W * 0.015); g.lineTo(cx + tw * 0.6, top + T * 0.78 - W * 0.015); g.strokeStyle = 'rgba(255,230,200,0.35)'; g.lineWidth = 2; g.stroke();
    stitch([[cx - tw * 0.6, top + T * 0.2 + W * 0.018], [cx + tw * 0.6, top + T * 0.78 + W * 0.018]], 'rgba(255,230,200,0.5)');
    g.save(); g.translate(cx - tw * 0.18, top + T * 0.4); g.rotate(0.45); g.beginPath(); g.roundRect(-W * 0.045, -W * 0.04, W * 0.09, W * 0.08, 3); g.fillStyle = '#e0b85a'; g.fill(); ink(2.5); g.restore(); g.restore();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.08, top + T * 0.05); g.quadraticCurveTo(cx + s * W * 0.1, top + T * 0.25, cx + s * W * 0.09, top + T * 0.42); g.strokeStyle = '#f4f1ea'; g.lineWidth = W * 0.022; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.roundRect(cx + s * W * 0.09 - 4, top + T * 0.42, 8, 13, 3); g.fillStyle = '#c9c2b4'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  },
  hairBack: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.56, hy + H * 0.28); g.bezierCurveTo(cx - W * 0.7, hy - H * 0.75, cx + W * 0.7, hy - H * 0.75, cx + W * 0.56, hy + H * 0.28); g.quadraticCurveTo(cx + W * 0.52, hy + H * 0.36, cx + W * 0.44, hy + H * 0.3); g.lineTo(cx - W * 0.44, hy + H * 0.3); g.quadraticCurveTo(cx - W * 0.52, hy + H * 0.36, cx - W * 0.56, hy + H * 0.28); g.closePath(); glossHair(cx, hy, W, H, MAYA_HAIR); g.beginPath(); g.moveTo(cx - W * 0.56, hy + H * 0.28); g.bezierCurveTo(cx - W * 0.7, hy - H * 0.75, cx + W * 0.7, hy - H * 0.75, cx + W * 0.56, hy + H * 0.28); g.quadraticCurveTo(cx + W * 0.52, hy + H * 0.36, cx + W * 0.44, hy + H * 0.3); g.lineTo(cx - W * 0.44, hy + H * 0.3); g.quadraticCurveTo(cx - W * 0.52, hy + H * 0.36, cx - W * 0.56, hy + H * 0.28); ink(W * 0.04); },
  hair: (cx, hy, W, H) => {   // a side-swept fringe over the forehead
    g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.1); g.lineTo(cx - W * 0.6, hy - H * 0.6); g.lineTo(cx + W * 0.6, hy - H * 0.6); g.lineTo(cx + W * 0.6, hy + H * 0.25);
    g.quadraticCurveTo(cx + W * 0.44, hy - H * 0.1, cx + W * 0.36, hy - H * 0.27); g.quadraticCurveTo(cx + W * 0.1, hy - H * 0.25, cx - W * 0.2, hy - H * 0.42); g.quadraticCurveTo(cx - W * 0.38, hy - H * 0.3, cx - W * 0.46, hy - H * 0.02); g.closePath();
    glossHair(cx, hy, W, H, MAYA_HAIR);
    g.beginPath(); g.moveTo(cx + W * 0.6, hy + H * 0.25); g.quadraticCurveTo(cx + W * 0.44, hy - H * 0.1, cx + W * 0.36, hy - H * 0.27); g.quadraticCurveTo(cx + W * 0.1, hy - H * 0.25, cx - W * 0.2, hy - H * 0.42); g.quadraticCurveTo(cx - W * 0.38, hy - H * 0.3, cx - W * 0.46, hy - H * 0.02); ink(W * 0.035);
  },
  hat: (cx, hy, W, H) => { g.save(); g.translate(cx + W * 0.25, hy - H * 0.33); g.rotate(-0.5); g.beginPath(); g.roundRect(-W * 0.12, -W * 0.03, W * 0.24, W * 0.06, W * 0.03); const gr = g.createLinearGradient(0, -W * 0.03, 0, W * 0.03); gr.addColorStop(0, '#ffd56a'); gr.addColorStop(1, '#d9952a'); g.fillStyle = gr; g.fill(); ink(W * 0.022); g.beginPath(); g.moveTo(-W * 0.08, -W * 0.012); g.lineTo(W * 0.07, -W * 0.012); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.stroke(); g.restore(); },
};
const dev = { skin: 'brown',
  cloth: '#9a6440', tw: 0.72, torso: 1.05, legs: 1.05, pose: { lean: -3, step: 0.04, tilt: 4, arms: [[-1, [-0.14, 0.26], [-0.04, 0.5]], [1, [0.14, 0.26], [0.04, 0.5]]] }, shoe: '#4a2f22',
  texture: (cx, top, tw, T) => cable(cx, top, tw, T),
  detail: (cx, top, tw, T, W) => {
    g.beginPath(); g.moveTo(cx - tw * 0.16, top - 4); g.lineTo(cx, top + T * 0.42); g.lineTo(cx + tw * 0.16, top - 4); g.closePath(); g.fillStyle = '#eef0f2'; g.fill();
    g.beginPath(); g.moveTo(cx - tw * 0.06, top); g.lineTo(cx, top + T * 0.18); g.lineTo(cx + tw * 0.06, top); g.fillStyle = '#c0353a'; g.fill();   // a tie knot peeking
    g.beginPath(); g.moveTo(cx - tw * 0.16, top - 4); g.lineTo(cx, top + T * 0.42); g.lineTo(cx + tw * 0.16, top - 4); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(cx, top + T * 0.42); g.lineTo(cx, top + T * 1.1); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 3; i++) { const y = top + T * (0.52 + i * 0.15); g.beginPath(); g.arc(cx + 9, y, 6, 0, TAU); g.fillStyle = '#e9d6a8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(cx + 7.5, y - 1.5, 2, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
    for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * tw * 0.3 - tw * 0.13, top + T * 0.62, tw * 0.26, T * 0.2, 6); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fill(); stitch([[cx + s * tw * 0.3 - tw * 0.11, top + T * 0.65], [cx + s * tw * 0.3 + tw * 0.11, top + T * 0.65]], 'rgba(255,240,220,0.5)'); }
  },
  hat: (cx, hy, W, H) => {   // a tweed flat cap
    g.beginPath(); g.moveTo(cx - W * 0.53, hy - H * 0.22); g.bezierCurveTo(cx - W * 0.55, hy - H * 0.8, cx + W * 0.45, hy - H * 0.78, cx + W * 0.58, hy - H * 0.3); g.quadraticCurveTo(cx + W * 0.8, hy - H * 0.28, cx + W * 0.72, hy - H * 0.17); g.quadraticCurveTo(cx + W * 0.2, hy - H * 0.2, cx - W * 0.53, hy - H * 0.22); g.closePath();
    g.fillStyle = '#6f6a5e'; g.fill(); g.save(); g.clip(); tweed(cx - W * 0.6, hy - H * 0.8, W * 1.4, H * 0.75, 'rgba(255,255,255,0.2)', 'rgba(0,0,0,0.22)'); formShade(cx - W * 0.6, hy - H * 0.8, W * 1.4, H * 0.7, 0.8, 0); g.restore();
    g.beginPath(); g.moveTo(cx - W * 0.53, hy - H * 0.22); g.bezierCurveTo(cx - W * 0.55, hy - H * 0.8, cx + W * 0.45, hy - H * 0.78, cx + W * 0.58, hy - H * 0.3); g.quadraticCurveTo(cx + W * 0.8, hy - H * 0.28, cx + W * 0.72, hy - H * 0.17); g.quadraticCurveTo(cx + W * 0.2, hy - H * 0.2, cx - W * 0.53, hy - H * 0.22); ink(W * 0.04);
    g.beginPath(); g.moveTo(cx - W * 0.1, hy - H * 0.23); g.quadraticCurveTo(cx + W * 0.3, hy - H * 0.38, cx + W * 0.58, hy - H * 0.3); g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3; g.stroke();
    // moustache
    const my = hy + H * 0.17; g.beginPath(); g.moveTo(cx, my - 4); g.bezierCurveTo(cx - W * 0.1, my - 10, cx - W * 0.2, my - 2, cx - W * 0.2, my + 8); g.quadraticCurveTo(cx - W * 0.1, my + 4, cx, my + 6); g.quadraticCurveTo(cx + W * 0.1, my + 4, cx + W * 0.2, my + 8); g.bezierCurveTo(cx + W * 0.2, my - 2, cx + W * 0.1, my - 10, cx, my - 4); g.fillStyle = '#5a3a26'; g.fill(); ink(W * 0.022);
  },
  expr: 'smug',
};
const nani = { skin: 'porcelain',
  cloth: '#7d55a6', tw: 0.72, torso: 1.12, legs: 0.92, pose: { lean: 2, step: 0.03, arms: [[-1, [-0.16, 0.18], [-0.3, 0.02]], [1, [0.12, 0.3], [0.18, 0.58]]] }, shoe: '#3a2a3a', blush: 1,
  texture: (cx, top, tw, T) => { quilt(cx, top, tw, T); g.fillStyle = '#e8b04a'; g.fillRect(cx - tw, top + T * 0.66, 2 * tw, T * 0.09); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - tw, top + T * 0.75, 2 * tw, 3); },
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.5, top + T * 0.15); g.quadraticCurveTo(cx, top + T * 0.55, cx + tw * 0.5, top + T * 0.15); g.lineTo(cx + tw * 0.5, top - 5); g.lineTo(cx - tw * 0.5, top - 5); g.closePath(); g.fillStyle = '#e8b04a'; g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3; g.stroke(); for (let x = -tw * 0.4; x < tw * 0.45; x += 14) { g.beginPath(); g.arc(cx + x, top + T * 0.14 + 0.35 * T * (1 - (x / (tw * 0.5)) ** 2) * 0.55, 3.5, 0, TAU); g.fillStyle = '#b0462e'; g.fill(); } },
  hair: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.6, hy); g.lineTo(cx - W * 0.6, hy - H * 0.6); g.lineTo(cx + W * 0.6, hy - H * 0.6); g.lineTo(cx + W * 0.6, hy); g.quadraticCurveTo(cx + W * 0.42, hy - H * 0.05, cx + W * 0.38, hy - H * 0.22); g.quadraticCurveTo(cx, hy - H * 0.36, cx - W * 0.38, hy - H * 0.22); g.quadraticCurveTo(cx - W * 0.42, hy - H * 0.05, cx - W * 0.6, hy); g.closePath(); glossHair(cx, hy, W, H, '#c9c4cf');
    g.beginPath(); g.moveTo(cx + W * 0.6, hy); g.quadraticCurveTo(cx + W * 0.42, hy - H * 0.05, cx + W * 0.38, hy - H * 0.22); g.quadraticCurveTo(cx, hy - H * 0.36, cx - W * 0.38, hy - H * 0.22); g.quadraticCurveTo(cx - W * 0.42, hy - H * 0.05, cx - W * 0.6, hy); ink(W * 0.03); },
  hairBack: (cx, hy, W, H) => { g.beginPath(); g.ellipse(cx, hy - H * 0.55, W * 0.2, H * 0.17, 0, 0, TAU); glossHair(cx, hy - H * 0.55, W * 0.4, H * 0.34, '#c9c4cf'); g.beginPath(); g.ellipse(cx, hy - H * 0.55, W * 0.2, H * 0.17, 0, 0, TAU); ink(W * 0.035); g.beginPath(); g.moveTo(cx - W * 0.3, hy - H * 0.68); g.lineTo(cx + W * 0.28, hy - H * 0.5); g.strokeStyle = '#3b8f6e'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.arc(cx + W * 0.29, hy - H * 0.5, 6, 0, TAU); g.fillStyle = '#e8c45a'; g.fill(); ink(2); },
  glasses: (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * W * 0.17, hy + H * 0.02, W * 0.1, 0, TAU); g.fillStyle = 'rgba(200,230,255,0.18)'; g.fill(); ink(W * 0.018); } g.beginPath(); g.moveTo(cx - W * 0.07, hy); g.quadraticCurveTo(cx, hy - H * 0.03, cx + W * 0.07, hy); ink(W * 0.016); },
  expr: 'laugh', faceDy: 0.02,
};
const leo = { skin: 'light',
  cloth: '#e5473b', tw: 0.64, torso: 0.9, legs: 0.92, dir: -1, pose: { lean: 6, step: 0.12, tilt: 6, arms: [[-1, [-0.2, 0.0], [-0.3, -0.22]], [1, [0.2, 0.0], [0.3, -0.22]]] }, shoe: '#2f6fd1',
  texture: (cx, top, tw, T) => stripes(cx, top, tw, T, '#f6efe4', 5),
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.arc(cx, top + T * 0.55, W * 0.11, 0, TAU); g.fillStyle = '#ffd34a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = INK; g.font = `900 ${W * 0.13}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', cx, top + T * 0.56); },
  hat: (cx, hy, W, H) => {   // a ribbed beanie with a pompom
    g.beginPath(); g.moveTo(cx - W * 0.52, hy - H * 0.15); g.bezierCurveTo(cx - W * 0.55, hy - H * 0.8, cx + W * 0.55, hy - H * 0.8, cx + W * 0.52, hy - H * 0.15); g.closePath(); g.fillStyle = '#f39a2c'; g.fill(); g.save(); g.clip(); ribbing(cx, hy - H * 0.75, W * 0.9, H * 0.7, null, 10); formShade(cx - W * 0.55, hy - H * 0.75, W * 1.1, H * 0.6, 0.8, 0); g.restore();
    g.beginPath(); g.moveTo(cx - W * 0.52, hy - H * 0.15); g.bezierCurveTo(cx - W * 0.55, hy - H * 0.8, cx + W * 0.55, hy - H * 0.8, cx + W * 0.52, hy - H * 0.15); g.closePath(); ink(W * 0.04);
    g.beginPath(); g.roundRect(cx - W * 0.56, hy - H * 0.27, W * 1.12, H * 0.16, H * 0.07); g.fillStyle = '#d97f1a'; g.fill(); ink(W * 0.035);
    g.beginPath(); g.arc(cx, hy - H * 0.72, W * 0.1, 0, TAU); g.fillStyle = '#fff4dc'; g.fill(); ink(W * 0.03);
  },
  expr: 'shock',
};


export { figure, maya, dev, nani, leo, FACES, face, INK };
// building blocks for new casts (style/tools/casts/*.js)
export const ctx = () => g;
export { SKINS, skinHex, TAU, rnd, rgba, shadeHex, eggPath, ink, formShade, ribbing, cable, quilt, stripes, tweed, stitch, glossHair, capsule, limb, outlineHeavy, headFill };

/** a character drawn + lit for a 3D shot: ambient multiply, an overlay key from one side, a thin far-edge rim.
 *  Overlay (never screen) keeps the ink black and the whites white. Returns a 600x900 canvas, soles at y=880. */
export const litCard = (o, { ambient = '#ffffff', key = null, keySide = -1, keyAmt = 0.3, rim = null, rimSide = 1, flip = false, W = 230 } = {}) => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 900; const k = c.getContext('2d');
  useCtx(k); if (flip) { k.translate(600, 0); k.scale(-1, 1); } figure(300, 880, W, { ...o, noGround: true }); k.setTransform(1, 0, 0, 1, 0, 0);
  const mask = document.createElement('canvas'); mask.width = 600; mask.height = 900; mask.getContext('2d').drawImage(c, 0, 0);
  k.globalCompositeOperation = 'multiply'; k.fillStyle = ambient; k.fillRect(0, 0, 600, 900);
  if (key) { const gr = k.createLinearGradient(keySide < 0 ? 120 : 480, 0, keySide < 0 ? 420 : 180, 0); gr.addColorStop(0, key); gr.addColorStop(1, '#808080'); k.globalCompositeOperation = 'overlay'; k.globalAlpha = keyAmt; k.fillStyle = gr; k.fillRect(0, 0, 600, 900); k.globalAlpha = 1; }
  k.globalCompositeOperation = 'destination-in'; k.drawImage(mask, 0, 0); k.globalCompositeOperation = 'source-over';
  if (rim) { const r = document.createElement('canvas'); r.width = 600; r.height = 900; const q = r.getContext('2d');
    q.drawImage(mask, rimSide * 7, -4); q.globalCompositeOperation = 'source-out'; q.drawImage(mask, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = rim; q.fillRect(0, 0, 600, 900);
    k.globalAlpha = 0.55; k.filter = 'blur(2px)'; k.drawImage(r, -rimSide * 7, 4); k.filter = 'none'; k.globalAlpha = 1; }
  return c;
};
