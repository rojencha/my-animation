// "Hug, Not a Spreadsheet" cast: a couple at home after work. A NEW pair (not the Bird Test couple), dressed in
// current everyday trends: Maya in an oversized lavender blazer over a white ribbed tank with a chunky gold chain,
// a sleek claw-clip twist and gold hoops; Alex in a sage-green quarter-zip knit with a cream tee collar, a textured
// crop with a short fringe and a silver watch. House INK-PILL style: house face for everyone, identity from hair,
// outfit, one prop and a palette.
import { INK, TAU, ribbing, glossHair, formShade } from '../cast2d.js';
import { g, line, fillInk, circle, cap } from './kit.js';

export const TITLE = 'HUG, NOT A SPREADSHEET · CAST';

// ---------------- Maya ----------------
const LAV = '#b7a1dc', LAV_D = '#8d74bd', TANK = '#f6f2ea', GOLD = '#e2b545';
const blazer = (cx, top, tw, T) => {   // a soft wool-crepe grain + boxy shoulder seams
  g.save(); g.globalAlpha = 0.08; for (let y = top; y < top + T + 10; y += 5) { g.fillStyle = y % 10 ? '#fff' : '#3a2a50'; g.fillRect(cx - tw, y, tw * 2, 2); } g.restore();
};
const mayaTorso = (cx, top, tw, T, W) => {
  // the white ribbed tank in the open V of the blazer
  g.fillStyle = TANK; g.beginPath(); g.moveTo(cx - tw * 0.2, top - 4); g.lineTo(cx + tw * 0.2, top - 4); g.lineTo(cx + tw * 0.06, top + T * 0.62); g.lineTo(cx - tw * 0.06, top + T * 0.62); g.closePath(); g.fill();
  g.save(); g.clip(); for (let x = cx - tw * 0.2; x < cx + tw * 0.2; x += 5) line([[x, top], [x, top + T * 0.7]], 1.2, 'rgba(0,0,0,0.12)'); g.restore();
  // notched lapels, a shade darker, with a stitch line
  for (const s of [-1, 1]) {
    fillInk(() => { g.beginPath(); g.moveTo(cx + s * tw * 0.2, top - 4); g.lineTo(cx + s * tw * 0.42, top + T * 0.08); g.lineTo(cx + s * tw * 0.3, top + T * 0.2); g.lineTo(cx + s * tw * 0.36, top + T * 0.26); g.lineTo(cx + s * tw * 0.06, top + T * 0.66); g.closePath(); }, LAV_D, 2.2);
    line([[cx + s * tw * 0.3, top + T * 0.22], [cx + s * tw * 0.1, top + T * 0.6]], 1.2, 'rgba(255,255,255,0.35)');
  }
  // one oversized button, a welt pocket, the boxy hem
  circle(cx - tw * 0.1, top + T * 0.76, W * 0.02, '#e9e2f2', 1.6);
  line([[cx + tw * 0.14, top + T * 0.74], [cx + tw * 0.4, top + T * 0.72]], 2.6, 'rgba(40,20,60,0.45)');
  g.fillStyle = 'rgba(40,20,60,0.16)'; g.fillRect(cx - tw, top + T * 0.95, 2 * tw, T * 0.12);
  // a chunky gold chain on the tank
  for (let i = 0; i <= 8; i++) { const u = i / 8, x = cx - tw * 0.15 + tw * 0.3 * u, y = top + T * (0.12 + 0.16 * Math.sin(u * Math.PI)); g.beginPath(); g.ellipse(x, y, W * 0.018, W * 0.012, i % 2 ? 0.6 : -0.6, 0, TAU); g.lineWidth = W * 0.009; g.strokeStyle = GOLD; g.stroke(); }
};
const mayaHair = (cx, hy, W, H) => {   // sleek, centre-parted, pulled back (the hairline high so the brows stay clear)
  cap(cx, hy, W, H, '#2b1a14', -0.36, 0.0);
  line([[cx, hy - H * 0.7], [cx, hy - H * 0.36]], W * 0.012, 'rgba(255,255,255,0.28)');
};
const mayaBack = (cx, hy, W, H) => {   // the twist at the crown, held by a tortoiseshell claw clip
  fillInk(() => { g.beginPath(); g.ellipse(cx + W * 0.04, hy - H * 0.58, W * 0.22, H * 0.2, -0.2, 0, TAU); }, '#2b1a14', W * 0.02);
  g.beginPath(); g.ellipse(cx + W * 0.04, hy - H * 0.58, W * 0.22, H * 0.2, -0.2, 0, TAU); glossHair(cx + W * 0.04, hy - H * 0.58, W * 0.44, H * 0.4, '#2b1a14');
  fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.16, hy - H * 0.74, W * 0.36, H * 0.13, W * 0.05); }, '#b0703a', W * 0.016);
  for (const [dx, dy, r] of [[-0.08, -0.69, 0.025], [0.02, -0.66, 0.02], [0.11, -0.7, 0.022]]) { g.beginPath(); g.arc(cx + W * dx, hy + H * dy, W * r, 0, TAU); g.fillStyle = '#5a3216'; g.fill(); }
  for (let i = 0; i < 4; i++) line([[cx - W * 0.12 + i * W * 0.09, hy - H * 0.62], [cx - W * 0.13 + i * W * 0.09, hy - H * 0.54]], W * 0.014);
};
const mayaOver = (cx, hy, W, H) => {   // two face-framing strands at the temples + gold hoops
  for (const s of [-1, 1]) {
    fillInk(() => { g.beginPath(); g.moveTo(cx + s * W * 0.34, hy - H * 0.36); g.quadraticCurveTo(cx + s * W * 0.5, hy - H * 0.05, cx + s * W * 0.43, hy + H * 0.2); g.quadraticCurveTo(cx + s * W * 0.44, hy - H * 0.05, cx + s * W * 0.3, hy - H * 0.3); g.closePath(); }, '#2b1a14', W * 0.012);
    g.beginPath(); g.arc(cx + s * W * 0.49, hy + H * 0.26, W * 0.06, 0, TAU); g.lineWidth = W * 0.016; g.strokeStyle = INK; g.stroke(); g.lineWidth = W * 0.01; g.strokeStyle = GOLD; g.stroke();
  }
};
const MAYA_BASE = {
  name: 'MAYA', skin: 'tan', cloth: LAV, tw: 0.7, torso: 1.0, legs: 1.0, expr: 'cool', dir: 1,
  texture: blazer, detail: mayaTorso, hair: mayaHair, hairBack: mayaBack, hairOver: mayaOver,
};
export const MAYA = { ...MAYA_BASE, role: 'had the worst day · wants a hug', pose: { lean: -2, step: 0.06, tilt: 4, arms: [[-1, [-0.14, 0.26], [-0.06, 0.5]], [1, [0.14, 0.26], [0.06, 0.5]]] } };
/** home from work: the canvas tote on her shoulder */
export const MAYA_TOTE = { ...MAYA_BASE, name: 'MAYA · TOTE', role: 'home from work', expr: 'tired',
  pose: { lean: 4, step: 0.04, tilt: 8, arms: [[-1, [-0.14, 0.24], [-0.04, 0.48]], [1, [0.16, 0.22], [0.12, 0.46]]] },
  propBack: (cx, top, tw, T, W) => {   // a cream canvas tote with a black strap, a laptop sleeve sticking out
    const x = cx - tw * 0.62, y = top + T * 0.5;
    line([[cx - tw * 0.36, top + T * 0.04], [x - W * 0.04, y]], W * 0.03);
    fillInk(() => { g.beginPath(); g.rect(x - W * 0.08, y + W * 0.02, W * 0.08, W * 0.06); }, '#7a8ba6', 1.4);
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.17, y + W * 0.06, W * 0.26, W * 0.3, 5); }, '#ece4d2', W * 0.014);
    line([[x - W * 0.14, y + W * 0.12], [x + W * 0.06, y + W * 0.12]], 1.4, 'rgba(0,0,0,0.25)'); } };
