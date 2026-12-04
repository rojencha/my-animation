// "Hug, Not a Spreadsheet" props, drawn in the house INK-PILL ink (#1b1517, doubled outline). Real objects in the flat,
// not floating UI cards:
//  - a raincloud over Maya ("the worst day"; back on "how she felt"; it evaporates at the end)
//  - Alex's flip-chart easel (pad, binder clips, marker tray): BUSINESS PLAN v1, then sticky notes for the three fixes
//  - a stack of manila folders with an ASAP!! sticky note that lands in Maya's lap
//  - a thought bubble with the hug; a stapled "quarterly strategy" report Alex hands in from off screen
//  - a yellow hard hat that lands on Alex on "solving"
//  - a dictionary page (guide words, headword with syllable dots, /pronunciation/, italic part of speech, numbered sense,
//    origin) highlighted word by word
//  - a thermal receipt (header, QTY / ITEM / PRICE columns, dashed rules, a substitution notice, total, Code-128 style
//    barcode, rating footer) annotated in Maya's lavender pen instead of a red cross
//  - a chalkboard menu on the wall over the sofa: comfort / advice / a plan, the pick circled in pink chalk
import type { Pen } from "./toon";
const INK = "#1b1517";
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
const HAND = "Hand, 'Comic Sans MS', cursive", MARK = "Marker, 'Arial Black', sans-serif";
const SERIF = "'DejaVu Serif', 'Liberation Serif', serif", MONO = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";
const ink = (g: G, w: number, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const fillInk = (g: G, path: () => void, fill: string | CanvasGradient, w: number) => { path(); g.fillStyle = fill; g.fill(); ink(g, w); g.save(); g.translate(w * 0.25, w * 0.35); path(); ink(g, w * 0.7, "rgba(27,21,23,0.55)"); g.restore(); };
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, font = MARK, w = 400, align: CanvasTextAlign = "center") => {
  g.font = `${w} ${size}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** dims an unlit prop a touch toward the room's shade so it does not glow against the lit set */
const roomTone = (g: G, w: number, h: number, a = 0.1) => { g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(52,40,70,${a})`; g.fillRect(0, 0, w, h); g.restore(); };
const heartPath = (g: G, x: number, y: number, s: number) => {
  g.beginPath(); g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.1, y + s * 0.2, x - s * 0.55, y + s * 0.05, x - s * 0.5, y - s * 0.22);
  g.bezierCurveTo(x - s * 0.45, y - s * 0.5, x - s * 0.08, y - s * 0.52, x, y - s * 0.22);
  g.bezierCurveTo(x + s * 0.08, y - s * 0.52, x + s * 0.45, y - s * 0.5, x + s * 0.5, y - s * 0.22);
  g.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.1, y + s * 0.2, x, y + s * 0.35); g.closePath();
};
/** a marker / chalk stroke that wobbles (deterministic) */
const wob = (g: G, pts: [number, number][], seed: number, amp = 2) => {
  g.beginPath(); pts.forEach(([x, y], i) => { const dx = (rnd(seed + i * 3) - 0.5) * amp, dy = (rnd(seed + i * 7) - 0.5) * amp; if (i) g.lineTo(x + dx, y + dy); else g.moveTo(x + dx, y + dy); });
};
/** a hand-drawn loop around a box (x, y centre; rx, ry radii); k = how much of it is drawn */
const loop = (g: G, x: number, y: number, rx: number, ry: number, k: number, seed: number) => {
  if (k <= 0) return;
  const n = 40, a0 = -2.4, sweep = TAU * 1.12 * k;
  g.beginPath();
  for (let i = 0; i <= n; i++) { const a = a0 + (sweep * i) / n, r = 1 + (rnd(seed + i) - 0.5) * 0.06 + 0.04 * (i / n); const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
};

// ======================================================================================================
/** the raincloud (520 x 460): k = size (it shrinks to nothing as it evaporates), ph = rain phase 0..1 */
export const fxCloud = (p: Pen, ph: number, rain = 1) => {
  const g = p.g, lobes: [number, number, number][] = [[150, 170, 78], [240, 120, 100], [345, 140, 88], [410, 190, 64], [110, 215, 56], [270, 205, 90]];
  if (rain > 0) {
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x = 120 + i * 33 + (i % 2) * 8, u = (ph * 2 + rnd(i) ) % 1, y0 = 250 + u * 150;
      g.globalAlpha = rain * Math.sin(u * Math.PI); g.lineWidth = 8; g.strokeStyle = "#5d86c4"; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 9, y0 + 34); g.stroke();
    }
    g.globalAlpha = 1;
  }
  const path = () => { g.beginPath(); for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } };
  path(); ink(g, 16);
  const gr = g.createLinearGradient(0, 40, 0, 290); gr.addColorStop(0, "#9aa3b5"); gr.addColorStop(1, "#5f6878");
  path(); g.fillStyle = gr; g.fill();
  g.fillStyle = "rgba(255,255,255,0.22)"; for (const [x, y, r] of lobes.slice(0, 4)) { g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.35, r * 0.45, r * 0.25, -0.3, 0, TAU); g.fill(); }
};

