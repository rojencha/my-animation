// "First Night" cast: Sam the traveller in Rome, the locals he meets, and the sleep-lab pair.
// House INK-PILL style: house face for everyone, identity from headwear / hair, outfit, one prop and a palette.
import { INK, TAU, rnd, eggPath, ink, ribbing, stripes, tweed, glossHair, formShade, stitch, outlineHeavy } from '../cast2d.js';
import { g, HAIR, GREY, line, fillInk, circle, scatter, cap } from './kit.js';

export const TITLE = 'FIRST NIGHT CAST';
const band = (cx, top, tw, T, col, y, h) => { g.fillStyle = col; g.fillRect(cx - tw, top + T * y, 2 * tw, T * h); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx - tw, top + T * (y + h) - 2.5, 2 * tw, 2.5); };
const waistcoat = (cx, top, tw, T, W, col, v = 0.5) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.6, top - 4); g.lineTo(cx + s * tw * 0.2, top - 4); g.lineTo(cx, top + T * v); g.lineTo(cx, top + T * 1.2); g.lineTo(cx + s * tw * 0.6, top + T * 1.2); g.closePath(); g.fillStyle = col; g.fill(); }
  line([[cx - tw * 0.2, top - 4], [cx, top + T * v], [cx + tw * 0.2, top - 4]], 2.5, 'rgba(0,0,0,0.5)'); line([[cx, top + T * v], [cx, top + T * 1.2]], 2, 'rgba(0,0,0,0.5)'); for (const y of [v + 0.1, v + 0.24, v + 0.38]) circle(cx - W * 0.02, top + T * y, W * 0.014, '#d9b24a', 1); };
const bowTie = (cx, top0, W, col) => { const top = top0 + W * 0.13; for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, top + W * 0.06); g.lineTo(cx + s * W * 0.09, top + W * 0.02); g.lineTo(cx + s * W * 0.09, top + W * 0.11); g.closePath(); }, col, W * 0.012); circle(cx, top + W * 0.065, W * 0.022, col, W * 0.01); };
const sideHair = (cx, hy, W, H, col, front = -0.34) => { cap(cx, hy, W, H, col, front, 0.12); line([[cx + W * 0.16, hy - H * 0.52], [cx + W * 0.12, hy - H * 0.34]], 2.4, 'rgba(255,255,255,0.25)'); };

// =====================================================================================
export const SAM = {   // the traveller: bucket hat, neck pillow, backpack, camera on a strap
  name: 'SAM', skin: 'brown', role: 'the traveller', cloth: '#e8a33a', tw: 0.66, torso: 0.98, legs: 1.02, expr: 'cool', dir: 1,
  pose: { lean: -3, step: 0.1, tilt: 4, arms: [[-1, [-0.14, 0.24], [-0.1, 0.48]], [1, [0.16, 0.2], [0.14, 0.42]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 9),
  detail: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.2, top - 4); g.quadraticCurveTo(cx, top + T * 0.14, cx + tw * 0.2, top - 4); g.lineWidth = W * 0.03; g.strokeStyle = '#c9862a'; g.stroke(); },
  behind: (cx, top, tw, T, W) => fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.5 - W * 0.16, top + T * 0.08, W * 0.34, T * 0.78, W * 0.1); }, '#c8402f', W * 0.026),
  over: (cx, top, tw, T, W) => {
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * tw * 0.34, top + T * 0.02); g.quadraticCurveTo(cx + s * tw * 0.3, top + T * 0.4, cx + s * tw * 0.36, top + T * 0.72); g.lineWidth = W * 0.06; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.035; g.strokeStyle = '#a8322a'; g.stroke(); }
    line([[cx - tw * 0.3, top + T * 0.02], [cx + tw * 0.06, top + T * 0.56]], W * 0.018);   // the camera strap
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.02, top + T * 0.5, W * 0.2, W * 0.13, 4); }, '#2a2a33', W * 0.014); circle(cx + W * 0.08, top + T * 0.5 + W * 0.065, W * 0.045, '#8fb6d9', W * 0.012); circle(cx + W * 0.15, top + T * 0.5 + W * 0.025, W * 0.012, '#e5473b', 0.5);
    g.beginPath(); g.moveTo(cx - tw * 0.5, top + T * 0.02); g.quadraticCurveTo(cx, top + T * 0.52, cx + tw * 0.5, top + T * 0.02);   // the neck pillow
    g.lineWidth = W * 0.13; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.095; g.strokeStyle = '#6fb7d6'; g.stroke(); g.lineWidth = W * 0.02; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke(); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, '#5a3a26', -0.33, 0.14),
  hat: (cx, hy, W, H) => {   // the bucket hat: soft crown, a brim sloping down, stitched rings
    const crown = () => { g.beginPath(); g.moveTo(cx - W * 0.37, hy - H * 0.36); g.quadraticCurveTo(cx - W * 0.38, hy - H * 0.86, cx, hy - H * 0.88); g.quadraticCurveTo(cx + W * 0.38, hy - H * 0.86, cx + W * 0.37, hy - H * 0.36); g.closePath(); };
    crown(); g.fillStyle = '#4f7a5a'; g.fill(); g.save(); crown(); g.clip(); formShade(cx - W * 0.38, hy - H * 0.9, W * 0.76, H * 0.56, 0.8, 0); g.restore(); crown(); ink(W * 0.026);
    stitch([[cx - W * 0.36, hy - H * 0.44], [cx + W * 0.36, hy - H * 0.44]]);
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.38, hy - H * 0.37); g.lineTo(cx + W * 0.38, hy - H * 0.37); g.lineTo(cx + W * 0.6, hy - H * 0.25); g.quadraticCurveTo(cx, hy - H * 0.33, cx - W * 0.6, hy - H * 0.25); g.closePath(); }, '#466e50', W * 0.026);
  },
};

