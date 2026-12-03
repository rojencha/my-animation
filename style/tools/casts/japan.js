// Ten Japanese tradition characters in the house ink-pill style (STYLE_GUIDE.md).
// Same construction, ink and faces as every house character; identity comes from silhouette (hair / headwear),
// a period-true outfit (kimono collar, obi, hakama, kamishimo ...), one prop and a palette.
// Kimono collars follow the real rule: the wearer's left panel over the right (a "y" seen from the front).
import { ctx, INK, TAU, rnd, eggPath, ink, ribbing, quilt, stitch, glossHair, formShade } from '../cast2d.js';
const g = new Proxy({}, { get: (_, k) => { const c = ctx(), v = c[k]; return typeof v === 'function' ? v.bind(c) : v; }, set: (_, k, v) => { ctx()[k] = v; return true; } });

const HAIR = '#1d1a1f', GREY = '#bdb8c0';
const line = (pts, w, col = INK) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const fillInk = (fn, col, w) => { fn(); g.fillStyle = col; g.fill(); ink(w); };
const circle = (x, y, r, col, w = 2) => fillInk(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, col, w);

/** the kimono "y" collar: the under-collar band and the top panel's edge crossing from upper-right to lower-left */
const yCollar = (cx, top, tw, T, W, band = '#f4efe6', edge = 'rgba(0,0,0,0.35)', bw = 0.07) => {
  const meet = [cx - tw * 0.06, top + T * 0.5];
  g.beginPath(); g.moveTo(cx - tw * 0.26, top - 4); g.lineTo(cx - tw * 0.26 + W * bw, top - 4); g.lineTo(meet[0] + W * bw * 0.6, meet[1] - T * 0.12); g.lineTo(meet[0], meet[1] - T * 0.16); g.closePath(); g.fillStyle = band; g.fill();
  g.beginPath(); g.moveTo(cx + tw * 0.28, top - 4); g.lineTo(cx + tw * 0.28 - W * bw, top - 4); g.lineTo(meet[0] - W * bw * 0.5, meet[1]); g.lineTo(meet[0] + W * bw * 0.5, meet[1] + 2); g.closePath(); g.fillStyle = band; g.fill();
  line([[cx + tw * 0.28 - W * bw, top - 4], [meet[0] - W * bw * 0.5, meet[1]]], 3, edge);
};
/** an obi sash band with a cord */
const obi = (cx, top, tw, T, W, col, cord, y = 0.58, h = 0.2) => { g.fillStyle = col; g.fillRect(cx - tw, top + T * y, 2 * tw, T * h); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(cx - tw, top + T * y, 2 * tw, 3); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - tw, top + T * (y + h) - 3, 2 * tw, 3); if (cord) line([[cx - tw, top + T * (y + h / 2)], [cx + tw, top + T * (y + h / 2)]], 4, cord); };
/** a family crest (kamon): a ring with a simple flower inside */
const kamon = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#f4efe6'; g.fill(); g.beginPath(); g.arc(x, y, r * 0.78, 0, TAU); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, r * 0.28, r * 0.2, a, 0, TAU); g.fillStyle = '#f4efe6'; g.fill(); } };
/** small all-over pattern dots (kimono prints) */
const scatter = (x0, y0, w, h, fn, n) => { for (let i = 0; i < n; i++) fn(x0 + rnd() * w, y0 + rnd() * h); };
const sakura = (x, y, r, col) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.34, a, 0, TAU); g.fillStyle = col; g.fill(); } g.beginPath(); g.arc(x, y, r * 0.2, 0, TAU); g.fillStyle = '#ffd34a'; g.fill(); };
const waves = (x0, y0, w, h, col, r = 12) => { g.strokeStyle = col; g.lineWidth = 2.2; for (let y = y0; y < y0 + h + r; y += r) for (let x = x0 - r + ((y / r) % 2) * r; x < x0 + w + r; x += r * 2) for (const k of [1, 0.66, 0.33]) { g.beginPath(); g.arc(x, y, r * k, Math.PI, TAU); g.stroke(); } };
/** a hairline cap inside the head clip, between y = from (relative H) and the top; front: hairline height at the centre */
const cap = (cx, hy, W, H, col, front, side = front + 0.25) => {
  g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * side); g.lineTo(cx - W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy + H * side);
  g.quadraticCurveTo(cx + W * 0.4, hy + H * (front + 0.05), cx, hy + H * front); g.quadraticCurveTo(cx - W * 0.4, hy + H * (front + 0.05), cx - W * 0.6, hy + H * side); g.closePath(); glossHair(cx, hy, W, H, col);
  g.beginPath(); g.moveTo(cx + W * 0.6, hy + H * side); g.quadraticCurveTo(cx + W * 0.4, hy + H * (front + 0.05), cx, hy + H * front); g.quadraticCurveTo(cx - W * 0.4, hy + H * (front + 0.05), cx - W * 0.6, hy + H * side); ink(W * 0.026);
};
const headband = (cx, hy, W, H, a, b, y = -0.24) => {   // a twisted hachimaki with knot tails at the side
  g.save(); eggPath(cx, hy, W, H); g.clip(); g.fillStyle = a; g.fillRect(cx - W, hy + H * y, 2 * W, H * 0.13); g.strokeStyle = b; g.lineWidth = 3; for (let x = -W; x < W; x += W * 0.07) { g.beginPath(); g.moveTo(cx + x, hy + H * y); g.lineTo(cx + x + W * 0.05, hy + H * (y + 0.13)); g.stroke(); } g.beginPath(); g.rect(cx - W, hy + H * y, 2 * W, H * 0.13); ink(W * 0.022); g.restore();
  for (const [dx, dy] of [[0.12, 0.28], [0.2, 0.16]]) fillInk(() => { g.beginPath(); g.moveTo(cx + W * 0.47, hy + H * (y + 0.06)); g.quadraticCurveTo(cx + W * (0.47 + dx), hy + H * (y + dy * 0.5), cx + W * (0.5 + dx), hy + H * (y + dy)); g.lineTo(cx + W * (0.46 + dx), hy + H * (y + dy + 0.04)); g.quadraticCurveTo(cx + W * 0.5, hy + H * (y + 0.15), cx + W * 0.47, hy + H * (y + 0.1)); g.closePath(); }, a, W * 0.018);
};

