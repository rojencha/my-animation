// Effect drawings for "Why You Wake Up Just Before Your Alarm" (flat ink cards drawn with the shared Pen).
// No words anywhere: symbols only (clocks, sun / moon, a thermometer, sparkles, a rising line, Zzz glyphs, peas).
import { Pen, INK, SKIN } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;

/** a small clock face (r = radius) at (cx, cy): ticks + hands, optional twin bells */
export const clockIcon = (p: Pen, cx: number, cy: number, r: number, hh: number, mm: number, bells = false, body = "#d23b3b") => {
  if (bells) for (const s of [-1, 1]) { p.ell(cx + s * r * 0.72, cy - r * 0.92, r * 0.42, r * 0.36, "#c9ccd2", r * 0.09, 180, 360, -s * 30); }
  p.ell(cx, cy, r, r, body, r * 0.1);
  p.ell(cx, cy, r * 0.8, r * 0.8, "#fbf6ea", r * 0.06);
  for (let i = 0; i < 12; i += 3) { const a = (i / 12) * TAU; p.stroke([[cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62], [cx + Math.sin(a) * r * 0.74, cy - Math.cos(a) * r * 0.74]], r * 0.08); }
  const ha = (((hh % 12) + mm / 60) / 12) * TAU, ma = (mm / 60) * TAU;
  p.stroke([[cx, cy], [cx + Math.sin(ha) * r * 0.4, cy - Math.cos(ha) * r * 0.4]], r * 0.12);
  p.stroke([[cx, cy], [cx + Math.sin(ma) * r * 0.62, cy - Math.cos(ma) * r * 0.62]], r * 0.08);
  p.dot(cx, cy, r * 0.09);
};

/** head in profile (facing right) with the brain showing and a tiny body clock inside (1000 x 1000).
 *  k = pop-in of the clock, rice = 0..1: the clock shrinks and a grain of rice appears beside it for scale */
export const fxBrainClock = (p: Pen, k: number, rice: number, t: number) => {
  p.ell(500, 500, 470, 470, "#fff6e4", 14);
  const head: P2[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU, rx = 270 + 30 * Math.max(0, Math.cos(a)), ry = 315;
    head.push([470 + rx * Math.cos(a), 450 + ry * Math.sin(a) * (Math.sin(a) > 0 ? 1.02 : 1)]);
  }
  p.poly(head, SKIN, 12);
  p.poly([[735, 400], [800, 470], [740, 488]], SKIN, 10);
  p.stroke([[650, 360], [690, 360]], 12); // closed eye (asleep)
  p.arc(700, 600, 30, 16, 20, 160, 10);
  p.ell(285, 470, 52, 80, SKIN, 10);
  // brain
  const brain: P2[] = [];
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; const w = 1 + 0.06 * Math.sin(a * 9); brain.push([450 + 205 * w * Math.cos(a), 330 + 150 * w * Math.sin(a)]); }
  p.poly(brain, "#f5b5c0", 10);
  for (const [x0, y0, x1, y1] of [[330, 280, 420, 330], [450, 230, 470, 330], [520, 300, 600, 260], [360, 400, 470, 380], [520, 400, 610, 380]]) p.line([[x0, y0], [(x0 + x1) / 2, y0 - 25], [x1, y1]], "#e88fa0", 9, false);
  // the clock, deep in the middle of the brain (just above the eyes' nerves)
  const s = k * (1 - 0.78 * rice), cx = 520, cy = 420;
  if (s > 0.01) {
    p.ell(cx, cy, 120 * s + 30, 120 * s + 30, "rgba(255,230,140,0.55)", 0);
    clockIcon(p, cx, cy, 95 * s, 4, Math.round((t * 60) % 60), true, "#3f6fb5");
  }
  if (rice > 0) { // a grain of rice beside it, about the same size
    const r = rice;
    p.ell(cx + 75, cy + 10, 34 * r, 17 * r, "#fbfaf1", 7, 0, 360, -20);
    p.ell(cx + 66, cy + 4, 9 * r, 4 * r, "#ffffff", 0, 0, 360, -20);
  }
};

