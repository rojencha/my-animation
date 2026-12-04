// Drawings for "Onion Attack" (Canvas2D through the toon Pen, same plum ink + flat colour as the cast):
// the onion villain, the two chemicals, the gas cloud, tears, tear heroes, the alarm burst, the plan, the tip pop-ups.
import { Pen, INK } from "./toon";
import { ONION_SKIN, ONION_STRIPE, ONION_ROOT, ENZYME, SULFUR, GAS } from "./looks_onion";

type P2 = [number, number];
const TAU = Math.PI * 2;
const MOUTH = "#5a1f2a";

/** a cartoon face at (x, y), u = 1 % of the face width */
const face = (p: Pen, x: number, y: number, u: number, e: "evil" | "smug" | "shock" | "nervous" | "happy" | "love" | "bored" | "grin", blink = 0) => {
  const ex = 22 * u, ey = y - 6 * u;
  for (const s of [-1, 1]) {
    if (e === "happy" || e === "love" || e === "grin" || blink > 0.6) p.arc(x + s * ex, ey + 3 * u, 9 * u, 6 * u, 200, 340, 5 * u);
    else if (e === "shock") { p.ell(x + s * ex, ey, 11 * u, 13 * u, "#ffffff", 4 * u); p.dot(x + s * ex, ey, 4.5 * u); }
    else if (e === "bored") { p.ell(x + s * ex, ey, 9 * u, 9 * u, "#ffffff", 4 * u); p.stroke([[x + s * ex - 10 * u, ey], [x + s * ex + 10 * u, ey]], 4 * u); p.dot(x + s * ex, ey + 4 * u, 3.5 * u); }
    else { p.ell(x + s * ex, ey, 9 * u, 10 * u, "#ffffff", 4 * u); p.dot(x + s * ex + (e === "evil" ? -s * 2 * u : 0), ey + 2 * u, 4 * u); }
    // brows: evil = steep V, nervous = up in the middle
    const bi = e === "evil" || e === "smug" ? 6 : e === "nervous" || e === "shock" ? -8 : -2, bo = e === "evil" || e === "smug" ? -6 : e === "nervous" ? 2 : -4;
    p.stroke([[x + s * (ex - 12 * u), ey - 16 * u + bi * u], [x + s * (ex + 12 * u), ey - 16 * u + bo * u]], 5 * u);
  }
  const my = y + 22 * u;
  if (e === "evil") { p.poly([[x - 26 * u, my - 4 * u], [x + 26 * u, my - 4 * u], [x + 18 * u, my + 10 * u], [x - 18 * u, my + 10 * u]], "#ffffff", 4 * u); for (const k of [-10, 0, 10]) p.stroke([[x + k * u, my - 4 * u], [x + k * u, my + 9 * u]], 2 * u); }
  else if (e === "smug") p.arc(x + 6 * u, my - 6 * u, 16 * u, 8 * u, 10, 150, 5 * u);
  else if (e === "shock") p.ell(x, my + 4 * u, 9 * u, 12 * u, MOUTH, 4 * u);
  else if (e === "nervous") { const pts: P2[] = []; for (let i = 0; i <= 10; i++) pts.push([x - 15 * u + i * 3 * u, my + 2 * u * Math.sin(i * 1.4)]); p.stroke(pts, 4 * u); }
  else if (e === "bored") p.stroke([[x - 10 * u, my], [x + 10 * u, my]], 4 * u);
  else if (e === "love" || e === "grin") { p.ell(x, my, 16 * u, 11 * u, MOUTH, 4 * u, 0, 180); }
  else p.arc(x, my - 4 * u, 14 * u, 8 * u, 20, 160, 5 * u);
  if (e === "love") for (const s of [-1, 1]) { const hx = x + s * 42 * u, hy = y - 40 * u; p.poly([[hx, hy + 8 * u], [hx - 9 * u, hy - 2 * u], [hx - 5 * u, hy - 8 * u], [hx, hy - 4 * u], [hx + 5 * u, hy - 8 * u], [hx + 9 * u, hy - 2 * u]], "#ff5a7a", 2 * u); }
};

