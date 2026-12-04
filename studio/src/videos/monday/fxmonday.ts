// Effect drawings for "The 'I'll Start Monday' Illusion" (flat ink cards drawn with the shared Pen).
// No words anywhere: symbols only (a dumbbell, a salad, a clock at ten, a calendar with Monday circled, a search graph
// with weekly spikes and a New Year firework, two brains, a clean page, a running shoe).
import { Pen, INK, SKIN } from "./toon";
import { clockIcon } from "./fxalarm";

type P2 = [number, number];
const TAU = Math.PI * 2;
const rect = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** a round white badge holding one plan icon (400 x 400): 0 dumbbell, 1 salad bowl, 2 moon + clock at ten */
export const fxPlan = (p: Pen, kind: number) => {
  p.ell(200, 200, 180, 180, "#fffaf0", 12);
  if (kind === 0) {
    p.band([[90, 200], [310, 200]], "#8d949c", 22, 8, "round");
    for (const s of [-1, 1]) for (const k of [0, 1]) { const x = 200 + s * (100 - k * 34); p.poly(rect(x - 16, 130 + k * 10, x + 16, 270 - k * 10), "#3a3d47", 9); }
  } else if (kind === 1) {
    for (const [x, y, r, c] of [[150, 175, 46, "#6fae3e"], [205, 150, 52, "#8ccf55"], [258, 178, 44, "#4f8f2e"], [232, 190, 22, "#e2453c"], [170, 196, 20, "#e2453c"], [205, 196, 18, "#f3b23a"]] as const)
      p.ell(x, y, r, r * 0.8, c, 8);
    p.poly([[80, 200], [320, 200], [290, 285], [110, 285]], "#3f6fb5", 10);
    p.stroke([[100, 225], [300, 225]], 6, "#fffaf0");
  } else {
    p.ell(150, 150, 60, 60, "#ffe27a", 9);
    p.ell(178, 132, 52, 52, "#fffaf0", 0);
    clockIcon(p, 240, 235, 90, 10, 0, true, "#3f6fb5");
  }
};

/** a wall calendar page (600 x 700): ring binding, red header, a 5 x 7 grid of date dots. circle = 0..1 drawn ring
 *  around the cell (col, row); fresh = a blank clean page instead of the grid */
export const fxCalendar = (p: Pen, col: number, row: number, circle: number, header = "#d23b3b", fresh = false, shine = 0) => {
  p.poly(rect(30, 60, 570, 680), "#fffdf6", 12);
  p.poly(rect(30, 60, 570, 170), header, 12);
  for (let i = 0; i < 6; i++) { const x = 85 + i * 86; p.ell(x, 60, 14, 26, null, 8); }
  if (!fresh) {
    for (let c = 0; c < 7; c++) p.stroke([[78 + c * 74, 200], [104 + c * 74, 200]], 10, c === 0 ? "#d23b3b" : "#9aa0ae");
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const x = 91 + c * 74, y = 260 + r * 86;
      p.stroke([[x - 12, y], [x + 12, y]], 9, r === 4 && c > 2 ? "#e4e6ec" : "#5a6070");
      if (r < 4 || c <= 2) p.stroke([[x - 12, y + 18], [x + 4, y + 18]], 6, "#c4c8d2");
    }
  } else if (shine > 0) {
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4, r0 = 60 * shine, r1 = 150 * shine; p.stroke([[300 + Math.cos(a) * r0, 420 + Math.sin(a) * r0], [300 + Math.cos(a) * r1, 420 + Math.sin(a) * r1]], 14, "#f3b23a"); }
    const r = 46 * shine, pts: P2[] = [];
    for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, rr = i % 2 ? r * 0.38 : r; pts.push([300 + Math.sin(q) * rr, 420 - Math.cos(q) * rr]); }
    p.poly(pts, "#ffd36b", 8);
  }
  if (circle > 0 && !fresh) {
    const x = 91 + col * 74, y = 266 + row * 86, pts: P2[] = [];
    const n = Math.max(2, Math.round(48 * circle));
    for (let i = 0; i <= n; i++) { const q = -1.9 + (i / 48) * TAU * 1.08; pts.push([x + Math.cos(q) * (44 + 4 * Math.sin(q * 3)), y + Math.sin(q) * 38]); }
    p.stroke(pts, 11, "#e2453c");
  }
};

/** the search-trend screen (900 x 560): a line with a bump every 7 days that falls through each week; k = reveal 0..1,
 *  pulse = weekly spike highlight 0..1, boom = the New Year spike 0..1 */
export const fxSearch = (p: Pen, k: number, pulse: number, boom: number) => {
  p.poly(rect(0, 0, 900, 560), "#14223f", 14);
  for (let x = 60; x < 900; x += 80) p.stroke([[x, 30], [x, 520]], 2, "#24375e");
  for (let y = 80; y < 560; y += 80) p.stroke([[30, y], [870, y]], 2, "#24375e");
  // magnifier icon in the corner
  p.ell(810, 70, 28, 28, null, 8); p.stroke([[830, 90], [855, 115]], 10, "#fffdf6"); p.ell(810, 70, 22, 22, null, 0);
  p.ell(810, 70, 28, 28, null, 0);
  const pts: P2[] = [], spikes: P2[] = [];
  const N = 120, x0 = 50, x1 = 850, base = 470;
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N, d = i % 14;
    let y = base - 150 + d * 9 + 8 * Math.sin(i * 1.7); // high on day 0 (Monday), sinking over the week
    if (d === 0) { y -= 50; spikes.push([x, y]); }
    if (i >= 98 && i <= 100) y = base - 150 - boom * (i === 99 ? 260 : 120); // New Year
    pts.push([x, y]);
  }
  const n = Math.max(2, Math.round(pts.length * k));
  p.stroke(pts.slice(0, n), 10, "#7dd3ff");
  if (pulse > 0) for (const [x, y] of spikes) if (x <= pts[n - 1][0]) p.ell(x, y, 16 * pulse, 16 * pulse, "#ffd36b", 5);
  if (boom > 0.05) {
    const [bx, by] = pts[99];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r0 = 30 * boom, r1 = 90 * boom; p.stroke([[bx + Math.cos(a) * r0, by + Math.sin(a) * r0], [bx + Math.cos(a) * r1, by + Math.sin(a) * r1]], 9, ["#ff6b8a", "#ffd36b", "#7dffb0"][i % 3]); }
    p.ell(bx, by, 14, 14, "#fffdf6", 5);
  }
  p.poly(rect(0, 0, 900, 560), null, 14);
};

