// "The Bird Test" cast: a newlywed couple in Gottman's Love Lab (Seattle), the researcher behind the mirror, and the
// goldfinch that starts it all (the American goldfinch is Washington's state bird).
// House INK-PILL style: house face for everyone, identity from hair / headwear, outfit, one prop and a palette.
import { INK, TAU, rnd, ink, ribbing, stitch, glossHair, formShade, outlineHeavy } from '../cast2d.js';
import { g, HAIR, line, fillInk, circle, cap } from './kit.js';

export const TITLE = 'THE BIRD TEST CAST';

// ---- shared bits ----
const flannel = (cx, top, tw, T, base, dark, light) => {   // buffalo-check flannel: wide dark bands both ways + a fine light grid
  const x0 = cx - tw, w = 2 * tw, s = tw * 0.34;
  g.fillStyle = base; g.fillRect(x0, top - 6, w, T + 12);
  g.fillStyle = dark; for (let x = x0; x < x0 + w; x += 2 * s) g.fillRect(x, top - 6, s, T + 12);
  g.fillStyle = 'rgba(20,12,16,0.45)'; for (let y = top - 6; y < top + T + 6; y += 2 * s) g.fillRect(x0, y, w, s);
  g.strokeStyle = light; g.lineWidth = 1.2; for (let x = x0 + s * 0.5; x < x0 + w; x += s) { g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, top + T + 6); g.stroke(); }
};
const placket = (cx, top, T, W, n = 4, col = '#f1ead8') => { line([[cx, top + T * 0.06], [cx, top + T * 1.1]], 2.5, 'rgba(0,0,0,0.35)'); for (let i = 0; i < n; i++) circle(cx + W * 0.025, top + T * (0.2 + i * 0.22), W * 0.014, col, 1); };
const roundGlasses = (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * W * 0.15, hy + H * 0.04, W * 0.1, 0, TAU); g.lineWidth = W * 0.017; g.strokeStyle = INK; g.stroke(); } line([[cx - W * 0.05, hy + H * 0.02], [cx + W * 0.05, hy + H * 0.02]], W * 0.014); };
const jamesHair = (cx, hy, W, H) => { cap(cx, hy, W, H, '#3a2a20', -0.34, 0.12);   // short, a soft side sweep
  fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.34, hy - H * 0.4); g.quadraticCurveTo(cx - W * 0.05, hy - H * 0.72, cx + W * 0.34, hy - H * 0.5); g.quadraticCurveTo(cx + W * 0.02, hy - H * 0.46, cx - W * 0.34, hy - H * 0.4); g.closePath(); }, '#3a2a20', W * 0.02); };

// =====================================================================================
export const MAYA = {   // the bid-maker: a mustard cardigan, a curly puff, a mug of coffee, pointing out of the window
  name: 'MAYA', skin: 'brown', role: 'the newlywed · makes the bid', cloth: '#e3a52c', tw: 0.66, torso: 0.98, legs: 1.0, expr: 'laugh', dir: 1,
  pose: { lean: -3, step: 0.06, tilt: 5, arms: [[-1, [-0.14, 0.24], [-0.06, 0.46]], [1, [0.22, 0.0], [0.38, -0.22]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 8),
  detail: (cx, top, tw, T, W) => { g.fillStyle = '#f3ead8'; g.beginPath(); g.moveTo(cx - tw * 0.2, top - 4); g.lineTo(cx + tw * 0.2, top - 4); g.lineTo(cx + tw * 0.12, top + T * 1.1); g.lineTo(cx - tw * 0.12, top + T * 1.1); g.closePath(); g.fill();
    for (const s of [-1, 1]) line([[cx + s * tw * 0.2, top - 4], [cx + s * tw * 0.12, top + T * 1.1]], 2.5, 'rgba(0,0,0,0.35)');
    for (let i = 0; i < 4; i++) circle(cx - tw * 0.16, top + T * (0.2 + i * 0.22), W * 0.016, '#8a5a2a', 1);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(cx - tw, top + T * 0.96, 2 * tw, T * 0.12); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, '#241612', -0.3, 0.22),
  hairBack: (cx, hy, W, H) => {   // a curly high puff
    const pts = []; for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + 0.9 * i / 10); pts.push([cx + Math.cos(a) * W * 0.36, hy - H * 0.62 + Math.sin(a) * H * 0.3]); }
    for (const [x, y] of pts) fillInk(() => { g.beginPath(); g.arc(x, y, W * 0.12, 0, TAU); }, '#241612', W * 0.02);
    g.beginPath(); g.ellipse(cx, hy - H * 0.62, W * 0.36, H * 0.26, 0, 0, TAU); glossHair(cx, hy - H * 0.62, W * 0.72, H * 0.52, '#241612');
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.2, hy - H * 0.42, W * 0.4, H * 0.07, 4); }, '#2f8f7a', W * 0.014); },   // a teal hair band
  prop: (hands, W) => { const [x, y] = hands[-1];   // a diner mug of coffee
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.08, y - W * 0.16, W * 0.16, W * 0.18, 4); }, '#f4efe4', W * 0.014);
    g.beginPath(); g.arc(x - W * 0.09, y - W * 0.07, W * 0.04, Math.PI * 0.5, Math.PI * 1.5); g.lineWidth = W * 0.016; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#c8402f'; g.fillRect(x - W * 0.08, y - W * 0.1, W * 0.16, W * 0.03);
    for (const dx of [-0.02, 0.03]) { g.beginPath(); g.moveTo(x + W * dx, y - W * 0.18); g.bezierCurveTo(x + W * (dx - 0.02), y - W * 0.22, x + W * (dx + 0.02), y - W * 0.25, x + W * dx, y - W * 0.29); g.lineWidth = 2; g.strokeStyle = 'rgba(120,110,120,0.6)'; g.stroke(); } },
};

