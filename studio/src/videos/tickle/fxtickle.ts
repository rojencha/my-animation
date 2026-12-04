// Drawings for "Tickle Robot" (Canvas2D through the toon Pen; same plum ink + flat colour as the cast):
// the ticket, the "that's just us" memo, the tickle dial, wiggle lines, the rat, its chirp waves, the glove, tears.
import { Pen, INK } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;
const label = (p: Pen, s: string, x: number, y: number, px: number, col: string) => { const g = p.g; g.font = `900 ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); };

/** the movement ticket printed by the console (300 x 200): a little arrow icon */
export const fxTicket = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 190], [10, 190]], "#fbf6e6", 6);
  for (let x = 20; x < 290; x += 20) p.ell(x, 190, 8, 8, "#e9e4f4", 0);
  p.stroke([[60, 110], [200, 110]], 16); p.poly([[200, 80], [250, 110], [200, 140]], INK, 0);
  p.stroke([[40, 50], [140, 50]], 8, "#9aa6b5");
};
/** the "that's just us" memo: an envelope with a little smiley stamp (300 x 220) */
export const fxMemo = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 210], [10, 210]], "#f4f1ea", 6);
  p.poly([[10, 10], [150, 120], [290, 10]], null, 6);
  p.ell(240, 160, 32, 32, "#7fbf4a", 5); p.dot(230, 152, 4); p.dot(250, 152, 4); p.arc(240, 162, 14, 9, 20, 160, 4);
};
/** the tickle dial on the wall (400 x 400): level 0..1 */
export const fxDial = (p: Pen, level: number, alarm = 0) => {
  if (alarm > 0) p.ell(200, 200, 195, 195, `rgba(255,80,60,${0.5 * alarm})`, 0);
  p.ell(200, 200, 170, 170, "#2f3440", 8);
  for (let i = 0; i < 24; i++) { const a0 = Math.PI * 0.75 + (i / 24) * Math.PI * 1.5; p.g.strokeStyle = `hsl(${120 - i * 5},75%,55%)`; p.g.lineWidth = 34; p.g.beginPath(); p.g.arc(200, 200, 130, a0, a0 + (Math.PI * 1.5) / 24 + 0.01); p.g.stroke(); }
  const a = Math.PI * 0.75 + level * Math.PI * 1.5;
  p.stroke([[200, 200], [200 + Math.cos(a) * 110, 200 + Math.sin(a) * 110]], 14); p.ell(200, 200, 22, 22, "#f4f1ea", 6);
  // the face on the dial: deadpan when low, laughing when high
  label(p, level > 0.6 ? "HA" : "–", 200, 300, 60, level > 0.6 ? "#ff6a5a" : "#c9d0e6");
};
/** wiggle lines around a tickled spot (300 x 300) */
export const fxWiggle = (p: Pen, ph: number) => {
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3, pts: P2[] = [];
    for (let i = 0; i <= 8; i++) { const r = 70 + i * 9; pts.push([150 + Math.cos(a) * r + 7 * Math.sin(i * 1.7 + ph * TAU), 150 + Math.sin(a) * r + 7 * Math.cos(i * 1.7 + ph * TAU)]); }
    p.stroke(pts, 10, INK); p.stroke(pts, 5, "#ffe23a");
  }
};
/** tears of laughter: two little arcs of drops (400 x 200) */
export const fxLaughTears = (p: Pen, ph: number) => {
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const u = (ph + j / 3) % 1; p.ell(200 + s * (60 + 120 * u), 60 - 40 * u + 160 * u * u, 12, 16, "#7fd4ff", 4); }
};

// ---------------- the lab rat (600 x 1000 body space, feet at 975): side view, facing right ----------------
export const drawRat = (p: Pen, o: { laugh: number; lean: number; blink: number }) => {
  const g = p.g; g.save(); g.translate(300, 975); g.rotate(-0.1 * o.lean); g.translate(-300, -975);
  const fur = "#e9e4ee", pink = "#f4a0b8";
  // tail
  p.stroke([[160, 900], [80, 930], [40, 880], [30, 820]], 18, INK); p.stroke([[160, 900], [80, 930], [40, 880], [30, 820]], 11, pink);
  // feet
  for (const x of [230, 300, 380, 430]) p.ell(x, 965, 26, 12, pink, 5);
  // body
  p.ell(290, 860, 160, 105, fur, 9);
  // head with snout
  p.poly([[390, 760], [520, 830], [535, 855], [505, 880], [400, 900]], fur, 9);
  p.ell(400, 820, 85, 80, fur, 9);
  p.ell(530, 852, 16, 14, pink, 5); // nose
  p.ell(360, 735, 46, 52, pink, 8); p.ell(360, 735, 26, 30, "#ffd6e0", 0); // ear
  // face: laughing = squeezed eye + open mouth
  if (o.laugh > 0.3 || o.blink > 0.6) p.arc(440, 805, 16, 10, 200, 340, 7); else { p.ell(440, 805, 14, 16, "#ffffff", 5); p.dot(445, 808, 8); }
  if (o.laugh > 0.3) { p.ell(470, 885, 26, 18 * o.laugh, "#5a1f2a", 5); p.ell(470, 895, 12, 6, "#e86a7a", 0); }
  else p.arc(470, 870, 22, 10, 20, 160, 5);
  for (const dy of [-8, 8]) p.stroke([[505, 860 + dy], [580, 850 + dy * 2.5]], 3);
  g.restore();
};
/** the rat's chirps: arcs of sound waves (300 x 300) */
export const fxChirps = (p: Pen, ph: number) => {
  for (let i = 0; i < 3; i++) { const r = 40 + ((ph + i / 3) % 1) * 110; p.g.save(); p.g.globalAlpha = 1 - (r - 40) / 110; p.arc(60, 150, r, r * 1.1, -50, 50, 12, "#7fd4ff"); p.g.restore(); }
};
/** a gloved hand tickling (300 x 300), fingers wiggling */
export const fxGlove = (p: Pen, ph: number) => {
  p.ell(110, 170, 90, 70, "#7fb6ee", 8);
  for (let i = 0; i < 4; i++) { const y = 120 + i * 28, x0 = 180, x1 = 270 + 12 * Math.sin(ph * TAU + i); p.stroke([[x0, y], [x1, y + 6 * Math.cos(ph * TAU + i)]], 30, INK); p.stroke([[x0, y], [x1, y + 6 * Math.cos(ph * TAU + i)]], 20, "#7fb6ee"); }
  p.poly([[20, 140], [-20, 150], [-20, 200], [20, 210]], "#3f6fb5", 0);
};
/** a big question mark (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.arc(150, 130, 85, 85, 180, 400, 34, INK); p.arc(150, 130, 85, 85, 180, 400, 22, "#ffe28a");
  p.stroke([[198, 205], [150, 250], [150, 290]], 34, INK); p.stroke([[198, 205], [150, 250], [150, 288]], 22, "#ffe28a");
  p.ell(150, 350, 22, 22, "#ffe28a", 8);
};
/** "0.2 s" tag on the delay knob (300 x 160) */
export const fxDelayTag = (p: Pen) => {
  p.poly([[10, 20], [290, 20], [290, 140], [10, 140]], "#1f2a44", 6);
  label(p, "0.2 s", 150, 82, 84, "#ffe23a");
};