/** the 24-hour dial (800 x 800): day half warm, night half navy, sun and moon on the rim, a hand sweeping once a day;
 *  a = hand angle 0..1 */
export const fxDial = (p: Pen, a: number) => {
  p.ell(400, 400, 380, 380, "#2c3d6e", 14);
  p.clip([[0, 0], [800, 0], [800, 400], [0, 400]], () => p.ell(400, 400, 372, 372, "#ffd07a", 0));
  p.ell(400, 400, 380, 380, null, 14);
  for (let i = 0; i < 24; i++) { const q = (i / 24) * TAU, r0 = i % 6 ? 320 : 290; p.stroke([[400 + Math.sin(q) * r0, 400 - Math.cos(q) * r0], [400 + Math.sin(q) * 350, 400 - Math.cos(q) * 350]], i % 6 ? 7 : 13, i < 6 || i >= 18 ? INK : "#fff6e4"); }
  // sun at the top (noon), moon at the bottom (midnight)
  p.ell(400, 175, 70, 70, "#ffb347", 10);
  for (let i = 0; i < 10; i++) { const q = (i / 10) * TAU; p.stroke([[400 + Math.cos(q) * 88, 175 + Math.sin(q) * 88], [400 + Math.cos(q) * 112, 175 + Math.sin(q) * 112]], 10, "#e88a2a"); }
  p.ell(400, 625, 62, 62, "#fff6d8", 10);
  p.ell(428, 605, 52, 52, "#2c3d6e", 0);
  const q = a * TAU + Math.PI; // starts at midnight
  p.line([[400, 400], [400 + Math.sin(q) * 300, 400 - Math.cos(q) * 300]], "#d23b3b", 22);
  p.dot(400, 400, 26);
};

/** thermometer (200 x 600): level k = 0..1 */
export const fxThermo = (p: Pen, k: number) => {
  p.poly([[70, 60], [130, 60], [130, 470], [70, 470]], "#ffffff", 0);
  p.ell(100, 60, 30, 30, "#ffffff", 0);
  const top = 450 - 360 * k;
  p.poly([[82, top], [118, top], [118, 480], [82, 480]], "#e2453c", 0);
  p.ell(100, 515, 62, 62, "#e2453c", 12);
p.stroke([[70, 470], [70, 60]], 12); p.stroke([[130, 470], [130, 60]], 12); p.arc(100, 60, 30, 30, 180, 360, 12);
  for (let i = 0; i < 6; i++) p.stroke([[130, 110 + i * 62], [150, 110 + i * 62]], 8);
};

/** a little orange hormone sparkle (200 x 200) */
export const fxSpark = (p: Pen, tw: number) => {
  const r = 70 + 14 * tw, pts: P2[] = [];
  for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, rr = i % 2 ? r * 0.38 : r; pts.push([100 + Math.sin(q) * rr, 100 - Math.cos(q) * rr]); }
  p.poly(pts, "#ffb347", 9);
  p.ell(100, 100, 16, 16, "#fff1c4", 0);
};