const JAMES_BASE = {   // her husband: a red buffalo-check flannel (Seattle), round glasses, short side-swept hair
  name: 'JAMES', skin: 'warm', cloth: '#b5312b', tw: 0.68, torso: 1.0, legs: 1.02, dir: -1,
  texture: (cx, top, tw, T) => flannel(cx, top, tw, T, '#b5312b', '#3a1a1c', 'rgba(255,220,200,0.18)'),
  detail: (cx, top, tw, T, W) => { placket(cx, top, T, W); for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, top + T * 0.02); g.lineTo(cx + s * tw * 0.3, top - 4); g.lineTo(cx + s * tw * 0.24, top + T * 0.16); g.closePath(); }, '#8f2420', 1.6); },
  hair: jamesHair, glasses: roundGlasses,
};
export const JAMES_TOWARD = { ...JAMES_BASE, name: 'JAMES · TOWARD', role: '"Ooh, where?"', expr: 'laugh',
  pose: { lean: -4, step: 0.08, tilt: -6, arms: [[-1, [-0.2, 0.06], [-0.3, -0.1]], [1, [0.16, 0.18], [0.2, 0.36]]] } };
export const JAMES_AWAY = { ...JAMES_BASE, name: 'JAMES · AWAY', role: '"…Mm."', expr: 'cool',
  pose: { lean: 1, step: 0.03, tilt: 2, arms: [[-1, [-0.12, 0.2], [0.04, 0.3]], [1, [0.12, 0.2], [-0.02, 0.3]]] },
  prop: (hands, W) => { const [x, y] = hands[-1];   // the newspaper held up, half-hiding him (no real masthead)
    fillInk(() => { g.beginPath(); g.rect(x - W * 0.1, y - W * 0.42, W * 0.42, W * 0.5); }, '#f1ede2', W * 0.014);
    g.fillStyle = '#2a2a33'; g.fillRect(x - W * 0.07, y - W * 0.38, W * 0.36, W * 0.05);
    for (let i = 0; i < 9; i++) line([[x - W * 0.07, y - W * (0.29 - i * 0.035)], [x + W * (i % 3 ? 0.27 : 0.1), y - W * (0.29 - i * 0.035)]], 1.3, 'rgba(0,0,0,0.35)');
    fillInk(() => { g.beginPath(); g.rect(x + W * 0.14, y - W * 0.29, W * 0.14, W * 0.12); }, '#b9c2cc', 1); } };
export const JAMES_AGAINST = { ...JAMES_BASE, name: 'JAMES · AGAINST', role: '"Can\'t you see I\'m busy?"', expr: 'angry',
  pose: { lean: 3, step: 0.05, tilt: 4, arms: [[-1, [-0.24, 0.02], [-0.34, -0.06]], [1, [0.12, 0.22], [0.04, 0.42]]] },
  prop: (hands, W) => { const [x, y] = hands[1];   // a remote control gripped in the other hand
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.035, y - W * 0.16, W * 0.07, W * 0.2, 4); }, '#2a2a33', W * 0.012); circle(x, y - W * 0.12, W * 0.012, '#e5473b', 0.5); },
  over: (cx, top, tw, T, W) => { const hx = cx - W * 0.34 - W * 0.03, hy = top - W * 0.06;   // a flat palm: "not now"
    fillInk(() => { g.beginPath(); g.roundRect(hx - W * 0.05, hy - W * 0.08, W * 0.1, W * 0.12, W * 0.04); }, '#ecc9a6', W * 0.012); } };