// =====================================================================================
export const KENJI = {   // samurai: shaved-pate topknot, winged kamishimo over a kimono, hakama, katana
  name: 'KENJI', role: 'samurai', cloth: '#d9d2c2', tw: 0.66, torso: 1.0, legs: 1.0, expr: 'smug', dir: 1,
  pose: { lean: -2, step: 0.06, tilt: 3, arms: [[-1, [-0.16, 0.24], [-0.06, 0.5]], [1, [0.14, 0.26], [0.1, 0.52]]] },
  skirt: { col: '#2e3d63', len: 0.62, flare: 0.16, pleats: 5, texture: (x, y, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; for (let i = 0; i < w; i += 6) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } } },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 8),
  detail: (cx, top, tw, T, W) => {
    yCollar(cx, top, tw, T, W, '#f4efe6');
    // the kataginu: two stiff vest panels down the front
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.5, top); g.lineTo(cx + s * tw * 0.14, top); g.lineTo(cx + s * tw * 0.04, top + T * 1.1); g.lineTo(cx + s * tw * 0.6, top + T * 1.1); g.closePath(); g.fillStyle = '#2e3d63'; g.fill(); }
    kamon(cx - tw * 0.3, top + T * 0.3, W * 0.05); kamon(cx + tw * 0.3, top + T * 0.3, W * 0.05);
  },
  behind: (cx, top, tw, T, W) => {   // the winged shoulders of the kamishimo
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.3, top + T * 0.12); g.lineTo(cx - tw * 0.5 - W * 0.32, top + T * 0.02); g.lineTo(cx - tw * 0.5 - W * 0.28, top + T * 0.2); g.lineTo(cx - tw * 0.2, top + T * 0.32); g.lineTo(cx + tw * 0.2, top + T * 0.32); g.lineTo(cx + tw * 0.5 + W * 0.28, top + T * 0.2); g.lineTo(cx + tw * 0.5 + W * 0.32, top + T * 0.02); g.lineTo(cx + tw * 0.3, top + T * 0.12); g.closePath(); }, '#2e3d63', W * 0.026);
  },
  over: (cx, top, tw, T, W) => {   // the katana at the left hip: scabbard, guard, wrapped grip
    g.save(); g.translate(cx + tw * 0.28, top + T * 0.68); g.rotate(-0.5);
    fillInk(() => { g.beginPath(); g.roundRect(-W * 0.05, -W * 0.018, W * 0.75, W * 0.036, W * 0.018); }, '#1d1a22', W * 0.012);
    fillInk(() => { g.beginPath(); g.ellipse(-W * 0.06, 0, W * 0.016, W * 0.045, 0, 0, TAU); }, '#c9a24a', W * 0.01);
    fillInk(() => { g.beginPath(); g.roundRect(-W * 0.3, -W * 0.02, W * 0.23, W * 0.04, W * 0.02); }, '#f1ece0', W * 0.012);
    for (let i = 0; i < 6; i++) line([[-W * (0.28 - i * 0.035), -W * 0.02], [-W * (0.26 - i * 0.035), W * 0.02]], 2, '#2e3d63');
    g.restore();
  },
  hair: (cx, hy, W, H) => { g.fillStyle = 'rgba(120,130,150,0.22)'; g.beginPath(); g.ellipse(cx, hy - H * 0.38, W * 0.34, H * 0.2, 0, 0, TAU); g.fill();   // the shaved pate
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.6, hy + H * 0.12); g.lineTo(cx + s * W * 0.6, hy - H * 0.5); g.quadraticCurveTo(cx + s * W * 0.42, hy - H * 0.38, cx + s * W * 0.38, hy - H * 0.12); g.quadraticCurveTo(cx + s * W * 0.42, hy + H * 0.02, cx + s * W * 0.6, hy + H * 0.12); g.closePath(); glossHair(cx, hy, W, H, HAIR); } },
  hat: (cx, hy, W, H) => { // the chonmage: a short folded queue lying forward on the pate
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.05, hy - H * 0.6, W * 0.1, H * 0.32, W * 0.05); }, HAIR, W * 0.02);
    line([[cx - W * 0.055, hy - H * 0.45], [cx + W * 0.055, hy - H * 0.45]], 3, '#f4efe6');
  },
};

