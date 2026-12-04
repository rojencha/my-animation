// "The Bird Test" effect cards, drawn in the house INK-PILL ink (#1b1517, doubled outline): the researcher's clipboard,
// the title, the Love Lab sign, the 130 couples, the CRT feed, the bid bubble, the three response stamps, the
// six-years calendar, the 86 % / 33 % gauges, the emotional bank account jar, the big gestures, the phone, the rain.
import type { Pen } from "./toon";
const INK = "#1b1517";
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
const ink = (g: G, w: number, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const fillInk = (g: G, path: () => void, fill: string | CanvasGradient, w: number) => { path(); g.fillStyle = fill; g.fill(); ink(g, w); g.save(); g.translate(w * 0.25, w * 0.35); path(); ink(g, w * 0.7, "rgba(27,21,23,0.55)"); g.restore(); };
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 900, font = "'Arial Black', Arial, sans-serif", stroke = 0) => {
  g.font = `${w} ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};
const heartPath = (g: G, x: number, y: number, s: number) => {
  g.beginPath(); g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.1, y + s * 0.2, x - s * 0.55, y + s * 0.05, x - s * 0.5, y - s * 0.22);
  g.bezierCurveTo(x - s * 0.45, y - s * 0.5, x - s * 0.08, y - s * 0.52, x, y - s * 0.22);
  g.bezierCurveTo(x + s * 0.08, y - s * 0.52, x + s * 0.45, y - s * 0.5, x + s * 0.5, y - s * 0.22);
  g.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.1, y + s * 0.2, x, y + s * 0.35); g.closePath();
};
const heart = (g: G, x: number, y: number, s: number, c = "#e5473b", w = 6) => { fillInk(g, () => heartPath(g, x, y, s), c, w); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(x - s * 0.26, y - s * 0.24, s * 0.09, s * 0.05, -0.6, 0, TAU); g.fill(); };
/** a tiny goldfinch glyph (for icons) */
const birdIcon = (g: G, x: number, y: number, s: number) => {
  fillInk(g, () => { g.beginPath(); g.ellipse(x, y, s * 0.5, s * 0.34, -0.15, 0, TAU); }, "#f6c915", s * 0.06);
  fillInk(g, () => { g.beginPath(); g.moveTo(x - s * 0.4, y); g.quadraticCurveTo(x - s * 0.05, y - s * 0.3, x + s * 0.2, y - s * 0.05); g.quadraticCurveTo(x - s * 0.05, y + s * 0.15, x - s * 0.4, y); }, "#1d1a1f", s * 0.04);
  fillInk(g, () => { g.beginPath(); g.arc(x + s * 0.4, y - s * 0.3, s * 0.24, 0, TAU); }, "#f6c915", s * 0.06);
  g.fillStyle = "#1d1a1f"; g.beginPath(); g.ellipse(x + s * 0.48, y - s * 0.46, s * 0.18, s * 0.1, 0.3, 0, TAU); g.fill();
  fillInk(g, () => { g.beginPath(); g.moveTo(x + s * 0.6, y - s * 0.36); g.lineTo(x + s * 0.82, y - s * 0.28); g.lineTo(x + s * 0.6, y - s * 0.2); g.closePath(); }, "#f0a27a", s * 0.04);
  g.fillStyle = INK; g.beginPath(); g.arc(x + s * 0.47, y - s * 0.3, s * 0.05, 0, TAU); g.fill();
};

/** the researcher's clipboard (720 x 900): the hook question, a tick appearing in YES/NO (0 none) */
export const fxClip = (p: Pen, mark: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(40, 60, 640, 800, 34); }, "#b8874f", 10);
  fillInk(g, () => { g.beginPath(); g.roundRect(90, 130, 540, 690, 10); }, "#fbf8f0", 6);
  fillInk(g, () => { g.beginPath(); g.roundRect(240, 30, 240, 110, 22); }, "#c9ccd2", 8);
  txt(g, "COUPLE #47", 360, 215, 46, "#5a5a66", 800, "Arial, sans-serif");
  txt(g, "WILL THEY", 360, 310, 74, "#24232b", 900);
  txt(g, "LAST?", 360, 395, 96, "#e5473b", 900);
  g.fillStyle = "#c9c9d2"; g.fillRect(130, 455, 460, 5);
  for (const [y, s] of [[560, "YES"], [700, "NO"]] as const) {
    fillInk(g, () => { g.beginPath(); g.roundRect(170, y - 45, 90, 90, 12); }, "#ffffff", 6);
    txt(g, s, 400, y, 70, "#24232b", 900);
  }
  if (mark > 0) { const u = Math.min(1, mark); g.beginPath(); g.moveTo(178, 560); g.lineTo(178 + 32 * Math.min(1, u * 2), 560 + 34 * Math.min(1, u * 2)); if (u > 0.5) g.lineTo(210 + 70 * (u - 0.5) * 2, 594 - 100 * (u - 0.5) * 2); ink(g, 16, "#2f9e5a"); }
};

/** a title card (1000 x 260): place + institution */
export const fxTitle = (p: Pen, a: string, b: string) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(20, 20, 960, 220, 30); }, "#3b2a6b", 8);
  txt(g, a, 500, 100, 96, "#ffd36a");
  txt(g, b, 500, 190, 46, "#f4f1ea", 800, "Arial, sans-serif");
};

/** the Love Lab door sign (800 x 360): an enamel plaque with a heart */
export const fxSign = (p: Pen) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 40, 740, 280, 40); }, "#fbf3e4", 10);
  fillInk(g, () => { g.beginPath(); g.roundRect(60, 70, 680, 220, 26); }, "#fbf3e4", 4);
  heart(g, 170, 182, 150);
  txt(g, "LOVE LAB", 470, 182, 110, "#2f6f6a", 900);
  for (const x of [80, 720]) { g.fillStyle = "#c9a24a"; g.beginPath(); g.arc(x, 60, 12, 0, TAU); g.fill(); ink(g, 4); }
};

/** 130 couples (900 x 900): a 10 x 13 grid of heart pairs filling in, the count on top */
export const fxCouples = (p: Pen, n: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(20, 20, 860, 860, 40); }, "#fff6e6", 8);
  const k = Math.round(130 * Math.min(1, n));
  txt(g, `${k}`, 450, 120, 130, "#e5473b", 900, undefined, 10);
  txt(g, "NEWLYWED COUPLES", 450, 220, 44, "#24232b", 900);
  for (let i = 0; i < 130; i++) {
    const c = i % 10, r = Math.floor(i / 10), x = 108 + c * 76, y = 290 + r * 44;
    if (i < k) { g.fillStyle = "#e5473b"; heartPath(g, x - 9, y, 24); g.fill(); g.fillStyle = "#2f8a86"; heartPath(g, x + 11, y, 24); g.fill(); }
    else { g.fillStyle = "rgba(0,0,0,0.08)"; heartPath(g, x, y, 24); g.fill(); }
  }
};

/** a CRT feed (400 x 300): the couple on the sofa in monochrome video, scanlines, REC + timecode */
export const fxCrt = (p: Pen, ph: number, view: number) => {
  const g = p.g;
  const bg = g.createRadialGradient(200, 150, 20, 200, 150, 260); bg.addColorStop(0, "#b8d8c8"); bg.addColorStop(1, "#4a6a5e");
  g.fillStyle = bg; g.fillRect(0, 0, 400, 300);
  // the room: window, sofa, two people (simple shapes, ink-dark)
  g.fillStyle = "rgba(240,255,248,0.55)"; g.fillRect(view ? 40 : 230, 40, 120, 90);
  g.fillStyle = "#355a4c"; g.fillRect(60, 190, 280, 70); g.fillRect(60, 160, 280, 40);
  for (const [x, s] of [[160, 1], [240, -1]] as const) {
    g.fillStyle = "#2a4a3e"; g.beginPath(); g.ellipse(x, 150 + Math.sin(ph * TAU + s) * 2, 24, 28, 0, 0, TAU); g.fill();
    g.beginPath(); g.roundRect(x - 30, 176, 60, 70, 18); g.fill();
  }
  if (view === 2) { g.fillStyle = "#1e3a30"; g.fillRect(0, 230, 400, 70); }
  for (let y = 0; y < 300; y += 4) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y, 400, 2); }
  g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, (ph * 300 * 3) % 300, 400, 14);
  if (Math.floor(ph * 4) % 2 === 0) { g.fillStyle = "#ff3a2a"; g.beginPath(); g.arc(30, 28, 10, 0, TAU); g.fill(); }
  g.fillStyle = "#f4fff8"; g.font = "700 22px 'Courier New', monospace"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("REC", 46, 29);
  g.textAlign = "right"; g.fillText(`CAM ${view + 1}  14:${String(20 + Math.floor(ph * 3)).padStart(2, "0")}:${String(Math.floor(ph * 60) % 60).padStart(2, "0")}`, 386, 278);
  const v = g.createRadialGradient(200, 150, 120, 200, 150, 260); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)"); g.fillStyle = v; g.fillRect(0, 0, 400, 300);
};

/** the bid (640 x 520): a speech bubble with the goldfinch and a heart; pulse 0..1 swells the heart */
export const fxBid = (p: Pen, pulse: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 30, 580, 360, 70); g.moveTo(150, 385); g.lineTo(120, 495); g.lineTo(250, 388); }, "#ffffff", 10);
  birdIcon(g, 220, 230, 200);
  heart(g, 450, 205, 150 * (1 + 0.18 * pulse), "#e5473b", 8);
  txt(g, "?", 545, 110, 90, "#24232b", 900);
};

/** a response stamp (520 x 520): toward (green tick), away (grey dash), against (red cross); k = slam-in 0..1 */
export const fxStamp = (p: Pen, kind: "toward" | "away" | "against", k: number) => {
  const g = p.g, c = kind === "toward" ? "#2f9e5a" : kind === "away" ? "#7a7f8a" : "#d23b3b";
  g.save(); g.translate(260, 260); g.rotate(kind === "against" ? 0.18 : -0.14); const s = 1 + 0.6 * (1 - k); g.scale(s, s); g.globalAlpha = Math.min(1, k * 1.5);
  g.beginPath(); g.arc(0, 0, 220, 0, TAU); g.fillStyle = "rgba(255,255,255,0.92)"; g.fill(); g.lineWidth = 26; g.strokeStyle = c; g.stroke();
  g.beginPath(); g.arc(0, 0, 186, 0, TAU); g.lineWidth = 6; g.stroke();
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 46; g.strokeStyle = c; g.beginPath();
  if (kind === "toward") { g.moveTo(-90, 0); g.lineTo(-25, 70); g.lineTo(100, -80); }
  else if (kind === "away") { g.moveTo(-90, -10); g.lineTo(90, -10); }
  else { g.moveTo(-75, -85); g.lineTo(75, 65); g.moveTo(75, -85); g.lineTo(-75, 65); }
  g.stroke();
  g.font = "900 58px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c;
  g.fillText(kind === "toward" ? "TOWARD" : kind === "away" ? "AWAY" : "AGAINST", 0, 132);
  g.restore();
};

/** the six-years calendar (600 x 680): pages tear off, the counter runs +1 .. +6 YEARS */
export const fxCal = (p: Pen, u: number) => {
  const g = p.g, n = Math.min(6, 1 + Math.floor(u * 6)), tear = (u * 6) % 1;
  fillInk(g, () => { g.beginPath(); g.roundRect(40, 60, 520, 580, 30); }, "#fbf8f0", 8);
  fillInk(g, () => { g.beginPath(); g.roundRect(40, 60, 520, 150, 30); }, "#e5473b", 8);
  for (const x of [150, 450]) { fillInk(g, () => { g.beginPath(); g.roundRect(x - 16, 24, 32, 80, 14); }, "#c9ccd2", 6); }
  txt(g, "YEARS LATER", 300, 140, 54, "#ffffff", 900);
  txt(g, `+${n}`, 300, 420, 230, "#24232b", 900);
  if (n < 6 && u < 0.98) {
    g.save(); g.translate(300, 210); g.rotate(-tear * 1.2); g.translate(-300 + tear * 260, -210 - tear * 140); g.globalAlpha = 1 - tear;
    fillInk(g, () => { g.beginPath(); g.rect(60, 210, 480, 410); }, "#fbf8f0", 6); txt(g, `+${n}`, 300, 420, 230, "#9a9aa6", 900);
    g.restore();
  }
};

/** a percent gauge (640 x 700): a ring filling to v, the number, an intact or broken heart in the middle */
export const fxGauge = (p: Pen, v: number, target: number, broken: boolean) => {
  const g = p.g, c = broken ? "#5a7aa8" : "#2f9e5a";
  fillInk(g, () => { g.beginPath(); g.roundRect(20, 20, 600, 660, 50); }, "#fff6e6", 8);
  g.beginPath(); g.arc(320, 300, 210, 0, TAU); g.lineWidth = 56; g.strokeStyle = "#e8e0d0"; g.stroke();
  g.beginPath(); g.arc(320, 300, 210, -Math.PI / 2, -Math.PI / 2 + TAU * v); g.lineWidth = 56; g.strokeStyle = c; g.lineCap = "round"; g.stroke();
  g.beginPath(); g.arc(320, 300, 240, 0, TAU); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(320, 300, 180, 0, TAU); g.stroke();
  if (broken) {
    g.save(); g.translate(-14, 0); g.rotate(-0.06); g.beginPath(); g.rect(0, 0, 320, 700); g.clip(); heart(g, 334, 300, 190, "#7a8aa8"); g.restore();
    g.save(); g.translate(14, 0); g.rotate(0.06); g.beginPath(); g.rect(320, 0, 320, 700); g.clip(); heart(g, 306, 300, 190, "#7a8aa8"); g.restore();
  } else heart(g, 320, 300, 190, "#e5473b");
  txt(g, `${Math.round(target * Math.min(1, v / Math.max(0.01, target)) * 100)}%`, 320, 600, 130, c, 900, undefined, 10);
};

/** the emotional bank account (600 x 820): a glass jar with a heart label, coins to `fill`; a coin dropping in
 *  (drop 0..1, -1 none); crack 0..1 */
export const fxJar = (p: Pen, fill: number, drop: number, crack: number) => {
  const g = p.g;
  const jar = () => { g.beginPath(); g.moveTo(160, 160); g.lineTo(160, 210); g.quadraticCurveTo(80, 250, 80, 360); g.lineTo(80, 700); g.quadraticCurveTo(80, 780, 160, 780); g.lineTo(440, 780); g.quadraticCurveTo(520, 780, 520, 700); g.lineTo(520, 360); g.quadraticCurveTo(520, 250, 440, 210); g.lineTo(440, 160); g.closePath(); };
  jar(); g.fillStyle = "rgba(210,235,240,0.55)"; g.fill();
  // coins
  g.save(); jar(); g.clip();
  const top = 770 - 520 * Math.max(0, Math.min(1, fill));
  for (let y = 770; y > top; y -= 34) for (let x = 100 + ((y / 34) % 2) * 30; x < 510; x += 62) {
    g.beginPath(); g.ellipse(x, y, 30, 13, 0, 0, TAU); g.fillStyle = "#e8b83a"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#8a6a1a"; g.stroke();
    g.beginPath(); g.ellipse(x - 6, y - 3, 14, 4, 0, 0, TAU); g.fillStyle = "rgba(255,250,200,0.7)"; g.fill();
  }
  g.restore();
  // label
  fillInk(g, () => { g.beginPath(); g.roundRect(150, 380, 300, 200, 24); }, "#fbf3e4", 6);
  heart(g, 300, 470, 150);
  // highlights + outline + lid
  g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.roundRect(110, 300, 26, 380, 13); g.fill();
  jar(); ink(g, 10);
  fillInk(g, () => { g.beginPath(); g.roundRect(140, 110, 320, 60, 16); }, "#c9a24a", 8);
  g.fillStyle = INK; g.fillRect(250, 128, 100, 14);
  if (drop >= 0) { const y = 60 + drop * Math.max(120, top - 100); fillInk(g, () => { g.beginPath(); g.ellipse(300, y, 34, 34 * (0.35 + 0.65 * Math.abs(Math.cos(drop * 9))), 0, 0, TAU); }, "#e8b83a", 6); }
  if (crack > 0) {
    g.beginPath(); const pts = [[300, 230], [276, 300], [318, 360], [262, 450], [330, 520], [280, 620], [312, 700]];
    const n = Math.max(2, Math.ceil(pts.length * crack)); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); ink(g, 9);
    if (crack > 0.5) { g.beginPath(); g.moveTo(318, 360); g.lineTo(400, 330); g.moveTo(262, 450); g.lineTo(170, 480); ink(g, 6); }
  }
};

/** the big gestures (800 x 600): a bouquet and a ring box, struck through with a red cross (cross 0..1) */
export const fxGestures = (p: Pen, cross: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(20, 20, 760, 560, 50); }, "#fff6e6", 8);
  // bouquet
  fillInk(g, () => { g.beginPath(); g.moveTo(150, 520); g.lineTo(90, 300); g.lineTo(350, 300); g.lineTo(290, 520); g.closePath(); }, "#f2d0dc", 6);
  for (const [x, y, c] of [[130, 240, "#e5473b"], [210, 200, "#f2c33a"], [290, 240, "#d8428a"], [170, 290, "#e5473b"], [255, 290, "#e86aa0"], [215, 260, "#ffffff"]] as const) {
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 26, y + Math.sin(a) * 26, 24, 16, a, 0, TAU); g.fillStyle = c; g.fill(); ink(g, 4); }
    g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fillStyle = "#f2c33a"; g.fill(); ink(g, 4);
  }
  fillInk(g, () => { g.beginPath(); g.moveTo(170, 430); g.quadraticCurveTo(220, 400, 270, 430); g.lineTo(255, 470); g.quadraticCurveTo(220, 450, 185, 470); g.closePath(); }, "#e5473b", 5);
  // ring box
  fillInk(g, () => { g.beginPath(); g.roundRect(450, 330, 260, 170, 20); }, "#b8322a", 6);
  fillInk(g, () => { g.beginPath(); g.roundRect(450, 230, 260, 110, 20); }, "#d8483c", 6);
  g.beginPath(); g.ellipse(580, 300, 50, 36, 0, 0, TAU); g.lineWidth = 16; g.strokeStyle = "#e8c45a"; g.stroke(); ink(g, 3);
  fillInk(g, () => { g.beginPath(); g.moveTo(580, 220); g.lineTo(612, 250); g.lineTo(580, 280); g.lineTo(548, 250); g.closePath(); }, "#bfe8ff", 5);
  for (const [x, y] of [[640, 200], [520, 196]] as const) { g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.moveTo(x - 18, y); g.lineTo(x + 18, y); ink(g, 5, "#f2c33a"); }
  if (cross > 0) {
    const u = Math.min(1, cross * 2), v = Math.max(0, Math.min(1, cross * 2 - 1));
    g.beginPath(); g.moveTo(70, 80); g.lineTo(70 + 660 * u, 80 + 440 * u); ink(g, 44, "#d23b3b");
    if (v > 0) { g.beginPath(); g.moveTo(730, 80); g.lineTo(730 - 660 * v, 80 + 440 * v); ink(g, 44, "#d23b3b"); }
  }
};

/** the phone (560 x 980): a chat; the goldfinch meme arrives, then "Seen" under it (stage 0..2) */
export const fxPhone = (p: Pen, stage: number, typing: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 20, 500, 940, 70); }, "#24232b", 8);
  g.fillStyle = "#f4f1ea"; g.beginPath(); g.roundRect(56, 60, 448, 860, 46); g.fill();
  g.fillStyle = "#24232b"; g.beginPath(); g.roundRect(210, 70, 140, 30, 15); g.fill();
  // header
  g.fillStyle = "#e8e2d6"; g.fillRect(56, 110, 448, 90);
  heart(g, 120, 155, 60, "#e5473b", 4);
  g.fillStyle = "#24232b"; g.font = "800 34px Arial, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("My person", 165, 155);
  // the meme bubble (sent, right side)
  if (stage >= 1) {
    fillInk(g, () => { g.beginPath(); g.roundRect(190, 260, 290, 330, 30); }, "#5a8ae8", 5);
    g.fillStyle = "#cfe6f4"; g.beginPath(); g.roundRect(206, 276, 258, 230, 18); g.fill();
    g.fillStyle = "#7ab86a"; g.fillRect(206, 450, 258, 56);
    birdIcon(g, 320, 400, 170);
    g.fillStyle = "#ffffff"; g.font = "900 30px 'Arial Black', Arial"; g.textAlign = "center"; g.fillText("LOOK! A BIRD!", 335, 550);
  }
  if (stage >= 2) { g.fillStyle = "#8a8a96"; g.font = "700 30px Arial, sans-serif"; g.textAlign = "right"; g.fillText("Seen ✓✓", 478, 625); }
  if (typing > 0 && stage < 2) { fillInk(g, () => { g.beginPath(); g.roundRect(80, 640, 140, 70, 34); }, "#e8e2d6", 4); for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(36,35,43,${0.3 + 0.7 * (Math.floor(typing * 3) % 3 === k ? 1 : 0)})`; g.beginPath(); g.arc(115 + k * 35, 675, 10, 0, TAU); g.fill(); } }
  // the input bar
  g.fillStyle = "#e8e2d6"; g.beginPath(); g.roundRect(80, 840, 400, 56, 28); g.fill();
};

