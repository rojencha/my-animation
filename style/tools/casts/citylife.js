// CITY LIFE cast: ten everyday people for future shorts (work, family, health, relationships). House INK-PILL style:
// the house face and construction for everyone; identity comes from hair, a researched outfit, one signature and a
// small palette. No stereotyped features: skin tone is only a fill, faces never change.
//  PRIYA  ER nurse: ceil-teal scrubs (V-neck, chest pocket), stethoscope round the neck, a retractable badge reel
//  OMAR   bike courier: a reflective-banded windbreaker, a cross-body messenger bag, a cycling cap with the brim flipped up
//  ZOE    teen gamer: an oversized mint hoodie with drawstrings, a headset round the neck, a bob with a blue streak
//  GRACE  park-run grandma: a cobalt tracksuit with white side stripes, a sun visor, grey curls
//  KAI    plant parent: a mustard tee under denim dungarees (brass buttons), a bandana, a potted monstera
//  NOOR   teacher: a forest-green cardigan, a lanyard with an ID card, a dusty-rose hijab, a stack of marked books
//  MILES  new dad: a flannel check shirt, a soft baby carrier with the baby peeking out
//  LUZ    firefighter: a tan turnout coat with lime + silver reflective bands, a red helmet with a front shield
//  THEO   fitness coach: a coral training top, a whistle on a lanyard, a terry headband, a high-top fade
//  MEI    busker: a denim jacket with a sherpa collar and enamel pins, a guitar on her back, blunt bangs
import { INK, TAU, ribbing, quilt, cable, stripes, glossHair, formShade, eggPath, ink, rnd } from '../cast2d.js';
import { g, line, fillInk, circle, cap, headband } from './kit.js';

export const TITLE = 'CITY LIFE CAST';
const idle = { lean: 2, step: 0.06, tilt: -3, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] };
const twill = (cx, top, tw, T, a = 0.08) => { g.save(); g.globalAlpha = a; for (let d = -T; d < tw * 2; d += 6) line([[cx - tw + d, top], [cx - tw + d + T * 0.5, top + T * 1.1]], 1.4, '#000'); g.restore(); };
const hem = (cx, top, tw, T, col) => { g.fillStyle = col; g.fillRect(cx - tw, top + T * 0.92, 2 * tw, T * 0.18); };

// ---------------- PRIYA ----------------
const TEAL = '#2e9e9a', TEAL_D = '#23807c';
export const PRIYA = {
  name: 'PRIYA', role: 'ER nurse · stethoscope + badge reel', skin: 'brown', cloth: TEAL, tw: 0.66, torso: 1.0, legs: 1.02, expr: 'cool', dir: 1, pose: idle,
  texture: (cx, top, tw, T) => twill(cx, top, tw, T, 0.06),
  detail: (cx, top, tw, T, W) => {
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.2, top - 4); g.lineTo(cx, top + T * 0.3); g.lineTo(cx + tw * 0.2, top - 4); g.closePath(); }, '#7a4f38', 2);   // V-neck (skin)
    line([[cx - tw * 0.2, top - 2], [cx, top + T * 0.3], [cx + tw * 0.2, top - 2]], W * 0.03, TEAL_D);
    fillInk(() => { g.beginPath(); g.rect(cx - tw * 0.38, top + T * 0.36, tw * 0.24, T * 0.18); }, TEAL_D, 1.6);   // chest pocket, pens
    for (const [dx, c] of [[0.06, '#e5473b'], [0.13, '#2f5fd0']]) line([[cx - tw * 0.38 + tw * dx, top + T * 0.3], [cx - tw * 0.38 + tw * dx, top + T * 0.38]], 3.5, c);
    hem(cx, top, tw, T, TEAL_D);
  },
  over: (cx, top, tw, T, W) => {   // stethoscope draped round the neck, the chest piece on the right; badge reel on the left pocket
    g.beginPath(); g.moveTo(cx - tw * 0.3, top + T * 0.5); g.quadraticCurveTo(cx - tw * 0.36, top + T * 0.02, cx, top + T * 0.02); g.quadraticCurveTo(cx + tw * 0.36, top + T * 0.02, cx + tw * 0.28, top + T * 0.6);
    g.lineWidth = W * 0.04; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.024; g.strokeStyle = '#5a6270'; g.stroke();
    circle(cx + tw * 0.28, top + T * 0.64, W * 0.045, '#d8dce2', W * 0.012); circle(cx + tw * 0.28, top + T * 0.64, W * 0.02, '#9aa3ad', 1);
    circle(cx - tw * 0.3, top + T * 0.52, W * 0.035, '#f6c13b', W * 0.01);
    line([[cx - tw * 0.3, top + T * 0.55], [cx - tw * 0.3, top + T * 0.66]], 1.5, '#555');
    fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.38, top + T * 0.66, tw * 0.17, T * 0.2, 3); }, '#ffffff', 1.4);
    g.fillStyle = '#e5473b'; g.fillRect(cx - tw * 0.38, top + T * 0.66, tw * 0.17, T * 0.04);
  },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#1c1412', -0.34, 0.05); line([[cx - W * 0.06, hy - H * 0.7], [cx - W * 0.06, hy - H * 0.37]], W * 0.01, 'rgba(255,255,255,0.25)'); },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx - W * 0.42, hy + H * 0.12, W * 0.17, H * 0.17, 0, 0, TAU); }, '#1c1412', W * 0.022); },
};

