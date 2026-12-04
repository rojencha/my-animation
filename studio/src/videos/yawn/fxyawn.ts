// Drawings for "Catching" (Canvas2D through the toon Pen, same plum ink + flat colour as the cast):
// the dog (a creature card in the 600 x 1000 body space), the ultrasound screen, the thermometer, cool / hot air,
// gears, snow, heat haze, the 21-of-29 dogs card, the train clock, the yawn-hop arc, the "signal" arcs, the port view.
import { Pen, INK, SKIN, faceFront, bodyFront } from "./toon";
import { SEED, MAN_O } from "./looks_yawn";

type P2 = [number, number];
const TAU = Math.PI * 2;
const MOUTH = "#5a1f2a", TONGUE = "#e86a7a";

// ---------------- the dog (side view, 600 x 1000 body space, paws at y 975) ----------------
export type DogOpts = { yawn: number; blink: number; tail: number; look?: number };
export const drawDog = (p: Pen, o: DogOpts) => {
  const fur = "#d9a066", dark = "#8a5a30", y0 = 975;
  p.g.save(); p.g.translate(-115, 0); // keep the snout inside the 600-wide canvas
  // tail (wags with o.tail)
  const ta = -0.6 + 0.5 * Math.sin(o.tail * TAU);
  p.stroke([[150, 700], [150 - 70 * Math.cos(ta), 700 - 110 * Math.abs(Math.sin(ta + 1.2))]], 22, INK);
  p.stroke([[150, 700], [150 - 70 * Math.cos(ta), 700 - 110 * Math.abs(Math.sin(ta + 1.2))]], 14, fur);
  // legs
  for (const x of [190, 240, 370, 420]) { p.stroke([[x, 760], [x + 4, y0 - 12]], 30, INK); p.stroke([[x, 760], [x + 4, y0 - 12]], 22, x % 100 === 90 || x === 240 ? dark : fur); p.ell(x + 12, y0 - 10, 22, 12, fur, 6); }
  // body
  p.ell(300, 720, 175, 95, fur, 9);
  p.ell(300, 760, 120, 45, "#f1d2a6", 0);
  // collar + tag
  p.band([[400, 600], [470, 640]], "#e2453c", 26, 6);
  p.ell(452, 668, 14, 14, "#f3c43a", 5);
  // head: tilts up and back as the yawn opens
  const k = o.yawn, hx = 480, hy = 520 - 20 * k, rot = -0.25 * k;
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(rot); g.translate(-hx, -hy);
  p.ell(hx - 60, hy - 70, 40, 70, dark, 8, 0, 360, -20); // back ear
  p.ell(hx, hy, 115, 100, fur, 9);
  // snout + jaw: the jaw swings down with the yawn
  const jaw = 18 + 95 * k;
  p.poly([[hx + 50, hy + 10], [hx + 175, hy + 5], [hx + 185, hy + 40], [hx + 60, hy + 55]], fur, 8);
  if (k > 0.05) {
    p.poly([[hx + 55, hy + 45], [hx + 175, hy + 40], [hx + 170, hy + 40 + jaw], [hx + 50, hy + 60 + jaw * 0.5]], MOUTH, 7);
    p.ell(hx + 120, hy + 32 + jaw, 40, 16, TONGUE, 4, 0, 360, 10);
    p.poly([[hx + 55, hy + 60 + jaw * 0.5], [hx + 172, hy + 40 + jaw], [hx + 165, hy + 62 + jaw], [hx + 60, hy + 80 + jaw * 0.5]], fur, 7);
  } else p.poly([[hx + 55, hy + 45], [hx + 178, hy + 40], [hx + 168, hy + 70], [hx + 60, hy + 80]], fur, 7);
  p.ell(hx + 182, hy + 18, 20, 16, INK, 0); // nose
  // eye: open, half, squeezed shut at the top of the yawn
  const ex = hx + 40, ey = hy - 20;
  if (k > 0.6 || o.blink > 0.7) p.arc(ex, ey + 4, 16, 9, 200, 340, 7);
  else { p.ell(ex, ey, 15, 17 - 8 * o.blink, "#ffffff", 5); p.dot(ex + 4 + 4 * (o.look ?? 0), ey + 2, 8); }
  p.stroke([[ex - 22, ey - 30 - 10 * k], [ex + 18, ey - 36 - 10 * k]], 7); // brow
  p.ell(hx - 30, hy - 60, 42, 75, dark, 8, 0, 360, 25); // front ear
  g.restore();
  p.g.restore();
};