export const MARCO = {   // the barista: white shirt, black waistcoat, bow tie, side-parted hair, an espresso
  name: 'MARCO', skin: 'light', role: 'barista', cloth: '#f4f1ea', tw: 0.66, torso: 1.0, legs: 1.0, expr: 'smug', dir: -1,
  pose: { lean: 2, step: 0.04, tilt: -4, arms: [[-1, [-0.14, 0.2], [-0.2, 0.3]], [1, [0.1, 0.26], [0.06, 0.5]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  detail: (cx, top, tw, T, W) => waistcoat(cx, top, tw, T, W, '#24232b', 0.5),
  over: (cx, top, tw, T, W) => bowTie(cx, top, W, '#24232b'),
  hair: (cx, hy, W, H) => sideHair(cx, hy, W, H, HAIR),
  prop: (hands, W) => { const [x, y] = hands[-1];   // an espresso cup on a saucer
    fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.03, W * 0.11, W * 0.025, 0, 0, TAU); }, '#f7f3ea', W * 0.012);
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.055, y - W * 0.12); g.lineTo(x + W * 0.055, y - W * 0.12); g.lineTo(x + W * 0.04, y - W * 0.045); g.lineTo(x - W * 0.04, y - W * 0.045); g.closePath(); }, '#f7f3ea', W * 0.012);
    g.beginPath(); g.arc(x + W * 0.065, y - W * 0.09, W * 0.022, -1.4, 1.4); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
    for (const dx of [-0.02, 0.02]) { g.beginPath(); g.moveTo(x + W * dx, y - W * 0.14); g.bezierCurveTo(x + W * (dx - 0.02), y - W * 0.18, x + W * (dx + 0.02), y - W * 0.2, x + W * dx, y - W * 0.24); g.lineWidth = 2; g.strokeStyle = 'rgba(120,110,120,0.6)'; g.stroke(); } },
};