/** deadpan: "I wanted a hug…" (arms crossed loosely) */
export const MAYA_DRY = { ...MAYA_BASE, name: 'MAYA · DRY', role: '"…not a quarterly strategy."', expr: 'cool',
  pose: { lean: 0, step: 0.04, tilt: -4, arms: [[-1, [-0.16, 0.2], [0.08, 0.32]], [1, [0.16, 0.2], [-0.08, 0.34]]] } };

// ---------------- Alex ----------------
const SAGE = '#8eac8c', SAGE_D = '#6f8f6e';
const alexTorso = (cx, top, tw, T, W) => {
  // the quarter-zip: a stand collar, the zip track and a silver pull, a cream tee collar peeking out
  fillInk(() => { g.beginPath(); g.ellipse(cx, top + T * 0.02, tw * 0.22, T * 0.06, 0, 0, Math.PI); }, '#efe6d2', 1.6);
  for (const s of [-1, 1]) fillInk(() => { g.beginPath(); g.moveTo(cx, top + T * 0.3); g.lineTo(cx + s * tw * 0.04, top - 2); g.lineTo(cx + s * tw * 0.3, top - 4); g.lineTo(cx + s * tw * 0.26, top + T * 0.08); g.closePath(); }, SAGE_D, 2);
  line([[cx, top + T * 0.02], [cx, top + T * 0.3]], W * 0.012, '#c9ccd2');
  fillInk(() => { g.beginPath(); g.roundRect(cx - W * 0.012, top + T * 0.26, W * 0.024, W * 0.07, 3); }, '#d8dbe0', 1.2);
  // a rib-knit hem band and cuffs read as stripes at the bottom
  g.fillStyle = SAGE_D; g.fillRect(cx - tw, top + T * 0.9, 2 * tw, T * 0.2);
  for (let x = cx - tw; x < cx + tw; x += 6) line([[x, top + T * 0.9], [x, top + T * 1.1]], 1.2, 'rgba(0,0,0,0.18)');
  // a small woven tab on the chest (no logo)
  fillInk(() => { g.beginPath(); g.rect(cx + tw * 0.18, top + T * 0.4, W * 0.05, W * 0.03); }, '#e8dcc0', 1);
};
const alexHair = (cx, hy, W, H) => {   // textured crop: a short cap with a soft, choppy fringe kept above the brows
  cap(cx, hy, W, H, '#1f1612', -0.33, 0.02);
  for (let i = 0; i < 7; i++) { const x = cx - W * 0.3 + i * W * 0.1; fillInk(() => { g.beginPath(); g.moveTo(x - W * 0.05, hy - H * 0.36); g.quadraticCurveTo(x, hy - H * (0.24 + (i % 2) * 0.03), x + W * 0.06, hy - H * 0.36); g.closePath(); }, '#1f1612', W * 0.01); }
};
const alexBack = (cx, hy, W, H) => {   // texture on top: a few loose curls above the crown
  for (const [dx, dy, r] of [[-0.26, -0.58, 0.08], [-0.12, -0.66, 0.085], [0.03, -0.68, 0.085], [0.17, -0.65, 0.08], [0.29, -0.56, 0.07]]) fillInk(() => { g.beginPath(); g.arc(cx + W * dx, hy + H * dy, W * r, 0, TAU); }, '#1f1612', W * 0.018);
  
};
const watch = (hands, W) => { const [x, y] = hands[-1]; fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.035, y - W * 0.075, W * 0.07, W * 0.035, 3); }, '#c9ccd2', W * 0.01); };
const ALEX_BASE = {
  name: 'ALEX', skin: 'deep', cloth: SAGE, tw: 0.68, torso: 1.02, legs: 1.04, dir: -1,
  texture: (cx, top, tw, T) => ribbing(cx, top, tw, T, null, 10), detail: alexTorso, hair: alexHair, hairBack: alexBack,
};
export const ALEX = { ...ALEX_BASE, role: 'loves her · fixes everything', expr: 'neutral', prop: watch,
  pose: { lean: 2, step: 0.06, tilt: -4, arms: [[-1, [-0.14, 0.24], [-0.06, 0.48]], [1, [0.14, 0.24], [0.06, 0.48]]] } };