// ---------------- the ultrasound screen (1200 x 740): a fan-shaped scan with the baby's profile ----------------
export const fxUltra = (p: Pen, yawn: number, momYawn: number) => {
  const g = p.g;
  g.fillStyle = "#0b0d12"; g.fillRect(0, 0, 1200, 740);
  p.poly([[8, 8], [1192, 8], [1192, 732], [8, 732]], null, 10);
  // the fan-shaped scan field with speckle
  g.save(); g.beginPath(); g.moveTo(600, 70); g.arc(600, 70, 640, Math.PI * 0.27, Math.PI * 0.73); g.closePath(); g.clip();
  const gr = g.createRadialGradient(600, 70, 60, 600, 70, 640); gr.addColorStop(0, "#3a3a3a"); gr.addColorStop(1, "#151515"); g.fillStyle = gr; g.fillRect(0, 0, 1200, 740);
  for (let i = 0; i < 1400; i++) { const a = Math.PI * (0.27 + 0.46 * ((i * 0.6180339) % 1)), r = 80 + ((i * 0.41421) % 1) * 560; g.fillStyle = `rgba(220,220,220,${0.05 + ((i * 7) % 10) / 70})`; g.fillRect(600 + Math.cos(a) * r, 70 + Math.sin(a) * r, 3, 2); }
  // the baby: a big round head in profile (facing right), a tiny body curled below; the mouth opens with the yawn
  const hx = 560, hy = 400;
  g.fillStyle = "rgba(230,230,225,0.9)"; g.beginPath(); g.ellipse(hx, hy, 120, 105, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(hx - 40, hy + 160, 120, 80, 0.4, 0, TAU); g.fill();
  g.fillStyle = "rgba(20,20,20,0.85)";
  g.beginPath(); g.ellipse(hx + 60, hy - 10, 14, 7 - 5 * yawn, 0, 0, TAU); g.fill(); // eye (squeezes)
  g.beginPath(); g.ellipse(hx + 92, hy + 50, 12 + 6 * yawn, 4 + 26 * yawn, 0, 0, TAU); g.fill(); // mouth
  g.fillStyle = "rgba(230,230,225,0.9)"; g.beginPath(); g.ellipse(hx + 122, hy + 18, 14, 11, 0, 0, TAU); g.fill(); // nose
  g.restore();
  // a heartbeat line along the bottom, and a little yawn badge on the mother's side when she yawns
  g.strokeStyle = "#5aff7a"; g.lineWidth = 5; g.beginPath();
  for (let x = 40; x < 1160; x += 8) { const u = (x / 160) % 1; g.lineTo(x, 690 - (u > 0.45 && u < 0.5 ? 40 : u > 0.5 && u < 0.55 ? -20 : 0)); }
  g.stroke();
  if (momYawn > 0) { g.globalAlpha = momYawn; faceFront(p, 1060, 150, 150, "yawn", 0, 0, 0, false, SKIN, undefined, false, false, 2); g.globalAlpha = 1; }
};

// ---------------- the thermometer (200 x 600): the red column drops as the brain cools ----------------
export const fxThermo = (p: Pen, level: number) => {
  p.poly([[60, 30], [140, 30], [140, 470], [60, 470]], "#f4f7fb", 8);
  p.ell(100, 520, 70, 70, "#e2453c", 9);
  const top = 450 - 400 * level;
  p.poly([[82, top], [118, top], [118, 500], [82, 500]], level > 0.5 ? "#e2453c" : "#5fb3e0", 0);
  if (level <= 0.5) p.ell(100, 520, 56, 56, "#5fb3e0", 0);
  for (let i = 0; i < 9; i++) p.stroke([[140, 70 + i * 45], [165, 70 + i * 45]], 6);
};

// ---------------- streams of air (600 x 300): cool blue (in) or hot red (out) ----------------
export const fxAir = (p: Pen, ph: number, hot = false) => {
  const col = hot ? "rgba(255,110,70,0.85)" : "rgba(150,215,255,0.85)";
  for (let k = 0; k < 4; k++) {
    const y = 60 + k * 60, off = ((ph + k * 0.27) % 1) * 600;
    const pts: P2[] = [];
    for (let x = -200; x <= 200; x += 20) pts.push([((x + off) % 800) - 100, y + 14 * Math.sin((x + off) / 40)]);
    p.g.save(); p.g.globalAlpha = 0.9; p.stroke(pts.filter(([x]) => x > 10 && x < 590), 18, col); p.g.restore();
  }
};

// ---------------- gears on the wall (600 x 600), turning with angle a ----------------
const gear = (p: Pen, x: number, y: number, r: number, n: number, a: number, col: string) => {
  const pts: P2[] = [];
  for (let i = 0; i < n * 4; i++) { const t = a + (i / (n * 4)) * TAU, rr = i % 4 < 2 ? r : r * 0.82; pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
  p.poly(pts, col, 8);
  p.ell(x, y, r * 0.3, r * 0.3, "#2f3440", 6);
};
export const fxGears = (p: Pen, a: number) => {
  gear(p, 220, 260, 170, 10, a, "#f3c43a");
  gear(p, 450, 420, 120, 8, -a * 1.4 + 0.2, "#e2453c");
  gear(p, 440, 140, 90, 7, -a * 1.9, "#5fb3e0");
};

// ---------------- snow flakes and heat haze (fullish cards) ----------------
export const fxSnow = (p: Pen, ph: number) => {
  for (let i = 0; i < 70; i++) {
    const x = (i * 97.3) % 1000, y = ((i * 53.1 + ph * 1000) % 1000), r = 4 + (i % 4) * 2;
    p.ell(x + 10 * Math.sin(ph * TAU + i), y, r, r, "#ffffff", 0);
  }
};
export const fxHeat = (p: Pen, ph: number) => {
  const g = p.g; g.save(); g.globalAlpha = 0.5;
  for (let k = 0; k < 6; k++) {
    const pts: P2[] = [];
    for (let y = 0; y <= 600; y += 20) pts.push([80 + k * 90 + 14 * Math.sin(y / 30 + ph * TAU + k), 600 - y]);
    p.stroke(pts, 8, "rgba(255,200,150,0.8)");
  }
  g.restore();
};
/** the scorching sun with rays (400 x 400) */
export const fxSun = (p: Pen, ph: number) => {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + ph; p.poly([[200 + Math.cos(a - 0.12) * 110, 200 + Math.sin(a - 0.12) * 110], [200 + Math.cos(a) * 190, 200 + Math.sin(a) * 190], [200 + Math.cos(a + 0.12) * 110, 200 + Math.sin(a + 0.12) * 110]], "#ffcf3a", 6); }
  p.ell(200, 200, 100, 100, "#ffe36a", 8);
};

// ---------------- the 21-of-29 dogs card (900 x 1200): 29 dog faces, the yawning ones light up one by one ----------------
const dogFace = (p: Pen, x: number, y: number, s: number, yawn: boolean) => {
  p.ell(x - 30 * s, y - 20 * s, 14 * s, 26 * s, "#8a5a30", 4 * s, 0, 360, -20);
  p.ell(x + 30 * s, y - 20 * s, 14 * s, 26 * s, "#8a5a30", 4 * s, 0, 360, 20);
  p.ell(x, y, 38 * s, 34 * s, "#d9a066", 5 * s);
  p.ell(x, y + 14 * s, 16 * s, 11 * s, "#f1d2a6", 3 * s);
  p.dot(x, y + 8 * s, 6 * s);
  if (yawn) { p.ell(x, y + 24 * s, 9 * s, 13 * s, MOUTH, 3 * s); p.arc(x - 13 * s, y - 6 * s, 7 * s, 4 * s, 200, 340, 3.5 * s); p.arc(x + 13 * s, y - 6 * s, 7 * s, 4 * s, 200, 340, 3.5 * s); }
  else { p.dot(x - 13 * s, y - 6 * s, 4.5 * s); p.dot(x + 13 * s, y - 6 * s, 4.5 * s); p.stroke([[x - 5 * s, y + 22 * s], [x + 5 * s, y + 22 * s]], 3 * s); }
};
export const fxDogs = (p: Pen, shown: number) => {
  p.poly([[20, 20], [880, 26], [876, 1180], [24, 1176]], "#fbf6e6", 10);
  // 29 faces in a 5 x 6 grid (the last row has four); the first `shown` of the 21 yawners have their mouths open
  const yawners = [0, 1, 2, 4, 5, 6, 7, 9, 10, 11, 12, 13, 15, 16, 18, 19, 20, 22, 24, 25, 27];
  let n = 0;
  for (let i = 0; i < 29; i++) {
    const r = Math.floor(i / 5), c = i % 5, x = 130 + c * 160, y = 150 + r * 175;
    const isY = yawners.includes(i), on = isY && yawners.indexOf(i) < shown;
    if (on) p.ell(x, y + 6, 70, 66, "#ffe28a", 0);
    dogFace(p, x, y, 1, on);
    if (isY) n++;
  }
  void n;
};

// ---------------- the station-style clock on the carriage end wall (300 x 300), 8:00 ----------------
export const fxTrainClock = (p: Pen) => {
  p.ell(150, 150, 130, 130, "#fbf8ef", 12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.stroke([[150 + Math.cos(a) * 100, 150 + Math.sin(a) * 100], [150 + Math.cos(a) * 118, 150 + Math.sin(a) * 118]], i % 3 ? 5 : 10); }
  const hA = (8 / 12) * TAU - Math.PI / 2, mA = -Math.PI / 2;
  p.stroke([[150, 150], [150 + Math.cos(hA) * 60, 150 + Math.sin(hA) * 60]], 14);
  p.stroke([[150, 150], [150 + Math.cos(mA) * 95, 150 + Math.sin(mA) * 95]], 9);
  p.dot(150, 150, 12, "#e2453c");
};

// ---------------- the yawn hopping from one head to the next (600 x 300): a dotted arc that draws itself ----------------
export const fxHop = (p: Pen, k: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([40 + 520 * u, 250 - 210 * Math.sin(u * Math.PI)]); }
  const n = Math.max(0, Math.floor(15 * k));
  for (let i = 0; i < n; i++) p.ell(pts[i][0], pts[i][1], 13, 13, "#ffe28a", 5);
  if (n >= 15) { const [x, y] = pts[14]; p.poly([[x - 30, y - 36], [x + 14, y + 6], [x - 40, y + 10]], "#ffe28a", 6); }
};
/** "a tiny signal": three warm arcs above a head (300 x 300), growing with k */
export const fxSignal = (p: Pen, k: number) => {
  for (let i = 0; i < 3; i++) if (k > i / 3) p.arc(150, 230, 50 + i * 45, 40 + i * 36, 220, 320, 14, ["#ffcf5a", "#ffb04a", "#ff8a5a"][i]);
  p.dot(150, 235, 14, "#ffcf5a");
};
/** a big question mark (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.arc(150, 130, 85, 85, 180, 400, 34, INK); p.arc(150, 130, 85, 85, 180, 400, 22, "#ffe28a");
  p.stroke([[198, 205], [150, 250], [150, 290]], 34, INK); p.stroke([[198, 205], [150, 250], [150, 288]], 22, "#ffe28a");
  p.ell(150, 350, 22, 22, "#ffe28a", 8);
};
/** the eye-window in the brain: what Sam sees, the carriage with the man across (600 x 600) */
export const fxPortTrain = (p: Pen) => {
  const g = p.g; g.save(); g.beginPath(); g.arc(300, 300, 296, 0, TAU); g.clip();
  g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, 600, 600);
  const sky = g.createLinearGradient(0, 120, 0, 300); sky.addColorStop(0, "#8ec3f0"); sky.addColorStop(1, "#d8ecd0"); g.fillStyle = sky; g.fillRect(0, 130, 600, 170);
  g.fillStyle = "#6faa52"; g.fillRect(0, 260, 600, 40);
  g.fillStyle = "#2f5f9a"; g.fillRect(0, 420, 600, 180);
  g.save(); g.translate(300, 560); g.scale(0.42, 0.42); g.translate(-300, -975);
  bodyFront(p, MAN_O, { mode: "sit", expr: "yawn", seed: SEED.man }); // the man across, mid-yawn (the same model as his card)
  g.restore();
  g.restore();
  p.ell(300, 300, 296, 296, null, 10);
};
/** a puff of hot air (300 x 300) going into the mouth */
export const fxHotPuff = (p: Pen, k: number) => {
  const g = p.g; g.save(); g.globalAlpha = Math.min(1, k * 1.5) * (1 - Math.max(0, k - 0.7) / 0.3);
  for (let i = 0; i < 5; i++) { const a = i * 1.3, r = 40 + 30 * k; p.ell(150 + Math.cos(a) * r * 0.8, 150 + Math.sin(a) * r * 0.6, 50 - 5 * i, 40 - 4 * i, "#ff8a5a", 5); }
  g.restore();
};
