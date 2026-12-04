// Drawings for "Lending a Hand" (Canvas2D through the toon Pen; same plum ink + flat colour as the cast).
import { Pen, INK, SKIN } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;
const label = (p: Pen, s: string, x: number, y: number, px: number, col: string) => { const g = p.g; g.font = `900 ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = px * 0.16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };

/** one cartoon hand reaching in from a side (s = -1 left, 1 right), sleeve colour, at offset dx */
const hand = (p: Pen, s: number, cx: number, cy: number, sleeve: string, grip: number) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(s, 1);
  p.poly([[-520, -90], [-180, -110], [-170, 110], [-520, 120]], sleeve, 12);
  p.poly([[-185, -80], [-150, -86], [-150, 86], [-185, 80]], "#f4f1ea", 8); // cuff
  // palm + fingers curling with grip (0 open .. 1 clasped)
  p.ell(-60, 0, 110, 95, SKIN, 12);
  for (let i = 0; i < 4; i++) {
    const y = -66 + i * 44, len = 120 - 50 * grip;
    p.stroke([[20, y], [20 + len, y - 10 * (1 - grip)], [20 + len - 60 * grip, y + 30 * grip]], 56, INK);
    p.stroke([[20, y], [20 + len, y - 10 * (1 - grip)], [20 + len - 60 * grip, y + 30 * grip]], 40, SKIN);
  }
  p.stroke([[-60, -80], [10, -150 + 40 * grip], [60, -150 + 70 * grip]], 58, INK); p.stroke([[-60, -80], [10, -150 + 40 * grip], [60, -150 + 70 * grip]], 42, SKIN); // thumb
  g.restore();
};
/** the hands card (900 x 1200): two hands slide in and clasp at k = 1; a zap spark; a warm glow when held */
export const fxHands = (p: Pen, k: number, zap: number, glow: number) => {
  const g = p.g;
  if (glow > 0) { const gr = g.createRadialGradient(450, 620, 40, 450, 620, 520); gr.addColorStop(0, `rgba(255,190,140,${0.75 * glow})`); gr.addColorStop(1, "rgba(255,190,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 900, 1200); }
  const gap = 360 * (1 - k);
  hand(p, -1, 450 - 60 - gap, 640, "#2f4f8a", k);
  hand(p, 1, 450 + 60 + gap, 600, "#f07a6a", k);
  if (zap > 0) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; const pts: P2[] = []; for (let j = 0; j < 5; j++) { const r = 80 + j * 34; pts.push([450 + Math.cos(a + (j % 2 ? 0.18 : -0.18)) * r * zap, 620 + Math.sin(a + (j % 2 ? 0.18 : -0.18)) * r * zap]); } p.stroke(pts, 18, INK); p.stroke(pts, 10, "#ffe23a"); }
  if (glow > 0.5) for (let i = 0; i < 3; i++) { const x = 300 + i * 150, y = 300 - 40 * Math.sin(i + glow * 3); heart(p, x, y, 40 * glow, "#ff6a8a"); }
};
export const heart = (p: Pen, x: number, y: number, r: number, col: string) => p.poly([[x, y + r], [x - r * 1.1, y - r * 0.1], [x - r * 0.8, y - r * 0.8], [x, y - r * 0.4], [x + r * 0.8, y - r * 0.8], [x + r * 1.1, y - r * 0.1]], col, Math.max(3, r * 0.12));

/** the threat monitor (840 x 600): a big alarm bar + a face; level 0..1 */
export const fxThreat = (p: Pen, level: number, who: 0 | 1 | 2 | 3) => {
  p.poly([[0, 0], [840, 0], [840, 600], [0, 600]], "#1f2a44", 10);
  label(p, "THREAT ALARM", 420, 70, 56, "#c9d0e6");
  const col = level > 0.7 ? "#ff4a3a" : level > 0.4 ? "#ffa23a" : "#7fbf4a";
  p.poly([[60, 150], [780, 150], [780, 270], [60, 270]], "#2f3a5a", 6);
  if (level > 0.01) p.poly([[66, 156], [66 + 708 * level, 156], [66 + 708 * level, 264], [66, 264]], col, 0);
  for (let i = 1; i < 10; i++) p.stroke([[60 + i * 72, 150], [60 + i * 72, 270]], 3, "rgba(255,255,255,0.15)");
  // who is holding her hand: no hand / a stranger / her husband (+ a heart for the happy marriage)
  const icons = ["ALONE", "STRANGER", "HUSBAND", "HUSBAND"];
  label(p, icons[who], 420, 360, 64, who >= 2 ? "#ffb0c0" : "#ffffff");
  if (who === 3) for (let i = 0; i < 3; i++) heart(p, 260 + i * 160, 480, 46, "#ff6a8a");
  else if (who === 0) { p.stroke([[330, 450], [510, 520]], 16, "#ff4a3a"); p.stroke([[510, 450], [330, 520]], 16, "#ff4a3a"); }
};

/** two brain waves (900 x 360): pink and blue lines that drift into sync (k 0..1) */
export const fxWaves = (p: Pen, k: number, ph: number, glow = 0) => {
  if (glow > 0) p.ell(450, 180, 420, 150, `rgba(255,220,150,${0.35 * glow})`, 0);
  for (const [i, col] of [[0, "#ff6a8a"], [1, "#5fb3e0"]] as const) {
    const pts: P2[] = [], f0 = i ? 1 + 0.6 * (1 - k) : 1, d = i ? (1 - k) * 2.2 : 0;
    for (let x = 30; x <= 870; x += 10) pts.push([x, 180 + 70 * Math.sin((x / 70) * f0 + ph * TAU + d) + (i ? 20 * (1 - k) : 0)]);
    p.stroke(pts, 20, INK); p.stroke(pts, 12, col);
  }
};
/** two heartbeat lines (900 x 300) that merge into one rhythm (k 0..1) */
export const fxBeats = (p: Pen, k: number, ph: number) => {
  for (const [i, col] of [[0, "#ff6a8a"], [1, "#5fb3e0"]] as const) {
    const pts: P2[] = [], off = i ? (1 - k) * 90 : 0;
    for (let x = 20; x <= 880; x += 6) { const u = (((x + off + ph * 300) % 300) + 300) % 300; const y = u > 120 && u < 135 ? -90 : u >= 135 && u < 150 ? 60 : 0; pts.push([x, 150 + y + (i ? 14 * (1 - k) : 0)]); }
    p.stroke(pts, 16, INK); p.stroke(pts, 9, col);
  }
  if (k > 0.8) heart(p, 450, 40 + 6 * Math.sin(ph * TAU * 2), 34, "#ff6a8a");
};
/** a pain meter (300 x 600): a vertical bar that falls as the sync rises */
export const fxPain = (p: Pen, level: number) => {
  p.poly([[100, 40], [200, 40], [200, 520], [100, 520]], "#2f3a5a", 8);
  const top = 516 - 470 * level;
  p.poly([[106, top], [194, top], [194, 516], [106, 516]], level > 0.5 ? "#ff4a3a" : "#7fbf4a", 0);
  label(p, "PAIN", 150, 565, 54, "#ffffff");
};
/** the plane window (300 x 420): an oval with clouds sliding past */
export const fxWindow = (p: Pen, ph: number) => {
  const g = p.g;
  p.ell(150, 210, 130, 190, "#d9d2c2", 12);
  g.save(); g.beginPath(); g.ellipse(150, 210, 100, 160, 0, 0, TAU); g.clip();
  const sky = g.createLinearGradient(0, 40, 0, 380); sky.addColorStop(0, "#ffb07a"); sky.addColorStop(1, "#ffe0b0"); g.fillStyle = sky; g.fillRect(0, 0, 300, 420);
  for (let i = 0; i < 6; i++) { const x = ((i * 80 - ph * 400) % 480 + 480) % 480 - 90, y = 120 + (i % 3) * 90; p.ell(x, y, 70, 26, "#fff6ec", 0); }
  g.restore();
};
/** a blue TV glow (400 x 400) */
export const fxTV = (p: Pen, flick: number) => {
  const g = p.g, gr = g.createRadialGradient(200, 200, 20, 200, 200, 200); gr.addColorStop(0, `rgba(120,170,255,${0.3 + 0.15 * flick})`); gr.addColorStop(1, "rgba(120,170,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 400, 400);
};
/** the dentist's lamp (400 x 300) */
export const fxLamp = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(200, 150, 10, 200, 150, 150); gr.addColorStop(0, "rgba(255,250,220,0.95)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
  p.ell(200, 150, 90, 60, "#f4f1ea", 8); p.ell(200, 150, 60, 38, "#fffbe0", 0);
};