export const GIULIA = {   // a scooter rider: an open-face helmet with sunglasses, a denim jacket, a red scarf, gelato
  name: 'GIULIA', skin: 'warm', role: 'scooter rider', cloth: '#3c6ea8', tw: 0.64, torso: 0.98, legs: 1.0, expr: 'laugh', blush: 1, dir: 1,
  pose: { lean: -4, step: 0.12, tilt: 5, arms: [[-1, [-0.14, 0.24], [-0.08, 0.5]], [1, [0.16, 0.16], [0.18, 0.22]]] },
  texture: (cx, top, tw, T) => { ribbing(cx, top, tw, T, null, 6); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) g.fillRect(cx - tw / 2 + rnd() * tw, top + rnd() * T, 3, 3); },
  detail: (cx, top, tw, T, W) => { stitch([[cx - tw * 0.4, top + T * 0.32], [cx - tw * 0.12, top + T * 0.32]]); stitch([[cx + tw * 0.12, top + T * 0.32], [cx + tw * 0.4, top + T * 0.32]]); line([[cx, top + T * 0.1], [cx, top + T * 1.1]], 2.5, 'rgba(0,0,0,0.3)'); for (const y of [0.45, 0.65, 0.85]) circle(cx + W * 0.03, top + T * y, W * 0.014, '#c9a24a', 1); },
  over: (cx, top, tw, T, W) => { g.beginPath(); g.moveTo(cx - tw * 0.38, top + T * 0.02); g.quadraticCurveTo(cx, top + T * 0.2, cx + tw * 0.38, top + T * 0.02); g.lineWidth = W * 0.1; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.07; g.strokeStyle = '#e5473b'; g.stroke();
    fillInk(() => { g.beginPath(); g.moveTo(cx + tw * 0.12, top + T * 0.1); g.lineTo(cx + tw * 0.3, top + T * 0.42); g.lineTo(cx + tw * 0.1, top + T * 0.44); g.closePath(); }, '#e5473b', W * 0.014); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, '#3b2418', -0.3, 0.3),
  hairBack: (cx, hy, W, H) => { for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.ellipse(cx + s * W * 0.46, hy + H * 0.28, W * 0.12, H * 0.26, s * 0.2, 0, TAU); }, '#3b2418', W * 0.026); },
  hat: (cx, hy, W, H) => {   // an open-face helmet + sunglasses pushed up on it
    const shell = () => { g.beginPath(); g.moveTo(cx - W * 0.5, hy - H * 0.02); g.quadraticCurveTo(cx - W * 0.56, hy - H * 0.92, cx, hy - H * 0.92); g.quadraticCurveTo(cx + W * 0.56, hy - H * 0.92, cx + W * 0.5, hy - H * 0.02); g.lineTo(cx + W * 0.4, hy - H * 0.02); g.quadraticCurveTo(cx + W * 0.4, hy - H * 0.33, cx, hy - H * 0.33); g.quadraticCurveTo(cx - W * 0.4, hy - H * 0.33, cx - W * 0.4, hy - H * 0.02); g.closePath(); };
    shell(); g.fillStyle = '#f1e6d2'; g.fill(); g.save(); shell(); g.clip(); g.fillStyle = '#e5473b'; g.fillRect(cx - W * 0.06, hy - H, W * 0.12, H); formShade(cx - W * 0.56, hy - H * 0.92, W * 1.12, H * 0.9, 0.8, 0); g.restore(); shell(); ink(W * 0.026);
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.ellipse(cx + s * W * 0.15, hy - H * 0.56, W * 0.12, H * 0.1, 0, 0, TAU); }, '#2a2a33', W * 0.018); line([[cx - W * 0.04, hy - H * 0.56], [cx + W * 0.04, hy - H * 0.56]], W * 0.02); },
  prop: (hands, W) => { const [x, y] = hands[1];   // a gelato cone, two scoops
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.06, y - W * 0.08); g.lineTo(x + W * 0.06, y - W * 0.08); g.lineTo(x, y + W * 0.08); g.closePath(); }, '#d9a25a', W * 0.012);
    circle(x - W * 0.02, y - W * 0.12, W * 0.055, '#ffd6dc', W * 0.012); circle(x + W * 0.025, y - W * 0.19, W * 0.05, '#9fd38a', W * 0.012); },
};