export const HANA = {   // maiko: a tall black shimada with kanzashi, a red sakura kimono, a gold obi, a paper parasol
  name: 'HANA', role: 'maiko (apprentice geiko)', cloth: '#c7323a', tw: 0.64, torso: 1.05, legs: 0.98, expr: 'neutral', blush: 1, dir: -1,
  pose: { lean: 2, step: 0.03, tilt: -5, arms: [[-1, [-0.12, 0.24], [0.02, 0.36]], [1, [0.14, 0.22], [0.06, 0.4]]] },
  skirt: { col: '#c7323a', len: 0.82, flare: 0.04, pleats: 0, hem: '#7a1d27', texture: (x, y, w, h) => scatter(x, y, w, h, (a, b) => sakura(a, b, 9, '#ffd6dc'), 18) },
  texture: (cx, top, tw, T) => scatter(cx - tw / 2, top, tw, T, (a, b) => sakura(a, b, 9, '#ffd6dc'), 14),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#f4efe6', 'rgba(0,0,0,0.3)', 0.06); g.fillStyle = '#e04a6a'; g.fillRect(cx - tw * 0.24, top - 4, W * 0.025, T * 0.2); obi(cx, top, tw, T, W, '#e8b04a', '#3fae9e', 0.56, 0.26); scatter(cx - tw / 2, top + T * 0.58, tw, T * 0.22, (a, b) => { g.beginPath(); g.arc(a, b, 3, 0, TAU); g.fillStyle = '#b9822a'; g.fill(); }, 20); },
  hairBack: (cx, hy, W, H) => {   // side wings + the big bun on top
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.ellipse(cx + s * W * 0.5, hy - H * 0.05, W * 0.16, H * 0.3, s * 0.2, 0, TAU); }, HAIR, W * 0.03);
    g.beginPath(); g.ellipse(cx, hy - H * 0.66, W * 0.38, H * 0.3, 0, 0, TAU); glossHair(cx, hy - H * 0.66, W * 0.76, H * 0.6, HAIR); g.beginPath(); g.ellipse(cx, hy - H * 0.66, W * 0.38, H * 0.3, 0, 0, TAU); ink(W * 0.032);
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.2, hy - H * 0.7, W * 0.4, H * 0.1, 4); }, '#e04a6a', W * 0.015);   // the red kanoko tie
  },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.33, 0.25),
  hat: (cx, hy, W, H) => {   // kanzashi: flower clusters with hanging strips (bira)
    for (const [x, y, c] of [[-0.36, -0.55, '#ff8fb1'], [0.34, -0.6, '#ffd34a'], [-0.16, -0.85, '#ffffff']]) { sakura(cx + W * x, hy + H * y, W * 0.07, c); g.beginPath(); g.arc(cx + W * x, hy + H * y, W * 0.07, 0, TAU); ink(1.5); }
    for (let i = 0; i < 4; i++) line([[cx - W * (0.4 + i * 0.03), hy - H * 0.5], [cx - W * (0.42 + i * 0.03), hy - H * (0.1 - i * 0.04)]], 3, ['#ff8fb1', '#ffd34a', '#ffffff', '#ff8fb1'][i]);
  },
  prop: (hands, W) => {   // a red wagasa parasol over the shoulder
    const [hx, hy] = hands[1]; g.save(); g.translate(hx, hy); g.rotate(-0.78);
    line([[0, 0], [0, -W * 1.62]], W * 0.026, '#6b4428');
    fillInk(() => { g.beginPath(); g.moveTo(-W * 0.66, -W * 1.5); g.quadraticCurveTo(0, -W * 2.02, W * 0.66, -W * 1.5); g.quadraticCurveTo(0, -W * 1.6, -W * 0.66, -W * 1.5); g.closePath(); }, '#d8433c', W * 0.026);
    for (let i = -3; i <= 3; i++) line([[0, -W * 1.8], [i * W * 0.19, -W * 1.55]], 1.8, 'rgba(255,230,200,0.7)');
    fillInk(() => { g.beginPath(); g.arc(0, -W * 1.8, W * 0.08, Math.PI, 0); g.closePath(); }, '#f4efe6', W * 0.012);
    g.restore();
  },
};