// ======================================================================================================
const NOTE_COL = ["#ffe066", "#ff9eb5", "#a6e3c7"];
/** one sticky note (200 x 200 centred at 0,0): paper, a darker glue strip, a lifted bottom corner, two lines of marker */
const sticky = (g: G, col: string, l1: string, l2: string, size: number, doodle: (g: G) => void) => {
  g.fillStyle = "rgba(30,20,30,0.22)"; g.beginPath(); g.moveTo(-96, -92); g.lineTo(104, -92); g.lineTo(108, 92); g.quadraticCurveTo(20, 112, -92, 104); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-100, -100); g.lineTo(100, -100); g.lineTo(100, 78); g.quadraticCurveTo(80, 96, 50, 100); g.lineTo(-100, 100); g.closePath();
  g.fillStyle = col; g.fill(); ink(g, 3, "rgba(27,21,23,0.55)");
  g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(-100, -100, 200, 34);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(100, 78); g.quadraticCurveTo(80, 96, 50, 100); g.lineTo(88, 70); g.closePath(); g.fill();
  txt(g, l1, 0, -46, size * 0.8, "#2a2440", HAND, 700); txt(g, l2, 0, 6, size, "#1d2a5c", MARK);
  doodle(g);
};
/** Alex's flip-chart easel (640 x 1500, feet on the bottom edge). mode plan: BUSINESS PLAN v1, u = bars drawn 0..1.
 *  mode fix: a fresh page, ACTION ITEMS, notes[i] = pop scale of each sticky note (0 = not yet) */