export const ROSA = {   // the trattoria nonna: grey curls, a dark dress, a white apron, a wooden spoon
  name: 'ROSA', skin: 'light', role: 'trattoria nonna', cloth: '#7d2a3a', tw: 0.68, torso: 0.98, legs: 0.9, expr: 'smug', dir: -1,
  pose: { lean: 3, step: 0.04, tilt: -4, arms: [[-1, [-0.16, 0.12], [-0.22, -0.04]], [1, [0.12, 0.26], [0.04, 0.46]]] },
  skirt: { col: '#7d2a3a', len: 0.62, flare: 0.1, pleats: 0, texture: (x, y, w, h) => { g.fillStyle = '#f7f3ea'; g.fillRect(x + w * 0.26, y, w * 0.48, h * 0.86); line([[x + w * 0.26, y], [x + w * 0.26, y + h * 0.86], [x + w * 0.74, y + h * 0.86], [x + w * 0.74, y]], 2.4); } },
  texture: (cx, top, tw, T) => scatter(cx - tw / 2, top, tw, T, (a, b) => { g.beginPath(); g.arc(a, b, 2.4, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); }, 30),
  detail: (cx, top, tw, T, W) => { g.fillStyle = '#f7f3ea'; g.beginPath(); g.roundRect(cx - tw * 0.24, top + T * 0.36, tw * 0.48, T * 0.8, 6); g.fill(); line([[cx - tw * 0.24, top + T * 0.36], [cx + tw * 0.24, top + T * 0.36]], 2.4); line([[cx - tw * 0.24, top + T * 0.36], [cx - tw * 0.4, top - 2]], 3, '#e6e1d4'); line([[cx + tw * 0.24, top + T * 0.36], [cx + tw * 0.4, top - 2]], 3, '#e6e1d4'); band(cx, top, tw, T, '#e6e1d4', 0.62, 0.06); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, GREY, -0.32, 0.16),
  hairBack: (cx, hy, W, H) => { for (const [x, y] of [[-0.42, -0.25], [-0.25, -0.5], [0, -0.58], [0.25, -0.5], [0.42, -0.25], [-0.5, 0.02], [0.5, 0.02]]) fillInk(() => { g.beginPath(); g.arc(cx + x * W, hy + y * H, W * 0.13, 0, TAU); }, GREY, W * 0.022); },
  prop: (hands, W) => { const [x, y] = hands[-1]; line([[x, y + W * 0.06], [x + W * 0.04, y - W * 0.3]], W * 0.05, INK); line([[x, y + W * 0.06], [x + W * 0.04, y - W * 0.3]], W * 0.028, '#c99a62'); fillInk(() => { g.beginPath(); g.ellipse(x + W * 0.045, y - W * 0.36, W * 0.05, W * 0.08, 0.1, 0, TAU); }, '#c99a62', W * 0.014); },
};

export const LUCA = {   // the waiter: white shirt, black tie, a long black apron, a plate of spaghetti held high
  name: 'LUCA', skin: 'tan', role: 'waiter', cloth: '#f4f1ea', tw: 0.64, torso: 1.0, legs: 1.02, expr: 'cool', dir: 1,
  pose: { lean: -2, step: 0.14, tilt: 3, arms: [[-1, [-0.14, 0.26], [-0.04, 0.5]], [1, [0.2, 0.0], [0.22, -0.24]]] },
  skirt: { col: '#24232b', len: 0.62, flare: 0.04, pleats: 0 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  detail: (cx, top, tw, T, W) => { line([[cx - tw * 0.2, top - 2], [cx, top + T * 0.18], [cx + tw * 0.2, top - 2]], 2.5, 'rgba(0,0,0,0.3)'); fillInk(() => { g.beginPath(); g.moveTo(cx, top + T * 0.1); g.lineTo(cx + W * 0.04, top + T * 0.18); g.lineTo(cx + W * 0.025, top + T * 0.6); g.lineTo(cx, top + T * 0.66); g.lineTo(cx - W * 0.025, top + T * 0.6); g.lineTo(cx - W * 0.04, top + T * 0.18); g.closePath(); }, '#24232b', 1.5); band(cx, top, tw, T, '#24232b', 0.66, 0.5); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, HAIR, -0.36, 0.1); },
  hat: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.3, hy - H * 0.42); g.quadraticCurveTo(cx - W * 0.1, hy - H * 0.75, cx + W * 0.3, hy - H * 0.55); g.quadraticCurveTo(cx + W * 0.05, hy - H * 0.5, cx - W * 0.3, hy - H * 0.42); g.closePath(); }, HAIR, W * 0.022); },   // a quiff
  prop: (hands, W) => { const [x, y] = hands[1];   // a plate of spaghetti al pomodoro, balanced on one hand
    fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.02, W * 0.2, W * 0.045, 0, 0, TAU); }, '#f7f3ea', W * 0.014);
    fillInk(() => { g.beginPath(); g.ellipse(x, y - W * 0.06, W * 0.13, W * 0.06, 0, Math.PI, TAU); g.closePath(); }, '#f2d27a', W * 0.012);
    for (let i = -3; i <= 3; i++) line([[x + i * W * 0.03, y - W * 0.03], [x + i * W * 0.02, y - W * 0.1]], 1.4, 'rgba(160,110,30,0.6)'); circle(x, y - W * 0.11, W * 0.04, '#d8433c', W * 0.01); circle(x + W * 0.02, y - W * 0.15, W * 0.016, '#4f9a4a', 0.5); },
};

