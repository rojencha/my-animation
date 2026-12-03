// Ten Nepali tradition characters in the house ink-pill style (STYLE_GUIDE.md).
// The house face for everyone; identity comes from headwear / hair, a researched outfit, one prop and a palette:
// daura-suruwal + dhaka topi + istakot, the red Teej sari with pote beads, a Sherpa guide, a Sherpa woman's pangden apron,
// a Gurkha slouch hat + khukuri, the Newar haku patasi, a monk's maroon zen + yellow donka, a porter's doko + namlo + tokma,
// the madal drum and a plate of momo.
import { INK, TAU, rnd, eggPath, ink, ribbing, quilt, tweed, glossHair, formShade } from '../cast2d.js';
import { g, HAIR, GREY, line, fillInk, circle, scatter, cap } from './kit.js';

/** a horizontal band across the torso (sash / patuka / belt) */
const band = (cx, top, tw, T, col, y, h, edge = 'rgba(0,0,0,0.25)') => { g.fillStyle = col; g.fillRect(cx - tw, top + T * y, 2 * tw, T * h); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(cx - tw, top + T * y, 2 * tw, 2.5); g.fillStyle = edge; g.fillRect(cx - tw, top + T * (y + h) - 2.5, 2 * tw, 2.5); };
/** a bead necklace hanging from the collar: n beads along a U, cols cycle */
const beads = (cx, top, tw, T, cols, depth = 0.3, r = 2.6, n = 22) => { for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; circle(cx + Math.cos(a) * tw * 0.27, top - 2 + Math.sin(a) * T * depth, r, cols[i % cols.length], 0.8); } };
/** the dhaka topi: a tall cap, higher at the back, in a woven geometric dhaka pattern (or plain black: Bhadgaunle) */
const topi = (cx, hy, W, H, base, pattern) => {
  const b = hy - H * 0.29, path = () => { g.beginPath(); g.moveTo(cx - W * 0.4, b); g.lineTo(cx - W * 0.36, hy - H * 0.82); g.quadraticCurveTo(cx - W * 0.04, hy - H * 0.9, cx + W * 0.35, hy - H * 0.68); g.lineTo(cx + W * 0.4, b); g.quadraticCurveTo(cx, b + H * 0.05, cx - W * 0.4, b); g.closePath(); };
  path(); g.fillStyle = base; g.fill(); g.save(); path(); g.clip();
  if (pattern) for (let r = 0; r < 8; r++) { const y = hy - H * 0.86 + r * H * 0.075; g.beginPath(); for (let x = -0.45; x <= 0.45; x += 0.05) g.lineTo(cx + x * W, y + ((Math.round(x * 20) % 2) ? H * 0.028 : -H * 0.028)); g.lineWidth = 3.2; g.strokeStyle = pattern[r % pattern.length]; g.stroke(); for (let x = -0.4; x <= 0.4; x += 0.1) { g.beginPath(); g.arc(cx + x * W, y + H * 0.037, 1.8, 0, TAU); g.fillStyle = pattern[(r + 2) % pattern.length]; g.fill(); } }
  else { g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; for (let x = -0.4; x < 0.4; x += 0.035) line([[cx + x * W, b], [cx + x * W, hy - H]], 1.5, 'rgba(255,255,255,0.06)'); }
  formShade(cx - W * 0.4, hy - H * 0.9, W * 0.8, H * 0.62, 0.8, 0); g.restore(); path(); ink(W * 0.028);
};
/** a crossed front opening (daura) with tie strings */
const dauraFlap = (cx, top, tw, T, W) => { line([[cx - tw * 0.3, top - 2], [cx + tw * 0.34, top + T * 0.55]], 3, 'rgba(0,0,0,0.35)'); for (const t of [0.35, 0.7]) { const x = cx - tw * 0.3 + tw * 0.64 * t, y = top + T * 0.55 * t; line([[x, y], [x + W * 0.05, y + W * 0.06]], 2.2, '#8a8070'); line([[x, y], [x - W * 0.02, y + W * 0.07]], 2.2, '#8a8070'); } };
/** a front-buttoned waistcoat (istakot): two side panels that meet below a V */
const waistcoat = (cx, top, tw, T, W, col) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.6, top - 4); g.lineTo(cx + s * tw * 0.24, top - 4); g.lineTo(cx, top + T * 0.66); g.lineTo(cx, top + T * 1.2); g.lineTo(cx + s * tw * 0.6, top + T * 1.2); g.closePath(); g.fillStyle = col; g.fill(); }
  line([[cx - tw * 0.24, top - 4], [cx, top + T * 0.66], [cx + tw * 0.24, top - 4]], 2.5, 'rgba(0,0,0,0.5)'); line([[cx, top + T * 0.66], [cx, top + T * 1.2]], 2, 'rgba(0,0,0,0.5)');
  for (const y of [0.74, 0.86, 0.98]) { circle(cx - W * 0.02, top + T * y, W * 0.016, '#d9b24a', 1); }
  line([[cx + tw * 0.14, top + T * 0.62], [cx + tw * 0.34, top + T * 0.62]], 2.5, 'rgba(255,255,255,0.18)'); };