export const TARO = {   // sumo: a broad body, a mawashi with sagari, the ginkgo-leaf oicho-mage
  name: 'TARO', role: 'sumo wrestler', cloth: '#f1dfd0', tw: 0.98, torso: 1.0, legs: 0.72, expr: 'angry', dir: 1,
  pose: { lean: 0, step: 0.0, tilt: 0, arms: [[-1, [-0.25, 0.12], [-0.36, 0.42]], [1, [0.25, 0.12], [0.36, 0.42]]] },
  detail: (cx, top, tw, T, W) => {
    g.beginPath(); g.ellipse(cx, top + T * 0.66, tw * 0.42, T * 0.26, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill();   // the belly
    line([[cx - tw * 0.3, top + T * 0.34], [cx - tw * 0.08, top + T * 0.4]], 3, 'rgba(120,70,60,0.35)'); line([[cx + tw * 0.3, top + T * 0.34], [cx + tw * 0.08, top + T * 0.4]], 3, 'rgba(120,70,60,0.35)');
    g.fillStyle = '#26304e'; g.fillRect(cx - tw, top + T * 0.78, 2 * tw, T * 0.3); g.fillRect(cx - W * 0.09, top + T * 0.78, W * 0.18, T * 0.4);   // the mawashi
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = 0; y < 3; y++) g.fillRect(cx - tw, top + T * (0.8 + y * 0.08), 2 * tw, 2);
  },
  over: (cx, top, tw, T, W) => { for (let i = -3; i <= 3; i++) { const x = cx + i * W * 0.035; line([[x, top + T * 0.86], [x + i, top + T * 1.18]], W * 0.022, INK); line([[x, top + T * 0.86], [x + i, top + T * 1.16]], W * 0.012, '#3e4c78'); } },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.32, 0.15),
  hat: (cx, hy, W, H) => {   // the oicho-mage: a flat ginkgo fan on the crown
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.04, hy - H * 0.48); g.bezierCurveTo(cx - W * 0.3, hy - H * 0.62, cx - W * 0.24, hy - H * 0.82, cx, hy - H * 0.72); g.bezierCurveTo(cx + W * 0.24, hy - H * 0.82, cx + W * 0.3, hy - H * 0.62, cx + W * 0.04, hy - H * 0.48); g.closePath(); }, HAIR, W * 0.026);
    line([[cx - W * 0.05, hy - H * 0.52], [cx + W * 0.05, hy - H * 0.52]], 3, '#f4efe6');
  },
};

