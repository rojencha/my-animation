// Drawings for "The Slow Line" (Canvas2D through the toon Pen; same plum ink + flat colour as the cast).
import { Pen, INK } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;
const label = (p: Pen, s: string, x: number, y: number, px: number, col: string, stroke = true) => {
  const g = p.g; g.font = `900 ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = px * 0.16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};

/** a pop badge (600 x 300): big bold text on a coloured blob */
export const fxBadge = (p: Pen, text: string, col: string) => {
  const pts: P2[] = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = i % 2 ? 1 : 0.88; pts.push([300 + Math.cos(a) * 270 * r, 150 + Math.sin(a) * 130 * r]); }
  p.poly(pts, col, 10);
  label(p, text, 300, 154, 110, "#ffffff");
};
/** a crown over the winner (300 x 220) */
export const fxCrown = (p: Pen) => {
  p.poly([[30, 200], [270, 200], [290, 50], [210, 120], [150, 20], [90, 120], [10, 50]], "#f3c43a", 8);
  for (const x of [10, 150, 290]) p.ell(x, x === 150 ? 20 : 50, 18, 18, "#e2453c", 5);
};
/** coins being counted (300 x 200) */
export const fxCoins = (p: Pen, ph: number) => {
  for (let i = 0; i < 6; i++) { const x = 40 + i * 42, y = 150 - (i === Math.floor(ph * 6) ? 30 : 0); p.ell(x, y, 26, 26, "#f3c43a", 5); p.ell(x, y, 14, 14, "#e0a92a", 0); }
};
/** the brain's scoreboard (800 x 600): wins in green (fading), losses as big red X marks */
export const fxScore = (p: Pen, losses: number, winFade: number) => {
  p.poly([[10, 10], [790, 10], [790, 590], [10, 590]], "#1f2a44", 10);
  p.stroke([[400, 40], [400, 560]], 6, "#5a6488");
  label(p, "WINS", 200, 70, 64, "#7fbf4a"); label(p, "LOSSES", 600, 70, 64, "#ff6a5a");
  p.g.save(); p.g.globalAlpha = 1 - winFade;
  for (let i = 0; i < 3; i++) { const y = 200 + i * 120; p.stroke([[150, y], [185, y + 35], [250, y - 35]], 22, "#7fbf4a"); }
  p.g.restore();
  for (let i = 0; i < losses; i++) { const y = 200 + i * 120, s = 70; p.stroke([[600 - s, y - s * 0.7], [600 + s, y + s * 0.7]], 30, "#ff5a4a"); p.stroke([[600 + s, y - s * 0.7], [600 - s, y + s * 0.7]], 30, "#ff5a4a"); }
};
/** a wall clock (400 x 400); minutes 0..60 drive the hands */
export const fxClock = (p: Pen, minutes: number) => {
  p.ell(200, 200, 180, 180, "#fbf8ef", 14);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.stroke([[200 + Math.cos(a) * 140, 200 + Math.sin(a) * 140], [200 + Math.cos(a) * 165, 200 + Math.sin(a) * 165]], i % 3 ? 6 : 12); }
  const mA = (minutes / 60) * TAU - Math.PI / 2, hA = ((4 + minutes / 60) / 12) * TAU - Math.PI / 2;
  p.stroke([[200, 200], [200 + Math.cos(hA) * 85, 200 + Math.sin(hA) * 85]], 18);
  p.stroke([[200, 200], [200 + Math.cos(mA) * 130, 200 + Math.sin(mA) * 130]], 11);
  p.dot(200, 200, 14, "#e2453c");
};
/** the 1909 switchboard (1200 x 740): rows of jacks, cords, little lamps blinking (calls waiting) */
export const fxSwitchboard = (p: Pen, ph: number) => {
  p.poly([[0, 0], [1200, 0], [1200, 740], [0, 740]], "#6b4226", 10);
  p.poly([[40, 40], [1160, 40], [1160, 560], [40, 560]], "#2a201a", 6);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 18; c++) {
    const x = 90 + c * 60, y = 90 + r * 80, lit = ((r * 7 + c * 3 + Math.floor(ph * 8)) % 9) === 0;
    p.ell(x, y, 14, 14, "#c9a26b", 4); p.dot(x, y, 6, "#1d1a22");
    p.ell(x, y + 30, 8, 8, lit ? "#ffe23a" : "#5a4a3a", 3);
  }
  for (let i = 0; i < 7; i++) { const x0 = 140 + i * 140, x1 = x0 + 60 * Math.sin(i * 1.7); p.stroke([[x0, 560], [x0 + 20, 640], [x1, 700]], 8, ["#c0353a", "#2f2a3a", "#c9a24a"][i % 3]); }
  p.poly([[40, 580], [1160, 580], [1160, 600], [40, 600]], "#c9a26b", 4);
};
/** Erlang's sheet of sums (400 x 300): squiggles, a little curve, a boxed answer */
export const fxSums = (p: Pen) => {
  p.poly([[10, 10], [390, 16], [386, 290], [14, 284]], "#f4efe0", 6);
  for (let i = 0; i < 5; i++) { const pts: P2[] = []; for (let x = 40; x < 330; x += 10) pts.push([x, 50 + i * 34 + 5 * Math.sin(x / 9 + i)]); p.stroke(pts, 4, "#4a3a2a"); }
  const curve: P2[] = []; for (let x = 0; x <= 140; x += 6) curve.push([220 + x, 270 - 120 * Math.exp(-x / 40)]); p.stroke(curve, 5, "#c0353a");
  p.poly([[40, 230], [180, 230], [180, 275], [40, 275]], null, 5);
};
/** a big question mark (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.arc(150, 130, 85, 85, 180, 400, 34, INK); p.arc(150, 130, 85, 85, 180, 400, 22, "#ffe28a");
  p.stroke([[198, 205], [150, 250], [150, 290]], 34, INK); p.stroke([[198, 205], [150, 250], [150, 288]], 22, "#ffe28a");
  p.ell(150, 350, 22, 22, "#ffe28a", 8);
};
/** floating math symbols around a head (500 x 500) */
export const fxMath = (p: Pen, ph: number) => {
  const syms = ["+", "÷", "=", "%", "1/3", "×"];
  syms.forEach((s, i) => { const a = (i / syms.length) * TAU + ph * TAU; label(p, s, 250 + Math.cos(a) * 190, 250 + Math.sin(a) * 160, s.length > 1 ? 64 : 80, ["#ffe23a", "#7fd4ff", "#ff8ac2"][i % 3]); });
};