const parting = (cx, hy, W, H, col = 'rgba(255,255,255,0.18)') => line([[cx, hy - H * 0.52], [cx, hy - H * 0.33]], 2.4, col);

// =====================================================================================
export const BIKRAM = {   // daura-suruwal, a black istakot waistcoat, the dhaka topi, a namaste greeting
  name: 'BIKRAM', skin: 'brown', role: 'daura-suruwal + dhaka topi', cloth: '#efe9dc', tw: 0.66, torso: 1.0, legs: 1.0, expr: 'cool', dir: 1,
  pose: { lean: -2, step: 0.05, tilt: 3, arms: [[-1, [-0.12, 0.3], [0.28, 0.16]], [1, [0.12, 0.3], [-0.28, 0.16]]] },
  skirt: { col: '#efe9dc', len: 0.34, flare: 0.08, pleats: 0, hem: '#d9d0bc' },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 12),
  detail: (cx, top, tw, T, W) => { dauraFlap(cx, top, tw, T, W); waistcoat(cx, top, tw, T, W, '#26252e'); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.33, 0.12),
  hat: (cx, hy, W, H) => topi(cx, hy, W, H, '#f1e6d2', ['#c8283a', '#26252e', '#e8722a', '#2f6fa8', '#e8b04a']),
  prop: (hands, W) => { const x = (hands[-1][0] + hands[1][0]) / 2, y = (hands[-1][1] + hands[1][1]) / 2; fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.03, W * 0.045, W * 0.1, 0, 0, TAU); }, INK, 1); },
};

export const SITA = {   // a red Teej sari with gold border, pote beads + tilhari, a patuka, a tika, a puja plate
  name: 'SITA', skin: 'warm', role: 'Teej festival sari', cloth: '#c8202f', tw: 0.64, torso: 1.02, legs: 0.98, expr: 'neutral', blush: 1, dir: -1,
  pose: { lean: 2, step: 0.04, tilt: -5, arms: [[-1, [-0.13, 0.22], [-0.22, 0.28]], [1, [0.1, 0.26], [0.07, 0.5]]] },
  skirt: { col: '#c8202f', len: 0.82, flare: 0.06, pleats: 3, hem: '#e8b04a', texture: (x, y, w, h) => scatter(x, y, w, h, (a, b) => { g.beginPath(); g.arc(a, b, 2, 0, TAU); g.fillStyle = '#f2c14a'; g.fill(); }, 40) },
  texture: (cx, top, tw, T) => scatter(cx - tw / 2, top, tw, T, (a, b) => { g.beginPath(); g.arc(a, b, 2, 0, TAU); g.fillStyle = '#f2c14a'; g.fill(); }, 26),
  detail: (cx, top, tw, T, W) => {   // the pallu over the left shoulder, the patuka, the pote
    g.beginPath(); g.moveTo(cx + tw * 0.2, top - 4); g.lineTo(cx + tw * 0.6, top - 4); g.lineTo(cx + tw * 0.6, top + T * 0.4); g.lineTo(cx - tw * 0.6, top + T * 1.0); g.lineTo(cx - tw * 0.6, top + T * 0.7); g.closePath(); g.fillStyle = '#e03a3a'; g.fill();
    line([[cx + tw * 0.2, top - 4], [cx - tw * 0.6, top + T * 0.7]], W * 0.03, '#e8b04a'); line([[cx + tw * 0.6, top + T * 0.4], [cx - tw * 0.6, top + T * 1.0]], W * 0.03, '#e8b04a');
    band(cx, top, tw, T, '#f2c14a', 0.8, 0.1); beads(cx, top, tw, T, ['#2f9e4a', '#2f9e4a', '#58c16a']); fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.03, top + T * 0.28, W * 0.06, W * 0.1, 3); }, '#e8b04a', 1.4);
  },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx + W * 0.42, hy + H * 0.18, W * 0.14, H * 0.16, 0, 0, TAU); }, HAIR, W * 0.026); circle(cx + W * 0.5, hy + H * 0.08, W * 0.045, '#e03a3a', 1.5); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, HAIR, -0.32, 0.18); line([[cx, hy - H * 0.52], [cx, hy - H * 0.33]], 3, '#e03a3a'); },   // sindoor in the parting
  hat: (cx, hy, W, H) => circle(cx - W * 0.03, hy - H * 0.27, W * 0.03, '#d61f2c', 1.2),   // the tika
  prop: (hands, W) => { const [x, y] = hands[-1]; fillInk(() => { g.beginPath(); g.ellipse(x - W * 0.02, y - W * 0.03, W * 0.17, W * 0.045, 0, 0, TAU); }, '#d9a640', W * 0.014);   // a brass puja plate: marigolds + a diya
    for (let i = 0; i < 5; i++) circle(x - W * 0.12 + i * W * 0.045, y - W * 0.06, W * 0.025, i % 2 ? '#f39a2c' : '#ffc83a', 1);
    fillInk(() => { g.beginPath(); g.ellipse(x + W * 0.1, y - W * 0.07, W * 0.04, W * 0.02, 0, 0, TAU); }, '#b5643a', 1.2); fillInk(() => { g.beginPath(); g.ellipse(x + W * 0.1, y - W * 0.11, W * 0.012, W * 0.025, 0, 0, TAU); }, '#ffcf4a', 1); },
};