export const LENA = {   // the sleep scientist: lab coat, glasses, a clipboard
  name: 'DR. LENA', skin: 'deep', role: 'sleep scientist', cloth: '#f6f4f0', tw: 0.66, torso: 1.04, legs: 1.0, expr: 'cool', dir: -1,
  pose: { lean: 2, step: 0.05, tilt: -4, arms: [[-1, [-0.14, 0.22], [-0.04, 0.38]], [1, [0.1, 0.26], [0.06, 0.5]]] },
  skirt: { col: '#f6f4f0', len: 0.3, flare: 0.06, pleats: 0 },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 16),
  detail: (cx, top, tw, T, W) => { g.fillStyle = '#3fae9e'; g.beginPath(); g.moveTo(cx - tw * 0.2, top - 4); g.lineTo(cx + tw * 0.2, top - 4); g.lineTo(cx, top + T * 0.34); g.closePath(); g.fill(); for (const s of [-1, 1]) line([[cx + s * tw * 0.2, top - 4], [cx + s * tw * 0.04, top + T * 0.5], [cx + s * tw * 0.04, top + T * 1.1]], 2.5, 'rgba(0,0,0,0.3)');
    fillInk(() => { g.beginPath(); g.rect(cx + tw * 0.14, top + T * 0.3, W * 0.12, T * 0.12); }, '#eceae4', 1.5); line([[cx + tw * 0.2, top + T * 0.26], [cx + tw * 0.2, top + T * 0.36]], 3, '#2f6fa8'); },
  hair: (cx, hy, W, H) => cap(cx, hy, W, H, '#2a1a16', -0.32, 0.2),
  hairBack: (cx, hy, W, H) => { g.beginPath(); g.ellipse(cx - W * 0.1, hy - H * 0.58, W * 0.16, H * 0.14, 0, 0, TAU); glossHair(cx, hy - H * 0.58, W * 0.32, H * 0.28, '#2a1a16'); g.beginPath(); g.ellipse(cx - W * 0.1, hy - H * 0.58, W * 0.16, H * 0.14, 0, 0, TAU); ink(W * 0.026); },
  glasses: (cx, hy, W, H) => { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * W * 0.15 - W * 0.1, hy - H * 0.04, W * 0.2, H * 0.17, 4); g.lineWidth = W * 0.016; g.strokeStyle = INK; g.stroke(); } line([[cx - W * 0.05, hy + H * 0.02], [cx + W * 0.05, hy + H * 0.02]], W * 0.014); },
  prop: (hands, W) => { const [x, y] = hands[-1]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.1, y - W * 0.22, W * 0.2, W * 0.26, 3); }, '#c99a62', W * 0.014); fillInk(() => { g.beginPath(); g.rect(x - W * 0.08, y - W * 0.18, W * 0.16, W * 0.2); }, '#fbf8f0', 1); fillInk(() => { g.beginPath(); g.rect(x - W * 0.04, y - W * 0.24, W * 0.08, W * 0.04); }, '#aab2bf', 1);
    for (let i = 0; i < 4; i++) line([[x - W * 0.06, y - W * (0.14 - i * 0.04)], [x + W * 0.05, y - W * (0.14 - i * 0.04)]], 1.4, 'rgba(0,0,0,0.35)'); },
};