export const fxEasel = (p: Pen, mode: "plan" | "fix", u: number, notes: number[] = []) => {
  const g = p.g;
  // legs (back leg first, then the two front legs) and the marker tray
  g.lineCap = "round";
  for (const [x0, x1, w, c] of [[320, 320, 22, "#8a6440"], [210, 90, 30, "#b88a5a"], [430, 550, 30, "#b88a5a"]] as const) {
    g.beginPath(); g.moveTo(x0, 700); g.lineTo(x1, 1488); ink(g, w + 12); g.beginPath(); g.moveTo(x0, 700); g.lineTo(x1, 1488); ink(g, w, c);
  }
  fillInk(g, () => { g.beginPath(); g.roundRect(70, 60, 500, 680, 14); }, "#5c6470", 8);
  // the pad: a stack of sheets, the top one slightly lifted at the bottom
  for (let i = 3; i >= 1; i--) { g.fillStyle = i % 2 ? "#ece8dd" : "#f4f1e8"; g.fillRect(92 + i * 2, 98 + i * 3, 456, 612); }
  fillInk(g, () => { g.beginPath(); g.moveTo(92, 96); g.lineTo(548, 96); g.lineTo(548, 696); g.quadraticCurveTo(320, 716, 92, 700); g.closePath(); }, "#fdfcf6", 4);
  for (const x of [190, 450]) { fillInk(g, () => { g.beginPath(); g.roundRect(x - 42, 70, 84, 46, 8); }, "#b9c0c9", 5); g.fillStyle = "#e9edf1"; g.fillRect(x - 34, 76, 68, 10); }
  fillInk(g, () => { g.beginPath(); g.roundRect(60, 738, 520, 30, 8); }, "#7a5536", 6);
  [["#d23b3b", 200], ["#2a56b8", 300], ["#1b1517", 400]].forEach(([c, x]) => { fillInk(g, () => { g.beginPath(); g.roundRect((x as number) - 40, 718, 80, 20, 8); }, "#f2f2f2", 4); g.fillStyle = c as string; g.fillRect((x as number) + 22, 720, 16, 16); });
  if (mode === "plan") {
    txt(g, "BUSINESS", 300, 170, 60, "#2a56b8"); txt(g, "PLAN", 270, 240, 64, "#2a56b8");
    g.save(); g.translate(430, 240); g.rotate(-0.12); txt(g, "v1", 0, 0, 52, "#d23b3b"); loop(g, 0, 2, 46, 34, 1, 3); ink(g, 5, "#d23b3b"); g.restore();
    wob(g, [[130, 285], [480, 280]], 9, 3); ink(g, 6, "#2a56b8");
    // axes, four hatched bars and a rising arrow, all in marker
    wob(g, [[140, 330], [140, 630], [520, 630]], 21, 3); ink(g, 6);
    const H = [70, 120, 175, 250];
    H.forEach((h, i) => {
      const k = Math.min(1, Math.max(0, u * 1.6 - i * 0.2)); if (k <= 0) return;
      const x = 175 + i * 85, top = 628 - h * k;
      g.save(); g.beginPath(); g.rect(x, top, 56, 628 - top); g.clip();
      g.strokeStyle = ["#2f9e5a", "#2a56b8", "#e9a23b", "#d23b3b"][i]; g.lineWidth = 7;
      for (let y = top - 60; y < 640; y += 18) { g.beginPath(); g.moveTo(x - 4, y + 50); g.lineTo(x + 60, y); g.stroke(); }
      g.restore(); wob(g, [[x, 628], [x, top], [x + 56, top], [x + 56, 628]], 30 + i, 2.5); ink(g, 5);
    });
    if (u > 0.6) { const v = Math.min(1, (u - 0.6) / 0.4); g.save(); g.lineCap = "round"; g.lineJoin = "round"; wob(g, [[160, 560], [160 + 340 * v, 560 - 210 * v]], 40, 2); ink(g, 9, "#2f9e5a");
      if (v >= 1) { g.beginPath(); g.moveTo(500, 350); g.lineTo(450, 352); g.moveTo(500, 350); g.lineTo(490, 398); ink(g, 9, "#2f9e5a"); txt(g, "$$$", 470, 440, 40, "#2f9e5a"); } g.restore(); }
  } else {
    txt(g, "ACTION ITEMS", 320, 150, 50, "#1b1517"); wob(g, [[150, 190], [490, 186]], 12, 3); ink(g, 5);
    const N: [number, number, number, string, string, number, (g: G) => void][] = [
      [210, 300, -0.07, "1. email", "MANAGER", 40, (g) => { g.save(); g.translate(56, 58); g.strokeStyle = "#1d2a5c"; g.lineWidth = 4; g.strokeRect(-26, -16, 52, 32); g.beginPath(); g.moveTo(-26, -16); g.lineTo(0, 4); g.lineTo(26, -16); g.stroke(); g.restore(); }],
      [425, 410, 0.06, "2. make a", "SPREAD-", 40, (g) => { txt(g, "SHEET!!", 0, 50, 36, "#1d2a5c", MARK); }],
      [225, 560, 0.04, "3. set", "BOUNDARIES", 31, (g) => { g.save(); g.translate(0, 58); g.strokeStyle = "#1d2a5c"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-48 + i * 24, 18); g.lineTo(-48 + i * 24, -14); g.lineTo(-42 + i * 24, -22); g.stroke(); } g.beginPath(); g.moveTo(-56, -4); g.lineTo(56, -4); g.stroke(); g.restore(); }],
    ];
    N.forEach(([x, y, r, l1, l2, s, d], i) => {
      const k = notes[i] ?? 0; if (k <= 0) return;
      g.save(); g.translate(x, y); g.rotate(r + (1 - Math.min(1, k)) * 0.3); g.scale(k * 0.95, k * 0.95); sticky(g, NOTE_COL[i], l1, l2, s, d); g.restore();
    });
  }
  roomTone(g, 640, 1500, 0.08);
};

// ======================================================================================================
/** the dumped project (600 x 520): a stack of manila folders seen from the front and above, paper peeking out, a red
 *  rubber band, a paper clip and an ASAP!! sticky note */