// ---------------- OMAR ----------------
const CHAR = '#33404f';
export const OMAR = {
  name: 'OMAR', role: 'bike courier · cycling cap, messenger bag', skin: 'tan', cloth: CHAR, tw: 0.66, torso: 0.98, legs: 1.06, expr: 'smug', dir: -1,
  pose: { lean: 5, step: 0.14, tilt: -4, arms: [[-1, [-0.14, 0.24], [-0.04, 0.48]], [1, [0.18, 0.2], [0.24, 0.36]]] },
  texture: (cx, top, tw, T) => { g.save(); g.globalAlpha = 0.1; for (let y = top; y < top + T; y += 14) line([[cx - tw, y], [cx + tw, y + 4]], 1.2, '#fff'); g.restore(); },
  detail: (cx, top, tw, T, W) => {
    line([[cx, top], [cx, top + T * 1.1]], W * 0.014, '#20262f');   // zip
    for (const y of [0.56, 0.62]) { g.fillStyle = y < 0.6 ? '#dfe5ea' : '#f08a24'; g.fillRect(cx - tw, top + T * y, 2 * tw, T * 0.04); }   // reflective + orange piping
    fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.02, tw * 0.24, T * 0.07, 0, 0, Math.PI); }, '#20262f', 1.6);
  },
  propBack: (cx, top, tw, T, W) => {   // the messenger bag: strap from the left shoulder, bag on the right hip, a reflective flap strip
    g.beginPath(); g.moveTo(cx - tw * 0.36, top + T * 0.02); g.lineTo(cx + tw * 0.5, top + T * 0.78); g.lineWidth = W * 0.07; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.05; g.strokeStyle = '#f08a24'; g.stroke();
    fillInk(() => { g.beginPath(); g.roundRect(cx + tw * 0.22, top + T * 0.66, W * 0.38, W * 0.3, 6); }, '#2a2e35', W * 0.016);
    fillInk(() => { g.beginPath(); g.roundRect(cx + tw * 0.22, top + T * 0.66, W * 0.38, W * 0.15, 6); }, '#3b414b', W * 0.012);
    g.fillStyle = '#dfe5ea'; g.fillRect(cx + tw * 0.25, top + T * 0.66 + W * 0.1, W * 0.32, W * 0.025);
  },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#1a1310', -0.3, 0.1); },
  hat: (cx, hy, W, H) => {   // a cotton cycling cap, three panels, the short brim flipped up
    const path = () => { g.beginPath(); g.moveTo(cx - W * 0.5, hy - H * 0.25); g.bezierCurveTo(cx - W * 0.5, hy - H * 0.78, cx + W * 0.5, hy - H * 0.78, cx + W * 0.5, hy - H * 0.25); g.closePath(); };
    path(); g.fillStyle = '#f4f1ea'; g.fill(); g.save(); path(); g.clip(); for (const [x, c] of [[-0.08, '#e5473b'], [0.0, '#2f5fd0'], [0.08, '#e5473b']]) { g.fillStyle = c; g.fillRect(cx + W * x - W * 0.03, hy - H * 0.8, W * 0.06, H * 0.6); } formShade(cx - W * 0.5, hy - H * 0.8, W, H * 0.55, 0.8, 0); g.restore(); path(); ink(W * 0.035);
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.28, hy - H * 0.26); g.quadraticCurveTo(cx, hy - H * 0.5, cx + W * 0.28, hy - H * 0.26); g.quadraticCurveTo(cx, hy - H * 0.32, cx - W * 0.28, hy - H * 0.26); g.closePath(); }, '#2a2e35', W * 0.022);
  },
  hairOver: (cx, hy, W, H) => {   // a short boxed beard along the jaw
    g.beginPath(); g.moveTo(cx - W * 0.42, hy + H * 0.05); g.quadraticCurveTo(cx - W * 0.4, hy + H * 0.45, cx, hy + H * 0.5); g.quadraticCurveTo(cx + W * 0.4, hy + H * 0.45, cx + W * 0.42, hy + H * 0.05);
    g.quadraticCurveTo(cx + W * 0.33, hy + H * 0.36, cx, hy + H * 0.4); g.quadraticCurveTo(cx - W * 0.33, hy + H * 0.36, cx - W * 0.42, hy + H * 0.05); g.closePath(); g.fillStyle = '#1a1310'; g.fill(); ink(W * 0.012);
  },
};

