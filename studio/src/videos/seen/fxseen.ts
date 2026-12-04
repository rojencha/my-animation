// Drawings for "Left on Seen" (Canvas2D through the toon Pen; same plum ink + flat colour as the cast).
// A generic chat app (our own design, no real app's look), the brain lamps, the lab screens, worries, coins, the ball.
import { Pen, INK, faceFront, SKIN } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;
const rr = (p: Pen, x: number, y: number, w: number, h: number, r: number, fill: string, ol = 0) => {
  const pts: P2[] = [];
  const c = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  c(x + w - r, y + h - r, 0); c(x + r, y + h - r, Math.PI / 2); c(x + r, y + r, Math.PI); c(x + w - r, y + r, Math.PI * 1.5);
  p.poly(pts, fill, ol);
};
const text = (p: Pen, s: string, x: number, y: number, px: number, col: string, align: CanvasTextAlign = "left", weight = 700) => {
  const g = p.g; g.font = `${weight} ${px}px sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};

// ---------------- the phone screen (600 x 1230) ----------------
export type ScreenOpts = { mode: "priya" | "ex"; sent: number; seen: number; dots: number; crack: number; coin: number; exMsg: number };
export const fxScreen = (p: Pen, o: ScreenOpts) => {
  const g = p.g;
  rr(p, 0, 0, 600, 1230, 70, "#151820");
  rr(p, 18, 18, 564, 1194, 56, "#f4f2ee");
  // header: avatar + name
  rr(p, 18, 18, 564, 170, 56, "#e9e4f4"); g.fillStyle = "#e9e4f4"; g.fillRect(18, 120, 564, 68);
  const ex = o.mode === "ex";
  p.ell(100, 112, 44, 44, ex ? "#e2453c" : "#3fa49c", 5);
  if (ex) { p.poly([[100, 140], [70, 108], [80, 90], [100, 100], [120, 90], [130, 108]], "#ffffff", 4); p.stroke([[96, 92], [106, 112], [96, 126]], 5); }
  else { p.ell(100, 100, 16, 16, "#f4f1ea", 0); p.ell(100, 138, 26, 14, "#f4f1ea", 0, 180, 360); }
  text(p, ex ? "Ex" : "Jay", 170, 100, 46, INK, "left", 800);
  text(p, ex ? "online" : "last seen 9:01", 170, 145, 26, "#7a7488", "left", 600);
  // the long message (Priya's, blue, right) with squiggle lines for text
  if (!ex && o.sent > 0) {
    const y0 = 260 + (1 - o.sent) * 500;
    g.save(); g.globalAlpha = Math.min(1, o.sent * 1.5);
    rr(p, 150, y0, 400, 470, 40, "#5a8fd9", 5);
    for (let i = 0; i < 9; i++) { const w = i === 8 ? 180 : 330 - (i % 3) * 30; rr(p, 185, y0 + 40 + i * 46, w, 18, 9, "rgba(255,255,255,0.85)"); }
    g.restore();
    if (o.seen > 0) { g.save(); g.globalAlpha = o.seen; text(p, "Seen 9:01", 548, y0 + 505, 32, "#5a5468", "right", 700); g.restore(); }
  }
  // typing dots (left, grey bubble) that appear... and vanish
  if (!ex && o.dots > 0) {
    g.save(); g.globalAlpha = o.dots;
    rr(p, 50, 860, 170, 84, 42, "#dedbe6", 5);
    for (let i = 0; i < 3; i++) p.ell(95 + i * 40, 902 - 8 * Math.max(0, Math.sin(o.dots * 20 + i)), 12, 12, "#8a8498", 0);
    g.restore();
  }
  // the ex's chat: their message comes in on the left; when Priya reads it, the "Seen" lands under THEIR bubble
  if (ex && o.exMsg > 0) {
    g.save(); g.globalAlpha = Math.min(1, o.exMsg * 1.5);
    rr(p, 50, 300, 360, 120, 40, "#dedbe6", 5);
    text(p, "hey... u up?", 80, 360, 44, INK, "left", 700);
    g.restore();
    if (o.seen > 0) { g.save(); g.globalAlpha = o.seen; text(p, "Seen", 70, 455, 32, "#5a5468", "left", 700); g.restore(); }
  }
  // the spinning coin of not knowing
  if (o.coin >= 0) {
    const w = Math.abs(Math.cos(o.coin * TAU)) * 150 + 8;
    p.ell(300, 1010, w, 150, "#f3c43a", 8); if (w > 60) text(p, "?", 300, 1012, 150, "#b5862a", "center", 900);
  }
  // the crack across the glass
  if (o.crack > 0) {
    const pts: P2[] = [[420, 0], [380, 180], [440, 300], [330, 520], [400, 640], [250, 900], [300, 1230]];
    const n = Math.max(2, Math.ceil(pts.length * o.crack));
    p.stroke(pts.slice(0, n), 10, "#ffffff"); p.stroke(pts.slice(0, n), 4, "#3a3f4a");
    if (o.crack > 0.6) { p.stroke([[330, 520], [180, 470], [60, 520]], 6, "#ffffff"); p.stroke([[400, 640], [560, 700]], 6, "#ffffff"); }
  }
};

// ---------------- the brain lamps (300 x 300): a heart-break lamp and an ouch lamp ----------------
export const fxLamp = (p: Pen, kind: "heart" | "pain", on: number, glitch = 0) => {
  const lit = kind === "heart" ? "#ff5a8a" : "#ff6a2a", off = "#7a7488";
  if (on > 0) { const g = p.g; const gr = g.createRadialGradient(150, 150, 60, 150, 150, 150); gr.addColorStop(0, `rgba(255,220,150,${0.8 * on})`); gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }
  p.ell(150, 150, 105, 105, "#2f3440", 8);
  p.ell(150, 150, 86, 86, on > 0.5 ? lit : off, 6);
  if (kind === "heart") { p.poly([[150, 205], [95, 145], [110, 100], [150, 120], [190, 100], [205, 145]], "#ffffff", 5); p.stroke([[146, 108], [160, 140], [144, 165], [156, 200]], 6); }
  else { p.poly(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 28 : 62; return [150 + Math.cos(a) * r, 150 + Math.sin(a) * r] as P2; }), "#ffffff", 5); }
  if (glitch > 0) for (let i = 0; i < 5; i++) { const y = 40 + i * 50, dx = (i % 2 ? 1 : -1) * 40 * glitch; p.g.fillStyle = ["rgba(0,220,255,0.6)", "rgba(255,0,90,0.6)"][i % 2]; p.g.fillRect(40 + dx, y, 220, 14); }
};

// ---------------- the lab screens (1200 x 740) ----------------
/** the painkiller study: a 21-day calendar ticking off and a "hurt" dial dropping */
export const fxMeter = (p: Pen, days: number, level: number) => {
  rr(p, 0, 0, 1200, 740, 30, "#1f2a44", 10);
  for (let i = 0; i < 21; i++) { const x = 70 + (i % 7) * 80, y = 160 + Math.floor(i / 7) * 110; rr(p, x, y, 64, 80, 10, "#f4f1ea", 4); if (i < days) { p.stroke([[x + 12, y + 18], [x + 52, y + 62]], 8, "#e2453c"); p.stroke([[x + 52, y + 18], [x + 12, y + 62]], 8, "#e2453c"); } }
  // the pill bottle (generic: white with a plus)
  rr(p, 140, 520, 120, 170, 20, "#f4f1ea", 6); rr(p, 130, 490, 140, 50, 12, "#3f6fb5", 6); p.stroke([[200, 575], [200, 635]], 14, "#e2453c"); p.stroke([[170, 605], [230, 605]], 14, "#e2453c");
  // the dial: green .. red arc, needle at level (1 = red)
  const cx = 900, cy = 560, R = 240;
  for (let i = 0; i < 30; i++) { const a0 = Math.PI + (i / 30) * Math.PI; p.g.strokeStyle = `hsl(${120 - i * 4},70%,55%)`; p.g.lineWidth = 50; p.g.beginPath(); p.g.arc(cx, cy, R, a0, a0 + Math.PI / 30 + 0.01); p.g.stroke(); }
  const a = Math.PI + level * Math.PI;
  p.stroke([[cx, cy], [cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40)]], 16); p.ell(cx, cy, 26, 26, "#f4f1ea", 8);
  // a little heart over the dial, cracked when the level is high
  p.poly([[cx, 260], [cx - 50, 200], [cx - 35, 160], [cx, 180], [cx + 35, 160], [cx + 50, 200]], level > 0.5 ? "#e2453c" : "#ff8aa8", 6);
  if (level > 0.5) p.stroke([[cx - 4, 168], [cx + 10, 200], [cx - 6, 225]], 6);
};
/** the shock study: 50 % vs 100 %, with a stress bar each (the 100 % bar fills only at "a certain one") */
export const fxShock = (p: Pen, s50: number, s100: number, spin: number) => {
  rr(p, 0, 0, 1200, 740, 30, "#1f2a44", 10);
  p.stroke([[600, 60], [600, 680]], 6, "#5a6488");
  text(p, "50%", 300, 120, 120, "#ffe23a", "center", 900);
  text(p, "100%", 900, 120, 120, "#ffffff", "center", 900);
  const w = Math.abs(Math.cos(spin * TAU)) * 90 + 6;
  p.ell(300, 320, w, 90, "#f3c43a", 6); if (w > 40) text(p, "?", 300, 322, 100, "#b5862a", "center", 900);
  p.poly([[900, 230], [860, 330], [905, 330], [880, 420], [960, 300], [912, 300], [940, 230]], "#ffe23a", 6);
  for (const [x, v] of [[300, s50], [900, s100]] as const) { rr(p, x - 220, 520, 440, 70, 35, "#2f3a5a", 5); if (v > 0.01) rr(p, x - 215, 525, 430 * v, 60, 30, v > 0.6 ? "#e2453c" : "#7fbf4a"); }
  text(p, "STRESS", 600, 640, 44, "#c9d0e6", "center", 800);
};

// ---------------- worries (400 x 320): a thought cloud with a worst-guess icon ----------------
export const fxWorry = (p: Pen, icon: number, k: number) => {
  const g = p.g; g.save(); g.translate(200, 160); g.scale(k, k); g.translate(-200, -160);
  for (const [x, y, r] of [[200, 150, 120], [110, 170, 70], [290, 170, 70], [150, 90, 70], [250, 90, 70]] as const) p.ell(x, y, r, r * 0.8, "#f4f2ee", 6);
  for (const [x, y, r] of [[200, 150, 116], [110, 170, 66], [290, 170, 66], [150, 90, 66], [250, 90, 66]] as const) p.ell(x, y, r, r * 0.8, "#f4f2ee", 0);
  p.ell(90, 290, 18, 14, "#f4f2ee", 5); p.ell(60, 310, 10, 8, "#f4f2ee", 4);
  if (icon === 0) { p.poly([[200, 210], [140, 140], [160, 95], [200, 115], [240, 95], [260, 140]], "#e2453c", 6); p.stroke([[196, 104], [212, 140], [192, 170], [204, 205]], 6); }
  else if (icon === 1) { rr(p, 160, 110, 70, 90, 18, "#f3c43a", 6); p.poly([[230, 110], [262, 80], [272, 92], [254, 128]], "#f3c43a", 6); }
  else if (icon === 2) { faceFront(p, 200, 140, 130, "stern", 0, 0, 0, false, "#ff8a6a", undefined, false, false, 3); }
  else if (icon === 3) { for (const s of [-1, 1]) faceFront(p, 200 + s * 50, 140, 80, "laugh", 0, 0, 0, false, SKIN, undefined, false, false, 4 + s); }
  else { rr(p, 160, 100, 80, 100, 10, "#9aa6b5", 6); p.stroke([[150, 100], [250, 100]], 10); for (const x of [180, 200, 220]) p.stroke([[x, 120], [x, 185]], 5); }
  g.restore();
};

/** the zap (300 x 400): zig-zag bolts around a head */
export const fxZap = (p: Pen, ph: number) => {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + ph; const pts: P2[] = []; for (let k = 0; k < 6; k++) { const r = 90 + k * 22; pts.push([150 + Math.cos(a + (k % 2 ? 0.15 : -0.15)) * r, 200 + Math.sin(a + (k % 2 ? 0.15 : -0.15)) * r]); } p.stroke(pts, 14, INK); p.stroke(pts, 8, "#ffe23a"); }
};
/** gold coins raining (400 x 600) */
export const fxCoins = (p: Pen, ph: number) => {
  for (let i = 0; i < 9; i++) { const x = 40 + ((i * 97) % 320), y = ((i * 131 + ph * 600) % 640) - 40, w = Math.abs(Math.cos(ph * TAU * 2 + i)) * 34 + 6; p.ell(x, y, w, 34, "#f3c43a", 5); }
};
/** the ball (100 x 100) */
export const fxBall = (p: Pen) => { p.ell(50, 50, 44, 44, "#e2453c", 6); p.arc(50, 50, 30, 44, 300, 420, 5, "#ffffff"); };
/** a big question mark (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.arc(150, 130, 85, 85, 180, 400, 34, INK); p.arc(150, 130, 85, 85, 180, 400, 22, "#ffe28a");
  p.stroke([[198, 205], [150, 250], [150, 290]], 34, INK); p.stroke([[198, 205], [150, 250], [150, 288]], 22, "#ffe28a");
  p.ell(150, 350, 22, 22, "#ffe28a", 8);
};