export const fxFolders = (p: Pen) => {
  const g = p.g;
  // front edges of the stack (four folders, a few sheets between them)
  for (let i = 0; i < 5; i++) {
    const y = 470 - i * 26;
    fillInk(g, () => { g.beginPath(); g.moveTo(40 + i * 3, y - 26); g.lineTo(560 - i * 2, y - 26); g.lineTo(565 - i * 2, y); g.lineTo(35 + i * 3, y); g.closePath(); }, i % 2 ? "#d9b26b" : "#e8c98a", 5);
    g.fillStyle = "#fbfaf4"; g.fillRect(70 + i * 9, y - 22, 380 - i * 14, 5);
  }
  // the top cover in perspective, a tab at the back
  const top = () => { g.beginPath(); g.moveTo(90, 120); g.lineTo(510, 120); g.lineTo(570, 352); g.lineTo(30, 352); g.closePath(); };
  fillInk(g, () => { g.beginPath(); g.moveTo(330, 120); g.lineTo(350, 76); g.lineTo(470, 76); g.lineTo(486, 120); g.closePath(); }, "#e8c98a", 6);
  txt(g, "Q3", 410, 100, 28, "#5a4020", HAND, 700);
  g.fillStyle = "#fbfaf4"; g.beginPath(); g.moveTo(112, 104); g.lineTo(300, 98); g.lineTo(302, 124); g.lineTo(110, 124); g.closePath(); g.fill(); ink(g, 3, "rgba(27,21,23,0.5)");
  fillInk(g, top, "#efd29a", 7);
  g.strokeStyle = "rgba(120,80,30,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 200); g.lineTo(530, 200); g.stroke();
  // rubber band and paper clip
  g.beginPath(); g.moveTo(180, 120); g.lineTo(150, 352); g.lineTo(152, 470); ink(g, 9, "#c8402f");
  g.save(); g.translate(470, 118); g.rotate(0.15); g.beginPath(); g.roundRect(-14, -36, 28, 76, 14); g.roundRect(-7, -22, 14, 52, 7); ink(g, 5, "#8d97a3"); g.restore();
  // the sticky note
  g.save(); g.translate(330, 240); g.rotate(-0.08);
  g.fillStyle = "rgba(30,20,30,0.2)"; g.fillRect(-104, -70, 216, 148);
  fillInk(g, () => { g.beginPath(); g.rect(-110, -78, 216, 148); }, "#ffe066", 4);
  txt(g, "ASAP!!", 0, -12, 64, "#d23b3b", MARK); txt(g, "due tmrw — B.", 0, 44, 30, "#2a2440", HAND, 700);
  g.restore();
  roomTone(g, 600, 520, 0.08);
};

// ======================================================================================================
/** a tiny two-pill couple hugging */
const hugIcon = (g: G, x: number, y: number, s: number) => {
  for (const [dx, col, sk] of [[-0.2, "#b7a1dc", "#d8a77c"], [0.2, "#8eac8c", "#7a4d33"]] as const) {
    fillInk(g, () => { g.beginPath(); g.roundRect(x + dx * s - s * 0.17, y - s * 0.05, s * 0.34, s * 0.5, s * 0.15); }, col, s * 0.03);
    fillInk(g, () => { g.beginPath(); g.ellipse(x + dx * s * 0.9, y - s * 0.22, s * 0.2, s * 0.17, 0, 0, TAU); }, sk, s * 0.03);
    g.fillStyle = INK; g.beginPath(); g.arc(x + dx * s * 0.9 + (dx < 0 ? 0.04 : -0.04) * s, y - s * 0.24, s * 0.02, 0, TAU); g.fill();
  }
  g.lineWidth = s * 0.04; g.strokeStyle = INK; g.lineCap = "round";
  g.beginPath(); g.moveTo(x - s * 0.3, y + s * 0.06); g.quadraticCurveTo(x, y + s * 0.2, x + s * 0.28, y + s * 0.04); g.stroke();
  g.beginPath(); g.moveTo(x + s * 0.3, y + s * 0.1); g.quadraticCurveTo(x, y + s * 0.26, x - s * 0.28, y + s * 0.1); g.stroke();
};
/** what she wanted (640 x 560): a thought bubble, its trail of dots running down to the lower left (toward her head) */
export const fxHugBubble = (p: Pen) => {
  const g = p.g;
  for (const [x, y, r] of [[70, 520, 18], [118, 468, 28]]) fillInk(g, () => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, "#fffaf2", 6);
  const lobes: [number, number, number][] = [[210, 200, 110], [330, 150, 125], [450, 200, 110], [470, 300, 90], [340, 330, 120], [220, 310, 100]];
  const path = () => { g.beginPath(); for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } };
  path(); ink(g, 16); path(); g.fillStyle = "#fffaf2"; g.fill();
  g.fillStyle = "#f3e9fb"; g.beginPath(); g.ellipse(335, 250, 190, 120, 0, 0, TAU); g.fill();
  hugIcon(g, 335, 270, 230);
  g.fillStyle = "#e5473b"; heartPath(g, 335, 128, 64); g.fill(); ink(g, 5);
};