export const OBSERVER = {   // the Love Lab researcher behind the one-way mirror: headphones, a sweater vest, a clipboard
  name: 'THE OBSERVER', skin: 'light', role: 'Love Lab researcher', cloth: '#e9e4d8', tw: 0.66, torso: 1.02, legs: 1.0, expr: 'smug', dir: -1,
  pose: { lean: 2, step: 0.04, tilt: -4, arms: [[-1, [-0.14, 0.22], [-0.04, 0.38]], [1, [0.1, 0.26], [0.06, 0.5]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  detail: (cx, top, tw, T, W) => {   // a navy argyle sweater vest over the shirt
    g.save(); g.beginPath(); g.moveTo(cx - tw * 0.48, top + T * 0.08); g.lineTo(cx - tw * 0.18, top - 2); g.lineTo(cx, top + T * 0.36); g.lineTo(cx + tw * 0.18, top - 2); g.lineTo(cx + tw * 0.48, top + T * 0.08); g.lineTo(cx + tw * 0.5, top + T * 1.12); g.lineTo(cx - tw * 0.5, top + T * 1.12); g.closePath();
    g.fillStyle = '#2f3f66'; g.fill(); g.clip();
    for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) { const x = cx + c * tw * 0.3 + (r % 2) * tw * 0.15, y = top + T * (0.4 + r * 0.22); g.beginPath(); g.moveTo(x, y - T * 0.1); g.lineTo(x + tw * 0.12, y); g.lineTo(x, y + T * 0.1); g.lineTo(x - tw * 0.12, y); g.closePath(); g.fillStyle = (r + c) % 2 ? '#4f6a9a' : '#c9a24a'; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; }
    g.restore(); line([[cx - tw * 0.18, top - 2], [cx, top + T * 0.36], [cx + tw * 0.18, top - 2]], 2.4); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, '#8a5a32', -0.34, 0.16),
  hat: (cx, hy, W, H) => {   // big studio headphones
    g.beginPath(); g.arc(cx, hy - H * 0.05, W * 0.5, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = W * 0.07; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.04; g.strokeStyle = '#4a4a55'; g.stroke();
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.roundRect(cx + s * W * 0.5 - W * 0.08, hy - H * 0.12, W * 0.16, H * 0.3, W * 0.06); }, '#33333d', W * 0.02); },
  prop: (hands, W) => { const [x, y] = hands[-1]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.1, y - W * 0.22, W * 0.2, W * 0.26, 3); }, '#c99a62', W * 0.014); fillInk(() => { g.beginPath(); g.rect(x - W * 0.08, y - W * 0.18, W * 0.16, W * 0.2); }, '#fbf8f0', 1); fillInk(() => { g.beginPath(); g.rect(x - W * 0.04, y - W * 0.24, W * 0.08, W * 0.04); }, '#aab2bf', 1);
    for (let i = 0; i < 3; i++) { const yy = y - W * (0.13 - i * 0.05); line([[x - W * 0.06, yy], [x - W * 0.035, yy + W * 0.02], [x - W * 0.01, yy - W * 0.02]], 1.6, '#2f8f5a'); line([[x + W * 0.0, yy], [x + W * 0.06, yy]], 1.3, 'rgba(0,0,0,0.35)'); } },
};