export const PEMBA = {   // a Sherpa mountain guide: down jacket, rope coil, red beanie with glacier goggles, ice axe
  name: 'PEMBA', skin: 'tan', role: 'Sherpa mountain guide', cloth: '#e8722a', tw: 0.72, torso: 1.0, legs: 0.98, expr: 'laugh', dir: 1,
  pose: { lean: -3, step: 0.12, tilt: 4, arms: [[-1, [-0.16, 0.2], [-0.2, 0.42]], [1, [0.14, 0.22], [0.16, 0.42]]] },
  texture: (cx, top, tw, T) => quilt(cx, top, tw, T),
  detail: (cx, top, tw, T, W) => { line([[cx, top], [cx, top + T * 1.1]], 3, '#2a2a33'); g.fillStyle = '#2a2a33'; g.fillRect(cx - tw * 0.3, top - 4, tw * 0.6, T * 0.08); },
  over: (cx, top, tw, T, W) => { for (let i = 0; i < 3; i++) { g.save(); g.translate(cx + i * 3, top + T * 0.48 + i * 3); g.rotate(-0.85); g.beginPath(); g.ellipse(0, 0, T * 0.62, W * 0.06, 0, 0, TAU); g.lineWidth = W * 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.028; g.strokeStyle = ['#3fae9e', '#2b8577', '#5cc4b4'][i]; g.stroke(); g.restore(); } },
  hair: (cx, hy, W, H) => { g.fillStyle = '#c8283a'; g.fillRect(cx - W, hy - H, 2 * W, H * 0.68); ribbing(cx, hy - H, W * 1.2, H * 0.68, null, 7); g.fillStyle = '#a81f2f'; g.fillRect(cx - W, hy - H * 0.44, 2 * W, H * 0.12); g.beginPath(); g.rect(cx - W, hy - H * 0.32, 2 * W, 0); line([[cx - W, hy - H * 0.32], [cx + W, hy - H * 0.32]], W * 0.022); },
  hat: (cx, hy, W, H) => { g.save(); eggPath(cx, hy, W, H); g.clip(); line([[cx - W * 0.6, hy - H * 0.39], [cx + W * 0.6, hy - H * 0.39]], W * 0.035, '#26252e'); g.restore(); for (const s of [-1, 1]) { fillInk(() => { g.beginPath(); g.roundRect(cx + s * W * 0.15 - W * 0.12, hy - H * 0.48, W * 0.24, H * 0.17, H * 0.08); }, '#2f5fa8', W * 0.02); line([[cx + s * W * 0.15 - W * 0.07, hy - H * 0.44], [cx + s * W * 0.15 - W * 0.02, hy - H * 0.38]], 3, 'rgba(255,255,255,0.8)'); } },
  prop: (hands, W) => { const [x, y] = hands[1]; line([[x - W * 0.02, y - W * 0.34], [x + W * 0.04, y + W * 0.44]], W * 0.05, INK); line([[x - W * 0.02, y - W * 0.34], [x + W * 0.04, y + W * 0.44]], W * 0.028, '#3a6fd8');
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.17, y - W * 0.33); g.quadraticCurveTo(x, y - W * 0.42, x + W * 0.16, y - W * 0.36); g.lineTo(x + W * 0.16, y - W * 0.32); g.quadraticCurveTo(x, y - W * 0.36, x - W * 0.17, y - W * 0.33); g.closePath(); }, '#c4cad4', W * 0.016); },
};