// ---------------- ZOE ----------------
const MINT = '#9fe0c8', MINT_D = '#7cc6ab';
export const ZOE = {
  name: 'ZOE', role: 'teen gamer · headset, oversized hoodie', skin: 'light', cloth: MINT, tw: 0.76, torso: 0.94, legs: 0.94, expr: 'laugh', dir: 1, blush: 1,
  pose: { lean: -2, step: 0.08, tilt: 5, arms: [[-1, [-0.16, 0.24], [-0.04, 0.5]], [1, [0.16, 0.24], [0.04, 0.5]]] },
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 14),
  behind: (cx, top, tw, T, W) => { fillInk(() => { g.beginPath(); g.ellipse(cx, top + 6, tw * 0.5, T * 0.16, 0, 0, TAU); }, MINT_D, W * 0.03); },   // the hood
  detail: (cx, top, tw, T, W) => {
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.32, top + T * 0.6); g.lineTo(cx + tw * 0.32, top + T * 0.6); g.lineTo(cx + tw * 0.4, top + T * 0.9); g.lineTo(cx - tw * 0.4, top + T * 0.9); g.closePath(); }, MINT_D, 2);
    for (const s of [-1, 1]) { line([[cx + s * W * 0.07, top + T * 0.04], [cx + s * W * 0.08, top + T * 0.42]], W * 0.018, '#ffffff'); circle(cx + s * W * 0.08, top + T * 0.45, W * 0.014, '#c9ccd2', 1); }
    hem(cx, top, tw, T, MINT_D);
  },
  over: (cx, top, tw, T, W) => {   // the headset resting round her neck: band at the back, ear cups at the collar
    for (const s of [-1, 1]) { fillInk(() => { g.beginPath(); g.ellipse(cx + s * tw * 0.3, top + T * 0.06, W * 0.075, W * 0.09, s * 0.3, 0, TAU); }, '#2a2a34', W * 0.016); g.beginPath(); g.ellipse(cx + s * tw * 0.3, top + T * 0.06, W * 0.04, W * 0.05, s * 0.3, 0, TAU); g.fillStyle = '#7ee0ff'; g.fill(); }
    line([[cx - tw * 0.3, top + T * 0.0], [cx, top - W * 0.04], [cx + tw * 0.3, top + T * 0.0]], W * 0.03, '#2a2a34');
  },
  hairBack: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.35); g.bezierCurveTo(cx - W * 0.72, hy - H * 0.8, cx + W * 0.72, hy - H * 0.8, cx + W * 0.6, hy + H * 0.35); g.lineTo(cx - W * 0.6, hy + H * 0.35); g.closePath(); glossHair(cx, hy, W, H, '#6b3f2a'); g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.35); g.bezierCurveTo(cx - W * 0.72, hy - H * 0.8, cx + W * 0.72, hy - H * 0.8, cx + W * 0.6, hy + H * 0.35); g.lineTo(cx - W * 0.6, hy + H * 0.35); ink(W * 0.035); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#6b3f2a', -0.32, -0.05); g.save(); g.beginPath(); g.rect(cx + W * 0.16, hy - H, W * 0.12, H * 0.7); g.clip(); cap(cx, hy, W, H, '#4fb8e8', -0.32, -0.05); g.restore(); },
};

// ---------------- GRACE ----------------
const COBALT = '#2f5fd0';
export const GRACE = {
  name: 'GRACE', role: 'park-run grandma · visor, tracksuit', skin: 'deep', cloth: COBALT, tw: 0.66, torso: 1.0, legs: 0.98, expr: 'determined', dir: -1, pose: { lean: 7, step: 0.22, tilt: -2, arms: [[-1, [-0.02, 0.2], [0.18, 0.14]], [1, [0.18, 0.22], [0.28, 0.06]]] },
  texture: (cx, top, tw, T) => { for (const s of [-1, 1]) for (const k of [0, 1]) { g.fillStyle = '#ffffff'; g.fillRect(cx + s * tw * (0.42 + k * 0.06) - 2, top, 4, T * 1.1); } },
  detail: (cx, top, tw, T, W) => {
    line([[cx, top + T * 0.02], [cx, top + T * 1.1]], W * 0.014, '#1f3f8f'); circle(cx, top + T * 0.18, W * 0.016, '#d8dbe0', 1);
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.26, top - 4); g.lineTo(cx, top + T * 0.12); g.lineTo(cx + tw * 0.26, top - 4); g.lineTo(cx + tw * 0.24, top + T * 0.06); g.lineTo(cx, top + T * 0.18); g.lineTo(cx - tw * 0.24, top + T * 0.06); g.closePath(); }, '#ffffff', 1.4);
    hem(cx, top, tw, T, '#1f3f8f');
  },
  hairBack: (cx, hy, W, H) => { for (const [dx, dy, r] of [[-0.44, -0.2, 0.12], [-0.32, -0.5, 0.13], [-0.1, -0.62, 0.13], [0.14, -0.62, 0.13], [0.34, -0.5, 0.13], [0.46, -0.2, 0.12], [-0.5, 0.06, 0.1], [0.5, 0.06, 0.1]]) fillInk(() => { g.beginPath(); g.arc(cx + W * dx, hy + H * dy, W * r, 0, TAU); }, '#d2ced6', W * 0.016); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#d2ced6', -0.34, 0.0); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx - W * 0.25 + i * W * 0.1, hy - H * 0.4, W * 0.05, 0, Math.PI); g.lineWidth = 2; g.strokeStyle = 'rgba(90,80,100,0.5)'; g.stroke(); } },
  hat: (cx, hy, W, H) => {   // a white sun visor: band + a long curved peak
    fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.52, hy - H * 0.36, W * 1.04, H * 0.13, H * 0.06); }, '#f6f4ee', W * 0.026);
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.34, hy - H * 0.25); g.quadraticCurveTo(cx + W * 0.05, hy - H * 0.06, cx + W * 0.46, hy - H * 0.25); g.quadraticCurveTo(cx + W * 0.05, hy - H * 0.2, cx - W * 0.34, hy - H * 0.25); g.closePath(); }, '#f6f4ee', W * 0.024);
    g.fillStyle = COBALT; g.fillRect(cx - W * 0.1, hy - H * 0.34, W * 0.2, H * 0.09);
  },
};