/** the eager fixer: one finger up, talking fast */
export const ALEX_FIX = { ...ALEX_BASE, name: 'ALEX · FIX', role: '"Email your manager. Make a spreadsheet."', expr: 'laugh', prop: watch,
  pose: { lean: -6, step: 0.08, tilt: -7, arms: [[-1, [-0.2, 0.04], [-0.28, -0.18]], [1, [0.16, 0.2], [0.1, 0.42]]] }, };
/** with the laptop open, a spreadsheet on the screen */
export const ALEX_LAPTOP = { ...ALEX_BASE, name: 'ALEX · LAPTOP', role: 'before you open Excel…', expr: 'laugh',
  pose: { lean: -2, step: 0.06, tilt: -5, arms: [[-1, [-0.16, 0.24], [-0.04, 0.5]], [1, [0.16, 0.24], [0.04, 0.5]]] },
  prop: (hands, W) => {
    const x = (hands[-1][0] + hands[1][0]) / 2, y = (hands[-1][1] + hands[1][1]) / 2;
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.3, y - W * 0.36, W * 0.6, W * 0.36, 6); }, '#4a4f5a', W * 0.016);   // the lid
    fillInk(() => { g.beginPath(); g.rect(x - W * 0.26, y - W * 0.32, W * 0.52, W * 0.28); }, '#f4f7f4', 1);
    g.fillStyle = '#2e8b57'; g.fillRect(x - W * 0.26, y - W * 0.32, W * 0.52, W * 0.045);
    for (let r = 0; r < 5; r++) line([[x - W * 0.26, y - W * (0.23 - r * 0.045)], [x + W * 0.26, y - W * (0.23 - r * 0.045)]], 1.2, 'rgba(0,0,0,0.25)');
    for (let c = 1; c < 4; c++) line([[x - W * 0.26 + c * W * 0.13, y - W * 0.275], [x - W * 0.26 + c * W * 0.13, y - W * 0.04]], 1.2, 'rgba(0,0,0,0.25)');
    fillInk(() => { g.beginPath(); g.roundRect(x - W * 0.34, y - W * 0.02, W * 0.68, W * 0.05, 4); }, '#9aa0aa', W * 0.012); } };
/** asking, softly: open hands */
export const ALEX_ASK = { ...ALEX_BASE, name: 'ALEX · ASK', role: '"Comfort, advice, or a plan?"', expr: 'neutral', prop: watch,
  pose: { lean: 4, step: 0.05, tilt: 7, arms: [[-1, [-0.2, 0.18], [-0.3, 0.3]], [1, [0.2, 0.18], [0.3, 0.3]]] } };

export const HUG = [MAYA, MAYA_TOTE, MAYA_DRY, ALEX, ALEX_FIX, ALEX_LAPTOP, ALEX_ASK];
// seated versions (the sofa scenes): hips on the seat, knees out, shins down to the floor
export const MAYA_SIT = { ...MAYA, name: 'MAYA · SEATED', role: 'on the sofa', expr: 'tired', sit: 0.85, pose: { ...MAYA.pose, lean: 3, tilt: 6 } };
export const ALEX_SIT = { ...ALEX_ASK, name: 'ALEX · SEATED', role: 'on the sofa', sit: 0.85 };
HUG.push(MAYA_SIT, ALEX_SIT);