export const DOLMA = {   // a Sherpa woman: a dark chuba, a pink blouse, the striped pangden apron, coral + turquoise, wrapped braids
  name: 'DOLMA', skin: 'warm', role: 'Sherpa · pangden apron', cloth: '#3a2f3f', tw: 0.66, torso: 1.02, legs: 0.98, expr: 'smug', blush: 1, dir: -1,
  pose: { lean: 3, step: 0.05, tilt: -4, arms: [[-1, [-0.14, 0.22], [-0.2, 0.36]], [1, [0.1, 0.26], [0.07, 0.5]]] },
  skirt: { col: '#3a2f3f', len: 0.8, flare: 0.08, pleats: 0, texture: (x, y, w, h) => { const cols = ['#c8283a', '#f2b43c', '#3fae9e', '#2f6fa8', '#e46a8a', '#f4efe6', '#7d55a6']; for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x + w * 0.22, y + i * h / 16, w * 0.56, h / 16 + 0.5); } line([[x + w * 0.22, y], [x + w * 0.22, y + h]], 2.5); line([[x + w * 0.78, y], [x + w * 0.78, y + h]], 2.5); } },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 10),
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.24, top - 4); g.lineTo(cx + tw * 0.24, top - 4); g.lineTo(cx, top + T * 0.42); g.closePath(); g.fillStyle = '#e46a8a'; g.fill(); line([[cx - tw * 0.24, top - 4], [cx + tw * 0.06, top + T * 0.4]], 3, 'rgba(0,0,0,0.3)');
    const cols = ['#c8283a', '#f2b43c', '#3fae9e', '#2f6fa8', '#e46a8a', '#f4efe6', '#7d55a6']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(cx - tw * 0.18, top + T * 0.7 + i * T * 0.07, tw * 0.36, T * 0.07); }
    band(cx, top, tw, T, '#c8283a', 0.6, 0.1); beads(cx, top, tw, T, ['#d9573b', '#2fb0a8', '#e8b04a'], 0.26, 3.2, 14); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, HAIR, -0.32, 0.2); parting(cx, hy, W, H); },
  hat: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.46, hy - H * 0.36); g.quadraticCurveTo(cx, hy - H * 0.66, cx + W * 0.46, hy - H * 0.36); g.lineWidth = W * 0.1; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.07; g.strokeStyle = HAIR; g.stroke(); g.setLineDash([W * 0.05, W * 0.05]); g.lineWidth = W * 0.03; g.strokeStyle = '#c8283a'; g.stroke(); g.setLineDash([]); circle(cx + W * 0.3, hy - H * 0.47, W * 0.035, '#2fb0a8', 1.4); },
  prop: (hands, W) => { const [x, y] = hands[-1]; const bx = x - W * 0.02, by = y - W * 0.08;   // a copper tea kettle
    fillInk(() => { g.beginPath(); g.moveTo(bx - W * 0.12, by - W * 0.04); g.quadraticCurveTo(bx - W * 0.03, by - W * 0.24, bx + W * 0.12, by - W * 0.18); g.lineTo(bx + W * 0.07, by - W * 0.1); g.closePath(); }, '#c06a3a', W * 0.012);
    fillInk(() => { g.beginPath(); g.ellipse(bx, by, W * 0.1, W * 0.09, 0, 0, TAU); }, '#c06a3a', W * 0.016); line([[bx - W * 0.08, by - W * 0.03], [bx + W * 0.08, by - W * 0.03]], 3, '#e8b04a');
    g.beginPath(); g.arc(bx, by - W * 0.06, W * 0.09, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = W * 0.02; g.strokeStyle = INK; g.stroke(); },
};