// ---------------- the onion villain (600 x 1000 body space, roots at y 975) ----------------
export type OnionE = "evil" | "smug" | "shock" | "nervous";
export const drawOnion = (p: Pen, o: { e: OnionE; arms: "steeple" | "down" | "up"; blink?: number; sweat?: boolean; glow?: boolean }) => {
  const cx = 300, cy = 690, rx = 235, ry = 225;
  // roots (the root end) and the sprout
  for (let i = -4; i <= 4; i++) p.stroke([[cx + i * 14, cy + ry - 10], [cx + i * 22, 972 - Math.abs(i) * 6]], 8, ONION_ROOT);
  if (o.glow) p.ell(cx, cy + ry - 5, 90, 40, "rgba(255,226,120,0.7)", 0);
  const body: P2[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * TAU, s = Math.sin(t), c = Math.cos(t);
    const top = s < 0 ? 1 + 0.55 * Math.pow(-s, 6) : 1; // pointed top
    body.push([cx + c * rx * (s < 0 ? 1 - 0.25 * Math.pow(-s, 3) : 1), cy + s * ry * top]);
  }
  p.poly(body, ONION_SKIN, 10);
  p.g.save(); p.path(body, true); p.g.clip();
  for (let k = -3; k <= 3; k++) p.arc(cx + k * 62, cy, Math.abs(k) * 62 + 30, ry + 120, 210, 330, 6, ONION_STRIPE);
  p.ell(cx - 110, cy - 90, 40, 70, "rgba(255,230,180,0.45)", 0, 0, 360, -25);
  p.g.restore();
  p.stroke([[cx, cy - ry * 1.5], [cx - 10, cy - ry * 1.5 - 90], [cx + 25, cy - ry * 1.5 - 150]], 12, "#7fae4a");
  p.stroke([[cx, cy - ry * 1.5], [cx + 30, cy - ry * 1.5 - 80]], 10, "#7fae4a");
  // arms: stick arms with ink-dot hands
  if (o.arms === "steeple") { for (const s of [-1, 1]) p.stroke([[cx + s * 200, cy + 40], [cx + s * 120, cy + 140], [cx + s * 20, cy + 90]], 9); p.ell(cx, cy + 82, 22, 26, "#ffe6bf", 5); }
  else if (o.arms === "up") for (const s of [-1, 1]) { p.stroke([[cx + s * 215, cy - 20], [cx + s * 300, cy - 160]], 9); p.dot(cx + s * 300, cy - 165, 16); }
  else for (const s of [-1, 1]) { p.stroke([[cx + s * 225, cy + 30], [cx + s * 270, cy + 170]], 9); p.dot(cx + s * 272, cy + 176, 16); }
  face(p, cx, cy - 30, 2.6, o.e, o.blink ?? 0);
  if (o.sweat || o.e === "nervous") { p.ell(cx + 160, cy - 120, 16, 22, "#8fdcff", 4); p.ell(cx - 170, cy - 60, 12, 17, "#8fdcff", 4); }
};

// ---------------- the two chemicals (600 x 1000 body space, base at 975) ----------------
export const drawChem = (p: Pen, col: string, e: "bored" | "shock" | "love" | "grin", lean = 0, blink = 0) => {
  const cx = 300 + lean * 40, cy = 800;
  p.ell(cx, cy, 170, 160, col, 10);
  p.ell(cx - 70, cy - 70, 40, 26, "rgba(255,255,255,0.5)", 0, 0, 360, -30);
  for (const s of [-1, 1]) { p.stroke([[300 + s * 60, 950], [300 + s * 70, 972]], 9); p.ell(300 + s * 74, 972, 22, 10, col, 5); }
  // the enzyme wears little scissors-hands; the sulfur compound has spikes: keep it simple with a tuft each
  p.stroke([[cx, cy - 160], [cx + 20, cy - 220]], 9); p.dot(cx + 22, cy - 226, 14, col === ENZYME ? "#ff6aa0" : "#ff9a3a");
  face(p, cx, cy, 3.2, e, blink);
};

