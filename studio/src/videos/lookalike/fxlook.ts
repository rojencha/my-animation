// Drawings for "Born Alike" (Canvas2D through the toon Pen; same plum ink + flat colour as the cast).
// The portraits use the SAME bodyFront models as the 3D cards (looks_look.ts).
import { Pen, INK, bodyFront, Outfit } from "./toon";
import { SEED, ROSA_OLD, RAJ_OLD, ROSA_YOUNG, RAJ_YOUNG } from "./looks_look";

type P2 = [number, number];
const TAU = Math.PI * 2;
const label = (p: Pen, s: string, x: number, y: number, px: number, col: string) => { const g = p.g; g.font = `900 ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = px * 0.16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };

/** a head-and-shoulders portrait of a model in a frame region (x, y = frame centre, s = scale) */
const portrait = (p: Pen, o: Outfit, x: number, y: number, s: number, expr: "smile" | "grin" | "neutral" | "stern" = "smile") => {
  const g = p.g; g.save(); g.translate(x, y - 6); g.scale(s, s); g.translate(-300, -330);
  bodyFront(p, o, { mode: "stand", expr, seed: SEED.couple });
  g.restore();
};
const frame = (p: Pen, x: number, y: number, w: number, h: number, col: string) => p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], col, 10);

/** the aging insert (900 x 1200): the couple's photo at four ages; the same smile copies across, frame by frame */
export const fxAging = (p: Pen, k: number, expr: "smile" | "stern") => {
  p.poly([[0, 0], [900, 0], [900, 1200], [0, 1200]], "#f4efe2", 0);
  const ages = [0, 1, 2, 3], shown = Math.min(4, Math.floor(k * 4.999) + 1);
  for (let i = 0; i < shown; i++) {
    const y = 170 + i * 270, g = p.g;
    frame(p, 450, y, 640, 240, ["#e9d9b4", "#e4cfa0", "#dcc49a", "#d4b98f"][i]);
    g.save(); g.beginPath(); g.rect(140, y - 110, 620, 220); g.clip();
    const old = ages[i] / 3, mixHair = (a: string, b: string) => (old > 0.5 ? b : a);
    portrait(p, { ...ROSA_YOUNG, jacket: i === 0 ? "#fbfaf4" : "#a98ad9", dress: i === 0 ? "#fbfaf4" : undefined, hair: mixHair("#2a201a", "#e9e4ee") }, 335, y, 0.62, expr);
    portrait(p, { ...RAJ_YOUNG, jacket: i === 0 ? "#2a2833" : "#a98ad9", vest: i === 0 ? "#3a3f4a" : undefined, hair: mixHair("#2a201a", "#e9e4ee"), moustache: i >= 2 ? "#e9e4ee" : undefined }, 565, y, 0.62, expr);
    g.restore();
    label(p, ["0", "+10", "+30", "+50"][i] + " yrs", 450, y + 100, 34, "#ffffff");
  }
  // the "mirror" arrows: the same expression copied across
  if (k > 0.3) for (let i = 0; i < shown; i++) { const y = 150 + i * 270; p.stroke([[420, y], [480, y]], 10, "#ff6a8a"); p.poly([[480, y - 14], [500, y], [480, y + 14]], "#ff6a8a", 0); }
};

/** the framed wedding photo on the bench (600 x 760) */
export const fxWedPhoto = (p: Pen) => {
  p.poly([[10, 10], [590, 10], [590, 750], [10, 750]], "#c9a24a", 10);
  p.poly([[50, 50], [550, 50], [550, 710], [50, 710]], "#f4efe2", 6);
  const g = p.g; g.save(); g.beginPath(); g.rect(50, 50, 500, 660); g.clip();
  portrait(p, ROSA_YOUNG, 200, 330, 1.05, "grin"); portrait(p, RAJ_YOUNG, 400, 330, 1.05, "grin");
  g.restore();
};

/** the lab photo wall (1200 x 740): two grids, WEDDING and DECADES LATER; one pair highlighted by the scan */
export const fxPhotoWall = (p: Pen, k: number, scanPh: number) => {
  p.poly([[0, 0], [1200, 0], [1200, 740], [0, 740]], "#1f2a44", 10);
  label(p, "WEDDING", 300, 60, 52, "#ffe28a"); label(p, "DECADES LATER", 900, 60, 52, "#c9d0e6");
  const n = Math.max(1, Math.floor(16 * k));
  for (let i = 0; i < 16 && i < n; i++) {
    const c = i % 4, r = Math.floor(i / 4);
    for (const side of [0, 1]) {
      const x = 90 + c * 135 + side * 600, y = 160 + r * 140;
      p.poly([[x - 55, y - 55], [x + 55, y - 55], [x + 55, y + 55], [x - 55, y + 55]], side ? "#d9d2c2" : "#f4efe0", 4);
      for (const dx of [-20, 20]) { p.ell(x + dx, y - 5, 18, 20, "#ffe6bf", 3); p.ell(x + dx, y - 22, 19, 9, side ? "#e9e4ee" : "#2a201a", 0); }
    }
  }
  if (scanPh >= 0) { const r = Math.floor(scanPh * 4) % 4, c = Math.floor(scanPh * 16) % 4; for (const side of [0, 1]) { const x = 90 + c * 135 + side * 600, y = 160 + r * 140; p.poly([[x - 62, y - 62], [x + 62, y - 62], [x + 62, y + 62], [x - 62, y + 62]], null, 8); p.stroke([[x - 62, y - 62], [x + 62, y - 62]], 8, "#ff4a5a"); } }
};
/** the result board (1200 x 740): similarity at the wedding vs decades later: two equal bars */
export const fxResult = (p: Pen, k: number) => {
  p.poly([[0, 0], [1200, 0], [1200, 740], [0, 740]], "#1f2a44", 10);
  label(p, "FACE SIMILARITY", 600, 80, 64, "#c9d0e6");
  for (const [i, name] of [[0, "WEDDING"], [1, "DECADES LATER"]] as const) {
    const y = 250 + i * 190;
    label(p, name, 250, y, 44, "#ffffff");
    p.poly([[460, y - 45], [1120, y - 45], [1120, y + 45], [460, y + 45]], "#2f3a5a", 5);
    const w = 660 * 0.62 * Math.min(1, k * (i ? 1 : 2));
    if (w > 2) p.poly([[464, y - 41], [464 + w, y - 41], [464 + w, y + 41], [464, y + 41]], "#7fbf4a", 0);
  }
  if (k > 0.85) label(p, "= SAME", 790, 640, 72, "#ffe23a");
};
/** the AI eye (300 x 300): a round camera with a red scanning iris */
export const fxEye = (p: Pen, ph: number) => {
  p.ell(150, 150, 130, 130, "#d9dde3", 10);
  p.ell(150, 150, 90, 90, "#1f2a44", 8);
  p.ell(150 + 25 * Math.cos(ph * TAU), 150 + 15 * Math.sin(ph * TAU), 36, 36, "#ff4a5a", 6);
  p.dot(160 + 25 * Math.cos(ph * TAU), 140 + 15 * Math.sin(ph * TAU), 10, "#ffd0d6");
};
/** a twin-heart badge (400 x 250) */
export const fxTwins = (p: Pen) => {
  for (const dx of [-70, 70]) p.poly([[200 + dx, 200], [200 + dx - 90, 110], [200 + dx - 60, 50], [200 + dx, 80], [200 + dx + 60, 50], [200 + dx + 90, 110]], "#ff6a8a", 8);
};
/** a "?" (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.arc(150, 130, 85, 85, 180, 400, 34, INK); p.arc(150, 130, 85, 85, 180, 400, 22, "#ffe28a");
  p.stroke([[198, 205], [150, 250], [150, 290]], 34, INK); p.stroke([[198, 205], [150, 250], [150, 288]], 22, "#ffe28a");
  p.ell(150, 350, 22, 22, "#ffe28a", 8);
};
/** a "2 in 3" badge (600 x 300) */
export const fxBadge = (p: Pen, text: string, col: string) => {
  const pts: P2[] = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = i % 2 ? 1 : 0.88; pts.push([300 + Math.cos(a) * 270 * r, 150 + Math.sin(a) * 130 * r]); }
  p.poly(pts, col, 10); label(p, text, 300, 154, 100, "#ffffff");
};

// ---------------- dogs (600 x 1000 body space, paws at 975), side view: fluffy or lanky ----------------
export const drawDogL = (p: Pen, kind: "fluffy" | "lanky", tail: number, blink: number) => {
  const fluffy = kind === "fluffy", fur = fluffy ? "#f4e4c0" : "#7d8494", y0 = 975;
  const g = p.g; g.save(); g.translate(-60, 0);
  const legTop = fluffy ? 820 : 650, bodyY = fluffy ? 760 : 600;
  for (const x of [220, 270, 380, 430]) { p.stroke([[x, legTop], [x + 2, y0 - 10]], fluffy ? 34 : 18, INK); p.stroke([[x, legTop], [x + 2, y0 - 10]], fluffy ? 26 : 11, fur); }
  const ta = -0.5 + 0.4 * Math.sin(tail * TAU);
  p.stroke([[170, bodyY], [170 - 60 * Math.cos(ta), bodyY - 100]], fluffy ? 28 : 12, INK); p.stroke([[170, bodyY], [170 - 60 * Math.cos(ta), bodyY - 100]], fluffy ? 20 : 7, fur);
  if (fluffy) { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.ell(320 + Math.cos(a) * 140, bodyY + Math.sin(a) * 70, 60, 50, fur, 6); } p.ell(320, bodyY, 150, 80, fur, 0); }
  else { p.poly([[175, bodyY - 30], [330, bodyY - 55], [450, bodyY - 40], [440, bodyY + 70], [360, bodyY + 30], [200, bodyY + 25]], fur, 8); p.stroke([[430, bodyY - 30], [470, 500]], 46, INK); p.stroke([[430, bodyY - 30], [470, 500]], 34, fur); }
  const hx = 480, hy = fluffy ? 640 : 470;
  if (fluffy) { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; p.ell(hx + Math.cos(a) * 70, hy + Math.sin(a) * 60, 42, 38, fur, 6); } p.ell(hx, hy, 75, 65, fur, 0); }
  else { p.poly([[hx - 85, hy - 45], [hx + 30, hy - 55], [hx + 140, hy + 5], [hx + 135, hy + 40], [hx - 75, hy + 55]], fur, 9); p.poly([[hx - 60, hy - 45], [hx - 25, hy - 120], [hx + 5, hy - 45]], "#5a5f6e", 8); }
  p.ell(hx + (fluffy ? 60 : 118), hy + (fluffy ? 10 : 15), 14, 12, INK, 0);
  if (blink > 0.6) p.arc(hx + (fluffy ? 15 : 10), hy - 10, 12, 7, 200, 340, 6); else { p.ell(hx + (fluffy ? 15 : 10), hy - 12, 11, 12, "#ffffff", 4); p.dot(hx + (fluffy ? 18 : 13), hy - 10, 6); }
  p.arc(hx + (fluffy ? 40 : 70), hy + 30, 18, 9, 20, 160, 5);
  g.restore();
};