// ---------------- KAI ----------------
const MUST = '#f2c94c', DENIM = '#3f5f8f';
export const KAI = {
  name: 'KAI', role: 'plant parent · dungarees, bandana, monstera', skin: 'warm', cloth: MUST, tw: 0.68, torso: 1.0, legs: 1.0, expr: 'laugh', dir: 1,
  pose: { lean: 0, step: 0.08, tilt: 5, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.24], [-0.02, 0.4]]] },
  texture: (cx, top, tw, T) => twill(cx, top, tw, T, 0.05),
  detail: (cx, top, tw, T, W) => {   // the dungaree bib, straps, brass buttons, a front pocket
    fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.3, top + T * 0.3, tw * 0.6, T * 0.8, 6); }, DENIM, 2);
    g.fillStyle = DENIM; g.fillRect(cx - tw, top + T * 0.72, 2 * tw, T * 0.4); twill(cx, top + T * 0.3, tw, T * 0.8, 0.12);
    for (const s of [-1, 1]) { line([[cx + s * tw * 0.4, top - 4], [cx + s * tw * 0.26, top + T * 0.34]], W * 0.06, DENIM); circle(cx + s * tw * 0.26, top + T * 0.36, W * 0.024, '#d9a63a', 1.4); }
    fillInk(() => { g.beginPath(); g.rect(cx - tw * 0.14, top + T * 0.44, tw * 0.28, T * 0.16); }, '#4c6fa3', 1.4);
    g.save(); g.setLineDash([4, 4]); g.strokeStyle = '#f2c94c'; g.lineWidth = 1.5; g.strokeRect(cx - tw * 0.27, top + T * 0.33, tw * 0.54, T * 0.38); g.restore();
  },
  prop: (hands, W) => {   // a monstera in a terracotta pot held at the hip
    const [x, y] = hands[1];
    for (const [a, s] of [[-0.9, 1], [-0.3, 1.15], [0.3, 1]]) { g.save(); g.translate(x + W * 0.02, y - W * 0.12); g.rotate(a); fillInk(() => { g.beginPath(); g.ellipse(0, -W * 0.2 * s, W * 0.13 * s, W * 0.17 * s, 0, 0, TAU); }, '#3f8f4f', W * 0.012); for (const k of [-1, 1]) line([[0, -W * 0.22 * s], [k * W * 0.11 * s, -W * 0.26 * s]], 2, '#f3ece0'); line([[0, 0], [0, -W * 0.33 * s]], 1.5, '#2c6b3a'); g.restore(); }
    fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.13, y - W * 0.14); g.lineTo(x + W * 0.17, y - W * 0.14); g.lineTo(x + W * 0.13, y + W * 0.1); g.lineTo(x - W * 0.09, y + W * 0.1); g.closePath(); }, '#c8693e', W * 0.014);
    fillInk(() => { g.beginPath(); g.rect(x - W * 0.15, y - W * 0.18, W * 0.34, W * 0.06); }, '#b55a32', W * 0.012);
  },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx, hy - H * 0.64, W * 0.17, H * 0.16, 0, 0, TAU); }, '#3a2418', W * 0.02); },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#3a2418', -0.34, 0.0); },
  hat: (cx, hy, W, H) => headband(cx, hy, W, H, '#d1495b', '#f4d4d8', -0.42),
};

