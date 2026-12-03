// Shared drawing helpers for cast files (casts/*.js). Draw on the cast2d context through `g`.
import { ctx, INK, TAU, rnd, eggPath, ink, glossHair } from '../cast2d.js';
export const g = new Proxy({}, { get: (_, k) => { const c = ctx(), v = c[k]; return typeof v === 'function' ? v.bind(c) : v; }, set: (_, k, v) => { ctx()[k] = v; return true; } });
export const HAIR = '#1d1a1f', GREY = '#bdb8c0';
export const line = (pts, w, col = INK) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
export const fillInk = (fn, col, w) => { fn(); g.fillStyle = col; g.fill(); ink(w); };
export const circle = (x, y, r, col, w = 2) => fillInk(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, col, w);
/** small all-over pattern dots (kimono prints) */
export const scatter = (x0, y0, w, h, fn, n) => { for (let i = 0; i < n; i++) fn(x0 + rnd() * w, y0 + rnd() * h); };
/** a hairline cap inside the head clip, between y = from (relative H) and the top; front: hairline height at the centre */
export const cap = (cx, hy, W, H, col, front, side = front + 0.25) => {
  g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * side); g.lineTo(cx - W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy + H * side);
  g.quadraticCurveTo(cx + W * 0.4, hy + H * (front + 0.05), cx, hy + H * front); g.quadraticCurveTo(cx - W * 0.4, hy + H * (front + 0.05), cx - W * 0.6, hy + H * side); g.closePath(); glossHair(cx, hy, W, H, col);
  g.beginPath(); g.moveTo(cx + W * 0.6, hy + H * side); g.quadraticCurveTo(cx + W * 0.4, hy + H * (front + 0.05), cx, hy + H * front); g.quadraticCurveTo(cx - W * 0.4, hy + H * (front + 0.05), cx - W * 0.6, hy + H * side); ink(W * 0.026);
};
export const headband = (cx, hy, W, H, a, b, y = -0.24) => {   // a twisted hachimaki with knot tails at the side
  g.save(); eggPath(cx, hy, W, H); g.clip(); g.fillStyle = a; g.fillRect(cx - W, hy + H * y, 2 * W, H * 0.13); g.strokeStyle = b; g.lineWidth = 3; for (let x = -W; x < W; x += W * 0.07) { g.beginPath(); g.moveTo(cx + x, hy + H * y); g.lineTo(cx + x + W * 0.05, hy + H * (y + 0.13)); g.stroke(); } g.beginPath(); g.rect(cx - W, hy + H * y, 2 * W, H * 0.13); ink(W * 0.022); g.restore();
  for (const [dx, dy] of [[0.12, 0.28], [0.2, 0.16]]) fillInk(() => { g.beginPath(); g.moveTo(cx + W * 0.47, hy + H * (y + 0.06)); g.quadraticCurveTo(cx + W * (0.47 + dx), hy + H * (y + dy * 0.5), cx + W * (0.5 + dx), hy + H * (y + dy)); g.lineTo(cx + W * (0.46 + dx), hy + H * (y + dy + 0.04)); g.quadraticCurveTo(cx + W * 0.5, hy + H * (y + 0.15), cx + W * 0.47, hy + H * (y + 0.1)); g.closePath(); }, a, W * 0.018);
};