export const KAGE = {   // ninja (shinobi): a hood and mask with an eye slot, charcoal clothes, a sword on the back, shuriken
  name: 'KAGE', role: 'ninja', cloth: '#2c2f3a', tw: 0.62, torso: 0.98, legs: 1.05, expr: 'angry', dir: -1,
  pose: { lean: 8, step: 0.22, tilt: -6, arms: [[-1, [-0.24, 0.0], [-0.36, 0.12]], [1, [0.12, 0.3], [0.02, 0.52]]] },
  texture: (cx, top, tw, T) => quilt(cx, top, tw, T),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#3d4252', 'rgba(255,255,255,0.15)'); obi(cx, top, tw, T, W, '#5a2a30', null, 0.6, 0.12); },
  propBack: (cx, top, tw, T, W) => { g.save(); g.translate(cx, top + T * 0.4); g.rotate(-0.7); fillInk(() => { g.beginPath(); g.roundRect(-W * 0.5, -W * 0.02, W * 0.95, W * 0.04, W * 0.02); }, '#17181f', W * 0.012); fillInk(() => { g.beginPath(); g.roundRect(W * 0.45, -W * 0.022, W * 0.2, W * 0.044, W * 0.02); }, '#7a1d27', W * 0.012); g.restore(); },
  hair: (cx, hy, W, H) => { g.fillStyle = '#2c2f3a'; g.fillRect(cx - W, hy - H, 2 * W, H * 2); quilt(cx, hy - H, W * 1.2, H * 2);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.roundRect(cx - W * 0.4, hy - H * 0.22, W * 0.8, H * 0.38, H * 0.12); g.fill(); g.globalCompositeOperation = 'source-over';
    g.beginPath(); g.roundRect(cx - W * 0.4, hy - H * 0.22, W * 0.8, H * 0.38, H * 0.12); ink(W * 0.02); },
  hairBack: (cx, hy, W, H) => { for (const [dx, dy] of [[0.25, 0.1], [0.32, -0.05]]) fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.44, hy - H * 0.1); g.quadraticCurveTo(cx - W * (0.5 + dx), hy + H * dy, cx - W * (0.52 + dx), hy + H * (dy + 0.3)); g.lineTo(cx - W * (0.45 + dx), hy + H * (dy + 0.3)); g.quadraticCurveTo(cx - W * 0.5, hy + H * 0.08, cx - W * 0.4, hy + H * 0.05); g.closePath(); }, '#2c2f3a', W * 0.02); },
  prop: (hands, W) => { const [x, y] = hands[-1]; g.save(); g.translate(x - W * 0.02, y - W * 0.08); g.rotate(0.3); fillInk(() => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? W * 0.035 : W * 0.1; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }, '#aab2bf', W * 0.012); circle(0, 0, W * 0.015, '#2c2f3a', 1); g.restore(); },
};
// the ninja's face is only the eye band: the mask is redrawn over the mouth after the face
KAGE.hat = (cx, hy, W, H) => { g.save(); eggPath(cx, hy, W, H); g.clip(); g.beginPath(); g.rect(cx - W, hy + H * 0.16, 2 * W, H); g.fillStyle = '#2c2f3a'; g.fill(); quilt(cx, hy + H * 0.16, W * 1.2, H); g.restore(); line([[cx - W * 0.4, hy + H * 0.16], [cx + W * 0.4, hy + H * 0.16]], W * 0.02); eggPath(cx, hy, W, H); ink(W * 0.034); };

export const JIRO = {   // sushi chef (itamae): white coat with a crossed collar, navy apron, hachimaki, a sushi board
  name: 'JIRO', role: 'sushi chef', cloth: '#f4f1ea', tw: 0.7, torso: 1.02, legs: 1.0, expr: 'laugh', dir: 1,
  pose: { lean: -3, step: 0.05, tilt: 4, arms: [[-1, [-0.16, 0.2], [-0.02, 0.36]], [1, [0.18, 0.2], [0.06, 0.36]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#e6e1d4', 'rgba(0,0,0,0.3)'); g.fillStyle = '#26304e'; g.fillRect(cx - tw, top + T * 0.66, 2 * tw, T * 0.5); line([[cx - tw, top + T * 0.66], [cx + tw, top + T * 0.66]], 4, '#f4efe6'); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.34, 0.1),
  hat: (cx, hy, W, H) => headband(cx, hy, W, H, '#f4f1ea', '#2f6fa8', -0.33),
  prop: (hands, W) => { const [ax, ay] = hands[-1], [bx, by] = hands[1], y = Math.min(ay, by) - W * 0.03;   // a geta board with nigiri
    fillInk(() => { g.beginPath(); g.roundRect(ax - W * 0.12, y - W * 0.05, bx - ax + W * 0.24, W * 0.07, 4); }, '#c99a62', W * 0.014);
    for (let i = 0; i < 3; i++) { const x = ax + (bx - ax) * (0.15 + i * 0.35); fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.08, W * 0.06, W * 0.035, 0, 0, TAU); }, '#f7f3ea', 2); fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.11, W * 0.065, W * 0.025, 0, 0, TAU); }, ['#ff7b54', '#f2b0a0', '#ffd34a'][i], 2); } },
};