export const GANESH = {   // a Gurkha soldier: the slouch hat (Hat Terai) with crossed-khukuri badge, olive uniform, khukuri on the belt
  name: 'GANESH', skin: 'tan', role: 'Gurkha soldier', cloth: '#5e6b45', tw: 0.68, torso: 1.0, legs: 1.02, expr: 'cool', dir: 1,
  pose: { lean: -2, step: 0.04, tilt: 2, arms: [[-1, [-0.06, 0.26], [-0.04, 0.5]], [1, [0.1, 0.24], [0.02, 0.48]]] },
  texture: (cx, top, tw, T) => tweed(cx - tw / 2, top, tw, T, 'rgba(255,255,255,0.13)', 'rgba(20,25,10,0.18)'),
  detail: (cx, top, tw, T, W) => { line([[cx, top], [cx, top + T * 0.8]], 2.5, 'rgba(0,0,0,0.35)'); for (const y of [0.2, 0.38, 0.56]) circle(cx, top + T * y, W * 0.013, '#3b4430', 0.8);
    for (const s of [-1, 1]) { fillInk(() => { g.beginPath(); g.rect(cx + s * tw * 0.24 - W * 0.07, top + T * 0.2, W * 0.14, T * 0.18); }, '#56623f', 2); fillInk(() => { g.beginPath(); g.rect(cx + s * tw * 0.24 - W * 0.075, top + T * 0.18, W * 0.15, T * 0.07); }, '#4d5838', 2); }
    band(cx, top, tw, T, '#3a3226', 0.8, 0.1); fillInk(() => { g.beginPath(); g.rect(cx - W * 0.04, top + T * 0.8, W * 0.08, T * 0.1); }, '#c9a24a', 2); },
  over: (cx, top, tw, T, W) => {   // the khukuri in its sheath, forward-curved, worn at the front of the belt
    fillInk(() => { g.beginPath(); g.moveTo(cx + tw * 0.1, top + T * 0.82); g.quadraticCurveTo(cx + tw * 0.5, top + T * 0.88, cx + tw * 0.62, top + T * 1.12); g.lineTo(cx + tw * 0.5, top + T * 1.12); g.quadraticCurveTo(cx + tw * 0.4, top + T * 0.96, cx + tw * 0.1, top + T * 0.92); g.closePath(); }, '#24201e', W * 0.014);
    circle(cx + tw * 0.57, top + T * 1.1, W * 0.02, '#c4cad4', 1.2); fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.12, top + T * 0.8, tw * 0.24, T * 0.11, 4); }, '#7a4a2a', W * 0.012); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.36, 0.08),
  hat: (cx, hy, W, H) => { g.save(); g.translate(cx, hy - H * 0.36); g.rotate(0.1);
    fillInk(() => { g.beginPath(); g.moveTo(-W * 0.36, 0); g.quadraticCurveTo(-W * 0.38, -H * 0.5, -W * 0.1, -H * 0.52); g.quadraticCurveTo(0, -H * 0.4, W * 0.1, -H * 0.52); g.quadraticCurveTo(W * 0.38, -H * 0.5, W * 0.36, 0); g.closePath(); }, '#7d6a48', W * 0.026);
    g.fillStyle = '#1f1d24'; g.fillRect(-W * 0.365, -H * 0.12, W * 0.73, H * 0.1);
    fillInk(() => { g.beginPath(); g.ellipse(0, 0, W * 0.76, H * 0.07, 0, 0, TAU); }, '#6f5d3e', W * 0.024);
    for (const s of [-1, 1]) line([[-W * 0.24 - W * 0.05, -H * 0.04 - s * H * 0.06], [-W * 0.24 + W * 0.05, -H * 0.04 + s * H * 0.06]], 3.4, '#dfe3ea'); g.restore(); },
};

export const LAXMI = {   // a Newar woman in haku patasi: a black sari with a red border, a white patuka, a bun with a flower, juju dhau
  name: 'LAXMI', skin: 'warm', role: 'Newar · haku patasi', cloth: '#1f1b22', tw: 0.64, torso: 1.02, legs: 0.98, expr: 'neutral', blush: 1, dir: 1,
  pose: { lean: -2, step: 0.03, tilt: 4, arms: [[-1, [-0.14, 0.22], [0.0, 0.36]], [1, [0.14, 0.22], [0.0, 0.36]]] },
  skirt: { col: '#1f1b22', len: 0.82, flare: 0.08, pleats: 4, hem: '#c8202f', texture: (x, y, w, h) => { g.fillStyle = '#c8202f'; g.fillRect(x + w * 0.62, y, w * 0.08, h); } },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.25, top - 4); g.lineTo(cx + tw * 0.25, top - 4); g.lineTo(cx, top + T * 0.3); g.closePath(); g.fillStyle = '#c8202f'; g.fill();
    line([[cx - tw * 0.6, top + T * 0.05], [cx + tw * 0.4, top + T * 0.62]], W * 0.045, '#c8202f'); band(cx, top, tw, T, '#f4f1ea', 0.66, 0.12); for (let i = 0; i < 5; i++) line([[cx + tw * 0.28 + i * 3, top + T * 0.78], [cx + tw * 0.28 + i * 3, top + T * 0.86]], 1.6, '#e6e1d4'); },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx - W * 0.3, hy - H * 0.46, W * 0.17, H * 0.15, 0, 0, TAU); }, HAIR, W * 0.028); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; circle(cx - W * 0.4 + Math.cos(a) * W * 0.04, hy - H * 0.54 + Math.sin(a) * W * 0.04, W * 0.028, '#f4efe6', 1); } circle(cx - W * 0.4, hy - H * 0.54, W * 0.02, '#f2b43c', 1); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, HAIR, -0.32, 0.2); parting(cx, hy, W, H); },
  hat: (cx, hy, W, H) => { g.beginPath(); g.arc(cx + W * 0.49, hy + H * 0.18, W * 0.04, 0, TAU); g.lineWidth = 3; g.strokeStyle = '#e0b040'; g.stroke(); },
  prop: (hands, W) => { const x = (hands[-1][0] + hands[1][0]) / 2, y = Math.min(hands[-1][1], hands[1][1]) - W * 0.02;   // juju dhau, Bhaktapur's "king curd", in a clay bowl
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.15, y - W * 0.1); g.quadraticCurveTo(x - W * 0.13, y + W * 0.05, x, y + W * 0.05); g.quadraticCurveTo(x + W * 0.13, y + W * 0.05, x + W * 0.15, y - W * 0.1); g.closePath(); }, '#b5643a', W * 0.016);
    fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.1, W * 0.15, W * 0.035, 0, 0, TAU); }, '#fbf3dc', W * 0.012); },
};