/** the lab monitor screen (640 x 420): grid, a flat line that starts climbing an hour before the wake-up marker; k = reveal */
export const fxMonitor = (p: Pen, k: number) => {
  p.poly([[0, 0], [640, 0], [640, 420], [0, 420]], "#0f2a22", 12);
  for (let x = 40; x < 640; x += 60) p.stroke([[x, 20], [x, 400]], 2, "#1f4d3f");
  for (let y = 40; y < 420; y += 60) p.stroke([[20, y], [620, y]], 2, "#1f4d3f");
  // wake-up marker with a little alarm clock above it
  p.stroke([[520, 60], [520, 390]], 6, "#ffd36b");
  clockIcon(p, 520, 52, 30, 6, 0, true);
  // "one hour before": a bracket under the climbing stretch
  const pts: P2[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 40 + i * 8, u = (x - 330) / 190;
    pts.push([x, 330 - (u > 0 ? 220 * u ** 1.4 : 0) + 6 * Math.sin(i * 1.7)]);
  }
  const n = Math.max(2, Math.round(pts.length * k));
  p.stroke(pts.slice(0, n), 9, "#7dffb0");
  if (k > 0.55) { p.stroke([[330, 395], [330, 375], [520, 375], [520, 395]], 5, "#7dffb0"); }
  p.poly([[0, 0], [640, 0], [640, 420], [0, 420]], null, 12);
};

/** thought bubble with a ringing alarm clock in it (420 x 380); t = shake phase */
export const fxThinkClock = (p: Pen, t: number) => {
  for (const [x, y, r] of [[95, 345, 14], [130, 305, 22]] as const) p.ell(x, y, r, r, "#ffffff", 8);
  const pts: P2[] = [];
  for (let i = 0; i <= 64; i++) { const q = (i / 64) * TAU, w = 1 + 0.07 * Math.sin(q * 9); pts.push([230 + 175 * w * Math.cos(q), 150 + 120 * w * Math.sin(q)]); }
  p.poly(pts, "#ffffff", 9);
  const sh = 6 * Math.sin(t * 40);
  clockIcon(p, 230 + sh, 160, 70, 4, 0, true);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[230 + s * (110 + i * 4), 70 + i * 26], [230 + s * (138 + i * 8), 62 + i * 30]], 8);
};

/** "Z z z" glyphs (300 x 360), drifting; t = 0..1 phase */
export const fxZzz = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1, s = 40 + 50 * u, x = 70 + 150 * u, y = 320 - 260 * u;
    if (u > 0.9) continue;
    const z: P2[] = [[x - s / 2, y - s / 2], [x + s / 2, y - s / 2], [x - s / 2, y + s / 2], [x + s / 2, y + s / 2]];
    p.stroke(z, s * 0.28, INK); p.stroke(z, s * 0.14, "#9fc4ff");
  }
};

/** cobweb across a corner (400 x 400) */
export const fxCobweb = (p: Pen) => {
  const c: P2 = [20, 20];
  const spokes = [0, 18, 38, 58, 78, 90].map((d) => (d * Math.PI) / 180);
  for (const a of spokes) p.stroke([c, [c[0] + Math.cos(a) * 380, c[1] + Math.sin(a) * 380]], 3, "#f4f4f8");
  for (let r = 60; r < 380; r += 55) {
    const pts: P2[] = spokes.map((a) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r] as P2);
    for (let i = 0; i < pts.length - 1; i++) {
      const m: P2 = [(pts[i][0] + pts[i + 1][0]) / 2 - Math.cos((spokes[i] + spokes[i + 1]) / 2) * r * 0.06, (pts[i][1] + pts[i + 1][1]) / 2 - Math.sin((spokes[i] + spokes[i + 1]) / 2) * r * 0.06];
      p.stroke([pts[i], m, pts[i + 1]], 3, "#f4f4f8");
    }
  }
};
/** a small spider on its thread (120 x 400); d = 0..1 drop */
export const fxSpider = (p: Pen, d: number) => {
  const y = 60 + 280 * d;
  p.stroke([[60, 0], [60, y]], 3, "#f4f4f8");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.stroke([[60, y], [60 + s * 26, y - 14 + i * 9], [60 + s * 40, y - 4 + i * 12]], 5);
  p.ell(60, y, 18, 22, "#2a2833", 6);
  p.dot(54, y - 6, 3, "#ffffff"); p.dot(66, y - 6, 3, "#ffffff");
};