/** a head in profile with a brain (used twice side by side); glow 0..1 lights the brain; older = grey hair + glasses */
const headBrain = (p: Pen, cx: number, cy: number, s: number, glow: number, older: boolean) => {
  if (glow > 0.02) p.ell(cx - 10 * s, cy - 70 * s, 150 * s * (0.7 + 0.3 * glow), 120 * s * (0.7 + 0.3 * glow), `rgba(255,214,90,${0.25 + 0.5 * glow})`, 0);
  const head: P2[] = [];
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU; head.push([cx + 150 * s * Math.cos(a) + (Math.cos(a) > 0 ? 12 * s * Math.cos(a) : 0), cy + 170 * s * Math.sin(a)]); }
  p.poly(head, SKIN, 10);
  p.poly([[cx + 150 * s, cy - 20 * s], [cx + 190 * s, cy + 30 * s], [cx + 152 * s, cy + 42 * s]], SKIN, 8);
  p.ell(cx + 100 * s, cy - 10 * s, 9 * s, 13 * s, INK, 0);
  p.arc(cx + 112 * s, cy + 90 * s, 24 * s, 12 * s, 20, 160, 8);
  if (older) {
    p.ell(cx + 100 * s, cy - 10 * s, 26 * s, 22 * s, null, 6);
    p.stroke([[cx + 74 * s, cy - 14 * s], [cx - 20 * s, cy - 30 * s]], 6);
    p.stroke([[cx + 108 * s, cy + 60 * s], [cx + 150 * s, cy + 58 * s]], 12 * s, "#c9c9d2");
  }
  const brain: P2[] = [];
  for (let i = 0; i <= 50; i++) { const a = (i / 50) * TAU, w = 1 + 0.06 * Math.sin(a * 9); brain.push([cx - 10 * s + 110 * s * w * Math.cos(a), cy - 80 * s + 75 * s * w * Math.sin(a)]); }
  const lit = glow > 0.5;
  p.poly(brain, lit ? "#ffb7c4" : "#b9b3c2", 9);
  for (const [a, b, c, d] of [[-80, -110, -20, -80], [0, -135, 20, -70], [40, -95, 85, -110], [-70, -50, 10, -60]]) p.line([[cx + a * s, cy + b * s], [cx + (a + c) / 2 * s, cy + (Math.min(b, d) - 18) * s], [cx + c * s, cy + d * s]], lit ? "#e88fa0" : "#958ea3", 7, false);
  if (older) { // grey hair over the brain cut-away
    p.arc(cx - 10 * s, cy - 80 * s, 128 * s, 98 * s, 200, 340, 14 * s, "#d9d9e2");
  }
};
/** the scanner monitor (900 x 560): "me now" (lit) and "me in ten years" (dims with dim 0..1) */
export const fxBrains = (p: Pen, dim: number, k: number) => {
  p.poly(rect(0, 0, 900, 560), "#101a2e", 14);
  for (let x = 60; x < 900; x += 80) p.stroke([[x, 30], [x, 520]], 2, "#1d2b47");
  const s = 0.95;
  headBrain(p, 215, 330, s, 1, false);
  if (k > 0) headBrain(p, 640, 330, s * k, 1 - dim, true);
  p.poly(rect(0, 0, 900, 560), null, 14);
};

/** an arrow from one figure to the other (500 x 200), drawn on with k */
export const fxArrow = (p: Pen, k: number) => {
  const x1 = 40 + 380 * k;
  p.line([[40, 100], [x1, 100]], "#fffdf6", 26);
  if (k > 0.6) p.poly([[x1 - 10, 50], [x1 + 60, 100], [x1 - 10, 150]], "#fffdf6", 10);
};

/** a heart / glow ring for Monday Ted (300 x 300) */
export const fxShine = (p: Pen, t: number) => {
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t, r0 = 70, r1 = 120 + 10 * Math.sin(t * 6 + i); p.stroke([[150 + Math.cos(a) * r0, 150 + Math.sin(a) * r0], [150 + Math.cos(a) * r1, 150 + Math.sin(a) * r1]], 12, "#ffd36b"); }
};

/** a big down arrow + runner glyph count (500 x 500): n of 6 runner dots still lit, the line falling */
export const fxDropoff = (p: Pen, k: number) => {
  p.poly(rect(0, 0, 500, 500), "#fffdf6", 12);
  p.poly(rect(0, 0, 500, 90), "#2c3d6e", 12);
  const pts: P2[] = [];
  for (let i = 0; i <= 40; i++) { const x = 40 + i * 10.5, u = i / 40; pts.push([x, 160 + 250 * (u < 0.25 ? 0 : (u - 0.25) / 0.75) ** 0.8 + 8 * Math.sin(i * 1.4)]); }
  const n = Math.max(2, Math.round(pts.length * k));
  p.stroke(pts.slice(0, n), 12, "#e2453c");
  p.stroke([[40, 440], [460, 440]], 6, "#5a6070");
};