// ---------------- the gas cloud (600 x 600): puffy, green-yellow, sneaky grin; k = growth ----------------
export const fxGas = (p: Pen, k: number, ph: number) => {
  const puffs: [number, number, number][] = [[300, 330, 150], [180, 360, 105], [420, 360, 110], [230, 250, 100], [380, 250, 95], [300, 200, 90], [140, 290, 70], [470, 290, 70]];
  p.g.save(); p.g.globalAlpha = Math.min(1, 0.3 + k);
  for (const [x, y, r] of puffs) p.ell(x + 8 * Math.sin(ph * TAU + x), y + 6 * Math.cos(ph * TAU + y), r * (0.6 + 0.4 * k), r * (0.55 + 0.4 * k), GAS, 8);
  for (const [x, y, r] of puffs.slice(0, 4)) p.ell(x - r * 0.25, y - r * 0.25, r * 0.35, r * 0.22, "rgba(240,255,200,0.6)", 0);
  p.g.restore();
  if (k > 0.4) face(p, 300, 320, 2.2, "evil");
};

// ---------------- tears: two fountains arcing out from the eyes (600 x 400) ----------------
export const fxTears = (p: Pen, k: number, ph: number) => {
  for (const s of [-1, 1]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([300 + s * (40 + 200 * u * k), 110 - 70 * u * k + 330 * u * u * k]); }
    p.stroke(pts, 34, INK); p.stroke(pts, 24, "#7fd4ff");
    for (let j = 0; j < 4; j++) { const u = ((ph + j * 0.25) % 1) * k; p.ell(300 + s * (40 + 205 * u), 110 - 70 * u + 340 * u * u, 13, 17, "#bfeaff", 4); }
  }
};
/** tear heroes: angry little drops with swords chasing a scrap of gas (600 x 600) */
export const fxTearHeroes = (p: Pen, ph: number) => {
  const gx = 470 + 30 * Math.sin(ph * TAU);
  p.ell(gx, 160, 70, 55, GAS, 6); face(p, gx, 165, 1.1, "nervous");
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 120 + 20 * Math.sin(ph * TAU + i), y = 420 - i * 60;
    p.poly([[x, y - 70], [x - 40, y + 10], [x, y + 50], [x + 40, y + 10]].map(([a, b]) => [a, b] as P2), "#7fd4ff", 6);
    p.ell(x, y + 14, 40, 38, "#7fd4ff", 0);
    face(p, x, y + 10, 1.0, "evil");
    p.stroke([[x + 34, y + 10], [x + 80, y - 60]], 8, "#d9dde3"); p.stroke([[x + 28, y + 2], [x + 46, y + 22]], 8, "#8a5a30");
  }
};

/** the alarm burst behind the cook's head on DANGER (500 x 500) */
export const fxAlarm = (p: Pen, ph: number) => {
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + ph; p.poly([[250 + Math.cos(a - 0.08) * 70, 250 + Math.sin(a - 0.08) * 70], [250 + Math.cos(a) * 245, 250 + Math.sin(a) * 245], [250 + Math.cos(a + 0.08) * 70, 250 + Math.sin(a + 0.08) * 70]], i % 2 ? "#ff3a2a" : "#ffd23a", 0); }
};