export const SORA = {   // festival kid: an indigo happi coat with a wave collar, a red hachimaki, an uchiwa fan
  name: 'SORA', role: 'festival kid', cloth: '#2f4f8f', tw: 0.62, torso: 0.86, legs: 0.86, expr: 'laugh', dir: -1, blush: 1,
  pose: { lean: 6, step: 0.16, tilt: -6, arms: [[-1, [-0.2, 0.0], [-0.28, -0.26]], [1, [0.14, 0.26], [0.18, 0.48]]] },
  texture: (cx, top, tw, T) => waves(cx - tw / 2, top + T * 0.5, tw, T * 0.6, 'rgba(255,255,255,0.35)', 10),
  detail: (cx, top, tw, T, W) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.26, top - 4); g.lineTo(cx + s * tw * 0.12, top + T * 1.1); g.lineWidth = W * 0.07; g.strokeStyle = '#c7323a'; g.stroke(); } obi(cx, top, tw, T, W, '#f4efe6', '#c7323a', 0.6, 0.1); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.3, 0.05),
  hat: (cx, hy, W, H) => headband(cx, hy, W, H, '#e5473b', '#f4f1ea', -0.3),
  prop: (hands, W) => { const [x, y] = hands[-1]; line([[x, y], [x - W * 0.02, y - W * 0.22]], W * 0.03, '#c99a62'); fillInk(() => { g.beginPath(); g.ellipse(x - W * 0.03, y - W * 0.36, W * 0.16, W * 0.15, 0, 0, TAU); }, '#f4efe6', W * 0.02); g.save(); g.translate(x - W * 0.03, y - W * 0.36); fillInk(() => { g.beginPath(); g.ellipse(-W * 0.02, 0, W * 0.07, W * 0.04, 0.2, 0, TAU); }, '#f39a2c', 1.5); fillInk(() => { g.beginPath(); g.moveTo(W * 0.04, W * 0.01); g.lineTo(W * 0.1, -W * 0.04); g.lineTo(W * 0.1, W * 0.06); g.closePath(); }, '#f39a2c', 1.5); for (const [a, b] of [[-0.08, 0.06], [-0.05, -0.09]]) { g.beginPath(); g.arc(W * a, W * b, W * 0.015, 0, TAU); g.lineWidth = 1.5; g.strokeStyle = '#6aa9d8'; g.stroke(); } g.restore(); },
};

export const KAISHIN = {   // Zen monk: a shaved head, a black koromo robe, an ochre patchwork kesa, juzu beads
  name: 'KAISHIN', role: 'Zen monk', cloth: '#26252b', tw: 0.66, torso: 1.05, legs: 0.98, expr: 'cool', dir: 1,
  pose: { lean: 0, step: 0.02, tilt: 2, arms: [[-1, [-0.12, 0.24], [0.02, 0.42]], [1, [0.12, 0.24], [0.0, 0.44]]] },
  skirt: { col: '#26252b', len: 0.78, flare: 0.1, pleats: 4 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 12),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#f4efe6', 'rgba(255,255,255,0.2)', 0.05);
    g.save(); g.beginPath(); g.moveTo(cx - tw * 0.55, top + T * 0.45); g.lineTo(cx + tw * 0.2, top - 5); g.lineTo(cx + tw * 0.6, top - 5); g.lineTo(cx + tw * 0.6, top + T * 1.1); g.lineTo(cx - tw * 0.55, top + T * 1.1); g.closePath(); g.fillStyle = '#b87a2a'; g.fill(); g.clip();
    g.strokeStyle = 'rgba(70,40,10,0.45)'; g.lineWidth = 3; for (let x = -tw; x < tw; x += W * 0.13) { g.beginPath(); g.moveTo(cx + x, top); g.lineTo(cx + x, top + T * 1.2); g.stroke(); } for (let y = 0; y < T * 1.2; y += W * 0.18) { g.beginPath(); g.moveTo(cx - tw, top + y); g.lineTo(cx + tw, top + y); g.stroke(); } g.restore();
    line([[cx - tw * 0.55, top + T * 0.45], [cx + tw * 0.2, top - 5]], 3, 'rgba(0,0,0,0.4)'); },
  hair: (cx, hy, W, H) => { g.fillStyle = 'rgba(110,110,130,0.18)'; g.beginPath(); g.ellipse(cx, hy - H * 0.2, W * 0.5, H * 0.38, 0, Math.PI, TAU); g.fill(); },
  prop: (hands, W) => { const [x, y] = hands[-1]; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; circle(x + Math.cos(a) * W * 0.08, y + W * 0.1 + Math.sin(a) * W * 0.12, W * 0.017, '#6b3e24', 1); } circle(x, y + W * 0.24, W * 0.024, '#c7323a', 1.2); },
};