// ---- the goldfinch (male American goldfinch in breeding plumage: lemon yellow, black cap, black wings with white bars,
// a pink-orange conical bill). Drawn like the mallards: house dot eye + wedge brow, the doubled ink outline.
const finchBody = (cx, by, W) => { g.beginPath(); g.ellipse(cx, by, W * 0.42, W * 0.3, -0.12, 0, TAU); };
export const goldfinch = (cx, y0, W, o = {}) => {
  const dir = o.dir ?? 1, fly = !!o.fly, by = y0 - W * (fly ? 0.5 : 0.42);
  g.save(); g.translate(cx, 0); g.scale(dir, 1); g.translate(-cx, 0);
  if (!fly) {   // a twig perch
    line([[cx - W * 0.7, y0 + W * 0.02], [cx + W * 0.7, y0 - W * 0.04]], W * 0.07, INK); line([[cx - W * 0.7, y0 + W * 0.02], [cx + W * 0.7, y0 - W * 0.04]], W * 0.045, '#7a5232');
    for (const s of [-1, 1]) line([[cx + s * W * 0.08, by + W * 0.24], [cx + s * W * 0.1, y0 - W * 0.02]], W * 0.025, INK);
    fillInk(() => { g.beginPath(); g.ellipse(cx + W * 0.5, y0 - W * 0.12, W * 0.1, W * 0.05, -0.6, 0, TAU); }, '#6fae4a', W * 0.012); }
  // tail: black, notched
  fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.3, by + W * 0.02); g.lineTo(cx - W * 0.78, by + W * (fly ? -0.02 : 0.22)); g.lineTo(cx - W * 0.66, by + W * (fly ? 0.06 : 0.27)); g.lineTo(cx - W * 0.72, by + W * (fly ? 0.12 : 0.34)); g.lineTo(cx - W * 0.26, by + W * 0.16); g.closePath(); }, '#1d1a1f', W * 0.02);
  finchBody(cx, by, W); g.fillStyle = '#f6c915'; g.fill();
  g.save(); finchBody(cx, by, W); g.clip(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(cx - W * 0.1, by + W * 0.24, W * 0.3, W * 0.12, 0, 0, TAU); g.fill();   // the pale vent
  formShade(cx - W * 0.45, by - W * 0.32, W * 0.9, W * 0.62, 1.0, 0.2); g.restore(); outlineHeavy(() => finchBody(cx, by, W), W, 0.028);
  // the wing: black with two white bars (raised when flying)
  const wing = () => { g.beginPath(); if (fly) { g.moveTo(cx - W * 0.2, by - W * 0.1); g.quadraticCurveTo(cx - W * 0.42, by - W * 0.5, cx - W * 0.3, by - W * 0.86);   // a raised wing ending in four primaries
      for (let k = 0; k < 4; k++) { const x0 = cx - W * (0.3 - k * 0.13), y0 = by - W * (0.86 - k * 0.04); g.quadraticCurveTo(x0 + W * 0.1, y0 - W * 0.06, x0 + W * 0.1, y0 + W * 0.1); if (k < 3) g.lineTo(x0 + W * 0.13, y0 - W * 0.02); }
      g.quadraticCurveTo(cx + W * 0.24, by - W * 0.4, cx + W * 0.16, by - W * 0.1); g.closePath(); }
    else { g.moveTo(cx - W * 0.42, by + W * 0.02); g.quadraticCurveTo(cx - W * 0.1, by - W * 0.24, cx + W * 0.2, by - W * 0.06); g.quadraticCurveTo(cx - W * 0.05, by + W * 0.16, cx - W * 0.42, by + W * 0.02); } };
  wing(); g.fillStyle = '#1d1a1f'; g.fill(); g.save(); wing(); g.clip(); g.strokeStyle = '#f4f1ea'; g.lineWidth = W * 0.035;
  for (const k of [0, 1]) { g.beginPath(); if (fly) { g.moveTo(cx - W * 0.4, by - W * (0.3 + k * 0.16)); g.lineTo(cx + W * 0.25, by - W * (0.26 + k * 0.16)); } else { g.moveTo(cx - W * (0.3 - k * 0.12), by - W * 0.12); g.lineTo(cx - W * (0.2 - k * 0.12), by + W * 0.1); } g.stroke(); }
  g.restore(); wing(); ink(W * 0.022);
  // head with the black forehead cap
  const hx = cx + W * 0.36, hy = by - W * 0.3, hr = W * 0.22;
  const head = () => { g.beginPath(); g.arc(hx, hy, hr, 0, TAU); };
  head(); g.fillStyle = '#f6c915'; g.fill(); g.save(); head(); g.clip(); g.fillStyle = '#1d1a1f'; g.beginPath(); g.ellipse(hx + hr * 0.35, hy - hr * 0.8, hr * 0.85, hr * 0.5, 0.25, 0, TAU); g.fill();
  formShade(hx - hr, hy - hr, hr * 2, hr * 2, 0.8, 0.2); g.restore(); outlineHeavy(head, W, 0.026);
  fillInk(() => { g.beginPath(); g.moveTo(hx + hr * 0.82, hy - hr * 0.3); g.lineTo(hx + hr * 1.55, hy + hr * 0.05); g.lineTo(hx + hr * 0.82, hy + hr * 0.32); g.closePath(); }, '#f0a27a', W * 0.018);   // the conical bill
  const ex = hx + hr * 0.3, ey = hy + hr * 0.02, er = W * 0.04;
  g.beginPath(); g.ellipse(ex, ey, er * 0.9, er * 1.15, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(ex - er * 0.3, ey - er * 0.45, er * 0.3, 0, TAU); g.fillStyle = '#fff'; g.fill();
  if (o.sing) for (const [dx, dy, s] of [[1.9, -0.9, 1], [2.4, -1.5, 0.8]]) { g.font = `900 ${W * 0.22 * s}px Helvetica Neue, Arial`; g.fillStyle = INK; g.fillText('♪', hx + hr * dx, hy + hr * dy); }
  g.restore();
};
export const FINCH = { name: 'THE GOLDFINCH', role: 'the bid · Washington state bird', draw: (x, y, W) => goldfinch(x, y, W * 1.3, { dir: 1, sing: true }) };
export const FINCH_FLY = { name: 'GOLDFINCH · FLYING', role: 'the hook: "using a bird"', draw: (x, y, W) => goldfinch(x, y - W * 0.9, W * 1.3, { dir: -1, fly: true }) };

export const BIRDTEST = [MAYA, JAMES_TOWARD, JAMES_AWAY, JAMES_AGAINST, OBSERVER, FINCH, FINCH_FLY];