/** the onion's plan, a blueprint (400 x 300): onion -> cloud -> eye -> tears, with arrows */
export const fxPlan = (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [392, 14], [388, 292], [12, 288]], "#2f6fb0", 6);
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; for (let i = 20; i < 400; i += 24) { g.beginPath(); g.moveTo(i, 10); g.lineTo(i, 290); g.stroke(); g.beginPath(); g.moveTo(10, i); g.lineTo(390, i); g.stroke(); }
  const W = "#f4f7fb";
  p.ell(60, 170, 32, 30, null, 0); p.arc(60, 170, 32, 30, 0, 360, 5, W); p.stroke([[60, 140], [60, 118]], 5, W);
  p.stroke([[100, 170], [140, 150]], 5, W); p.stroke([[132, 146], [142, 150], [134, 158]], 5, W);
  for (const [x, y, r] of [[180, 130, 22], [205, 118, 20], [225, 134, 18]] as const) p.arc(x, y, r, r, 0, 360, 5, W);
  p.stroke([[245, 140], [285, 160]], 5, W);
  p.arc(320, 170, 34, 18, 0, 360, 5, W); p.dot(320, 170, 9, W);
  p.stroke([[320, 195], [314, 230]], 4, "#7fd4ff"); p.stroke([[330, 195], [338, 236]], 4, "#7fd4ff");
  p.stroke([[290, 70], [350, 70]], 6, "#ff5a5a"); p.stroke([[305, 50], [335, 90]], 6, "#ff5a5a"); p.stroke([[335, 50], [305, 90]], 6, "#ff5a5a");
};

/** a tip pop-up: a rounded badge with bold text and a small icon (1000 x 300) */
export const fxPop = (p: Pen, text: string, col: string, icon: "slow" | "sharp" | "root") => {
  const g = p.g;
  const pts: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; pts.push([500 + Math.cos(a) * 470 * (Math.abs(Math.cos(a)) ** 0.15), 150 + Math.sin(a) * 120 * (Math.abs(Math.sin(a)) ** 0.15)]); }
  p.poly(pts.map(([x, y]) => [x + 10, y + 12] as P2), "rgba(30,20,40,0.35)", 0);
  p.poly(pts, col, 12);
  g.fillStyle = "#ffffff"; g.font = "900 88px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(text, 580, 156); g.fillText(text, 580, 156);
  // icon on the left
  const ix = 110, iy = 150;
  p.ell(ix, iy, 70, 70, "#ffffff", 8);
  if (icon === "slow") { p.ell(ix, iy + 10, 44, 30, "#7fbf4a", 6); p.ell(ix + 40, iy - 10, 16, 14, "#7fbf4a", 5); p.stroke([[ix - 30, iy + 5], [ix + 20, iy + 5]], 4); }
  else if (icon === "sharp") { p.poly([[ix - 48, iy + 20], [ix + 30, iy - 30], [ix + 46, iy - 40], [ix + 20, iy + 2], [ix - 40, iy + 30]], "#d9dde3", 5); for (const [dx, dy] of [[30, -55], [55, -25]]) { p.stroke([[ix + dx - 10, iy + dy], [ix + dx + 10, iy + dy]], 5, "#ffcf3a"); p.stroke([[ix + dx, iy + dy - 10], [ix + dx, iy + dy + 10]], 5, "#ffcf3a"); } }
  else { p.ell(ix, iy - 10, 34, 30, ONION_SKIN, 6); for (let i = -2; i <= 2; i++) p.stroke([[ix + i * 7, iy + 18], [ix + i * 11, iy + 44]], 5, ONION_ROOT); p.stroke([[ix - 60, iy + 20], [ix + 60, iy + 20]], 5, "#e2453c"); }
};

/** a dotted circle around the root end (300 x 300) */
export const fxRing = (p: Pen, k: number) => {
  for (let i = 0; i < 24; i++) if (i / 24 < k) { const a = (i / 24) * TAU - Math.PI / 2; p.ell(150 + Math.cos(a) * 120, 150 + Math.sin(a) * 120, 10, 10, "#ffe23a", 4); }
};
/** a glint sparkle on the blade (200 x 200) */
export const fxGlint = (p: Pen, k: number) => {
  const r = 90 * k;
  p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], "#fffbe0", 4);
};
/** a white boom burst (600 x 600) */
export const fxBoom = (p: Pen, k: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = (i % 2 ? 150 : 280) * (0.4 + 0.6 * k); pts.push([300 + Math.cos(a) * r, 300 + Math.sin(a) * r]); }
  p.poly(pts, "#fff3a0", 10);
  p.poly(pts.map(([x, y]) => [300 + (x - 300) * 0.55, 300 + (y - 300) * 0.55] as P2), "#ffffff", 0);
};