export const BEN = {   // the sleep-lab volunteer: striped pyjamas, an EEG cap with electrodes and wires
  name: 'BEN', skin: 'porcelain', role: 'sleep-lab volunteer', cloth: '#9fc3e6', tw: 0.66, torso: 1.0, legs: 1.0, expr: 'sad', dir: 1,
  pose: { lean: -2, step: 0.04, tilt: 4, arms: [[-1, [-0.12, 0.26], [-0.06, 0.5]], [1, [0.12, 0.26], [0.06, 0.5]]] },
  texture: (cx, top, tw, T) => stripes(cx, top, tw, T, '#f4f1ea', 7),
  detail: (cx, top, tw, T, W) => { line([[cx, top + T * 0.12], [cx, top + T * 1.1]], 2.5, 'rgba(0,0,0,0.3)'); for (const y of [0.3, 0.5, 0.7, 0.9]) circle(cx + W * 0.03, top + T * y, W * 0.015, '#f4f1ea', 1); g.fillStyle = '#2f5f9a'; g.fillRect(cx - tw * 0.3, top - 4, tw * 0.6, T * 0.06); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#c98a4a', -0.34, 0.12); },
  hat: (cx, hy, W, H) => {   // an EEG cap: a mesh dome with electrodes, wires bundled off to the side
    const dome = () => { g.beginPath(); g.moveTo(cx - W * 0.47, hy - H * 0.2); g.quadraticCurveTo(cx - W * 0.5, hy - H * 0.82, cx, hy - H * 0.84); g.quadraticCurveTo(cx + W * 0.5, hy - H * 0.82, cx + W * 0.47, hy - H * 0.2); g.quadraticCurveTo(cx, hy - H * 0.36, cx - W * 0.47, hy - H * 0.2); g.closePath(); };
    dome(); g.fillStyle = 'rgba(240,236,228,0.55)'; g.fill(); g.save(); dome(); g.clip(); g.strokeStyle = 'rgba(40,40,50,0.35)'; g.lineWidth = 1.5; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * W * 0.08, hy - H); g.lineTo(cx + i * W * 0.08 + W * 0.2, hy); g.stroke(); g.beginPath(); g.moveTo(cx + i * W * 0.08, hy - H); g.lineTo(cx + i * W * 0.08 - W * 0.2, hy); g.stroke(); } g.restore(); dome(); ink(W * 0.022);
    const pts = [[-0.3, -0.36], [-0.1, -0.42], [0.1, -0.42], [0.3, -0.36], [-0.2, -0.62], [0, -0.68], [0.2, -0.62]];
    for (const [x, y] of pts) { g.beginPath(); g.moveTo(cx + x * W, hy + y * H); g.quadraticCurveTo(cx + W * 0.4, hy - H * 0.9, cx + W * 0.62, hy - H * 0.3); g.lineWidth = 1.6; g.strokeStyle = ['#e5473b', '#3fae9e', '#f2b43c', '#2f6fa8'][(x * 10 + 8) % 4 | 0]; g.stroke(); }
    for (const [x, y] of pts) circle(cx + x * W, hy + y * H, W * 0.03, '#d9dde4', W * 0.01);
    line([[cx + W * 0.62, hy - H * 0.3], [cx + W * 0.7, hy + H * 0.4]], W * 0.03, '#3a3a44'); },
};