/** what she got (760 x 620): Alex's hand, sage cuff, holding out a stapled report from the left edge */
export const fxReport = (p: Pen) => {
  const g = p.g;
  g.save(); g.translate(400, 300); g.rotate(-0.06);
  for (let i = 3; i >= 1; i--) { g.fillStyle = "rgba(30,20,30,0.18)"; g.fillRect(-250 + i * 7 + 6, -260 + i * 6 + 8, 500, 540); g.fillStyle = i % 2 ? "#eeeae2" : "#f6f3ec"; g.fillRect(-250 + i * 7, -260 + i * 6, 500, 540); }
  // tab dividers on the right edge
  ["#e5473b", "#e9a23b", "#2f9e5a"].forEach((c, i) => fillInk(g, () => { g.beginPath(); g.roundRect(240, -170 + i * 90, 46, 64, 8); }, c, 4));
  fillInk(g, () => { g.beginPath(); g.rect(-250, -260, 500, 540); }, "#fdfcf8", 6);
  g.fillStyle = "#24345c"; g.fillRect(-247, -257, 494, 96);
  txt(g, "CONFIDENTIAL · v2.3", -225, -232, 20, "#c9d3ea", MONO, 700, "left");
  txt(g, "Q3 STRATEGY REVIEW", -225, -192, 34, "#ffffff", "Inter, sans-serif", 800, "left");
  txt(g, "MAYA'S BAD DAY", -225, -100, 50, "#24345c", "Inter, sans-serif", 900, "left");
  txt(g, "A Quarterly Strategy", -225, -52, 34, "#4a5677", SERIF, 400, "left");
  // a pie, a bar strip and fake body text
  let a0 = -Math.PI / 2; for (const [f, c] of [[0.5, "#24345c"], [0.3, "#e9a23b"], [0.2, "#e5473b"]] as const) { g.beginPath(); g.moveTo(-140, 110); g.arc(-140, 110, 90, a0, a0 + f * TAU); g.closePath(); g.fillStyle = c; g.fill(); ink(g, 4); a0 += f * TAU; }
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(36,52,92,0.35)"; g.fillRect(0, 40 + i * 34, 200 - (i % 3) * 40, 14); }
  txt(g, "Prepared by Alex · 14 pp.", -225, 245, 22, "#6a6474", "Inter, sans-serif", 600, "left");
  g.save(); g.translate(-226, -244); g.rotate(-0.78); g.fillStyle = "#9aa3ad"; g.fillRect(-18, -4, 36, 8); g.restore();
  g.restore();
  // the hand: a sage knit cuff from the left edge, the thumb over the report's edge
  fillInk(g, () => { g.beginPath(); g.moveTo(-20, 360); g.lineTo(90, 340); g.lineTo(112, 470); g.lineTo(-20, 488); g.closePath(); }, "#8eac8c", 7);
  g.strokeStyle = "rgba(27,21,23,0.35)"; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(70 + i * 9, 345 + i * 2); g.lineTo(90 + i * 9, 468 - i * 2); g.stroke(); }
  fillInk(g, () => { g.beginPath(); g.moveTo(104, 360); g.quadraticCurveTo(170, 340, 205, 372); g.quadraticCurveTo(220, 392, 196, 404); g.lineTo(160, 400); g.quadraticCurveTo(190, 450, 150, 470); g.lineTo(110, 462); g.closePath(); }, "#7a4d33", 6);
  roomTone(g, 760, 620, 0.06);
};

// ======================================================================================================
/** the fixer's hard hat (520 x 360): yellow shell with a centre ridge, a full brim and a wrench sticker */
export const fxHardHat = (p: Pen) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.ellipse(260, 285, 245, 48, 0, 0, TAU); }, "#e2a91f", 9);
  const shell = () => { g.beginPath(); g.moveTo(70, 285); g.bezierCurveTo(70, 70, 450, 70, 450, 285); g.closePath(); };
  const gr = g.createLinearGradient(80, 0, 450, 0); gr.addColorStop(0, "#ffd75a"); gr.addColorStop(0.6, "#f6c13b"); gr.addColorStop(1, "#d99d18");
  fillInk(g, shell, gr, 9);
  fillInk(g, () => { g.beginPath(); g.moveTo(232, 285); g.bezierCurveTo(226, 140, 240, 108, 260, 106); g.bezierCurveTo(280, 108, 294, 140, 288, 285); g.closePath(); }, "#ffe27a", 6);
  g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(160, 170, 30, 60, 0.4, 0, TAU); g.fill();
  // a round sticker with a wrench
  fillInk(g, () => { g.beginPath(); g.arc(370, 215, 40, 0, TAU); }, "#2a56b8", 5);
  g.save(); g.translate(370, 215); g.rotate(-0.8); g.fillStyle = "#ffffff"; g.fillRect(-5, -6, 10, 34); g.beginPath(); g.arc(0, -14, 13, 0, TAU); g.fill(); g.fillStyle = "#2a56b8"; g.fillRect(-4, -30, 8, 14); g.restore();
  roomTone(g, 520, 360, 0.06);
};