// ---------------- NOOR ----------------
const FOREST = '#3f7a5a', ROSE = '#c98a8a', ROSE_D = '#a96d6e';
export const NOOR = {
  name: 'NOOR', role: 'teacher · hijab, lanyard, marking', skin: 'tan', cloth: FOREST, tw: 0.68, torso: 1.04, legs: 0.98, expr: 'smug', dir: -1,
  pose: { lean: -2, step: 0.05, tilt: -4, arms: [[-1, [-0.06, 0.28], [0.2, 0.36]], [1, [0.14, 0.26], [0.06, 0.5]]] },
  texture: (cx, top, tw, T) => cable(cx, top, tw, T),
  behind: (cx, top, tw, T, W) => { fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.08, tw * 0.56, T * 0.2, 0, 0, TAU); }, ROSE, W * 0.03); },   // the hijab's drape on the shoulders
  detail: (cx, top, tw, T, W) => {
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.16, top - 4); g.lineTo(cx, top + T * 0.5); g.lineTo(cx + tw * 0.16, top - 4); g.closePath(); }, '#efe6d2', 1.6);
    line([[cx, top + T * 0.5], [cx, top + T * 1.1]], W * 0.02, 'rgba(0,0,0,0.3)');
    for (let i = 0; i < 4; i++) circle(cx + W * 0.03, top + T * (0.56 + i * 0.12), W * 0.016, '#e9d6a8', 1);
    hem(cx, top, tw, T, '#336649');
  },
  over: (cx, top, tw, T, W) => {   // the drape over the chest + a lanyard with an ID card
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.48, top - 2); g.quadraticCurveTo(cx - tw * 0.1, top + T * 0.34, cx + tw * 0.48, top - 2); g.quadraticCurveTo(cx, top + T * 0.08, cx - tw * 0.48, top - 2); g.closePath(); }, ROSE, W * 0.02);
    line([[cx - tw * 0.12, top + T * 0.2], [cx - tw * 0.06, top + T * 0.5]], W * 0.016, '#2f5fd0'); line([[cx + tw * 0.12, top + T * 0.2], [cx - tw * 0.02, top + T * 0.5]], W * 0.016, '#2f5fd0');
    fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.14, top + T * 0.5, tw * 0.2, T * 0.24, 3); }, '#ffffff', 1.4); g.fillStyle = '#2f5fd0'; g.fillRect(cx - tw * 0.14, top + T * 0.5, tw * 0.2, T * 0.05);
  },
  prop: (hands, W) => { const [x, y] = hands[-1]; ['#e5473b', '#f2c94c', '#2f5fd0'].forEach((c, i) => fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.2 + i * 4, y - W * 0.06 - i * W * 0.05, W * 0.34, W * 0.05, 3); }, c, W * 0.01)); },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.ellipse(cx, hy + H * 0.02, W * 0.64, H * 0.64, 0, 0, TAU); }, ROSE, W * 0.035); },
  hair: (cx, hy, W, H) => {   // the hijab over the crown, a soft fold line framing the face
    g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.6); g.lineTo(cx - W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy + H * 0.6); g.lineTo(cx + W * 0.42, hy + H * 0.6);
    g.quadraticCurveTo(cx + W * 0.42, hy - H * 0.3, cx, hy - H * 0.36); g.quadraticCurveTo(cx - W * 0.42, hy - H * 0.3, cx - W * 0.42, hy + H * 0.6); g.closePath(); g.fillStyle = ROSE; g.fill();
    g.beginPath(); g.moveTo(cx + W * 0.42, hy + H * 0.6); g.quadraticCurveTo(cx + W * 0.42, hy - H * 0.3, cx, hy - H * 0.36); g.quadraticCurveTo(cx - W * 0.42, hy - H * 0.3, cx - W * 0.42, hy + H * 0.6); ink(W * 0.026);
    line([[cx - W * 0.52, hy - H * 0.1], [cx - W * 0.3, hy - H * 0.46]], 2.5, ROSE_D); line([[cx + W * 0.54, hy], [cx + W * 0.36, hy - H * 0.44]], 2.5, ROSE_D);
    circle(cx - W * 0.44, hy - H * 0.12, W * 0.014, '#e8c45a', 1);
  },
};