export const TENZIN = {   // a Buddhist monk: a maroon zen + shamthab, a yellow donka with blue piping, a shaved head, a hand prayer wheel
  name: 'TENZIN', skin: 'warm', role: 'Buddhist monk', cloth: '#8c1f2b', tw: 0.66, torso: 1.04, legs: 0.98, expr: 'laugh', dir: -1,
  pose: { lean: 2, step: 0.04, tilt: -4, arms: [[-1, [-0.1, 0.26], [-0.04, 0.5]], [1, [0.14, 0.2], [0.12, 0.36]]] },
  skirt: { col: '#7a1a26', len: 0.78, flare: 0.12, pleats: 5 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 12),
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.6, top - 4); g.lineTo(cx - tw * 0.02, top - 4); g.lineTo(cx + tw * 0.34, top + T * 0.56); g.lineTo(cx - tw * 0.6, top + T * 0.56); g.closePath(); g.fillStyle = '#e8b33a'; g.fill();
    line([[cx - tw * 0.02, top - 4], [cx + tw * 0.34, top + T * 0.56]], W * 0.022, '#2f6fa8'); line([[cx - tw * 0.08, top + T * 0.05], [cx + tw * 0.44, top + T * 0.75]], 3, 'rgba(0,0,0,0.35)'); },
  hair: (cx, hy, W, H) => { g.fillStyle = 'rgba(110,110,130,0.18)'; g.beginPath(); g.ellipse(cx, hy - H * 0.2, W * 0.5, H * 0.38, 0, Math.PI, TAU); g.fill(); },
  prop: (hands, W) => { const [x, y] = hands[1]; line([[x, y + W * 0.04], [x, y - W * 0.2]], W * 0.03, '#7a4a2a');
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.07, y - W * 0.36, W * 0.14, W * 0.16, 3); }, '#d9a640', W * 0.014); for (const t of [0.04, 0.12]) line([[x - W * 0.07, y - W * (0.36 - t)], [x + W * 0.07, y - W * (0.36 - t)]], 2, '#8a5a1a');
    circle(x, y - W * 0.39, W * 0.02, '#d9a640', 1); line([[x + W * 0.07, y - W * 0.28], [x + W * 0.15, y - W * 0.24]], 1.5, '#5a4a3a'); circle(x + W * 0.16, y - W * 0.235, W * 0.018, '#8c939e', 1); },
};