// ======================================================================================================
/** a highlighter swipe behind text from x0 to x1 at y, drawn k of the way */
const highlight = (g: G, x0: number, x1: number, y: number, h: number, k: number, col = "rgba(255,226,64,0.75)") => {
  if (k <= 0) return;
  const x = x0 + (x1 - x0) * Math.min(1, k);
  g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = col;
  g.beginPath(); g.moveTo(x0 - 6, y - h / 2 + 4); g.lineTo(x, y - h / 2); g.lineTo(x + 4, y + h / 2 - 2); g.lineTo(x0 - 4, y + h / 2); g.closePath(); g.fill(); g.restore();
};
/** the dictionary page (900 x 1100): guide words and page number, the entry (bold headword with syllable dots,
 *  /pronunciation/, italic part of speech, numbered sense, origin), ghost entries above and below. h1-h3 = highlighter
 *  over understood / validated / cared for, hw = Maya's pen underline of the headword */
export const fxDict = (p: Pen, h1: number, h2: number, h3: number, hw: number) => {
  const g = p.g;
  g.fillStyle = "rgba(30,20,30,0.25)"; g.fillRect(34, 40, 860, 1050);
  for (let i = 3; i >= 1; i--) { g.fillStyle = i % 2 ? "#e9e1cf" : "#f1eadb"; g.fillRect(20 + i * 3, 20 + i * 4, 850, 1050); }
  const pg = g.createLinearGradient(20, 0, 870, 0); pg.addColorStop(0, "#e2d8c2"); pg.addColorStop(0.07, "#f6f0e2"); pg.addColorStop(1, "#faf6ec");
  g.fillStyle = pg; g.fillRect(20, 20, 850, 1050); g.strokeStyle = "rgba(27,21,23,0.5)"; g.lineWidth = 3; g.strokeRect(20, 20, 850, 1050);
  const L = 90;
  txt(g, "perceived", L, 80, 26, "#3a3330", SERIF, 700, "left"); txt(g, "1047", 445, 80, 24, "#6a6060", SERIF, 400); txt(g, "percussion", 800, 80, 26, "#3a3330", SERIF, 700, "right");
  g.fillStyle = "#3a3330"; g.fillRect(L, 104, 710, 2);
  // the ghost of the entry before
  for (let i = 0; i < 3; i++) { g.fillStyle = "rgba(58,51,48,0.22)"; g.fillRect(L + (i ? 0 : 0), 140 + i * 30, 700 - (i === 2 ? 300 : 0), 12); }
  // the entry
  if (hw > 0) { g.save(); wob(g, [[L, 350], [L + 560 * Math.min(1, hw), 344]], 5, 3); ink(g, 6, "#7e5bc2"); g.restore(); }
  txt(g, "per·ceived part·ner", L, 252, 58, "#1b1517", SERIF, 700, "left");
  txt(g, "re·spon·sive·ness", L, 312, 58, "#1b1517", SERIF, 700, "left");
  txt(g, "/pərˈsēvd ˈpärtnər riˈspänsivnəs/", L, 382, 30, "#5a514c", SERIF, 400, "left");
  g.font = `italic 400 34px ${SERIF}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#8a3b3b"; g.fillText("noun", L, 434);
  // sense 1 on three lines, with the highlighter under the three key words
  const Y = [500, 556, 612];
  highlight(g, L + 92, L + 330, Y[1], 50, h1); highlight(g, L + 352, L + 570, Y[1], 50, h2); highlight(g, L + 88, L + 280, Y[2], 50, h3);
  txt(g, "1  the feeling of being", L, Y[0], 40, "#1b1517", SERIF, 400, "left");
  txt(g, "understood, validated", L + 92, Y[1], 40, "#1b1517", SERIF, 700, "left");
  txt(g, "and cared for by your partner.", L + 88, Y[2], 40, "#1b1517", SERIF, 400, "left");
  txt(g, "“What she wanted was a little perceived", L + 40, 682, 30, "#5a514c", SERIF, 400, "left");
  txt(g, "partner responsiveness.”", L + 40, 720, 30, "#5a514c", SERIF, 400, "left");
  txt(g, "ORIGIN  relationship science (Reis & Shaver, 1988).", L, 784, 26, "#3a3330", SERIF, 400, "left");
  g.fillStyle = "rgba(58,51,48,0.5)"; g.fillRect(L, 830, 710, 1.5);
  txt(g, "per·cus·sion", L, 878, 34, "rgba(27,21,23,0.45)", SERIF, 700, "left");
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(58,51,48,0.18)"; g.fillRect(L, 918 + i * 32, 700 - (i === 3 ? 260 : 0), 12); }
};

// ======================================================================================================
/** a thermal receipt (560 x 1180): stage 1 = the order printed, stage 2 = the substitution notice, pen = Maya's
 *  lavender pen circling the substitute + "not what I ordered", star = the one star she gives */
export const fxReceipt = (p: Pen, s1: number, s2: number, pen: number, star: number) => {
  const g = p.g, W = 560, H = 1160, C = "#2c2a2e", X = 34;
  g.fillStyle = "rgba(30,20,30,0.2)"; g.beginPath(); g.moveTo(12, 0); g.lineTo(W - 8, 0); g.lineTo(W - 8, H + 6); g.lineTo(12, H + 6); g.fill();
  g.beginPath(); g.moveTo(4, 0); g.lineTo(W - 16, 0); g.lineTo(W - 16, H - 14);
  for (let i = 0; i <= 22; i++) g.lineTo(W - 16 - i * (W - 20) / 22, i % 2 ? H : H - 14);
  g.closePath(); const pg = g.createLinearGradient(0, 0, W, 0); pg.addColorStop(0, "#f2f1ec"); pg.addColorStop(0.5, "#fcfcf9"); pg.addColorStop(1, "#efeee8"); g.fillStyle = pg; g.fill(); ink(g, 3, "rgba(27,21,23,0.4)");
  const row = (y: number, l: string, r = "", size = 27, w = 500, col = C) => { txt(g, l, X, y, size, col, MONO, w, "left"); if (r) txt(g, r, W - 16 - X, y, size, col, MONO, w, "right"); };
  const dash = (y: number, ch = "- ") => { g.font = `400 22px ${MONO}`; g.textAlign = "left"; g.fillStyle = "rgba(44,42,46,0.7)"; g.fillText(ch.repeat(40).slice(0, 38), X, y); };
  if (s1 > 0) {
    g.globalAlpha = Math.min(1, s1 * 1.5);
    txt(g, "SUPPORT & CO.", (W - 16) / 2, 70, 40, C, MONO, 800); txt(g, "12 Feelings Lane", (W - 16) / 2, 112, 22, C, MONO, 400);
    txt(g, "ORDER #0411   TUE 6:42 PM", (W - 16) / 2, 144, 22, C, MONO, 400);
    dash(180); row(214, "QTY ITEM", "PRICE", 22, 700);
    row(258, "1   HUG", "0.00", 30, 800); row(298, "1   \"I'M LISTENING\"", "0.00", 24, 500);
    dash(334);
    g.globalAlpha = 1;
  }
  if (s2 > 0) {
    g.globalAlpha = Math.min(1, s2 * 1.5);
    g.fillStyle = C; g.fillRect(X, 362, W - 16 - 2 * X, 40); txt(g, "* SUBSTITUTION *", (W - 16) / 2, 383, 26, "#fcfcf9", MONO, 800);
    row(432, "HUG: OUT OF STOCK", "", 22, 500);
    row(478, "1   SPREADSHEET", "0.00", 30, 800); row(512, "    (best match)", "", 22, 400);
    row(552, "1   5-STEP PLAN", "0.00", 24, 500);
    dash(590);
    row(632, "FEELINGS HEARD", "0", 30, 800);
    g.font = `400 22px ${MONO}`; g.fillStyle = C; g.textAlign = "left"; g.fillText("=".repeat(38), X, 670);
    // a Code-128 style barcode of the order number
    let x = X + 40; for (let i = 0; x < W - 16 - X - 40; i++) { const w = 2 + Math.floor(rnd(i) * 4) * 2; if (i % 2 === 0) { g.fillStyle = C; g.fillRect(x, 700, w, 92); } x += w; }
    txt(g, "*0411*", (W - 16) / 2, 812, 20, C, MONO, 400);
    txt(g, "RATE YOUR SUPPORT", (W - 16) / 2, 870, 24, C, MONO, 700);
    for (let i = 0; i < 5; i++) { g.font = `400 52px 'DejaVu Sans', sans-serif`; g.textAlign = "center"; g.fillStyle = i === 0 && star > 0 ? "#7e5bc2" : C; g.fillText(i === 0 && star > 0 ? "★" : "☆", 140 + i * 64, 930); }
    txt(g, "THANK YOU - COME AGAIN", (W - 16) / 2, 1110, 18, C, MONO, 400);
    g.globalAlpha = 1;
  }
  // Maya's lavender pen: a loop around the substitute, an arrow, and her note
  if (pen > 0) {
    const k1 = Math.min(1, pen * 1.6);
    loop(g, 230, 494, 210, 48, k1, 11); ink(g, 6, "#7e5bc2");
    if (pen > 0.55) { const k2 = Math.min(1, (pen - 0.55) / 0.45); g.save(); g.globalAlpha = k2;
      wob(g, [[40, 520], [16, 760], [30, 990]], 2, 2); ink(g, 6, "#7e5bc2"); g.beginPath(); g.moveTo(16, 968); g.lineTo(32, 994); g.lineTo(52, 976); ink(g, 6, "#7e5bc2");
      g.translate(280, 1030); g.rotate(-0.05);
      for (const [s, y] of [["not what", -34], ["I ordered", 30]] as const) { g.font = `700 66px ${HAND}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = "rgba(252,252,249,0.92)"; g.lineJoin = "round"; g.strokeText(s, 0, y); g.fillStyle = "#7e5bc2"; g.fillText(s, 0, y); }
      g.restore(); }
  }
};