// ---------------- MILES ----------------
const PLAID = '#b04a3a';
export const MILES = {
  name: 'MILES', role: 'new dad · flannel + baby carrier', skin: 'light', cloth: PLAID, tw: 0.7, torso: 1.02, legs: 1.02, expr: 'tired', dir: 1,
  pose: { lean: -3, step: 0.06, tilt: 4, arms: [[-1, [-0.16, 0.24], [0.02, 0.44]], [1, [0.16, 0.24], [-0.02, 0.44]]] },
  texture: (cx, top, tw, T) => { g.save(); g.globalAlpha = 0.45; for (let x = -tw; x < tw; x += 22) { g.fillStyle = '#2b3550'; g.fillRect(cx + x, top, 8, T * 1.1); } for (let y = 0; y < T; y += 22) { g.fillStyle = '#2b3550'; g.fillRect(cx - tw, top + y, 2 * tw, 8); } g.restore(); g.save(); g.globalAlpha = 0.3; for (let x = -tw; x < tw; x += 22) line([[cx + x + 15, top], [cx + x + 15, top + T * 1.1]], 1.5, '#f4e1c8'); g.restore(); },
  detail: (cx, top, tw, T, W) => { line([[cx, top], [cx, top + T * 1.1]], 2, 'rgba(0,0,0,0.35)'); for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, top + T * 0.12); g.lineTo(cx + s * tw * 0.06, top - 3); g.lineTo(cx + s * tw * 0.3, top - 3); g.closePath(); }, '#8f3a2e', 1.6); },
  over: (cx, top, tw, T, W) => {   // the soft structured carrier: shoulder straps, a grey panel, the baby looking up at him
    for (const s of [-1, 1]) line([[cx + s * tw * 0.36, top - 2], [cx + s * tw * 0.3, top + T * 0.4]], W * 0.07, '#5b6370');
    fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.36, top + T * 0.3, tw * 0.72, T * 0.56, [W * 0.12, W * 0.12, W * 0.06, W * 0.06]); }, '#6f7884', W * 0.02);
    line([[cx - tw * 0.36, top + T * 0.82], [cx + tw * 0.36, top + T * 0.82]], W * 0.05, '#4b525c');
    const bx = cx, by = top + T * 0.27;
    fillInk(() => { eggPath(bx, by, W * 0.34, W * 0.29); }, '#f4e2cf', W * 0.018);
    g.save(); eggPath(bx, by, W * 0.34, W * 0.29); g.clip(); g.fillStyle = '#f2c94c'; g.fillRect(bx - W * 0.2, by - W * 0.2, W * 0.4, W * 0.11); g.restore();
    fillInk(() => { g.beginPath(); g.arc(bx, by - W * 0.15, W * 0.035, 0, TAU); }, '#f2c94c', 1.4);
    for (const s of [-1, 1]) { g.beginPath(); g.arc(bx + s * W * 0.06, by + W * 0.02, W * 0.022, Math.PI * 1.1, Math.PI * 1.9); ink(2.4); }
    g.beginPath(); g.arc(bx, by + W * 0.06, W * 0.02, 0, Math.PI); ink(2);
  },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#b5642f', -0.33, 0.05); for (let i = 0; i < 5; i++) line([[cx - W * 0.2 + i * W * 0.1, hy - H * 0.5], [cx - W * 0.16 + i * W * 0.1, hy - H * 0.38]], 2, 'rgba(255,255,255,0.25)'); },
  hairOver: (cx, hy, W, H) => { g.beginPath(); g.moveTo(cx - W * 0.44, hy + H * 0.12); g.quadraticCurveTo(cx - W * 0.4, hy + H * 0.46, cx, hy + H * 0.5); g.quadraticCurveTo(cx + W * 0.4, hy + H * 0.46, cx + W * 0.44, hy + H * 0.12); g.quadraticCurveTo(cx + W * 0.38, hy + H * 0.4, cx, hy + H * 0.44); g.quadraticCurveTo(cx - W * 0.38, hy + H * 0.4, cx - W * 0.44, hy + H * 0.12); g.closePath(); g.fillStyle = '#a8572a'; g.fill(); ink(W * 0.01); },
};