/** ring lines either side of a shaking bell (500 x 300) */
export const fxRingLines = (p: Pen, t: number) => {
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const o = 10 * Math.sin(t * 50 + i);
    p.stroke([[250 + s * (120 + i * 30), 120 - i * 40 + o], [250 + s * (175 + i * 34), 100 - i * 46 + o]], 12);
  }
};

/** a tiny "mew": three small arcs (240 x 200) */
export const fxMew = (p: Pen, k: number) => {
  for (let i = 0; i < 3; i++) if (k > i / 3) p.arc(40, 100, 40 + i * 45, 40 + i * 45, -35, 35, 9);
};

/** dried pea (100 x 100) */
export const fxPea = (p: Pen) => { p.ell(50, 50, 36, 36, "#7fbf4a", 8); p.ell(40, 40, 10, 8, "#c9f0a0", 0); };

/** "?" (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.line([[80, 110], [95, 60], [150, 38], [210, 60], [222, 115], [185, 160], [150, 190], [150, 250]], "#ffffff", 38);
  p.ell(150, 335, 30, 30, "#ffffff", 9);
};

/** three identical little clocks at four, stamped in a row (900 x 300); n = how many are shown */
export const fxRoutine = (p: Pen, n: number) => {
  for (let i = 0; i < 3; i++) if (n > i) clockIcon(p, 150 + i * 300, 160, 110, 4, 0, true);
};

/** electrode wires from a sleeper's head (400 x 300): coloured pads and curling leads off to one side */
export const fxElectrodes = (p: Pen) => {
  const pads: P2[] = [[120, 120], [200, 80], [280, 120], [160, 200]];
  pads.forEach(([x, y], i) => {
    p.line([[x, y], [x + 40, y - 70], [380, 10 + i * 12]], ["#e2453c", "#3f6fb5", "#f3b23a", "#7fbf4a"][i], 7);
    p.ell(x, y, 13, 13, "#f4f4f8", 5);
  });
};

/** the cat (600 x 1000 card, feet at y 975): curled asleep, or head up with ears pricked; ear = twitch 0..1 */
export const catCard = (p: Pen, up: boolean, ear: number, blink: number) => {
  const fur = "#f0a050", dark = "#c46a28";
  // body: a curled loaf
  p.ell(300, 905, 150, 72, fur, 11);
  for (const x of [230, 290, 350]) p.arc(x, 870, 24, 30, 200, 340, 9, dark);
  // tail wrapped round the front
  p.line([[440, 930], [400, 975], [250, 980], [175, 950]], fur, 30);
  p.stroke([[300, 978], [340, 977]], 8, dark);
  // head
  const hx = up ? 190 : 175, hy = up ? 780 : 880;
  for (const s of [-1, 1]) {
    const tw = s > 0 ? ear * 14 : 0;
    p.poly([[hx + s * 30, hy - 52], [hx + s * 72 + tw, hy - 112 - tw], [hx + s * 82, hy - 30]], fur, 10);
    p.poly([[hx + s * 46, hy - 56], [hx + s * 68 + tw * 0.7, hy - 92 - tw * 0.7], [hx + s * 72, hy - 46]], "#f7c6d9", 0);
  }
  p.ell(hx, hy, 82, 66, fur, 11);
  p.arc(hx, hy - 44, 26, 16, 200, 340, 7, dark);
  if (up && blink < 1) { for (const s of [-1, 1]) p.ell(hx + s * 30, hy - 4, 9, 13, INK, 0); }
  else for (const s of [-1, 1]) p.arc(hx + s * 30, hy - 8, 15, 10, 20, 160, 7);
  p.poly([[hx - 9, hy + 16], [hx + 9, hy + 16], [hx, hy + 26]], "#e86e78", 4);
  for (const s of [-1, 1]) for (const d of [-8, 6]) p.stroke([[hx + s * 40, hy + 22 + d * 0.3], [hx + s * 105, hy + 14 + d]], 4);
};