export const HARI = {   // a porter (bhariya): the doko basket carried by the namlo strap on the forehead, the T-shaped tokma rest stick
  name: 'HARI', skin: 'tan', role: 'porter (doko + namlo)', cloth: '#5c7fa6', tw: 0.64, torso: 0.98, legs: 1.0, expr: 'cool', dir: 1,
  pose: { lean: 8, step: 0.18, tilt: 3, arms: [[-1, [-0.14, 0.24], [-0.06, 0.48]], [1, [0.16, 0.16], [0.24, 0.3]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 8),
  detail: (cx, top, tw, T, W) => { line([[cx - tw * 0.2, top - 2], [cx, top + T * 0.22], [cx + tw * 0.2, top - 2]], 3, 'rgba(0,0,0,0.35)'); line([[cx, top + T * 0.22], [cx, top + T * 0.66]], 2.2, 'rgba(0,0,0,0.3)'); band(cx, top, tw, T, '#e9dcc0', 0.66, 0.1); },
  behind: (cx, top, tw, T, W) => { const bx = cx - W * 0.04, t = top - W * 0.78, b = top + T * 0.7, path = () => { g.beginPath(); g.moveTo(bx - W * 0.4, t); g.lineTo(bx + W * 0.4, t); g.lineTo(bx + W * 0.13, b); g.lineTo(bx - W * 0.13, b); g.closePath(); };
    for (const [x, y, r] of [[-0.2, -0.01, 0.14], [0.06, -0.06, 0.18], [0.26, 0.0, 0.12]]) fillInk(() => { g.beginPath(); g.ellipse(bx + x * W, t + y * W, r * W, r * W * 0.8, 0, Math.PI, TAU); g.closePath(); }, '#e9dcc0', W * 0.018);
    path(); g.fillStyle = '#c9925a'; g.fill(); g.save(); path(); g.clip(); for (let i = -12; i < 12; i++) { line([[bx + i * W * 0.06, t], [bx + i * W * 0.06 + W * 0.3, b]], 2, 'rgba(110,70,30,0.5)'); line([[bx + i * W * 0.06, t], [bx + i * W * 0.06 - W * 0.3, b]], 2, 'rgba(110,70,30,0.35)'); } formShade(bx - W * 0.4, t, W * 0.8, b - t, 0.8, 0); g.restore(); path(); ink(W * 0.026); line([[bx - W * 0.4, t + 4], [bx + W * 0.4, t + 4]], W * 0.03, '#8a5a2a'); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.34, 0.12),
  hat: (cx, hy, W, H) => { g.save(); eggPath(cx, hy, W, H); g.clip(); g.fillStyle = '#7a5230'; g.fillRect(cx - W, hy - H * 0.48, 2 * W, H * 0.13); for (let x = -W; x < W; x += W * 0.06) line([[cx + x, hy - H * 0.48], [cx + x + W * 0.03, hy - H * 0.35]], 1.6, 'rgba(255,230,190,0.35)'); g.beginPath(); g.rect(cx - W, hy - H * 0.48, 2 * W, H * 0.13); ink(W * 0.02); g.restore(); },
  prop: (hands, W, cx, top, tw, T) => { const [x, y] = hands[1]; line([[x + W * 0.04, y - W * 0.06], [x + W * 0.2, top + T + W * 1.0]], W * 0.05, INK); line([[x + W * 0.04, y - W * 0.06], [x + W * 0.2, top + T + W * 1.0]], W * 0.026, '#9a6a44'); fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.08, y - W * 0.1, W * 0.24, W * 0.06, W * 0.03); }, '#9a6a44', W * 0.014); },
};

export const BISHAL = {   // a kid in a white daura and red istakot, the black Bhadgaunle topi, playing the madal drum
  name: 'BISHAL', skin: 'tan', role: 'madal player (kid)', cloth: '#f4f1ea', tw: 0.62, torso: 0.86, legs: 0.86, expr: 'laugh', blush: 1, dir: -1,
  pose: { lean: 5, step: 0.14, tilt: -6, arms: [[-1, [-0.15, 0.18], [-0.16, 0.4]], [1, [0.15, 0.18], [0.16, 0.4]]] },
  skirt: { col: '#f4f1ea', len: 0.22, flare: 0.06, pleats: 0 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 12),
  detail: (cx, top, tw, T, W) => { dauraFlap(cx, top, tw, T, W); waistcoat(cx, top, tw, T, W, '#c8283a'); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, HAIR, -0.32, 0.12),
  hat: (cx, hy, W, H) => topi(cx, hy, W, H, '#26232b', null),
  prop: (hands, W, cx, top, tw, T) => { const [ax, ay] = hands[-1], [bx, by] = hands[1], y = (ay + by) / 2, x = (ax + bx) / 2, r = (bx - ax) / 2;
    line([[ax, y], [cx + tw * 0.4, top + T * 0.05]], W * 0.03, INK); line([[ax, y], [cx + tw * 0.4, top + T * 0.05]], W * 0.016, '#e8b04a');
    fillInk(() => { g.beginPath(); g.moveTo(x - r, y - W * 0.1); g.quadraticCurveTo(x, y - W * 0.2, x + r, y - W * 0.1); g.lineTo(x + r, y + W * 0.1); g.quadraticCurveTo(x, y + W * 0.2, x - r, y + W * 0.1); g.closePath(); }, '#9a5a2e', W * 0.018);
    g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(x - r + (i / 10) * 2 * r, y + (i % 2 ? W * 0.12 : -W * 0.12)); g.lineWidth = 2; g.strokeStyle = '#efe2c4'; g.stroke();
    for (const s of [-1, 1]) { fillInk(() => { g.beginPath(); g.ellipse(x + s * r, y, W * 0.045, W * 0.11, 0, 0, TAU); }, '#e0c9a0', W * 0.014); circle(x + s * r, y, W * 0.025, '#1f1d24', 0.5); } },
};