// ---------------- LUZ ----------------
const TAN = '#c7a95a', LIME = '#d4e84a';
export const LUZ = {
  name: 'LUZ', role: 'firefighter · turnout coat, red helmet', skin: 'warm', cloth: TAN, tw: 0.74, torso: 1.04, legs: 1.0, expr: 'determined', dir: -1,
  pose: { lean: -3, step: 0.12, tilt: -5, arms: [[-1, [-0.3, 0.2], [-0.06, 0.48]], [1, [0.3, 0.2], [0.06, 0.48]]] },
  texture: (cx, top, tw, T) => { g.save(); g.globalAlpha = 0.07; for (let x = -tw; x < tw; x += 4) line([[cx + x, top], [cx + x, top + T * 1.1]], 1, '#000'); g.restore(); },
  detail: (cx, top, tw, T, W) => {
    for (const y of [0.42, 0.9]) { g.fillStyle = LIME; g.fillRect(cx - tw, top + T * y, 2 * tw, T * 0.1); g.fillStyle = '#e2e6ea'; g.fillRect(cx - tw, top + T * (y + 0.032), 2 * tw, T * 0.036); }
    line([[cx, top + T * 0.05], [cx, top + T * 1.1]], W * 0.03, '#8a7438');
    for (let i = 0; i < 3; i++) fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.03, top + T * (0.2 + i * 0.22), W * 0.08, W * 0.03, 3); }, '#2a2a2a', 1);
    fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.02, tw * 0.28, T * 0.1, 0, 0, Math.PI); }, '#8a7438', 1.6);
    fillInk(() => { g.beginPath(); g.roundRect(cx + tw * 0.14, top + T * 0.2, W * 0.1, W * 0.14, 3); }, '#2a2a2a', 1.4);   // radio on the chest
  },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#2a1a12', -0.3, 0.02); },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.3, hy + H * 0.1); g.quadraticCurveTo(cx - W * 0.62, hy + H * 0.5, cx - W * 0.36, hy + H * 0.62); g.quadraticCurveTo(cx - W * 0.46, hy + H * 0.3, cx - W * 0.2, hy + H * 0.05); g.closePath(); }, '#2a1a12', W * 0.02); },
  hat: (cx, hy, W, H) => {   // a traditional-style helmet: a high dome, a long back brim, a leather front shield
    fillInk(() => { g.beginPath(); g.ellipse(cx + W * 0.05, hy - H * 0.3, W * 0.72, H * 0.12, 0, 0, TAU); }, '#b8231e', W * 0.03);
    const dome = () => { g.beginPath(); g.moveTo(cx - W * 0.5, hy - H * 0.3); g.bezierCurveTo(cx - W * 0.5, hy - H * 1.0, cx + W * 0.5, hy - H * 1.0, cx + W * 0.5, hy - H * 0.3); g.closePath(); };
    dome(); g.fillStyle = '#d7322c'; g.fill(); g.save(); dome(); g.clip(); formShade(cx - W * 0.5, hy - H * 1.0, W, H * 0.75, 0.9, 0); g.restore(); dome(); ink(W * 0.035);
    for (const x of [-0.25, 0, 0.25]) line([[cx + W * x, hy - H * 0.32], [cx + W * x * 0.6, hy - H * 0.85]], 2.5, 'rgba(0,0,0,0.3)');
    fillInk(() => { g.beginPath(); g.moveTo(cx - W * 0.14, hy - H * 0.36); g.lineTo(cx + W * 0.14, hy - H * 0.36); g.lineTo(cx + W * 0.12, hy - H * 0.72); g.quadraticCurveTo(cx, hy - H * 0.8, cx - W * 0.12, hy - H * 0.72); g.closePath(); }, '#2a2a2a', W * 0.016);
    txt7(cx, hy - H * 0.55, W * 0.13);
  },
};
const txt7 = (x, y, s) => { g.font = `900 ${s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2c94c'; g.fillText('7', x, y); };

// ---------------- THEO ----------------
const CORAL = '#ff6b5b';
export const THEO = {
  name: 'THEO', role: 'fitness coach · whistle, headband', skin: 'brown', cloth: CORAL, tw: 0.7, torso: 1.0, legs: 1.04, expr: 'laugh', dir: 1,
  pose: { lean: -2, step: 0.14, tilt: 4, arms: [[-1, [-0.3, 0.2], [-0.06, 0.48]], [1, [0.26, -0.02], [0.3, -0.32]]] },
  texture: (cx, top, tw, T) => { g.save(); g.globalAlpha = 0.12; for (let x = -tw; x < tw; x += 7) for (let y = 0; y < T; y += 7) { g.fillStyle = '#fff'; g.fillRect(cx + x + (y % 14 ? 3 : 0), top + y, 2, 2); } g.restore(); },
  detail: (cx, top, tw, T, W) => {
    for (const s of [-1, 1]) { g.fillStyle = '#2b2b33'; g.beginPath(); g.moveTo(cx + s * tw * 0.5, top + T * 0.1); g.lineTo(cx + s * tw * 0.36, top + T * 0.1); g.lineTo(cx + s * tw * 0.42, top + T * 1.1); g.lineTo(cx + s * tw * 0.56, top + T * 1.1); g.closePath(); g.fill(); }
    line([[cx, top], [cx, top + T * 0.34]], W * 0.014, '#2b2b33'); fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.02, tw * 0.22, T * 0.06, 0, 0, Math.PI); }, '#2b2b33', 1.4);
  },
  over: (cx, top, tw, T, W) => {   // a whistle on a lanyard
    line([[cx - tw * 0.2, top], [cx - tw * 0.06, top + T * 0.4]], W * 0.014, '#2f5fd0'); line([[cx + tw * 0.2, top], [cx + tw * 0.02, top + T * 0.4]], W * 0.014, '#2f5fd0');
    fillInk(() => { g.beginPath(); g.roundRect(cx - tw * 0.1, top + T * 0.4, W * 0.12, W * 0.07, 6); }, '#d8dce2', W * 0.012); circle(cx - tw * 0.04, top + T * 0.46, W * 0.016, '#9aa3ad', 1);
  },
  hair: (cx, hy, W, H) => { cap(cx, hy, W, H, '#17110e', -0.34, 0.0); },
  hairBack: (cx, hy, W, H) => { fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.4, hy - H * 0.82, W * 0.8, H * 0.5, W * 0.12); }, '#17110e', W * 0.024); g.beginPath(); g.roundRect(cx - W * 0.4, hy - H * 0.82, W * 0.8, H * 0.5, W * 0.12); glossHair(cx, hy - H * 0.57, W * 0.8, H * 0.5, '#17110e'); g.beginPath(); g.roundRect(cx - W * 0.4, hy - H * 0.82, W * 0.8, H * 0.5, W * 0.12); ink(W * 0.024); },
  hat: (cx, hy, W, H) => { g.save(); eggPath(cx, hy, W, H); g.clip(); g.fillStyle = '#f6f4ee'; g.fillRect(cx - W, hy - H * 0.42, 2 * W, H * 0.13); for (let x = -W; x < W; x += 5) line([[cx + x, hy - H * 0.42], [cx + x, hy - H * 0.29]], 1, 'rgba(0,0,0,0.12)'); g.beginPath(); g.rect(cx - W, hy - H * 0.42, 2 * W, H * 0.13); ink(W * 0.02); g.restore(); },
};

// ---------------- MEI ----------------
const JEAN = '#4f73a8';
export const MEI = {
  name: 'MEI', role: 'busker · denim + pins, guitar on her back', skin: 'porcelain', cloth: JEAN, tw: 0.68, torso: 1.0, legs: 1.02, expr: 'cool', dir: -1,
  pose: { lean: 3, step: 0.08, tilt: 4, arms: [[-1, [-0.12, 0.28], [-0.02, 0.52]], [1, [0.2, 0.14], [0.06, 0.02]]] },
  behind: (cx, top, tw, T, W) => {   // the guitar on her back: the neck and headstock over her right shoulder, the body behind her hip
    g.save(); g.translate(cx + tw * 0.1, top + T * 0.5); g.rotate(0.5);
    fillInk(() => { g.beginPath(); g.rect(-W * 0.04, -W * 1.2, W * 0.08, W * 0.9); }, '#6b3f22', W * 0.016);
    fillInk(() => { g.beginPath(); g.roundRect(-W * 0.07, -W * 1.42, W * 0.14, W * 0.24, 4); }, '#2a1c14', W * 0.016);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) circle(s * W * 0.09, -W * (1.38 - i * 0.07), W * 0.018, '#d8dce2', 1);
    fillInk(() => { g.beginPath(); g.ellipse(0, W * 0.1, W * 0.36, W * 0.44, 0, 0, TAU); }, '#c8823e', W * 0.03);
    g.restore();
  },
  texture: (cx, top, tw, T) => twill(cx, top, tw, T, 0.1),
  detail: (cx, top, tw, T, W) => {
    fillInk(() => { g.beginPath(); g.moveTo(cx - tw * 0.18, top - 4); g.lineTo(cx, top + T * 0.4); g.lineTo(cx + tw * 0.18, top - 4); g.closePath(); }, '#2b2b33', 1.4);   // black tee
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx + s * tw * 0.16, top - 4); g.lineTo(cx + s * tw * 0.5, top + T * 0.02); g.lineTo(cx + s * tw * 0.3, top + T * 0.24); g.lineTo(cx + s * tw * 0.04, top + T * 0.4); g.closePath(); }, '#efe3cf', 1.6);   // sherpa collar
    g.save(); g.setLineDash([4, 4]); line([[cx - tw * 0.5, top + T * 0.5], [cx + tw * 0.5, top + T * 0.5]], 1.5, '#e8b04a'); g.restore();
    for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.rect(cx + s * tw * 0.28 - tw * 0.1, top + T * 0.54, tw * 0.2, T * 0.14); }, '#45679a', 1.2);
    [['#e5473b', -0.3, 0.32], ['#f2c94c', -0.18, 0.4], ['#9fe0c8', 0.26, 0.36]].forEach(([c, x, y]) => circle(cx + tw * x, top + T * y, W * 0.028, c, 1.4));   // enamel pins
    g.fillStyle = '#45679a'; g.fillRect(cx - tw, top + T * 0.92, 2 * tw, T * 0.2);
  },
  hairBack: (cx, hy, W, H) => {   // straight hair to the collarbones, rounded at the ends, tucked behind the shoulders
    const p = () => { g.beginPath(); g.moveTo(cx - W * 0.56, hy - H * 0.1); g.bezierCurveTo(cx - W * 0.7, hy - H * 0.85, cx + W * 0.7, hy - H * 0.85, cx + W * 0.56, hy - H * 0.1); g.quadraticCurveTo(cx + W * 0.66, hy + H * 0.5, cx + W * 0.5, hy + H * 0.78); g.quadraticCurveTo(cx + W * 0.36, hy + H * 0.86, cx + W * 0.3, hy + H * 0.6); g.lineTo(cx - W * 0.3, hy + H * 0.6); g.quadraticCurveTo(cx - W * 0.36, hy + H * 0.86, cx - W * 0.5, hy + H * 0.78); g.quadraticCurveTo(cx - W * 0.66, hy + H * 0.5, cx - W * 0.56, hy - H * 0.1); g.closePath(); };
    p(); glossHair(cx, hy, W, H * 1.6, '#141217'); p(); ink(W * 0.035); },
  hair: (cx, hy, W, H) => {   // blunt bangs that stop above the brows
    g.beginPath(); g.moveTo(cx - W * 0.6, hy + H * 0.4); g.lineTo(cx - W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy - H * 0.7); g.lineTo(cx + W * 0.6, hy + H * 0.4); g.lineTo(cx + W * 0.46, hy + H * 0.4); g.quadraticCurveTo(cx + W * 0.4, hy - H * 0.2, cx + W * 0.36, hy - H * 0.3); g.lineTo(cx - W * 0.36, hy - H * 0.3); g.quadraticCurveTo(cx - W * 0.4, hy - H * 0.2, cx - W * 0.46, hy + H * 0.4); g.closePath(); glossHair(cx, hy, W, H, '#141217');
    g.beginPath(); g.moveTo(cx + W * 0.46, hy + H * 0.4); g.quadraticCurveTo(cx + W * 0.4, hy - H * 0.2, cx + W * 0.36, hy - H * 0.3); g.lineTo(cx - W * 0.36, hy - H * 0.3); g.quadraticCurveTo(cx - W * 0.4, hy - H * 0.2, cx - W * 0.46, hy + H * 0.4); ink(W * 0.026);
  },
};

export const CITYLIFE = [PRIYA, OMAR, ZOE, GRACE, KAI, NOOR, MILES, LUZ, THEO, MEI];