export const AOI = {   // shrine maiden (miko): white kosode, red hakama, long hair tied with white paper, kagura bells
  name: 'AOI', role: 'shrine maiden (miko)', cloth: '#f6f3ee', tw: 0.64, torso: 1.0, legs: 0.98, expr: 'neutral', dir: -1, blush: 1,
  pose: { lean: 2, step: 0.04, tilt: -4, arms: [[-1, [-0.16, 0.12], [-0.22, -0.02]], [1, [0.12, 0.28], [0.12, 0.54]]] },
  skirt: { col: '#c8283a', len: 0.72, flare: 0.14, pleats: 6 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 16),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#c8283a', 'rgba(0,0,0,0.2)', 0.03); },
  behind: (cx, top, tw, T, W) => { const H = W * 0.84, hy = top + W * 0.12 - H / 2; g.beginPath(); g.moveTo(cx - W * 0.56, hy); g.bezierCurveTo(cx - W * 0.66, hy - H * 0.8, cx + W * 0.66, hy - H * 0.8, cx + W * 0.56, hy); g.lineTo(cx + W * 0.5, hy + H * 1.25); g.lineTo(cx - W * 0.5, hy + H * 1.25); g.closePath(); glossHair(cx, hy, W, H * 2, HAIR); g.beginPath(); g.moveTo(cx - W * 0.56, hy); g.bezierCurveTo(cx - W * 0.66, hy - H * 0.8, cx + W * 0.66, hy - H * 0.8, cx + W * 0.56, hy); g.lineTo(cx + W * 0.5, hy + H * 1.25); g.lineTo(cx - W * 0.5, hy + H * 1.25); g.closePath(); ink(W * 0.03); },
  hair: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.3); g.lineTo(cx - W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy + H * 0.3); g.lineTo(cx + W * 0.42, hy + H * 0.3); g.lineTo(cx + W * 0.42, hy - H * 0.3); g.lineTo(cx - W * 0.42, hy - H * 0.3); g.lineTo(cx - W * 0.42, hy + H * 0.3); g.closePath(); glossHair(cx, hy, W, H, HAIR);   // straight bangs, side locks (hime cut)
    g.beginPath(); g.moveTo(cx - W * 0.42, hy + H * 0.3); g.lineTo(cx - W * 0.42, hy - H * 0.3); g.lineTo(cx + W * 0.42, hy - H * 0.3); g.lineTo(cx + W * 0.42, hy + H * 0.3); ink(W * 0.024); },
  hat: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.roundRect(cx + W * 0.45, hy + H * 0.62, W * 0.1, H * 0.16, 3); }, '#ffffff', W * 0.014); line([[cx + W * 0.46, hy + H * 0.7], [cx + W * 0.54, hy + H * 0.7]], 3, '#c8283a'); },
  prop: (hands, W) => { const [x, y] = hands[-1]; line([[x, y], [x, y - W * 0.3]], W * 0.03, '#c99a62'); for (let r = 0; r < 3; r++) for (let i = -r; i <= r; i++) circle(x + i * W * 0.045, y - W * (0.48 - r * 0.06), W * 0.025, '#e8c45a', 1.4); for (const [c, dx] of [['#c8283a', -0.04], ['#3fae9e', 0], ['#e8b04a', 0.04], ['#7d55a6', 0.08]]) line([[x + W * dx * 0.5, y - W * 0.3], [x + W * dx, y + W * 0.05]], 3, c); },
};

export const GONBEI = {   // rice farmer: a sugegasa cone hat, a mino straw cape, indigo work clothes, a hoe
  name: 'GONBEI', role: 'rice farmer', cloth: '#3a5a8a', tw: 0.66, torso: 0.98, legs: 1.0, expr: 'smug', dir: 1,
  pose: { lean: -4, step: 0.1, tilt: 3, arms: [[-1, [-0.14, 0.2], [-0.04, 0.32]], [1, [0.16, 0.26], [0.2, 0.5]]] },
  texture: (cx, top, tw, T) => { ribbing(cx, top, tw, T, null, 7); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 30; i++) g.fillRect(cx - tw / 2 + rnd() * tw, top + rnd() * T, 4, 4); },
  detail: (cx, top, tw, T, W) => yCollar(cx, top, tw, T, W, '#2a3e60', 'rgba(255,255,255,0.15)'),
  over: (cx, top, tw, T, W) => {   // the mino cape: layered straw over the shoulders
    for (let row = 0; row < 3; row++) { const y = top + T * (0.02 + row * 0.16), half = tw * (0.56 + row * 0.06);
      g.save(); g.beginPath(); g.moveTo(cx - half, y); g.lineTo(cx + half, y); g.lineTo(cx + half * 1.02, y + T * 0.24); g.lineTo(cx - half * 1.02, y + T * 0.24); g.closePath(); g.fillStyle = ['#b89a5a', '#a88a4c', '#c9ab6a'][row]; g.fill(); g.clip();
      for (let x = -half; x < half; x += 4) { g.beginPath(); g.moveTo(cx + x, y); g.lineTo(cx + x * 1.03 + (rnd() - 0.5) * 3, y + T * 0.25); g.strokeStyle = `rgba(80,55,20,${0.25 + rnd() * 0.3})`; g.lineWidth = 1.5; g.stroke(); } g.restore();
      line([[cx - half * 1.02, y + T * 0.24], [cx + half * 1.02, y + T * 0.24]], W * 0.014); }
  },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.35, 0.1),
  hat: (cx, hy, W, H) => {   // the sugegasa: a wide shallow straw cone
    const y = hy - H * 0.3; fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.85, y + H * 0.08); g.lineTo(cx, y - H * 0.42); g.lineTo(cx + W * 0.85, y + H * 0.08); g.quadraticCurveTo(cx, y + H * 0.16, cx - W * 0.85, y + H * 0.08); g.closePath(); }, '#d8b878', W * 0.028);
    g.save(); g.beginPath(); g.moveTo(cx - W * 0.85, y + H * 0.08); g.lineTo(cx, y - H * 0.42); g.lineTo(cx + W * 0.85, y + H * 0.08); g.closePath(); g.clip(); for (let i = -12; i <= 12; i++) line([[cx, y - H * 0.42], [cx + i * W * 0.075, y + H * 0.12]], 1.5, 'rgba(110,80,30,0.45)'); formShade(cx - W * 0.85, y - H * 0.42, W * 1.7, H * 0.55, 0.8, 0); g.restore();
    line([[cx - W * 0.3, y + H * 0.1], [cx - W * 0.2, hy + H * 0.48]], 2, '#6b4428'); line([[cx + W * 0.3, y + H * 0.1], [cx + W * 0.2, hy + H * 0.48]], 2, '#6b4428');
  },
  prop: (hands, W) => { const [x, y] = hands[1]; line([[x - W * 0.08, y + W * 0.5], [x + W * 0.06, y - W * 0.75]], W * 0.035, '#9a6a44'); fillInk(() => { g.beginPath(); g.moveTo(x + W * 0.04, y - W * 0.74); g.lineTo(x + W * 0.16, y - W * 0.72); g.lineTo(x + W * 0.24, y - W * 0.5); g.lineTo(x + W * 0.13, y - W * 0.5); g.closePath(); }, '#8c939e', W * 0.014); },
};