/** rain on a window (soft, 256 x 512): streaks and drops moving down */
export const fxRain = (p: Pen, ph: number) => {
  const g = p.g;
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, sp = 0.6 + r(), y = ((r() * 512 + ph * 512 * sp * 3) % 560) - 30, l = 14 + r() * 30;
    g.strokeStyle = `rgba(225,235,250,${0.3 + r() * 0.35})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + l); g.stroke();
  }
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = (r() * 512 + ph * 120 * (1 + r())) % 512; g.fillStyle = "rgba(235,242,255,0.5)"; g.beginPath(); g.ellipse(x, y, 3, 4.5, 0, 0, TAU); g.fill(); }
};

/** a small heart pop (300 x 300) */
export const fxHeart = (p: Pen, broken: boolean) => {
  const g = p.g;
  if (!broken) { heart(g, 150, 160, 220); return; }
  g.save(); g.translate(-16, 6); g.rotate(-0.12); g.beginPath(); g.rect(0, 0, 150, 300); g.clip(); heart(g, 166, 160, 220, "#7a8aa8"); g.restore();
  g.save(); g.translate(16, 6); g.rotate(0.12); g.beginPath(); g.rect(150, 0, 150, 300); g.clip(); heart(g, 134, 160, 220, "#7a8aa8"); g.restore();
};

/** music notes for the singing bird (soft, 300 x 300) */
export const fxNotes = (p: Pen, ph: number) => {
  const g = p.g;
  for (let i = 0; i < 3; i++) {
    const t = (ph + i / 3) % 1, x = 60 + i * 70 + Math.sin(t * 7 + i) * 20, y = 260 - t * 220;
    g.globalAlpha = Math.sin(Math.PI * t); g.font = `900 ${60 + i * 8}px Arial`; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeStyle = "#ffffff"; g.strokeText(i % 2 ? "♫" : "♪", x, y); g.fillStyle = INK; g.fillText(i % 2 ? "♫" : "♪", x, y);
  }
  g.globalAlpha = 1;
};