// ======================================================================================================
/** the chalkboard menu over the sofa (760 x 600): oak frame, chalk dust, TONIGHT'S MENU; w = how many items are
 *  chalked up (0..3, fractional = writing), pick = the pink loop round COMFORT */
export const fxBoard = (p: Pen, w: number, pick: number) => {
  const g = p.g;
  fillInk(g, () => { g.beginPath(); g.roundRect(10, 10, 740, 540, 12); }, "#9a6a42", 8);
  g.fillStyle = "#2c3a33"; g.fillRect(44, 44, 672, 472);
  // chalk dust and old erased strokes
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(230,236,228,${0.03 + rnd(i) * 0.05})`; g.lineWidth = 8 + rnd(i + 3) * 20; g.beginPath(); const x = 60 + rnd(i + 5) * 620, y = 60 + rnd(i + 9) * 440; g.moveTo(x, y); g.lineTo(x + 40 + rnd(i + 11) * 120, y + (rnd(i + 13) - 0.5) * 30); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 6; g.strokeRect(47, 47, 666, 466);
  fillInk(g, () => { g.beginPath(); g.roundRect(30, 530, 700, 26, 6); }, "#8a5a35", 6);
  [["#f4f2ea", 150], ["#ff9eb5", 210], ["#9fd0ff", 600]].forEach(([c, x]) => { g.fillStyle = c as string; g.beginPath(); g.roundRect(x as number, 518, 44, 14, 6); g.fill(); });
  const chalk = "rgba(244,242,234,0.92)";
  txt(g, "TONIGHT'S MENU", 380, 104, 50, chalk, MARK);
  wob(g, [[180, 140], [580, 136]], 4, 4); ink(g, 4, "rgba(244,242,234,0.7)");
  const items: [string, string, string][] = [["COMFORT", "hugs · tea · listening", "#ff9eb5"], ["ADVICE", "two cents, served warm", "#9fd0ff"], ["A PLAN", "spreadsheets welcome", "#b8f0a0"]];
  items.forEach(([h, sub, col], i) => {
    const k = Math.max(0, Math.min(1, w - i)); if (k <= 0) return;
    const y = 218 + i * 105;
    g.save(); g.beginPath(); g.rect(60, y - 50, 80 + 560 * k, 100); g.clip();
    txt(g, "~", 110, y, 44, col, MARK); txt(g, h, 150, y - 10, 46, chalk, MARK, 400, "left");
    txt(g, sub, 160, y + 34, 30, "rgba(244,242,234,0.75)", HAND, 700, "left");
    g.restore();
  });
  if (pick > 0) { loop(g, 255, 210, 140, 56, pick, 17); ink(g, 7, "rgba(255,158,181,0.95)");
    if (pick >= 1) { g.save(); g.translate(440, 196); g.rotate(0.2); heartPath(g, 0, 0, 52); ink(g, 6, "rgba(255,158,181,0.95)"); g.restore(); } }
  roomTone(g, 760, 600, 0.08);
};