export const RIKYO = {   // tea master: a grey topknot, a short beard, an olive haori with crests, a tea bowl
  name: 'RIKYO', role: 'tea master', cloth: '#8a8a5a', tw: 0.7, torso: 1.05, legs: 0.95, expr: 'cool', dir: -1,
  pose: { lean: 3, step: 0.03, tilt: -3, arms: [[-1, [-0.14, 0.22], [-0.04, 0.38]], [1, [0.14, 0.22], [0.04, 0.38]]] },
  skirt: { col: '#6a6670', len: 0.6, flare: 0.14, pleats: 5 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 6),
  detail: (cx, top, tw, T, W) => { yCollar(cx, top, tw, T, W, '#e9e2d0'); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.18, top - 4); g.lineTo(cx + s * tw * 0.14, top + T * 1.1); g.lineWidth = W * 0.05; g.strokeStyle = '#6e6e44'; g.stroke(); } kamon(cx - tw * 0.3, top + T * 0.3, W * 0.045); kamon(cx + tw * 0.3, top + T * 0.3, W * 0.045);
    line([[cx - tw * 0.14, top + T * 0.5], [cx + tw * 0.14, top + T * 0.5]], 4, '#f4efe6'); circle(cx, top + T * 0.5, W * 0.022, '#f4efe6', 1.5); },
  hair: (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.6, hy + H * 0.1); g.lineTo(cx + s * W * 0.6, hy - H * 0.4); g.quadraticCurveTo(cx + s * W * 0.4, hy - H * 0.3, cx + s * W * 0.38, hy - H * 0.05); g.quadraticCurveTo(cx + s * W * 0.42, hy + H * 0.05, cx + s * W * 0.6, hy + H * 0.1); g.closePath(); glossHair(cx, hy, W, H, GREY); } },
  hairOver: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.16, hy + H * 0.36); g.quadraticCurveTo(cx, hy + H * 0.62, cx + W * 0.16, hy + H * 0.36); g.quadraticCurveTo(cx, hy + H * 0.44, cx - W * 0.16, hy + H * 0.36); g.closePath(); }, GREY, W * 0.02); },
  hat: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx, hy - H * 0.52, W * 0.07, H * 0.09, 0, 0, TAU); }, GREY, W * 0.02); },
  prop: (hands, W) => { const [ax, ay] = hands[-1], [bx, by] = hands[1], x = (ax + bx) / 2, y = Math.min(ay, by) - W * 0.02;   // a chawan with green tea
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.13, y - W * 0.1); g.quadraticCurveTo(x - W * 0.12, y + W * 0.04, x, y + W * 0.04); g.quadraticCurveTo(x + W * 0.12, y + W * 0.04, x + W * 0.13, y - W * 0.1); g.closePath(); }, '#3b3330', W * 0.016);
    fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.1, W * 0.13, W * 0.03, 0, 0, TAU); }, '#7fae4a', W * 0.012); },
};

export const JAPAN = [KENJI, HANA, TARO, KAGE, JIRO, SORA, KAISHIN, AOI, GONBEI, RIKYO];