export const KAMALA = {   // a grandmother (hajurama) in a green sari and maroon shawl, a grey bun, a plate of momo
  name: 'KAMALA', skin: 'warm', role: 'grandma · momo', cloth: '#2f6a44', tw: 0.66, torso: 0.98, legs: 0.92, expr: 'smug', dir: 1,
  pose: { lean: -3, step: 0.04, tilt: 4, arms: [[-1, [-0.16, 0.2], [-0.02, 0.34]], [1, [0.18, 0.2], [0.06, 0.34]]] },
  skirt: { col: '#2f6a44', len: 0.74, flare: 0.08, pleats: 3, hem: '#e8b04a' },
  texture: (cx, top, tw, T) => scatter(cx - tw / 2, top, tw, T, (a, b) => { g.beginPath(); g.arc(a, b, 2.2, 0, TAU); g.fillStyle = 'rgba(232,176,74,0.7)'; g.fill(); }, 24),
  detail: (cx, top, tw, T, W) => band(cx, top, tw, T, '#e8b04a', 0.74, 0.08),
  over: (cx, top, tw, T, W) => {   // the shawl over both shoulders, fringed
    const path = () => { g.beginPath(); g.moveTo(cx - tw * 0.6, top + T * 0.62); g.lineTo(cx - tw * 0.6, top + T * 0.15); g.quadraticCurveTo(cx - tw * 0.55, top - T * 0.04, cx, top - T * 0.03); g.quadraticCurveTo(cx + tw * 0.55, top - T * 0.04, cx + tw * 0.6, top + T * 0.15); g.lineTo(cx + tw * 0.6, top + T * 0.62); g.lineTo(cx + tw * 0.3, top + T * 0.62); g.quadraticCurveTo(cx + tw * 0.2, top + T * 0.12, cx, top + T * 0.1); g.quadraticCurveTo(cx - tw * 0.2, top + T * 0.12, cx - tw * 0.3, top + T * 0.62); g.closePath(); };
    path(); g.fillStyle = '#8c2a3a'; g.fill(); g.save(); path(); g.clip(); ribbing(cx, top - T * 0.1, tw * 1.3, T * 0.8, null, 7); formShade(cx - tw * 0.6, top, tw * 1.2, T * 0.62, 0.8, 0); g.restore(); path(); ink(W * 0.022);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = cx + s * (tw * 0.32 + i * tw * 0.04); line([[x, top + T * 0.62], [x, top + T * 0.7]], 1.6, '#8c2a3a'); } },
  hairBack: (cx, hy, W, H) => { g.beginPath(); g.ellipse(cx + W * 0.18, hy - H * 0.48, W * 0.18, H * 0.16, 0, 0, TAU); glossHair(cx, hy - H * 0.5, W * 0.4, H * 0.3, GREY); g.beginPath(); g.ellipse(cx + W * 0.18, hy - H * 0.48, W * 0.18, H * 0.16, 0, 0, TAU); ink(W * 0.026); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, GREY, -0.33, 0.18); parting(cx, hy, W, H, 'rgba(0,0,0,0.18)'); },
  prop: (hands, W) => { const [ax, ay] = hands[-1], [bx, by] = hands[1], y = Math.min(ay, by) - W * 0.03, x = (ax + bx) / 2;   // a steel plate of momo + a bowl of tomato achar
    fillInk(() => { g.beginPath(); g.ellipse(x, y, W * 0.22, W * 0.05, 0, 0, TAU); }, '#c9cdd4', W * 0.014);
    for (let i = 0; i < 4; i++) { const mx = x - W * 0.14 + i * W * 0.075; fillInk(() => { g.beginPath(); g.moveTo(mx - W * 0.04, y - W * 0.01); g.quadraticCurveTo(mx - W * 0.04, y - W * 0.08, mx, y - W * 0.09); g.quadraticCurveTo(mx + W * 0.04, y - W * 0.08, mx + W * 0.04, y - W * 0.01); g.closePath(); }, '#fbf6ea', 1.5); line([[mx - W * 0.015, y - W * 0.08], [mx, y - W * 0.05], [mx + W * 0.015, y - W * 0.08]], 1.2, 'rgba(0,0,0,0.3)'); }
    fillInk(() => { g.beginPath(); g.ellipse(x + W * 0.17, y - W * 0.03, W * 0.045, W * 0.025, 0, 0, TAU); }, '#d8433c', 1.5); },
};

export const TITLE = 'NEPAL TRADITION CAST';
export const NEPAL = [BIKRAM, SITA, PEMBA, DOLMA, GANESH, LAXMI, TENZIN, HARI, BISHAL, KAMALA];