// =====================================================================================
// The mallards (Rattenborg 1999 studied mallards sleeping in a row). Not people, so no figure():
// a duck(cx, y0, W, o) drawer in the same ink: doubled outline, form shading, the house dot eye + wedge brow.
//   o.sex 'drake' | 'hen', o.eye 'open' | 'closed', o.dir 1 (faces right) | -1, o.water true = floating (no feet)
const duckBody = (cx, by, W) => { g.beginPath(); g.moveTo(cx - W * 0.62, by - W * 0.12); g.quadraticCurveTo(cx - W * 0.86, by - W * 0.38, cx - W * 0.7, by - W * 0.2);   // tail flick
  g.quadraticCurveTo(cx - W * 0.6, by + W * 0.22, cx - W * 0.05, by + W * 0.24); g.quadraticCurveTo(cx + W * 0.5, by + W * 0.24, cx + W * 0.5, by - W * 0.06);
  g.quadraticCurveTo(cx + W * 0.42, by - W * 0.36, cx + W * 0.08, by - W * 0.3); g.quadraticCurveTo(cx - W * 0.35, by - W * 0.26, cx - W * 0.62, by - W * 0.12); g.closePath(); };
export const duck = (cx, y0, W, o = {}) => {
  const dir = o.dir ?? 1, drake = (o.sex ?? 'drake') === 'drake', by = y0 - W * (o.water ? 0.12 : 0.42);
  g.save(); g.translate(cx, 0); g.scale(dir, 1); g.translate(-cx, 0);
  if (!o.water) { g.save(); g.filter = 'blur(5px)'; g.beginPath(); g.ellipse(cx, y0 + 2, W * 0.55, W * 0.07, 0, 0, TAU); g.fillStyle = 'rgba(40,25,30,0.3)'; g.fill(); g.restore();
    for (const s of [-1, 1]) { line([[cx + s * W * 0.12, by + W * 0.2], [cx + s * W * 0.14, y0 - 4]], W * 0.03, INK); fillInk(() => { g.beginPath(); g.ellipse(cx + s * W * 0.14 + W * 0.06, y0 - 4, W * 0.09, W * 0.03, 0, 0, TAU); }, '#f08a2c', W * 0.014); } }
  // body
  duckBody(cx, by, W); g.fillStyle = drake ? '#b9b6ae' : '#a47a52'; g.fill();
  g.save(); duckBody(cx, by, W); g.clip();
  if (drake) { g.fillStyle = '#7a3e2a'; g.beginPath(); g.ellipse(cx + W * 0.4, by, W * 0.22, W * 0.26, 0, 0, TAU); g.fill();          // chestnut breast
    g.fillStyle = '#1d1a1f'; g.beginPath(); g.ellipse(cx - W * 0.66, by - W * 0.08, W * 0.18, W * 0.2, 0, 0, TAU); g.fill();            // black tail
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(cx - W * 0.5 + rnd() * W * 0.8, by - W * 0.2 + rnd() * W * 0.36, 3, 1.2); } }
  else for (let i = 0; i < 70; i++) { const x = cx - W * 0.6 + rnd() * W * 1.1, y = by - W * 0.25 + rnd() * W * 0.45; g.beginPath(); g.ellipse(x, y, W * 0.03, W * 0.015, -0.3, 0, TAU); g.fillStyle = rnd() < 0.5 ? 'rgba(60,35,20,0.5)' : 'rgba(240,215,170,0.45)'; g.fill(); }
  // the wing: a darker leaf with the blue-violet speculum stripe
  g.beginPath(); g.moveTo(cx - W * 0.5, by - W * 0.14); g.quadraticCurveTo(cx, by - W * 0.3, cx + W * 0.28, by - W * 0.04); g.quadraticCurveTo(cx - W * 0.05, by + W * 0.1, cx - W * 0.5, by - W * 0.14);
  g.fillStyle = drake ? '#8f8b84' : '#7d5838'; g.fill(); g.save(); g.clip(); g.fillStyle = '#3f4fb8'; g.beginPath(); g.moveTo(cx - W * 0.5, by - W * 0.14); g.lineTo(cx - W * 0.22, by - W * 0.24); g.lineTo(cx - W * 0.16, by - W * 0.06); g.lineTo(cx - W * 0.5, by - W * 0.1); g.fill(); g.restore();
  g.beginPath(); g.moveTo(cx - W * 0.5, by - W * 0.14); g.quadraticCurveTo(cx, by - W * 0.3, cx + W * 0.28, by - W * 0.04); g.quadraticCurveTo(cx - W * 0.05, by + W * 0.1, cx - W * 0.5, by - W * 0.14); g.lineWidth = W * 0.014; g.strokeStyle = 'rgba(27,21,23,0.55)'; g.stroke();
  formShade(cx - W * 0.86, by - W * 0.4, W * 1.36, W * 0.64, 1.0, 0.2);
  g.restore(); outlineHeavy(() => duckBody(cx, by, W), W, 0.03);
  if (drake) for (const s of [0, 1]) { g.beginPath(); g.arc(cx - W * 0.68 + s * W * 0.05, by - W * 0.3, W * 0.05, Math.PI * 0.2, Math.PI * 1.5); ink(W * 0.022); }   // the curled drake feathers
  // head on a short neck
  const hx = cx + W * 0.34, hy = by - W * 0.4, hr = W * 0.24;
  const head = () => { g.beginPath(); g.ellipse(hx, hy, hr * 1.05, hr * 0.92, 0, 0, TAU); };
  g.beginPath(); g.roundRect(hx - hr * 0.55, hy, hr * 1.1, W * 0.2, hr * 0.4); g.fillStyle = drake ? '#1f6b4a' : '#a47a52'; g.fill(); ink(W * 0.026);
  if (drake) { g.fillStyle = '#f4f1ea'; g.fillRect(hx - hr * 0.52, hy + W * 0.13, hr * 1.04, W * 0.035); }                               // white collar
  head(); g.fillStyle = drake ? '#1f6b4a' : '#a47a52'; g.fill();
  g.save(); head(); g.clip();
  if (drake) { const gr = g.createLinearGradient(hx - hr, hy - hr, hx + hr, hy + hr); gr.addColorStop(0, 'rgba(120,230,170,0.45)'); gr.addColorStop(0.5, 'rgba(60,120,200,0.15)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(hx - hr * 2, hy - hr * 2, hr * 4, hr * 4); }
  else { g.fillStyle = 'rgba(50,30,20,0.55)'; g.fillRect(hx - hr * 2, hy - hr * 0.1, hr * 4, hr * 0.14); }                                 // the hen's dark eye-stripe
  formShade(hx - hr, hy - hr, hr * 2, hr * 2, 0.8, 0.2); g.restore(); outlineHeavy(head, W, 0.028);
  // the bill
  fillInk(() => { g.beginPath(); g.moveTo(hx + hr * 0.75, hy - hr * 0.05); g.quadraticCurveTo(hx + hr * 1.75, hy - hr * 0.12, hx + hr * 1.8, hy + hr * 0.18); g.quadraticCurveTo(hx + hr * 1.3, hy + hr * 0.36, hx + hr * 0.72, hy + hr * 0.32); g.closePath(); }, drake ? '#f2c63a' : '#d98a3a', W * 0.022);
  // the house eye + wedge brow
  const ex = hx + hr * 0.3, ey = hy - hr * 0.08, er = W * 0.045;
  if ((o.eye ?? 'open') === 'open') { g.beginPath(); g.ellipse(ex, ey, er * 0.9, er * 1.15, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(ex - er * 0.3, ey - er * 0.45, er * 0.3, 0, TAU); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.moveTo(ex - er * 1.3, ey - er * 1.6); g.lineTo(ex + er * 1.4, ey - er * 2.1); g.lineTo(ex + er * 1.4, ey - er * 1.5); g.closePath(); g.fillStyle = INK; g.fill(); }
  else { g.beginPath(); g.arc(ex, ey - er * 0.6, er * 1.1, Math.PI * 0.15, Math.PI * 0.85); ink(W * 0.024); }
  g.restore();
};
export const DRAKE = { name: 'MALLARD (DRAKE)', role: 'end of the row · one eye open', draw: (x, y, W) => duck(x, y, W * 1.25, { sex: 'drake', eye: 'open', dir: -1 }) };
export const HEN = { name: 'MALLARD (HEN)', role: 'middle of the row · both eyes shut', draw: (x, y, W) => duck(x, y, W * 1.25, { sex: 'hen', eye: 'closed', dir: 1 }) };

export const ITALY = [SAM, MARCO, GIULIA, ROSA, LUCA, LENA, BEN, DRAKE, HEN];
