// "First Night" effect cards, drawn in the house INK-PILL ink (#1b1517, doubled outline): the X-ray brain with its
// night guard, sound words, the price cards, the noon clock + crossed cappuccino, the Colosseum thought, the EEG
// screen, the beep, the clipboard, the train ticket, the scooter, the wall-clock hands.
import type { Pen } from "./toon";
const INK = "#1b1517";
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
const ink = (g: G, w: number, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const fillInk = (g: G, path: () => void, fill: string, w: number) => { path(); g.fillStyle = fill; g.fill(); ink(g, w); g.save(); g.translate(w * 0.25, w * 0.35); path(); ink(g, w * 0.7, "rgba(27,21,23,0.55)"); g.restore(); };
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 900, font = "'Arial Black', Arial, sans-serif", stroke = 0) => {
  g.font = `${w} ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};

// ---------------- the X-ray brain (600 x 440): LEFT half on the left of the card, RIGHT on the right ----------------
export type BrainOpts = { left: "guard" | "alert" | "sleep"; right: "sleep"; torch: number; beam: number; z: number; label: boolean };
const halfPath = (g: G, s: -1 | 1) => {
  // one hemisphere seen from above-behind: a rounded D shape
  const cx = 300 + s * 6;
  g.beginPath(); g.moveTo(cx, 70);
  g.bezierCurveTo(cx + s * 120, 50, cx + s * 230, 110, cx + s * 232, 225);
  g.bezierCurveTo(cx + s * 234, 330, cx + s * 140, 380, cx, 372);
  g.closePath();
};
export const fxBrain = (p: Pen, o: BrainOpts) => {
  const g = p.g;
  // the X-ray glow behind
  const gr = g.createRadialGradient(300, 225, 40, 300, 225, 300); gr.addColorStop(0, "rgba(140,220,255,0.55)"); gr.addColorStop(1, "rgba(140,220,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 600, 440);
  for (const s of [-1, 1] as const) {
    const awake = s < 0 && o.left !== "sleep";
    fillInk(g, () => halfPath(g, s), awake ? "#f7a9b8" : "#e7b9c4", 9);
    // folds (gyri)
    g.save(); halfPath(g, s); g.clip();
    g.strokeStyle = "rgba(160,60,90,0.45)"; g.lineWidth = 6; g.lineCap = "round";
    for (let k = 0; k < 6; k++) { const y = 110 + k * 45, x0 = 300 + s * 30, x1 = 300 + s * 200; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo((x0 + x1) / 2, y - 30, (x0 + x1) / 2, y + 30, x1, y + (k % 2 ? 10 : -10)); g.stroke(); }
    g.fillStyle = awake ? "rgba(255,240,200,0.0)" : "rgba(40,40,90,0.18)"; g.fillRect(0, 0, 600, 440);
    g.restore();
    const ex = 300 + s * 118, ey = 230;
    if (s > 0 || o.left === "sleep") {
      // asleep: closed arcs + a soft smile
      for (const d of [-34, 34]) { g.beginPath(); g.arc(ex + d, ey, 20, Math.PI * 0.15, Math.PI * 0.85); ink(g, 8); }
      g.beginPath(); g.arc(ex, ey + 46, 18, Math.PI * 0.2, Math.PI * 0.8); ink(g, 7);
    } else {
      // on guard: open dot eyes (wide when alert), a wedge brow, a flat mouth
      const wide = o.left === "alert";
      for (const d of [-34, 34]) {
        if (wide) { g.beginPath(); g.arc(ex + d, ey, 22, 0, TAU); g.fillStyle = "#fff"; g.fill(); ink(g, 6); g.beginPath(); g.arc(ex + d, ey, 8, 0, TAU); g.fillStyle = INK; g.fill(); }
        else { g.beginPath(); g.ellipse(ex + d, ey + 2, 11, 15, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(ex + d - 4, ey - 5, 4, 0, TAU); g.fillStyle = "#fff"; g.fill(); }
        g.beginPath(); g.moveTo(ex + d - 22, ey - 34 - (d < 0 ? 0 : 6)); g.lineTo(ex + d + 22, ey - 40 + (d < 0 ? 0 : 6)); g.lineTo(ex + d + 20, ey - 30); g.closePath(); g.fillStyle = INK; g.fill();
      }
      g.beginPath(); g.moveTo(ex - 18, ey + 46); g.lineTo(ex + 18, ey + 44); ink(g, 7);
      // the security cap: navy crown, a peak, a gold badge
      fillInk(g, () => { g.beginPath(); g.moveTo(ex - 95, 150); g.quadraticCurveTo(ex - 90, 88, ex - 10, 82); g.quadraticCurveTo(ex + 70, 86, ex + 82, 140); g.lineTo(ex + 70, 160); g.lineTo(ex - 95, 165); g.closePath(); }, "#26345a", 7);
      fillInk(g, () => { g.beginPath(); g.moveTo(ex - 100, 160); g.quadraticCurveTo(ex - 20, 185, ex + 76, 156); g.lineTo(ex + 70, 172); g.quadraticCurveTo(ex - 20, 198, ex - 104, 174); g.closePath(); }, "#141c33", 6);
      fillInk(g, () => { g.beginPath(); g.arc(ex - 6, 120, 15, 0, TAU); }, "#e8c45a", 4);
      // the torch on a stick arm, its beam (angle o.torch)
      const hx = ex - 120, hy = 300, a = o.torch;
      if (o.beam > 0) {
        g.save(); g.translate(hx, hy); g.rotate(a); g.globalAlpha = 0.6 * o.beam;
        const bg = g.createLinearGradient(0, 0, -260, 0); bg.addColorStop(0, "rgba(255,240,160,0.95)"); bg.addColorStop(1, "rgba(255,240,160,0)");
        g.fillStyle = bg; g.beginPath(); g.moveTo(-20, -10); g.lineTo(-280, -80); g.lineTo(-280, 80); g.lineTo(-20, 10); g.closePath(); g.fill(); g.restore();
      }
      g.beginPath(); g.moveTo(ex - 70, 290); g.quadraticCurveTo(ex - 100, 310, hx, hy); ink(g, 9);
      g.save(); g.translate(hx, hy); g.rotate(a);
      fillInk(g, () => { g.beginPath(); g.roundRect(-34, -13, 52, 26, 8); }, "#3a3a44", 5);
      fillInk(g, () => { g.beginPath(); g.roundRect(-44, -17, 14, 34, 4); }, "#fff2b0", 4);
      g.restore();
      g.beginPath(); g.arc(hx + 6, hy + 2, 10, 0, TAU); g.fillStyle = INK; g.fill();
    }
  }
  // zzz above the sleeping right half
  if (o.z > 0) {
    g.globalAlpha = Math.min(1, o.z);
    [[420, 60, 34], [460, 28, 26], [492, 4, 20]].forEach(([x, y, s], i) => { const k = ((o.z * 3 + i * 0.33) % 1); txt(g, "z", x + k * 6, y - k * 6 + 30, s, "#f4f1ea", 900, undefined, 7); });
    g.globalAlpha = 1;
  }
  if (o.label) { txt(g, "LEFT", 150, 412, 34, "#f4f1ea", 900, undefined, 9); txt(g, "RIGHT", 450, 412, 34, "#f4f1ea", 900, undefined, 9); }
};

// ---------------- a sound word in a jagged burst (500 x 300) ----------------
export const fxSound = (p: Pen, word: string, fill: string, k: number) => {
  const g = p.g;
  g.save(); g.translate(250, 150); g.scale(k, k); g.rotate(-0.08);
  fillInk(g, () => { g.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 105 : 135; g.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r); } g.closePath(); }, fill, 9);
  txt(g, word, 0, 6, word.length > 5 ? 70 : 84, "#fff8e8", 900, undefined, 14);
  g.restore();
};

// ---------------- a price card on a stand (500 x 300) ----------------
export const fxPrice = (p: Pen, top: string, price: string, accent: string) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 30, 440, 240, 26); }, "#fbf6ea", 9);
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 30, 440, 86, [26, 26, 0, 0]); }, accent, 0.1);
  txt(g, top, 250, 75, 46, "#fbf6ea");
  txt(g, price, 250, 190, 110, accent, 900, undefined, 0);
};

// ---------------- the noon clock and the crossed cappuccino (600 x 360) ----------------
export const fxNoon = (p: Pen, cross: number) => {
  const g = p.g;
  // the clock
  fillInk(g, () => { g.beginPath(); g.arc(150, 180, 118, 0, TAU); }, "#fbf6ea", 10);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(150 + Math.cos(a) * 92, 180 + Math.sin(a) * 92); g.lineTo(150 + Math.cos(a) * 106, 180 + Math.sin(a) * 106); ink(g, i % 3 ? 5 : 9); }
  g.beginPath(); g.moveTo(150, 180); g.lineTo(150, 98); ink(g, 12); g.beginPath(); g.moveTo(150, 180); g.lineTo(150, 118); ink(g, 9, "#d23b3b");
  g.beginPath(); g.arc(150, 180, 10, 0, TAU); g.fillStyle = INK; g.fill();
  txt(g, "12:00", 150, 335, 40, "#fbf6ea", 900, undefined, 9);
  // the cappuccino: a wide cup with foam and a cocoa heart
  fillInk(g, () => { g.beginPath(); g.moveTo(350, 140); g.lineTo(530, 140); g.quadraticCurveTo(525, 270, 440, 272); g.quadraticCurveTo(355, 270, 350, 140); g.closePath(); }, "#fbfaf4", 9);
  g.beginPath(); g.arc(538, 190, 26, -1.2, 1.3); ink(g, 9);
  fillInk(g, () => { g.beginPath(); g.ellipse(440, 140, 90, 22, 0, 0, TAU); }, "#f4e2c0", 6);
  g.fillStyle = "#8a5a34"; g.beginPath(); g.moveTo(440, 150); g.bezierCurveTo(410, 130, 418, 120, 440, 134); g.bezierCurveTo(462, 120, 470, 130, 440, 150); g.fill();
  fillInk(g, () => { g.beginPath(); g.ellipse(440, 284, 125, 20, 0, 0, TAU); }, "#fbfaf4", 7);
  // the red "no"
  if (cross > 0) {
    g.save(); g.globalAlpha = Math.min(1, cross * 1.4);
    g.beginPath(); g.arc(440, 200, 135, 0, TAU * Math.min(1, cross)); ink(g, 22, "#d23b3b");
    if (cross > 0.6) { g.beginPath(); g.moveTo(345, 105); g.lineTo(345 + 190 * Math.min(1, (cross - 0.6) / 0.4), 105 + 190 * Math.min(1, (cross - 0.6) / 0.4)); ink(g, 22, "#d23b3b"); }
    g.restore();
  }
};

// ---------------- a thought bubble with the Colosseum (560 x 440) ----------------
export const fxColosseum = (p: Pen, k: number) => {
  const g = p.g;
  g.save(); g.translate(280, 220); g.scale(k, k); g.translate(-280, -220);
  for (const [x, y, r] of [[60, 410, 14], [100, 370, 22]]) fillInk(g, () => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, "#fbf6ea", 6);
  fillInk(g, () => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU; g.arc(310 + Math.cos(a) * 190, 190 + Math.sin(a) * 120, 50, a - 0.6, a + 0.6); } g.closePath(); }, "#fbf6ea", 8);
  // the amphitheatre: three tiers of arches, the broken top on the right
  const x0 = 175, x1 = 445, y0 = 270;
  fillInk(g, () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, 130); g.lineTo(330, 120); g.lineTo(360, 150); g.lineTo(380, 135); g.lineTo(x1, 170); g.lineTo(x1, y0); g.closePath(); }, "#e9cf9a", 7);
  g.save(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, 130); g.lineTo(330, 120); g.lineTo(360, 150); g.lineTo(380, 135); g.lineTo(x1, 170); g.lineTo(x1, y0); g.closePath(); g.clip();
  for (let t = 0; t < 3; t++) for (let i = 0; i < 9; i++) { const ax = x0 + 14 + i * 30, ay = y0 - 12 - t * 44; g.fillStyle = "#6a4a2a"; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay - 22); g.arc(ax + 9, ay - 22, 9, Math.PI, 0); g.lineTo(ax + 18, ay); g.fill(); }
  for (let t = 0; t < 4; t++) { g.fillStyle = "rgba(120,80,40,0.5)"; g.fillRect(x0, y0 - 4 - t * 44, x1 - x0, 5); }
  g.restore();
  g.restore();
};

// ---------------- the EEG screen (1200 x 744): two hemisphere traces ----------------
export type EegMode = "light" | "deep" | "spike";
const trace = (g: G, y: number, ph: number, mode: EegMode, spike: number, col: string) => {
  g.beginPath();
  for (let x = 60; x <= 1150; x += 3) {
    const t = (x - 60) / 1090 * 12 + ph;
    let v: number;
    if (mode === "deep") v = Math.sin(t * 2.2) * 62 + Math.sin(t * 5.1) * 10;
    else v = Math.sin(t * 9.0) * 18 + Math.sin(t * 15.7 + 1) * 12 + Math.sin(t * 23.3) * 6;
    if (mode === "spike") { const d = (x - 900) / 40; v += spike * 150 * Math.exp(-d * d) * Math.sin(d * 5); }
    x === 60 ? g.moveTo(x, y + v) : g.lineTo(x, y + v);
  }
  g.lineWidth = 7; g.strokeStyle = col; g.lineJoin = "round"; g.stroke();
};
export const fxEeg = (p: Pen, ph: number, left: EegMode, right: EegMode, spike: number, hiL: number, hiR: number, night: 1 | 2) => {
  const g = p.g;
  g.fillStyle = "#0b1a16"; g.fillRect(0, 0, 1200, 744);
  g.strokeStyle = "rgba(90,200,150,0.12)"; g.lineWidth = 2;
  for (let x = 0; x < 1200; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 744); g.stroke(); }
  for (let y = 0; y < 744; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1200, y); g.stroke(); }
  g.fillStyle = "#0f2a22"; g.fillRect(0, 0, 1200, 92);
  txt(g, `SLEEP STUDY · NIGHT ${night}`, 340, 48, 46, "#bfeedd", 800, "Arial, sans-serif");
  g.fillStyle = "#ff4a4a"; g.beginPath(); g.arc(1140, 46, 14, 0, TAU); g.fill(); txt(g, "REC", 1070, 48, 34, "#ff8a8a", 800, "Arial, sans-serif");
  for (const [y, lab, mode, hi] of [[280, "LEFT HALF", left, hiL], [580, "RIGHT HALF", right, hiR]] as const) {
    if (hi > 0) { g.fillStyle = `rgba(255,220,120,${0.16 * hi})`; g.fillRect(0, y - 140, 1200, 260); }
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(40, y - 128, 330, 54);
    txt(g, lab, 205, y - 100, 40, hi > 0 ? "#ffe08a" : "#bfeedd", 900, "Arial, sans-serif");
    trace(g, y, ph, mode, spike, mode === "deep" ? "#5ef0a0" : "#ffd36a");
    txt(g, mode === "deep" ? "DEEP" : "LIGHT", 1080, y - 100, 34, mode === "deep" ? "#5ef0a0" : "#ffd36a", 900, "Arial, sans-serif");
  }
  const sh = g.createLinearGradient(0, 0, 1200, 744); sh.addColorStop(0, "rgba(255,255,255,0.08)"); sh.addColorStop(0.4, "rgba(255,255,255,0)"); g.fillStyle = sh; g.fillRect(0, 0, 1200, 744);
};

// ---------------- the beep: arcs + the word (400 x 300) ----------------
export const fxBeep = (p: Pen, k: number) => {
  const g = p.g;
  for (let i = 0; i < 3; i++) { const r = 40 + i * 42 + k * 20; g.beginPath(); g.arc(330, 150, r, Math.PI * 0.72, Math.PI * 1.28); ink(g, 12, `rgba(255,230,120,${1 - i * 0.25})`); g.beginPath(); g.arc(330, 150, r, Math.PI * 0.72, Math.PI * 1.28); ink(g, 4); }
  txt(g, "BEEP", 140, 60, 64, "#ffe08a", 900, undefined, 12);
};

// ---------------- the clipboard (720 x 960) ----------------
export const fxClipboard = (p: Pen, strike: number, tick: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(40, 60, 640, 880, 34); }, "#b8874f", 10);
  fillInk(g, () => { g.beginPath(); g.roundRect(90, 130, 540, 770, 10); }, "#fbf8f0", 6);
  fillInk(g, () => { g.beginPath(); g.roundRect(240, 30, 240, 110, 22); }, "#c9ccd2", 8);
  txt(g, "SLEEP STUDY", 360, 220, 58, "#24232b", 900);
  txt(g, "Volunteer 07", 360, 290, 40, "#5a5a66", 700, "Georgia, serif");
  g.fillStyle = "#c9c9d2"; g.fillRect(130, 330, 460, 5);
  const row = (y: number, s: string, mark: "x" | "v" | "") => { txt(g, s, 300, y, 64, "#24232b", 900); if (mark === "v") { g.beginPath(); g.moveTo(480, y); g.lineTo(510, y + 30); g.lineTo(565, y - 34); ink(g, 14, "#2f9e5a"); } };
  row(430, "NIGHT 1", ""); row(600, "NIGHT 2", tick > 0 ? "v" : ""); row(770, "NIGHT 3", tick > 0 ? "v" : "");
  if (strike > 0) {
    g.beginPath(); g.moveTo(150, 436); g.lineTo(150 + 420 * Math.min(1, strike), 424); ink(g, 18, "#d23b3b");
    if (strike > 0.7) txt(g, "doesn't count", 360, 505, 44, "#d23b3b", 700, "Georgia, serif");
  }
};

// ---------------- the train ticket (900 x 420) ----------------
export const fxTicket = (p: Pen, k: number) => {
  const g = p.g;
  g.save(); g.translate(450, 210); g.rotate(-0.05); g.scale(k, k); g.translate(-450, -210);
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 40, 840, 340, 22); }, "#f4f1e6", 9);
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 40, 840, 90, [22, 22, 0, 0]); }, "#2f6f4a", 0.1);
  txt(g, "BIGLIETTO · TICKET", 330, 86, 44, "#f4f1e6");
  txt(g, "2ª classe", 760, 86, 34, "#cfe8d6", 700, "Georgia, serif");
  txt(g, "ROMA TERMINI", 260, 205, 52, "#24232b");
  txt(g, "FIRENZE S.M.N.", 640, 290, 52, "#24232b");
  g.beginPath(); g.moveTo(250, 250); g.quadraticCurveTo(330, 300, 420, 290); ink(g, 9, "#d23b3b");
  g.beginPath(); g.moveTo(400, 270); g.lineTo(424, 290); g.lineTo(398, 306); ink(g, 9, "#d23b3b");
  g.setLineDash([10, 10]); g.beginPath(); g.moveTo(700, 140); g.lineTo(700, 370); ink(g, 4, "rgba(0,0,0,0.35)"); g.setLineDash([]);
  g.restore();
};

// ---------------- a scooter, side view, facing +x (drawn in card space; x,y = rear wheel contact) ----------------
export const scooter = (g: G, x: number, y: number, L: number, body: string) => {
  const r = L * 0.13, rw = [x + r * 1.1, y - r], fw = [x + L - r * 1.1, y - r];
  // wheels
  for (const [wx, wy] of [rw, fw]) { g.beginPath(); g.arc(wx, wy, r, 0, TAU); g.fillStyle = "#24232b"; g.fill(); ink(g, L * 0.012); g.beginPath(); g.arc(wx, wy, r * 0.45, 0, TAU); g.fillStyle = "#c9ccd2"; g.fill(); ink(g, L * 0.008); }
  // the rounded rear cowl, the floorboard, the leg shield + front mudguard, the steering column, handlebar, headlight
  fillInk(g, () => {
    g.beginPath(); g.moveTo(x - L * 0.02, y - r * 1.2);
    g.bezierCurveTo(x - L * 0.04, y - L * 0.38, x + L * 0.38, y - L * 0.42, x + L * 0.42, y - r * 1.6);
    g.lineTo(x + L * 0.66, y - r * 1.5); g.lineTo(x + L * 0.7, y - L * 0.46); g.lineTo(x + L * 0.78, y - L * 0.5); g.lineTo(x + L * 0.8, y - r * 2.1);
    g.quadraticCurveTo(x + L * 0.95, y - r * 2.4, x + L * 0.98, y - r * 1.2); g.lineTo(x + L * 0.78, y - r * 1.2); g.lineTo(x + L * 0.6, y - r * 0.9); g.lineTo(x + L * 0.3, y - r * 0.9);
    g.quadraticCurveTo(x + L * 0.12, y - r * 0.6, x - L * 0.02, y - r * 1.2); g.closePath();
  }, body, L * 0.014);
  // seat
  fillInk(g, () => { g.beginPath(); g.roundRect(x + L * 0.06, y - L * 0.42, L * 0.34, L * 0.07, L * 0.03); }, "#3a2a22", L * 0.01);
  // column + bar + headlight
  g.beginPath(); g.moveTo(x + L * 0.76, y - L * 0.5); g.lineTo(x + L * 0.72, y - L * 0.72); ink(g, L * 0.03, body); g.beginPath(); g.moveTo(x + L * 0.76, y - L * 0.5); g.lineTo(x + L * 0.72, y - L * 0.72); ink(g, L * 0.008);
  g.beginPath(); g.moveTo(x + L * 0.62, y - L * 0.74); g.lineTo(x + L * 0.82, y - L * 0.72); ink(g, L * 0.022);
  fillInk(g, () => { g.beginPath(); g.arc(x + L * 0.78, y - L * 0.66, L * 0.045, 0, TAU); }, "#fff6c8", L * 0.01);
  // a chrome trim line + the light highlight
  g.beginPath(); g.moveTo(x + L * 0.05, y - L * 0.2); g.quadraticCurveTo(x + L * 0.2, y - L * 0.3, x + L * 0.38, y - L * 0.24); ink(g, L * 0.008, "rgba(255,255,255,0.6)");
};

/** speed lines behind a fast card */
export const speedLines = (g: G, x: number, y0: number, y1: number, len: number) => {
  for (let i = 0; i < 6; i++) { const y = y0 + ((y1 - y0) * (i + 0.5)) / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len * (0.6 + (i % 3) * 0.2), y); ink(g, 6, "rgba(255,255,255,0.75)"); }
};

/** the bar's wall-clock hands (256 x 256) */
export const fxClockFace = (p: Pen, hh: number, mm: number) => {
  const g = p.g;
  g.fillStyle = "#fbf6ea"; g.beginPath(); g.arc(128, 128, 118, 0, TAU); g.fill();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); ink(g, i % 3 ? 4 : 8); }
  const ha = ((hh % 12) / 12 + mm / 720) * TAU - Math.PI / 2, ma = (mm / 60) * TAU - Math.PI / 2;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(ha) * 56, 128 + Math.sin(ha) * 56); ink(g, 11);
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(ma) * 86, 128 + Math.sin(ma) * 86); ink(g, 7);
  g.beginPath(); g.arc(128, 128, 8, 0, TAU); g.fillStyle = INK; g.fill();
};

/** the steam off the machine / the espresso (soft, 256 x 400) */
export const fxSteam = (p: Pen, ph: number) => {
  const g = p.g;
  for (let i = 0; i < 6; i++) {
    const t = (ph + i / 6) % 1, y = 380 - t * 340, x = 128 + Math.sin(t * 9 + i) * 30, r = 20 + t * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${0.45 * (1 - t)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

/** a title card (1000 x 260): year + place */
export const fxTitle = (p: Pen, a: string, b: string) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(20, 20, 960, 220, 30); }, "#24232b", 8);
  txt(g, a, 500, 100, 92, "#ffd36a");
  txt(g, b, 500, 188, 54, "#f4f1ea", 800, "Arial, sans-serif");
};
