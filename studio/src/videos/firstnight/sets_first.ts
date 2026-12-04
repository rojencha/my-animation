// The places of "First Night", each built for this film (TREATMENT.md):
//  * a Roman street in the centro storico: sampietrini, ochre / terracotta / giallo palazzi with green persiane,
//    iron balconies with geraniums, wall lanterns, a nasone fountain, an SPQR manhole cover, laundry lines, a
//    gelateria window and parked scooters
//  * a Roman bar: marble counter + brass foot rail, a chrome lever machine with cups warming on top, a cornetti case,
//    mirrored bottle shelves, a cassa by the door, two marble tables at the back
//  * a trattoria: cotto floor, checked cloths, carafes, a chalkboard of Roman classics, fiaschi, the kitchen door
//  * the hotel room (Rome, and the same plan in Florence): terrazzo, damask, a wrought-iron bed, a column radiator,
//    tall shuttered window with the rooftop view, a door onto the corridor; moon stripes through the shutter slats
//  * the sleep lab: a study bed with an electrode box, an EEG monitor on an arm, the control-room window, an IR camera
//  * the pond at dusk: water, reeds with cattails, lily pads, a half-sunk log, trees against the golden sky
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, Kit, prop } from "./build";
import { ctex, rep, roofHD, grassHD } from "./paint";
import { NOINK } from "./ink";
import {
  D0, RS, NASONE, GELATERIA, SPQR, BAR, COUNTER, MACHINE, BAR_TABLES, BAR_CLOCK, TRAT, TT, HOTEL, HBED, HBX, HDOOR, RADIATOR, HWIN, HSTAND,
  SLAB, LBED, EEG, EEG_W, EEG_H, CTRL, POND,
} from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const MS = (x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(sx, sy, sz));
const glow = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const unlit = (map: THREE.Texture, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), fog: false });
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const tex = (key: string, map: THREE.Texture) => lam(key, () => ({ map }));
const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), m);
const CYL = (r0: number, r1: number, h: number, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const INKS = "rgba(30,20,28,0.85)";

// ======================================================================================================
// painted textures
// ======================================================================================================
const blotch = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, a: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = 20 + r() * 120, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    const light = r() < 0.5;
    gr.addColorStop(0, light ? `rgba(255,248,230,${a})` : `rgba(90,50,30,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
};
/** sampietrini: small square basalt setts laid in arcs, dark grey with lighter worn tops */
const sampietrini = () => ctex("sampietrini", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f2c2e"; g.fillRect(0, 0, 1024, 1024);
  const s = 32;
  for (let row = -2; row < 40; row++) for (let i = -2; i < 36; i++) {
    const arc = Math.sin((i / 36) * Math.PI * 2) * 10, x = i * s + (row % 2) * s * 0.5, y = row * s + arc;
    const v = 70 + r() * 40, tint = r() * 10;
    g.fillStyle = `rgb(${v + tint},${v + tint * 0.6},${v})`;
    g.beginPath(); g.roundRect(x + 2, y + 2, s - 4, s - 4, 6); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.beginPath(); g.roundRect(x + 6, y + 5, s - 14, s - 14, 5); g.fill();
  }
});
/** the SPQR manhole cover: cast iron, the letters, a radial grip pattern */
const spqrTex = () => ctex("spqr", 512, 512, (g) => {
  g.fillStyle = "#3a3a3e"; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1d1c20"; g.lineWidth = 10; g.stroke();
  g.strokeStyle = "rgba(150,150,160,0.5)"; g.lineWidth = 4;
  for (let k = 0; k < 48; k++) { const a = (k / 48) * Math.PI * 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150); g.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225); g.stroke(); }
  g.beginPath(); g.arc(256, 256, 140, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#9b9aa2"; g.font = "900 96px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("S·P·Q·R", 256, 260);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(150, 300, 212, 6);
});
type Pal = { wall: string; shutter: string; open: number };
/** a palazzo front: plaster with patina, a travertine plinth, a portone, window bays with travertine frames and
 *  persiane (open or shut), painted string courses; floors of 3.3 m above a 4.2 m ground floor */
const palazzoTex = (key: string, w: number, floors: number, p: Pal, shop: "none" | "gelato" | "shutters" = "none") => ctex(key, Math.round(w * 64), Math.round((4.2 + floors * 3.3) * 64), (g, r) => {
  const W = w * 64, H = (4.2 + floors * 3.3) * 64, m = 64, Y = (yM: number) => H - yM * m;
  g.fillStyle = p.wall; g.fillRect(0, 0, W, H);
  blotch(g, r, W, H, 60, 0.12);
  const grime = g.createLinearGradient(0, Y(2.4), 0, H); grime.addColorStop(0, "rgba(60,40,30,0)"); grime.addColorStop(1, "rgba(60,40,30,0.28)"); g.fillStyle = grime; g.fillRect(0, Y(2.4), W, 2.4 * m);
  // travertine plinth + ground-floor band
  g.fillStyle = "#e3d6bb"; g.fillRect(0, Y(0.9), W, 0.9 * m);
  g.strokeStyle = "rgba(90,70,50,0.35)"; g.lineWidth = 2; for (let x = 0; x < W; x += 0.9 * m) { g.beginPath(); g.moveTo(x, Y(0.9)); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = "rgba(255,250,235,0.35)"; g.fillRect(0, Y(4.25), W, 0.22 * m);
  // ground floor: an arched portone, then shop openings (roll-down green doors) unless the 3D shop sits there
  const door = (cx: number) => {
    const dw = 1.6 * m, dh = 3.0 * m, x0 = cx - dw / 2;
    g.fillStyle = "#e3d6bb"; g.beginPath(); g.moveTo(x0 - 14, H); g.lineTo(x0 - 14, Y(3.0)); g.arc(cx, Y(3.0) , dw / 2 + 14, Math.PI, 0); g.lineTo(x0 + dw + 14, H); g.fill();
    g.fillStyle = "#4a2c1c"; g.beginPath(); g.moveTo(x0, H); g.lineTo(x0, Y(3.0)); g.arc(cx, Y(3.0), dw / 2, Math.PI, 0); g.lineTo(x0 + dw, H); g.fill();
    g.strokeStyle = "#2a180f"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, H); g.lineTo(cx, Y(3.0)); g.stroke();
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.strokeStyle = "rgba(0,0,0,0.35)"; g.strokeRect(cx + (s < 0 ? -dw / 2 + 10 : 10), Y(0.4 + k * 0.85) - 0.7 * m, dw / 2 - 20, 0.7 * m); }
    g.fillStyle = "#c9a24a"; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 12, Y(1.15), 6, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "rgba(40,30,30,0.6)"; g.font = `700 ${0.22 * m}px Georgia, serif`; g.textAlign = "center"; g.fillText(String(10 + Math.floor(r() * 80)), cx, Y(3.0) - dw / 2 - 18);
  };
  const nBay = Math.max(2, Math.floor(w / 2.6));
  door(((Math.floor(nBay / 2) + 0.5) / nBay) * W);
  if (shop === "shutters") for (let i = 0; i < nBay; i++) {
    if (i === Math.floor(nBay / 2)) continue;
    const cx = ((i + 0.5) / nBay) * W, sw = 1.7 * m;
    g.fillStyle = "#e3d6bb"; g.fillRect(cx - sw / 2 - 12, Y(3.1) - 12, sw + 24, 3.1 * m + 12);
    g.fillStyle = "#355a44"; g.fillRect(cx - sw / 2, Y(2.9), sw, 2.9 * m);
    g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 2; for (let y = Y(2.9); y < H; y += 9) { g.beginPath(); g.moveTo(cx - sw / 2, y); g.lineTo(cx + sw / 2, y); g.stroke(); }
  }
  // upper floors: windows with travertine frames and green persiane
  for (let fl = 0; fl < floors; fl++) {
    const yb = 4.2 + fl * 3.3 + 0.95;
    g.fillStyle = "rgba(255,250,235,0.3)"; g.fillRect(0, Y(4.2 + fl * 3.3 + 0.1), W, 0.12 * m);
    for (let i = 0; i < nBay; i++) {
      const cx = ((i + 0.5) / nBay) * W, ww = 1.05 * m, wh = 1.85 * m, x0 = cx - ww / 2, y0 = Y(yb + 1.85);
      g.fillStyle = "#eee3c9"; g.fillRect(x0 - 16, y0 - 22, ww + 32, wh + 30);
      g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(x0 - 16, y0 + wh + 4, ww + 32, 4);
      g.fillStyle = "#1f2a33"; g.fillRect(x0, y0, ww, wh);
      g.fillStyle = "rgba(240,235,225,0.55)"; g.fillRect(x0 + 6, y0 + 4, ww * 0.35, wh - 8); g.fillRect(x0 + ww * 0.62, y0 + 4, ww * 0.33, wh - 8);
      const open = r() < p.open;
      const leaf = (lx: number, lw: number) => {
        g.fillStyle = p.shutter; g.fillRect(lx, y0, lw, wh);
        g.strokeStyle = "rgba(0,0,0,0.32)"; g.lineWidth = 2; for (let y = y0 + 6; y < y0 + wh; y += 8) { g.beginPath(); g.moveTo(lx + 3, y); g.lineTo(lx + lw - 3, y); g.stroke(); }
        g.strokeStyle = INKS; g.lineWidth = 3; g.strokeRect(lx, y0, lw, wh);
      };
      if (open) { leaf(x0 - ww / 2 - 18, ww / 2); leaf(x0 + ww + 18, ww / 2); } else { leaf(x0, ww / 2); leaf(x0 + ww / 2, ww / 2); }
      g.strokeStyle = INKS; g.lineWidth = 3; g.strokeRect(x0 - 16, y0 - 22, ww + 32, wh + 30);
      // a drip stain under the sill
      const dg = g.createLinearGradient(0, y0 + wh + 8, 0, y0 + wh + 8 + 1.2 * m); dg.addColorStop(0, "rgba(70,45,30,0.16)"); dg.addColorStop(1, "rgba(70,45,30,0)");
      g.fillStyle = dg; g.fillRect(x0 + 4, y0 + wh + 8, ww - 8, 1.2 * m);
    }
  }
  // the cornice band under the eaves
  g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, W, 0.35 * m); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 0.35 * m, W, 6);
});
/** the gelateria window: metal tubs of gelato heaped in colours, a glass front, the sign */
const gelatoTex = () => ctex("gelato", 1024, 512, (g, r) => {
  g.fillStyle = "#f4efe4"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#cfd8dc"; g.fillRect(0, 260, 1024, 252);
  const cols = ["#f6e3a1", "#7a4a2a", "#f3b0c3", "#9fd27a", "#f08a5a", "#fbf6ea", "#c9a05a", "#e04a5a", "#6fb0e0", "#f4d35e", "#a07ad6", "#5a3a22"];
  for (let i = 0; i < 12; i++) {
    const x = 20 + (i % 6) * 167, y = i < 6 ? 120 : 300;
    g.fillStyle = "#9aa3a8"; g.fillRect(x, y + 70, 150, 40);
    g.fillStyle = cols[i]; g.beginPath(); g.moveTo(x, y + 80); for (let k = 0; k <= 10; k++) g.lineTo(x + k * 15, y + 40 - Math.sin(k * 0.9 + i) * 18 - (k > 2 && k < 8 ? 24 : 0)); g.lineTo(x + 150, y + 80); g.fill();
    g.strokeStyle = INKS; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#fbf6ea"; g.fillRect(x + 40, y + 88, 70, 20); g.strokeStyle = "rgba(0,0,0,0.4)"; g.strokeRect(x + 40, y + 88, 70, 20);
    g.fillStyle = "#e0b45a"; g.beginPath(); g.moveTo(x + 120, y + 40); g.lineTo(x + 128, y - 10); g.lineTo(x + 136, y + 40); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(380, 0); g.lineTo(140, 512); g.lineTo(0, 512); g.fill();
});
const signTex = (key: string, text: string, bg: string, fg: string, w = 1024, h = 192, font = "Georgia, serif") => ctex(key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.font = `italic 700 ${h * 0.56}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4);
});
const awningTex = (a: string, b: string) => ctex("awn" + a + b, 512, 256, (g) => {
  for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? a : b; g.fillRect(x, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 200, 512, 56);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? a : b; g.beginPath(); g.moveTo(x, 256); g.arc(x + 32, 236, 32, Math.PI, 0, true); g.fill(); }
});
const marbleTex = (key: string, base: string, vein: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); blotch(g, r, 1024, 1024, 40, 0.08);
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = vein; g.lineWidth = 1 + r() * 3; g.globalAlpha = 0.25 + r() * 0.35; g.beginPath();
    let x = r() * 1024, y = 0; g.moveTo(x, y); while (y < 1024) { x += (r() - 0.5) * 60; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke();
  }
  g.globalAlpha = 1;
});
/** floor tiles: cream / rosso checker (bar), cotto (trattoria), terrazzo (hotel) */
const checkerTex = () => ctex("barFloor", 1024, 1024, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e9dfcb" : "#8e3a2e"; g.fillRect(x * 128, y * 128, 128, 128); }
  blotch(g, r, 1024, 1024, 30, 0.06); g.strokeStyle = "rgba(40,25,20,0.5)"; g.lineWidth = 3;
  for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 1024); g.moveTo(0, k * 128); g.lineTo(1024, k * 128); g.stroke(); }
});
const cottoTex = () => ctex("cotto", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a4a34"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = r() * 22; g.fillStyle = `rgb(${190 + v},${105 + v * 0.6},${70 + v * 0.3})`; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); }
  blotch(g, r, 1024, 1024, 40, 0.08);
});
const terrazzoTex = (key: string, base: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  const chips = ["#b07a52", "#7a7a7a", "#e9e2d0", "#3a3a3e", "#c94a3a", "#d8b06a"];
  for (let i = 0; i < 4200; i++) { g.fillStyle = chips[Math.floor(r() * chips.length)]; const s = 2 + r() * 7; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, s, s * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
});
/** damask wallpaper (sage + gold for Rome, oxblood + ochre for Florence) */
const damaskTex = (key: string, base: string, motif: string) => ctex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const one = (cx: number, cy: number) => {
    g.fillStyle = motif; g.beginPath();
    g.moveTo(cx, cy - 70); g.bezierCurveTo(cx + 40, cy - 40, cx + 50, cy + 10, cx, cy + 70); g.bezierCurveTo(cx - 50, cy + 10, cx - 40, cy - 40, cx, cy - 70); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 34, cy - 20, 10, 26, s * 0.6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx + s * 30, cy + 34, 8, 18, -s * 0.5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = base; g.beginPath(); g.ellipse(cx, cy, 10, 26, 0, 0, Math.PI * 2); g.fill();
  };
  for (const [x, y] of [[128, 128], [384, 384], [384, -128], [128, 640], [-128, 384], [640, 128], [384, 128 + 512], [128, 384 + 256]]) one(x, y);
  g.fillStyle = "rgba(255,255,255,0.05)"; for (let x = 0; x < 512; x += 16) g.fillRect(x, 0, 6, 512);
});
/** the view from the hotel window at night: rooftops, a dome against the stars, a few warm windows (Rome) or the
 *  Florence cathedral dome with its lantern and Giotto's bell tower */
const viewTex = (kind: "rome" | "florence" | "day") => ctex("view_" + kind, 512, 1024, (g, r) => {
  const day = kind === "day";
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  if (day) { sky.addColorStop(0, "#7fb4ea"); sky.addColorStop(1, "#f6e2c0"); } else { sky.addColorStop(0, "#0b1433"); sky.addColorStop(0.7, "#24366a"); sky.addColorStop(1, "#4a4a7a"); }
  g.fillStyle = sky; g.fillRect(0, 0, 512, 1024);
  if (!day) for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.6})`; g.fillRect(r() * 512, r() * 600, 2, 2); }
  const dark = day ? "#c98a5a" : "#141a33", mid = day ? "#d9a06a" : "#1d2547";
  if (kind === "florence") {
    g.fillStyle = dark; g.beginPath(); g.moveTo(130, 700); g.lineTo(130, 560); g.lineTo(150, 545); g.bezierCurveTo(165, 440, 245, 405, 260, 400); g.bezierCurveTo(275, 405, 355, 440, 370, 545); g.lineTo(390, 560); g.lineTo(390, 700); g.fill();
    g.fillRect(245, 360, 30, 45); g.beginPath(); g.moveTo(245, 360); g.lineTo(260, 330); g.lineTo(275, 360); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; for (const x of [200, 260, 320]) { g.beginPath(); g.moveTo(x, 548); g.quadraticCurveTo(260 + (x - 260) * 0.4, 440, 260, 402); g.stroke(); }
    g.fillStyle = dark; g.fillRect(420, 380, 46, 330); g.fillRect(416, 372, 54, 14);
  } else {
    g.fillStyle = dark; g.beginPath(); g.moveTo(170, 700); g.lineTo(170, 600); g.bezierCurveTo(180, 500, 240, 470, 256, 468); g.bezierCurveTo(272, 470, 332, 500, 342, 600); g.lineTo(342, 700); g.fill();
    g.fillRect(246, 430, 20, 40); g.beginPath(); g.arc(256, 428, 12, Math.PI, 0); g.fill(); g.fillRect(254, 400, 4, 18);
    g.fillRect(150, 590, 212, 16);
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 64 - 20 + r() * 20, h = 720 + r() * 80;
    g.fillStyle = i % 2 ? dark : mid; g.beginPath(); g.moveTo(x, 1024); g.lineTo(x, h); g.lineTo(x + 40, h - 30); g.lineTo(x + 84, h); g.lineTo(x + 84, 1024); g.fill();
    for (let k = 0; k < 3; k++) if (r() < 0.5) { g.fillStyle = day ? "rgba(40,30,30,0.5)" : "#ffc46a"; g.fillRect(x + 14 + k * 22, h + 40 + r() * 140, 10, 16); }
  }
});
/** the bar's back wall: mirror panels with glass shelves of bottles */
const backbarTex = () => ctex("backbar", 1024, 512, (g, r) => {
  const mg = g.createLinearGradient(0, 0, 1024, 512); mg.addColorStop(0, "#9fb2b8"); mg.addColorStop(0.5, "#d9e4e6"); mg.addColorStop(1, "#8fa3aa");
  g.fillStyle = mg; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "rgba(255,255,255,0.35)"; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(k * 290, 0); g.lineTo(k * 290 + 90, 0); g.lineTo(k * 290 - 40, 512); g.lineTo(k * 290 - 130, 512); g.fill(); }
  const bc = ["#3f7a3a", "#7a2a2a", "#d9b04a", "#2a2a33", "#e8e2c8", "#b8622a", "#4a6a9a"];
  for (const y of [170, 330, 490]) {
    g.fillStyle = "#c9b28a"; g.fillRect(0, y, 1024, 10);
    for (let x = 12; x < 1010; x += 30 + r() * 14) {
      const h = 90 + r() * 50, w = 18 + r() * 10; g.fillStyle = bc[Math.floor(r() * bc.length)];
      g.beginPath(); g.roundRect(x, y - h, w, h, 4); g.fill(); g.fillRect(x + w * 0.3, y - h - 24, w * 0.4, 26);
      g.fillStyle = "#f4efe2"; g.fillRect(x + 2, y - h * 0.6, w - 4, h * 0.25);
      g.strokeStyle = INKS; g.lineWidth = 2; g.strokeRect(x, y - h, w, h);
    }
  }
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 14; for (const x of [0, 341, 682, 1024]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
});
/** cornetti on trays behind the case glass */
const cornettiTex = () => ctex("cornetti", 512, 256, (g, r) => {
  g.fillStyle = "#f4ead6"; g.fillRect(0, 0, 512, 256);
  for (const y of [100, 210]) {
    g.fillStyle = "#cfc6b4"; g.fillRect(0, y, 512, 12);
    for (let x = 30; x < 500; x += 72) {
      g.fillStyle = r() < 0.3 ? "#b06a2a" : "#d99a4a"; g.beginPath(); g.ellipse(x, y - 22, 30, 18, -0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(90,50,20,0.7)"; g.lineWidth = 3; g.stroke();
      for (const d of [-14, 0, 14]) { g.beginPath(); g.moveTo(x + d, y - 38); g.lineTo(x + d - 4, y - 6); g.stroke(); }
      g.fillStyle = "rgba(255,255,255,0.7)"; for (let k = 0; k < 6; k++) g.fillRect(x - 20 + r() * 40, y - 36 + r() * 14, 2, 2);
    }
  }
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(160, 0); g.lineTo(60, 256); g.lineTo(0, 256); g.fill();
});
const checkClothTex = () => ctex("checkCloth", 512, 512, (g) => {
  g.fillStyle = "#f6f1e6"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(196,40,46,0.55)"; for (let k = 0; k < 512; k += 64) { g.fillRect(k, 0, 32, 512); g.fillRect(0, k, 512, 32); }
  g.fillStyle = "rgba(160,20,30,0.35)"; for (let x = 0; x < 512; x += 64) for (let y = 0; y < 512; y += 64) g.fillRect(x, y, 32, 32);
});
/** the chalkboard of Roman classics */
const chalkTex = () => ctex("chalk", 512, 640, (g) => {
  g.fillStyle = "#26302b"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#8a5a34"; g.lineWidth = 26; g.strokeRect(0, 0, 512, 640);
  g.fillStyle = "#f4f1e6"; g.textAlign = "center"; g.font = "700 54px Georgia, serif"; g.fillText("Oggi", 256, 92);
  g.fillRect(150, 112, 212, 4);
  g.font = "italic 42px Georgia, serif";
  ["Carbonara", "Cacio e pepe", "Amatriciana", "Gricia", "Supplì"].forEach((s, i) => g.fillText(s, 256, 196 + i * 84));
  g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(70, 570, 10, 0, 7); g.fill();
});
const kitchenTex = () => ctex("kitchen", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#ffd9a0"); gr.addColorStop(1, "#c9864a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#9aa3a8"; g.fillRect(0, 300, 256, 26);
  for (let k = 0; k < 4; k++) { g.fillStyle = "#6a7378"; g.beginPath(); g.ellipse(30 + k * 64, 200 + r() * 30, 26, 30, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.4)"; for (let k = 0; k < 20; k++) g.fillRect(r() * 256, r() * 290, 3, 30);
});
/** the lab's control room seen through its window: dark room, glowing monitors, a desk */
const ctrlTex = () => ctex("ctrlRoom", 1024, 640, (g, r) => {
  g.fillStyle = "#121a24"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#2a3440"; g.fillRect(0, 430, 1024, 40);
  for (let k = 0; k < 3; k++) {
    const x = 90 + k * 300; g.fillStyle = "#0a0f14"; g.fillRect(x, 210, 240, 160);
    g.fillStyle = "#0f2a1f"; g.fillRect(x + 10, 220, 220, 140);
    g.strokeStyle = k === 1 ? "#ffd36a" : "#5ef0a0"; g.lineWidth = 3;
    for (let ch = 0; ch < 4; ch++) { g.beginPath(); for (let i = 0; i <= 44; i++) g.lineTo(x + 14 + i * 5, 245 + ch * 32 + Math.sin(i * (0.8 + ch * 0.3) + r()) * 8); g.stroke(); }
  }
  g.fillStyle = "rgba(255,255,255,0.08)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, 0); g.lineTo(120, 640); g.lineTo(0, 640); g.fill();
});
/** shutter-slat light: soft bars (additive) */
const slatsTex = () => ctex("slats", 256, 512, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 512);
  for (let y = 20; y < 500; y += 44) { const gr = g.createLinearGradient(0, y, 0, y + 26); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(16, y, 224, 26); }
  const fade = g.createLinearGradient(0, 0, 256, 0); fade.addColorStop(0, "rgba(0,0,0,0.9)"); fade.addColorStop(0.15, "rgba(0,0,0,0)"); fade.addColorStop(0.85, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,0.9)");
  g.fillStyle = fade; g.fillRect(0, 0, 256, 512);
});
const softTex = () => ctex("softPool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const waterTex = () => ctex("pondWater", 1024, 1024, (g, r) => {
  g.fillStyle = "#3d4a6e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,200,140" : "140,160,220"},${0.15 + r() * 0.25})`; g.lineWidth = 2 + r() * 3; const x = r() * 1024, y = r() * 1024, l = 20 + r() * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); }
});
const padTex = () => ctex("lilypad", 256, 256, (g) => {
  g.fillStyle = "#4f8a3a"; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 120, 0.25, Math.PI * 2 - 0.05); g.closePath(); g.fill();
  g.strokeStyle = "rgba(30,60,20,0.6)"; g.lineWidth = 4; for (let k = 0; k < 9; k++) { const a = 0.4 + k * 0.65; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }
  g.strokeStyle = INKS; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 120, 0.25, Math.PI * 2 - 0.05); g.closePath(); g.stroke();
});

// ======================================================================================================
// the Roman street
// ======================================================================================================
const ROME_PAL: Pal[] = [
  { wall: "#d9a35a", shutter: "#3b6a4a", open: 0.5 },   // giallo
  { wall: "#c9714a", shutter: "#335a42", open: 0.4 },   // terracotta
  { wall: "#e2b97a", shutter: "#4a3a2a", open: 0.6 },   // pale ochre
  { wall: "#b8543c", shutter: "#3b6a4a", open: 0.3 },   // Roman red
  { wall: "#e8c98e", shutter: "#355a44", open: 0.5 },   // sand
  { wall: "#cf8a4f", shutter: "#3b6a4a", open: 0.45 },  // burnt orange
];
/** one palazzo: textured box (front at local +z), a deep cornice, string courses, eaves with tiles, balconies */
const palazzo = (b: Batch, x: number, zf: number, dir: 1 | -1, w: number, floors: number, pi: number, shop: "none" | "gelato" | "shutters") => {
  const p = ROME_PAL[pi % ROME_PAL.length], h = 4.2 + floors * 3.3, d = 12, yaw = dir > 0 ? 0 : Math.PI;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, zf - dir * d / 2);
  const front = tex(`pz_${pi}_${w}_${floors}_${shop}`, palazzoTex(`pz_${pi}_${w}_${floors}_${shop}`, w, floors, p, shop));
  const plain = col("pzWall" + p.wall, p.wall);
  const hw = w / 2, hd = d / 2;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), plain, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), plain, m);
  const trav = col("travertine", "#eadfc6"), at = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) =>
    b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat, m);
  // the cornice (stepped) and the eaves: rafters + tile roof edge
  at(-hw - 0.05, h - 0.5, hd - 0.05, hw + 0.05, h - 0.25, hd + 0.25, trav);
  at(-hw - 0.1, h - 0.25, hd - 0.05, hw + 0.1, h - 0.05, hd + 0.5, trav);
  at(-hw - 0.15, h - 0.05, hd - 0.1, hw + 0.15, h + 0.06, hd + 0.75, col("eaveWood", "#6a4a32"));
  for (let k = -hw; k <= hw; k += 0.55) at(k - 0.05, h - 0.13, hd + 0.5, k + 0.05, h - 0.05, hd + 0.75, col("rafter", "#4a3222"));
  const roof = lam("pzRoof", () => ({ map: roofHD("#c9775a"), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - 0.15, h + 0.06, hd + 0.75), V(hw + 0.15, h + 0.06, hd + 0.75), V(hw + 0.15, h + 1.5, 0), V(-hw - 0.15, h + 1.5, 0), w / 3, 2), roof, m);
  // string courses + window sills / pediments (real relief for the ink)
  const nBay = Math.max(2, Math.floor(w / 2.6));
  at(-hw, 4.1, hd, hw, 4.3, hd + 0.12, trav);
  for (let fl = 0; fl < floors; fl++) {
    const yb = 4.2 + fl * 3.3 + 0.95;
    for (let i = 0; i < nBay; i++) {
      const cx = -hw + ((i + 0.5) / nBay) * w;
      at(cx - 0.68, yb - 0.18, hd, cx + 0.68, yb - 0.06, hd + 0.16, trav);
      at(cx - 0.72, yb + 1.95, hd, cx + 0.72, yb + 2.07, hd + 0.13, trav);
      // balconies with geraniums on some first and second floor windows
      if (fl < 2 && (i + pi + fl) % 3 === 0) {
        at(cx - 0.75, yb - 0.28, hd, cx + 0.75, yb - 0.16, hd + 0.55, trav);
        const iron = col("balIron", "#26272b");
        at(cx - 0.75, yb + 0.72, hd + 0.5, cx + 0.75, yb + 0.76, hd + 0.55, iron);
        for (let k = -0.7; k <= 0.71; k += 0.14) at(cx + k - 0.012, yb - 0.16, hd + 0.51, cx + k + 0.012, yb + 0.72, hd + 0.54, iron);
        for (const s of [-1, 1]) at(cx + s * 0.75 - 0.02, yb - 0.16, hd, cx + s * 0.75 + 0.02, yb + 0.76, hd + 0.55, iron);
        for (let k = 0; k < 3; k++) {
          const px = cx - 0.5 + k * 0.5;
          at(px - 0.16, yb - 0.16, hd + 0.3, px + 0.16, yb + 0.06, hd + 0.48, col("planter", "#b8622a"));
          b.add(new THREE.SphereGeometry(0.17, 10, 8), col("leafGer", "#3f7a3a"), m.clone().multiply(MS(px, yb + 0.16, hd + 0.39, 1, 0.75, 0.8)));
          for (let q = 0; q < 4; q++) b.add(new THREE.SphereGeometry(0.055, 8, 6), col("geranium", "#e2343c"), m.clone().multiply(M4(px - 0.1 + (q % 2) * 0.2, yb + 0.26 + (q > 1 ? 0.05 : 0), hd + 0.36 + (q % 3) * 0.05)));
        }
      }
    }
  }
  // wall lanterns on iron arms beside the portone
  const door = -hw + ((Math.floor(nBay / 2) + 0.5) / nBay) * w;
  for (const s of [-1, 1]) if ((pi + (s > 0 ? 1 : 0)) % 2 === 0) {
    const lx = door + s * 1.4;
    at(lx - 0.02, 4.55, hd, lx + 0.02, 4.6, hd + 0.55, col("balIron", "#26272b"));
    at(lx - 0.12, 4.25, hd + 0.43, lx + 0.12, 4.55, hd + 0.67, col("lanternGlass", "#f4e6b8"));
    at(lx - 0.15, 4.55, hd + 0.4, lx + 0.15, 4.62, hd + 0.7, col("balIron", "#26272b"));
  }
  return { nBay, door };
};
export type Street = { lanterns: THREE.Object3D };
export const buildRome = (root: THREE.Object3D, kit: Kit): Street => {
  const b = new Batch();
  const sett = lam("sampietrini", () => ({ map: rep(sampietrini(), 1, 1) }));
  b.add(quad(V(RS.x0 - 20, D0, RS.zS), V(RS.x1 + 20, D0, RS.zS), V(RS.x1 + 20, D0, RS.zN), V(RS.x0 - 20, D0, RS.zN), (RS.x1 - RS.x0 + 40) / 2.2, (RS.zS - RS.zN) / 2.2), sett);
  // travertine kerb lines + gutters
  for (const z of [RS.zN + 0.9, RS.zS - 0.9]) box(b, col("kerb", "#d9cfb8"), RS.x0 - 20, D0, z - 0.12, RS.x1 + 20, D0 + 0.03, z + 0.12);
  // the palazzi: north row (fronts at zN facing +z), south row (fronts at zS facing -z)
  const rowN: [number, number, number, "none" | "gelato" | "shutters"][] = [[-26, 11, 4, "shutters"], [-15, 10, 5, "none"], [-5, 10, 4, "shutters"], [GELATERIA.x, 10, 5, "gelato"], [15.5, 11, 4, "shutters"], [26.5, 11, 5, "none"]];
  rowN.forEach(([x, w, fl, shop], i) => palazzo(b, x, RS.zN, 1, w - 0.04, fl, i, shop));
  const rowS: [number, number, number][] = [[-25, 11, 5], [-14.5, 10, 4], [-4.5, 10, 5], [5.5, 10, 4], [15.5, 10, 5], [26, 12, 4]];
  rowS.forEach(([x, w, fl], i) => palazzo(b, x, RS.zS, -1, w - 0.04, fl, i + 3, "shutters"));
  // the far ends: a church front and more facades closing the street (no gaps to an empty horizon)
  palazzo(b, RS.x1 + 8, 0, 1, 14, 6, 2, "none"); palazzo(b, RS.x0 - 8, 0, 1, 14, 6, 4, "none");
  // ---- the gelateria: a recessed window, striped awning, sign ----
  const gx = GELATERIA.x, fz = RS.zN;
  const gw = GELATERIA.w;
  b.add(quad(V(gx - gw / 2, D0 + 0.2, fz + 0.02), V(gx + gw / 2, D0 + 0.2, fz + 0.02), V(gx + gw / 2, D0 + 2.6, fz + 0.02), V(gx - gw / 2, D0 + 2.6, fz + 0.02)), lam("gelatoWin", () => ({ map: gelatoTex(), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.25 })));
  box(b, col("shopFrame", "#2f4a3a"), gx - gw / 2 - 0.12, D0, fz, gx + gw / 2 + 0.12, D0 + 0.25, fz + 0.12);
  for (const s of [-1, 0, 1]) box(b, col("shopFrame", "#2f4a3a"), gx + s * gw / 2 - 0.06, D0, fz, gx + s * gw / 2 + 0.06, D0 + 2.75, fz + 0.12);
  box(b, col("shopFrame", "#2f4a3a"), gx - gw / 2 - 0.12, D0 + 2.6, fz, gx + gw / 2 + 0.12, D0 + 3.3, fz + 0.12);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(gw, 0.55), unlit(signTex("gelSign", "Gelateria", "#2f4a3a", "#f3e3b0"), 1.0));
  sg.position.set(gx, D0 + 2.95, fz + 0.13); root.add(sg);
  b.add(quad(V(gx - gw / 2 - 0.1, D0 + 3.45, fz + 0.12), V(gx + gw / 2 + 0.1, D0 + 3.45, fz + 0.12), V(gx + gw / 2 + 0.1, D0 + 3.0, fz + 1.25), V(gx - gw / 2 - 0.1, D0 + 3.0, fz + 1.25)), lam("awnGelato", () => ({ map: awningTex("#f4efe2", "#d8506a"), side: THREE.DoubleSide })));
  // ---- the nasone: cast-iron column, the curved "nose" spout, the grate ----
  const [nx, , nz] = NASONE, iron = col("nasoneIron", "#3d4446");
  b.add(CYL(0.17, 0.2, 1.05, 18), iron, M4(nx, D0 + 0.525, nz));
  b.add(CYL(0.2, 0.2, 0.08, 18), iron, M4(nx, D0 + 1.09, nz));
  b.add(new THREE.TorusGeometry(0.12, 0.03, 8, 16, Math.PI * 0.9).rotateY(Math.PI / 2), iron, M4(nx, D0 + 0.82, nz + 0.12));
  box(b, col("grate", "#2a2c2e"), nx - 0.28, D0, nz + 0.12, nx + 0.28, D0 + 0.02, nz + 0.62);
  box(b, col("travertine", "#eadfc6"), nx - 0.32, D0, nz - 0.25, nx + 0.32, D0 + 0.06, nz + 0.12);
  const stream = new THREE.Mesh(CYL(0.012, 0.012, 0.7, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.88, 1.0), fog: false }));
  stream.position.set(nx, D0 + 0.42, nz + 0.38); stream.layers.set(NOINK); root.add(stream);
  // ---- the SPQR manhole cover ----
  const mh = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40).rotateX(-Math.PI / 2), lam("spqr", () => ({ map: spqrTex() })));
  mh.position.set(SPQR[0], D0 + 0.006, SPQR[2]); mh.receiveShadow = true; root.add(mh);
  // ---- laundry strung across the street ----
  const lineM = col("laundryLine", "#3a3a3a"), cloths = ["#f4f1ea", "#7fb3d9", "#f3c6cf", "#f4f1ea", "#e8c45a", "#a8d0a0"];
  for (const [x, y] of [[-7.5, D0 + 9.9], [2.2, D0 + 13.2], [11.8, D0 + 9.9]] as const) {
    b.add(CYL(0.008, 0.008, RS.zS - RS.zN, 6).rotateX(Math.PI / 2), lineM, M4(x, y, 0));
    for (let k = 0; k < 7; k++) {
      const z = RS.zN + 0.8 + k * 0.85, w = 0.32 + (k % 3) * 0.12, hh = 0.42 + (k % 2) * 0.22;
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.03, hh).rotateY(0).translate(0, -hh / 2, 0), col("cloth" + k, cloths[(k + Math.round(x)) % cloths.length]));
      c.geometry = new THREE.BoxGeometry(0.02, hh, w).translate(0, -hh / 2, 0);
      c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; root.add(c);
    }
  }
  // ---- a few planters and a café table outside the bar opposite ----
  for (const [x, z] of [[-9.5, RS.zN + 0.5], [1.8, RS.zS - 0.5], [18.5, RS.zN + 0.5]] as const) {
    box(b, col("planterBig", "#a8562a"), x - 0.3, D0, z - 0.3, x + 0.3, D0 + 0.55, z + 0.3);
    prop(b, kit, "plant_bushDetailed", x, D0 + 0.5, z, 0.8, x);
  }
  b.build(root);
  const lanterns = new THREE.Group(); root.add(lanterns);
  return { lanterns };
};

/** a parked / ridden scooter in the house ink (2D, drawn into a character card by cast.ts) */
export { gelatoTex };

// ======================================================================================================
// the bar
// ======================================================================================================
export type BarSet = { steam: THREE.Object3D };
export const buildBar = (root: THREE.Object3D): BarSet => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = BAR;
  b.add(quad(V(x0 - 1, D0, z1 + 2), V(x1 + 1, D0, z1 + 2), V(x1 + 1, D0, z0), V(x0 - 1, D0, z0), 4, 4), lam("barFloor", () => ({ map: rep(checkerTex(), 1, 1) })));
  const plaster = col("barPlaster", "#efe4cc"), panel = lam("barPanel", () => ({ color: "#5a3420" }));
  const wall = (ax: number, az: number, cx: number, cz: number) => {
    walls.add(quad(V(ax, D0 + 1.2, az), V(cx, D0 + 1.2, cz), V(cx, D0 + h, cz), V(ax, D0 + h, az)), plaster);
    walls.add(quad(V(ax, D0, az), V(cx, D0, cz), V(cx, D0 + 1.2, cz), V(ax, D0 + 1.2, az)), panel);
  };
  wall(x0, z1 + 2, x0, z0); wall(x0, z0, x1, z0);
  // east wall with the shop window onto the street
  walls.add(quad(V(x1, D0, z0), V(x1, D0, z1 + 2), V(x1, D0 + 0.9, z1 + 2), V(x1, D0 + 0.9, z0)), panel);
  walls.add(quad(V(x1, D0 + 2.9, z0), V(x1, D0 + 2.9, z1 + 2), V(x1, D0 + h, z1 + 2), V(x1, D0 + h, z0)), plaster);
  walls.add(quad(V(x1, D0 + 0.9, z0), V(x1, D0 + 0.9, -0.9), V(x1, D0 + 2.9, -0.9), V(x1, D0 + 2.9, z0)), plaster);
  walls.add(quad(V(x1, D0 + 0.9, 2.3), V(x1, D0 + 0.9, z1 + 2), V(x1, D0 + 2.9, z1 + 2), V(x1, D0 + 2.9, 2.3)), plaster);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), col("barCeil", "#f3ead8"));
  walls.build(root, false);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), unlit(viewTex("day"), 1.15));
  view.position.set(x1 + 0.4, D0 + 1.9, 0.7); view.rotation.y = -Math.PI / 2; view.layers.set(NOINK); root.add(view);
  const brass = col("brass", "#c9a24a"), wood = col("barWood", "#6a3a22");
  for (const z of [-0.9, 0.7, 2.3]) box(b, wood, x1 - 0.08, D0 + 0.9, z - 0.05, x1, D0 + 2.9, z + 0.05);
  box(b, wood, x1 - 0.08, D0 + 0.85, -0.95, x1, D0 + 0.95, 2.35); box(b, wood, x1 - 0.08, D0 + 2.85, -0.95, x1, D0 + 2.95, 2.35);
  // cornice + a brass rail at the dado
  box(b, col("barCornice", "#e3d2ae"), x0, D0 + h - 0.18, z0, x1, D0 + h, z0 + 0.14);
  box(b, brass, x0, D0 + 1.18, z0, x1, D0 + 1.24, z0 + 0.05);
  // ---- the back bar: mirror + bottle shelves, the "BAR" frieze, a low back counter with the grinder ----
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.55), lam("backbar", () => ({ map: backbarTex() })));
  bb.position.set(200.0, D0 + 2.0, z0 + 0.02); bb.receiveShadow = true; root.add(bb);
  box(b, wood, 197.25, D0 + 1.18, z0, 202.75, D0 + 1.24, z0 + 0.06); box(b, wood, 197.25, D0 + 2.76, z0, 202.75, D0 + 2.82, z0 + 0.08);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.42), unlit(signTex("barFrieze", "Caffè · Bar", "#1f3a2e", "#e8c45a", 1024, 180), 1.05));
  fr.position.set(200.0, D0 + 3.1, z0 + 0.03); root.add(fr);
  box(b, wood, 197.3, D0, z0, 202.8, D0 + 0.95, z0 + 0.42);
  box(b, lam("barMarbleB", () => ({ map: marbleTex("marbleW", "#f2eee6", "#9a948a") })), 197.25, D0 + 0.95, z0, 202.85, D0 + 1.0, z0 + 0.46);
  box(b, col("grinder", "#2a2a2e"), 199.0, D0 + 1.0, z0 + 0.1, 199.22, D0 + 1.32, z0 + 0.32);
  b.add(CYL(0.09, 0.05, 0.22, 14), col("hopper", "#7a5a3a"), M4(199.11, D0 + 1.43, z0 + 0.21));
  // ---- the counter: wood front with panels, marble top, brass foot rail ----
  const { x0: cx0, x1: cx1, zb, zf, top } = COUNTER;
  box(b, wood, cx0, D0, zb, cx1, top - 0.05, zf);
  for (let x = cx0 + 0.1; x < cx1 - 0.3; x += 0.7) box(b, col("barPanelIn", "#7a4a2c"), x, D0 + 0.25, zf, x + 0.58, top - 0.25, zf + 0.025);
  box(b, lam("barMarble", () => ({ map: marbleTex("marbleW", "#f2eee6", "#9a948a") })), cx0 - 0.05, top - 0.05, zb - 0.02, cx1 + 0.05, top, zf + 0.06);
  b.add(CYL(0.025, 0.025, cx1 - cx0, 10).rotateZ(Math.PI / 2), brass, M4((cx0 + cx1) / 2, D0 + 0.18, zf + 0.16));
  for (let x = cx0 + 0.3; x < cx1; x += 1.4) b.add(CYL(0.015, 0.015, 0.16, 8).rotateX(Math.PI / 2), brass, M4(x, D0 + 0.18, zf + 0.08));
  // ---- the lever machine: chrome body, two groups with levers, the cup tray on top with cups ----
  const [mx, my, mz] = MACHINE, chrome = lam("chrome", () => ({ color: "#d8dde2", emissive: new THREE.Color("#30343a") }));
  box(b, chrome, mx - 0.42, my, mz - 0.2, mx + 0.42, my + 0.48, mz + 0.22);
  box(b, col("machineRed", "#b8322a"), mx - 0.43, my + 0.12, mz - 0.21, mx + 0.43, my + 0.2, mz + 0.23);
  b.add(CYL(0.2, 0.2, 0.84, 24).rotateZ(Math.PI / 2), chrome, M4(mx, my + 0.48, mz));
  box(b, chrome, mx - 0.44, my + 0.62, mz - 0.22, mx + 0.44, my + 0.66, mz + 0.24);
  for (const s of [-1, 1]) {
    const gx = mx + s * 0.2;
    b.add(CYL(0.05, 0.06, 0.12, 14), chrome, M4(gx, my + 0.12, mz - 0.27));
    b.add(CYL(0.018, 0.018, 0.34, 8), col("lever", "#2a2a2e"), new THREE.Matrix4().makeRotationX(-0.35).setPosition(gx, my + 0.42, mz - 0.33));
    b.add(new THREE.SphereGeometry(0.04, 10, 8), col("leverKnob", "#2a2a2e"), M4(gx, my + 0.58, mz - 0.39));
  }
  const cup = col("cupWhite", "#fbfaf4");
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) b.add(CYL(0.035, 0.028, 0.055, 12), cup, M4(mx - 0.3 + i * 0.12, my + 0.69 + j * 0.055, mz - 0.05 + (i % 2) * 0.1));
  // ---- the cornetti case, sugar, a glass of water, saucers ----
  box(b, col("caseFrame", "#c9a24a"), 197.55, top, zb + 0.05, 198.75, top + 0.04, zf - 0.02);
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.38), lam("cornetti", () => ({ map: cornettiTex(), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.15 })));
  cw.position.set(198.15, top + 0.23, zf - 0.03); root.add(cw);
  box(b, col("caseFrame", "#c9a24a"), 197.55, top + 0.42, zb + 0.05, 198.75, top + 0.45, zf - 0.02);
  for (const x of [197.56, 198.72]) box(b, col("caseFrame", "#c9a24a"), x, top, zb + 0.05, x + 0.03, top + 0.45, zf - 0.02);
  b.add(CYL(0.035, 0.035, 0.13, 12), col("glassSugar", "#e8eef2"), M4(199.4, top + 0.065, -1.75));
  b.add(CYL(0.022, 0.022, 0.05, 8), col("chrome", "#c9ccd2"), M4(199.4, top + 0.155, -1.75));
  b.add(CYL(0.032, 0.028, 0.09, 12), col("waterGlass", "#cfe6f2"), M4(200.6, top + 0.045, -1.72));
  b.add(CYL(0.06, 0.05, 0.012, 16), cup, M4(200.4, top + 0.006, -1.72));
  // ---- the cassa by the door ----
  box(b, wood, 196.3, D0, 1.4, 197.5, D0 + 1.05, 2.2);
  box(b, col("cassaTop", "#2a2a2e"), 196.6, D0 + 1.05, 1.6, 197.2, D0 + 1.3, 2.0);
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.26), unlit(signTex("cassaSign", "Cassa", "#f4efe2", "#1f3a2e", 512, 160), 1.0));
  cs.position.set(196.9, D0 + 1.65, 1.38); root.add(cs);
  // ---- the marble tables at the back, bentwood chairs ----
  const marble = lam("barMarble", () => ({ map: marbleTex("marbleW", "#f2eee6", "#9a948a") })), ironT = col("tableIron", "#2a2a2e"), bent = col("bentwood", "#4a2a18");
  for (const [tx, tz] of BAR_TABLES) {
    b.add(CYL(0.34, 0.34, 0.03, 28), marble, M4(tx, D0 + 0.74, tz));
    b.add(CYL(0.025, 0.04, 0.72, 10), ironT, M4(tx, D0 + 0.37, tz));
    b.add(CYL(0.2, 0.22, 0.03, 16), ironT, M4(tx, D0 + 0.015, tz));
    for (const s of [-1, 1]) {
      const sx = tx - 0.15, sz = tz + s * 0.52;
      b.add(CYL(0.19, 0.19, 0.04, 18), bent, M4(sx, D0 + 0.45, sz));
      for (const [lx, lz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) box(b, bent, sx + lx - 0.015, D0, sz + lz - 0.015, sx + lx + 0.015, D0 + 0.45, sz + lz + 0.015);
      b.add(new THREE.TorusGeometry(0.17, 0.02, 6, 18, Math.PI).rotateY(s < 0 ? 0 : Math.PI), bent, M4(sx, D0 + 0.78, sz + s * 0.17));
      for (const k of [-1, 1]) box(b, bent, sx + k * 0.16 - 0.015, D0 + 0.45, sz + s * 0.17 - 0.015, sx + k * 0.16 + 0.015, D0 + 0.8, sz + s * 0.17 + 0.015);
    }
  }
  // ---- the wall clock (the hands are an fx card from cast.ts) and the globe pendants ----
  b.add(CYL(0.24, 0.24, 0.05, 28).rotateX(Math.PI / 2), col("clockRim", "#2a2a2e"), M4(BAR_CLOCK[0], BAR_CLOCK[1], z0 + 0.03));
  for (const x of [198.2, 200.0, 201.8]) {
    b.add(CYL(0.006, 0.006, 0.9, 6), col("cord", "#2a2018"), M4(x, D0 + h - 0.45, -1.85));
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), glow("barGlobe", "#ffd79a", 1.6)); gl.position.set(x, D0 + h - 1.0, -1.85); gl.layers.set(NOINK); root.add(gl);
  }
  b.build(root);
  const steam = new THREE.Group(); root.add(steam);
  return { steam };
};

// ======================================================================================================
// the trattoria
// ======================================================================================================
export const buildTrattoria = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = TRAT;
  b.add(quad(V(x0 - 1, D0, z1 + 2), V(x1 + 1, D0, z1 + 2), V(x1 + 1, D0, z0), V(x0 - 1, D0, z0), 3, 3), lam("cotto", () => ({ map: rep(cottoTex(), 1, 1) })));
  const plaster = lam("tratPlaster", () => ({ map: rep(ctex("tratWall", 512, 512, (g, r) => { g.fillStyle = "#e9c88a"; g.fillRect(0, 0, 512, 512); blotch(g, r, 512, 512, 40, 0.1); }), 1, 1) }));
  const wains = col("tratWains", "#5a3420");
  const wall = (ax: number, az: number, cx: number, cz: number) => {
    walls.add(quad(V(ax, D0 + 1.1, az), V(cx, D0 + 1.1, cz), V(cx, D0 + h, cz), V(ax, D0 + h, az), 2, 1), plaster);
    walls.add(quad(V(ax, D0, az), V(cx, D0, cz), V(cx, D0 + 1.1, cz), V(ax, D0 + 1.1, az)), wains);
  };
  wall(x0, z1 + 2, x0, z0); wall(x1, z0, x1, z1 + 2);
  // back wall around the kitchen door (x 101.4 .. 102.4)
  const KX0 = 101.4, KX1 = 102.4;
  wall(x0, z0, KX0, z0); wall(KX1, z0, x1, z0);
  walls.add(quad(V(KX0, D0 + 2.3, z0), V(KX1, D0 + 2.3, z0), V(KX1, D0 + h, z0), V(KX0, D0 + h, z0)), plaster);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), col("tratCeil", "#efe2c8"));
  walls.build(root, false);
  const kit = new THREE.Mesh(new THREE.PlaneGeometry(KX1 - KX0, 2.3), unlit(kitchenTex(), 1.0));
  kit.position.set((KX0 + KX1) / 2, D0 + 1.15, z0 - 0.6); kit.layers.set(NOINK); root.add(kit);
  for (const x of [KX0 - 0.06, KX1]) box(b, col("tratWood", "#4a2a18"), x, D0, z0 - 0.04, x + 0.06, D0 + 2.36, z0 + 0.06);
  box(b, col("tratWood", "#4a2a18"), KX0 - 0.06, D0 + 2.3, z0 - 0.04, KX1 + 0.06, D0 + 2.36, z0 + 0.06);
  // beams across the ceiling
  for (let x = x0 + 0.8; x < x1; x += 1.6) box(b, col("tratBeam", "#4a2a18"), x - 0.1, D0 + h - 0.22, z0, x + 0.1, D0 + h, z1 + 2);
  // the chalkboard, framed photos, a shelf of fiaschi
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), lam("chalk", () => ({ map: chalkTex() })));
  cb.position.set(99.0, D0 + 1.95, z0 + 0.03); cb.receiveShadow = true; root.add(cb);
  for (const [x, y, w] of [[97.2, D0 + 2.1, 0.5], [97.9, D0 + 1.7, 0.36], [102.9, D0 + 2.0, 0.55]] as const) {
    box(b, col("frameDark", "#2a1a10"), x - w / 2, y - w * 0.4, z0, x + w / 2, y + w * 0.4, z0 + 0.03);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, w * 0.8 - 0.08), lam("photo" + x, () => ({ map: ctex("photo" + x, 128, 100, (g, r) => { g.fillStyle = "#d9c9a0"; g.fillRect(0, 0, 128, 100); g.fillStyle = "#6a5a40"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(25 + k * 40, 55 + r() * 10, 12, 22, 0, 0, 7); g.fill(); } }) })));
    ph.position.set(x, y, z0 + 0.035); root.add(ph);
  }
  box(b, col("tratWood", "#4a2a18"), 102.6, D0 + 2.65, z0, 103.8, D0 + 2.69, z0 + 0.25);
  for (let k = 0; k < 4; k++) {
    const fx = 102.75 + k * 0.3;
    b.add(new THREE.SphereGeometry(0.1, 14, 10), col("straw", "#d9b06a"), MS(fx, D0 + 2.8, z0 + 0.12, 1, 1.05, 1));
    b.add(CYL(0.022, 0.03, 0.14, 8), col("fiascoGlass", "#3f6a3a"), M4(fx, D0 + 2.96, z0 + 0.12));
  }
  // the tables with checked cloths, carafes, bread baskets, chairs
  const cloth = lam("checkCloth", () => ({ map: checkClothTex() }));
  const tables: [number, number][] = [TT, [97.6, -1.7], [102.6, -0.6], [97.8, 1.0]];
  tables.forEach(([x, z], i) => {
    box(b, cloth, x - 0.5, D0 + 0.5, z - 0.5, x + 0.5, D0 + 0.76, z + 0.5);
    box(b, col("tratWood", "#4a2a18"), x - 0.45, D0, z - 0.45, x + 0.45, D0 + 0.5, z + 0.45);
    b.add(CYL(0.05, 0.065, 0.2, 12), col("carafe", "#8a1e2a"), M4(x + 0.25, D0 + 0.86, z - 0.2));
    b.add(CYL(0.09, 0.07, 0.07, 14), col("basket", "#c99a5a"), M4(x - 0.25, D0 + 0.795, z - 0.25));
    for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.04, 8, 6), col("bread", "#e0b06a"), M4(x - 0.27 + k * 0.03, D0 + 0.84, z - 0.25));
    if (i !== 0) b.add(CYL(0.12, 0.1, 0.02, 18), col("plate", "#fbfaf4"), M4(x, D0 + 0.77, z + 0.15));
    for (const s of [-1, 1]) {
      const cz = z + s * 0.68;
      box(b, col("chairT", "#6a3a22"), x - 0.2, D0 + 0.44, cz - 0.2, x + 0.2, D0 + 0.48, cz + 0.2);
      box(b, col("chairT", "#6a3a22"), x - 0.2, D0 + 0.48, cz + s * 0.18 - 0.02, x + 0.2, D0 + 1.0, cz + s * 0.18 + 0.02);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) box(b, col("chairT", "#6a3a22"), x + lx - 0.02, D0, cz + lz - 0.02, x + lx + 0.02, D0 + 0.44, cz + lz + 0.02);
    }
  });
  for (const x of [98.2, 100.8]) {
    b.add(CYL(0.006, 0.006, 0.8, 6), col("cord", "#2a2018"), M4(x, D0 + h - 0.4, -0.9));
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 18, 1, true), glow("tratLamp", "#ffcf86", 1.3)); sh.position.set(x, D0 + h - 0.9, -0.9); sh.layers.set(NOINK); root.add(sh);
  }
  b.build(root);
};

// ======================================================================================================
// the hotel room (Rome; Florence = the same plan shifted by dx, other paper, the window on the north wall)
// ======================================================================================================
export type Hotel = { lamp: THREE.Mesh; lampOn: THREE.MeshLambertMaterial; lampOff: THREE.MeshLambertMaterial; slats: THREE.Mesh[]; slatMat: THREE.MeshBasicMaterial;
  sweep: THREE.Mesh; pool: THREE.Mesh; view: THREE.MeshBasicMaterial; door: THREE.Object3D; radiator: THREE.Object3D };
export const buildHotel = (root: THREE.Object3D, flo = false): Hotel => {
  const dx = flo ? 400 : 0, b = new Batch(), walls = new Batch();
  const x0 = HOTEL.x0 + dx, x1 = HOTEL.x1 + dx, { z0, z1, h } = HOTEL;
  b.add(quad(V(x0 - 1, D0, z1 + 2), V(x1 + 1, D0, z1 + 2), V(x1 + 1, D0, z0), V(x0 - 1, D0, z0), 2, 2), lam("terrazzo" + flo, () => ({ map: rep(terrazzoTex("terr" + flo, flo ? "#d9c7a8" : "#e6dccb"), 1, 1) })));
  const paper = lam("damask" + flo, () => ({ map: rep(flo ? damaskTex("damF", "#7a2e2a", "#9a4a34") : damaskTex("damR", "#7f9a86", "#93ad97"), 1, 1) }));
  const dado = col("hotelDado" + flo, flo ? "#e9dcc0" : "#efe6d2");
  const wall = (a: THREE.Vector3, c: THREE.Vector3, len: number, y0 = 0, y1 = h) => {
    walls.add(quad(V(a.x, D0 + Math.max(y0, 0.95), a.z), V(c.x, D0 + Math.max(y0, 0.95), c.z), V(c.x, D0 + y1, c.z), V(a.x, D0 + y1, a.z), len / 1.3, (y1 - Math.max(y0, 0.95)) / 1.3), paper);
    if (y0 < 0.95) walls.add(quad(V(a.x, D0 + y0, a.z), V(c.x, D0 + y0, c.z), V(c.x, D0 + 0.95, c.z), V(a.x, D0 + 0.95, a.z)), dado);
  };
  const DX0 = HDOOR.x0 + dx, DX1 = HDOOR.x1 + dx;
  // north wall: around the door (left) and, in Florence, the window (right, x 301.7 .. 302.4)
  const FW0 = 301.75 + dx, FW1 = 302.45 + dx;
  wall(V(x0, 0, z0), V(DX0, 0, z0), DX0 - x0);
  wall(V(DX0, 0, z0), V(DX1, 0, z0), DX1 - DX0, HDOOR.h, h);
  if (flo) { wall(V(DX1, 0, z0), V(FW0, 0, z0), FW0 - DX1); wall(V(FW0, 0, z0), V(FW1, 0, z0), FW1 - FW0, 0, 0.75); wall(V(FW0, 0, z0), V(FW1, 0, z0), FW1 - FW0, 3.0, h); wall(V(FW1, 0, z0), V(x1, 0, z0), x1 - FW1); }
  else wall(V(DX1, 0, z0), V(x1, 0, z0), x1 - DX1);
  wall(V(x0, 0, z1 + 2), V(x0, 0, z0), z1 + 2 - z0);
  // east wall around the tall window (Rome) or plain (Florence)
  if (!flo) {
    wall(V(x1, 0, z0), V(x1, 0, HWIN.z0), HWIN.z0 - z0);
    wall(V(x1, 0, HWIN.z0), V(x1, 0, HWIN.z1), HWIN.z1 - HWIN.z0, 0, 0.75);
    wall(V(x1, 0, HWIN.z0), V(x1, 0, HWIN.z1), HWIN.z1 - HWIN.z0, 3.0, h);
    wall(V(x1, 0, HWIN.z1), V(x1, 0, z1 + 2), z1 + 2 - HWIN.z1);
  } else wall(V(x1, 0, z0), V(x1, 0, z1 + 2), z1 + 2 - z0);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), col("hotelCeil", "#f2ead8"));
  walls.build(root, false);
  const trim = col("hotelTrim", "#f4ecd8"), wood = col("hotelWood" + flo, flo ? "#5a3420" : "#6e4428");
  // crown moulding, skirting, dado rail
  for (const [ax, az, cx, cz] of [[x0, z0 + 0.04, x1, z0 + 0.04], [x0 + 0.04, z0, x0 + 0.04, z1 + 2], [x1 - 0.04, z0, x1 - 0.04, z1 + 2]] as const) {
    const lo = V(Math.min(ax, cx) - 0.05, 0, Math.min(az, cz) - 0.05), hi = V(Math.max(ax, cx) + 0.05, 0, Math.max(az, cz) + 0.05);
    box(b, trim, lo.x, D0 + h - 0.16, lo.z, hi.x, D0 + h, hi.z);
    box(b, trim, lo.x, D0 + 0.92, lo.z, hi.x, D0 + 0.98, hi.z);
    box(b, wood, lo.x, D0, lo.z, hi.x, D0 + 0.12, hi.z);
  }
  // ---- the door (a real opening onto a dim corridor); Rome: shut, Florence: open ----
  const corridor = lam("corridor", () => ({ color: "#3a2e2a" }));
  b.add(quad(V(DX0 - 0.5, D0, z0 - 1.6), V(DX1 + 0.5, D0, z0 - 1.6), V(DX1 + 0.5, D0 + HDOOR.h, z0 - 1.6), V(DX0 - 0.5, D0 + HDOOR.h, z0 - 1.6)), corridor);
  box(b, col("corridorFloor", "#5a3a2a"), DX0 - 0.5, D0 - 0.01, z0 - 1.6, DX1 + 0.5, D0, z0);
  for (const s of [0, 1]) box(b, corridor, s ? DX1 : DX0 - 0.5, D0, z0 - 1.6, s ? DX1 + 0.5 : DX0, D0 + HDOOR.h, z0);
  box(b, corridor, DX0 - 0.5, D0 + HDOOR.h, z0 - 1.6, DX1 + 0.5, D0 + HDOOR.h + 0.05, z0);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), glow("corrLamp", "#ffcf86", flo ? 1.2 : 0.6)); cl.position.set((DX0 + DX1) / 2, D0 + HDOOR.h - 0.1, z0 - 1.0); cl.rotation.x = Math.PI / 2; cl.layers.set(NOINK); root.add(cl);
  for (const x of [DX0 - 0.08, DX1]) box(b, trim, x, D0, z0, x + 0.08, D0 + HDOOR.h + 0.08, z0 + 0.06);
  box(b, trim, DX0 - 0.08, D0 + HDOOR.h, z0, DX1 + 0.08, D0 + HDOOR.h + 0.12, z0 + 0.06);
  const door = new THREE.Group();
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(DX1 - DX0, HDOOR.h, 0.05).translate((DX1 - DX0) / 2, HDOOR.h / 2, 0), wood);
  door.add(leaf);
  for (const [py, ph] of [[0.35, 0.8], [1.35, 0.85]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(DX1 - DX0 - 0.24, ph, 0.02), col("doorPanel", flo ? "#6a4028" : "#7e5232")); p.position.set((DX1 - DX0) / 2, py + ph / 2, 0.03); door.add(p); }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), col("brass", "#c9a24a")); knob.position.set(DX1 - DX0 - 0.1, 1.0, 0.06); door.add(knob);
  door.position.set(DX0, D0, z0 - 0.03); door.rotation.y = flo ? 1.45 : 0;
  door.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); root.add(door);
  // ---- the bed: wrought-iron head + foot, mattress, white sheets, a cream bedspread, two pillows, a throw ----
  const bx0 = HBED.x0 + dx, bx1 = HBED.x1 + dx, bxc = HBX + dx, { z0: bz0, z1: bz1, top } = HBED;
  const iron = col("bedIron", "#23222a"), sheet = col("sheet", "#f6f3ec");
  for (const [z, hh] of [[bz0 + 0.03, 1.3], [bz1 - 0.03, 0.85]] as const) {
    for (const x of [bx0 - 0.03, bx1 + 0.03]) { b.add(CYL(0.025, 0.025, hh, 10), iron, M4(x, D0 + hh / 2, z)); b.add(new THREE.SphereGeometry(0.045, 10, 8), col("brass", "#c9a24a"), M4(x, D0 + hh + 0.02, z)); }
    b.add(CYL(0.018, 0.018, bx1 - bx0 + 0.06, 8).rotateZ(Math.PI / 2), iron, M4(bxc, D0 + hh - 0.06, z));
    b.add(CYL(0.014, 0.014, bx1 - bx0 + 0.06, 8).rotateZ(Math.PI / 2), iron, M4(bxc, top + 0.1, z));
    for (let x = bx0 + 0.15; x < bx1 - 0.1; x += 0.2) b.add(CYL(0.01, 0.01, hh - 0.06 - (top + 0.1 - D0), 6), iron, M4(x, (top + 0.1 + D0 + hh - 0.06) / 2, z));
    if (hh > 1) for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.09, 0.012, 6, 18), iron, M4(bxc + s * 0.25, D0 + hh - 0.22, z));
  }
  box(b, col("bedBase", "#5a4038"), bx0, D0 + 0.18, bz0 + 0.05, bx1, D0 + 0.38, bz1 - 0.05);
  box(b, sheet, bx0 + 0.01, D0 + 0.38, bz0 + 0.05, bx1 - 0.01, top, bz1 - 0.06);
  const pil = new THREE.SphereGeometry(1, 24, 12);
  for (const s of [-1, 1]) b.add(pil, sheet, new THREE.Matrix4().compose(V(bxc + s * 0.38, top + 0.07, bz0 + 0.27), new THREE.Quaternion(), V(0.36, 0.1, 0.17)));
  const spread = lam("spread" + flo, () => ({ map: rep(ctex("spread" + flo, 512, 512, (g, r) => {
    g.fillStyle = flo ? "#e8dcc4" : "#efe6d2"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = flo ? "rgba(140,90,60,0.35)" : "rgba(120,110,90,0.3)"; g.lineWidth = 3;
    for (let k = -512; k < 1024; k += 48) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 512, 512); g.moveTo(k + 512, 0); g.lineTo(k, 512); g.stroke(); }
    blotch(g, r, 512, 512, 20, 0.05);
  }), 1.5, 2) }));
  box(b, spread, bx0 - 0.04, top - 0.14, -1.48, bx1 + 0.04, top + 0.06, bz1 - 0.03);
  b.add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), spread, new THREE.Matrix4().compose(V(bxc, top + 0.03, -0.85), new THREE.Quaternion(), V(0.42, 0.09, 0.62)));
  box(b, sheet, bx0 - 0.04, top - 0.02, -1.5, bx1 + 0.04, top + 0.08, -1.34);
  box(b, col("throw" + flo, flo ? "#3f5a7a" : "#b8543c"), bx0 - 0.05, top + 0.0, -0.55, bx1 + 0.05, top + 0.075, -0.2);
  // ---- the nightstand with lamp (on until "quiet hotel") ----
  const sx = HSTAND[0] + dx, sz = HSTAND[2];
  box(b, wood, sx - 0.24, D0, sz - 0.22, sx + 0.24, D0 + 0.55, sz + 0.22);
  box(b, lam("standTop", () => ({ map: marbleTex("marbleW", "#f2eee6", "#9a948a") })), sx - 0.26, D0 + 0.55, sz - 0.24, sx + 0.26, D0 + 0.59, sz + 0.24);
  box(b, col("drawerH", "#8a5a34"), sx - 0.19, D0 + 0.32, sz + 0.22, sx + 0.19, D0 + 0.48, sz + 0.24);
  b.add(CYL(0.04, 0.07, 0.26, 12), col("lampBaseH", "#c9a24a"), M4(sx + 0.1, D0 + 0.72, sz - 0.1));
  const lampOff = col("lampShadeOff", "#efe2c6") as THREE.MeshLambertMaterial;
  const lampOn = lam("lampShadeOn", () => ({ color: "#ffe9c0", emissive: new THREE.Color("#ffb860").multiplyScalar(1.8), side: THREE.DoubleSide })) as THREE.MeshLambertMaterial;
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.18, 18, 1, true), lampOff);
  lamp.position.set(sx + 0.1, D0 + 0.93, sz - 0.1); lamp.layers.set(NOINK); root.add(lamp);
  // ---- the column radiator with its pipes (Rome) ----
  const radiator = new THREE.Group();
  if (!flo) {
    const cream = col("radiator", "#e8e0cc");
    for (let x = RADIATOR.x0 + 0.04; x < RADIATOR.x1 - 0.02; x += 0.075) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 0.16), cream); c.position.set(x, D0 + 0.5, z0 + 0.14); radiator.add(c); }
    const pipeM = col("pipe", "#9a9080");
    const p1 = new THREE.Mesh(CYL(0.022, 0.022, h, 10), pipeM); p1.position.set(RADIATOR.x1 + 0.03, D0 + h / 2, z0 + 0.06); radiator.add(p1);
    const p2 = new THREE.Mesh(CYL(0.018, 0.018, RADIATOR.x1 - RADIATOR.x0, 10).rotateZ(Math.PI / 2), pipeM); p2.position.set((RADIATOR.x0 + RADIATOR.x1) / 2 + 0.03, D0 + 0.08, z0 + 0.14); radiator.add(p2);
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14), col("valveRed", "#a8322a")); valve.position.set(RADIATOR.x0 - 0.03, D0 + 0.24, z0 + 0.14); radiator.add(valve);
    radiator.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    root.add(radiator);
  }
  // ---- the tall window: frame, interior shutter leaves folded open, a sheer, the view; Florence: north window ----
  const view = unlit(viewTex(flo ? "florence" : "rome"), 1.0);
  const frame = col("winFrameH", "#f4ecd8"), shutter = col("winShutter" + flo, flo ? "#6a4a2a" : "#7a5434");
  if (!flo) {
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(HWIN.z1 - HWIN.z0 + 0.6, HWIN.y1 - HWIN.y0 + 0.6), view);
    vm.position.set(x1 + 0.35, (HWIN.y0 + HWIN.y1) / 2, (HWIN.z0 + HWIN.z1) / 2); vm.rotation.y = -Math.PI / 2; vm.layers.set(NOINK); root.add(vm);
    for (const z of [HWIN.z0 - 0.08, HWIN.z1]) box(b, frame, x1 - 0.06, HWIN.y0, z, x1 + 0.05, HWIN.y1 + 0.08, z + 0.08);
    box(b, frame, x1 - 0.06, HWIN.y1, HWIN.z0, x1 + 0.05, HWIN.y1 + 0.08, HWIN.z1);
    box(b, frame, x1 - 0.18, HWIN.y0 - 0.06, HWIN.z0 - 0.1, x1 + 0.05, HWIN.y0, HWIN.z1 + 0.1);
    box(b, frame, x1 - 0.04, HWIN.y0, (HWIN.z0 + HWIN.z1) / 2 - 0.025, x1, HWIN.y1, (HWIN.z0 + HWIN.z1) / 2 + 0.025);
    for (let y = HWIN.y0 + 0.55; y < HWIN.y1; y += 0.56) box(b, frame, x1 - 0.04, y - 0.02, HWIN.z0, x1, y + 0.02, HWIN.z1);
    // shutter leaves folded against the room wall at each side, slatted
    for (const s of [-1, 1]) {
      const zc = s < 0 ? HWIN.z0 - 0.35 : HWIN.z1 + 0.35;
      box(b, shutter, x1 - 0.06, HWIN.y0, zc - 0.29, x1 - 0.02, HWIN.y1, zc + 0.29);
      for (let y = HWIN.y0 + 0.1; y < HWIN.y1 - 0.05; y += 0.09) box(b, col("slat", "#5a3a22"), x1 - 0.08, y, zc - 0.25, x1 - 0.06, y + 0.025, zc + 0.25);
    }
    // a sheer curtain gathered at one side
    b.add(CYL(0.1, 0.16, HWIN.y1 - HWIN.y0 + 0.2, 12), lam("sheer", () => ({ color: "#f4f1ea" })), M4(x1 - 0.18, (HWIN.y0 + HWIN.y1) / 2 + 0.1, HWIN.z1 + 0.78));
    b.add(CYL(0.016, 0.016, 2.2, 8).rotateX(Math.PI / 2), col("brass", "#c9a24a"), M4(x1 - 0.14, HWIN.y1 + 0.25, (HWIN.z0 + HWIN.z1) / 2));
  } else {
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(FW1 - FW0 + 0.4, 2.65), view);
    vm.position.set((FW0 + FW1) / 2, D0 + 1.9, z0 - 0.35); vm.layers.set(NOINK); root.add(vm);
    for (const x of [FW0 - 0.08, FW1]) box(b, frame, x, D0 + 0.75, z0 - 0.05, x + 0.08, D0 + 3.08, z0 + 0.06);
    box(b, frame, FW0 - 0.08, D0 + 3.0, z0 - 0.05, FW1 + 0.08, D0 + 3.08, z0 + 0.06);
    box(b, frame, FW0 - 0.12, D0 + 0.69, z0 - 0.05, FW1 + 0.12, D0 + 0.75, z0 + 0.16);
    box(b, frame, (FW0 + FW1) / 2 - 0.02, D0 + 0.75, z0 - 0.04, (FW0 + FW1) / 2 + 0.02, D0 + 3.0, z0);
  }
  // ---- wardrobe, a chair with Sam's red backpack, a rug, a mirror ----
  box(b, wood, x0 + 0.02, D0, 0.3, x0 + 0.62, D0 + 2.25, 1.55);
  box(b, col("wardTop", "#5a3420"), x0 + 0.02, D0 + 2.25, 0.25, x0 + 0.68, D0 + 2.35, 1.6);
  box(b, col("wardLine", "#3a2214"), x0 + 0.62, D0 + 0.1, 0.92, x0 + 0.64, D0 + 2.15, 0.94);
  for (const z of [0.85, 1.0]) b.add(new THREE.SphereGeometry(0.025, 8, 6), col("brass", "#c9a24a"), M4(x0 + 0.65, D0 + 1.1, z));
  const chx = x1 - 0.55, chz = 0.9;
  box(b, col("chairH", "#6a4428"), chx - 0.22, D0 + 0.45, chz - 0.22, chx + 0.22, D0 + 0.5, chz + 0.22);
  for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(b, col("chairH", "#6a4428"), chx + lx - 0.02, D0, chz + lz - 0.02, chx + lx + 0.02, D0 + 0.45, chz + lz + 0.02);
  box(b, col("chairH", "#6a4428"), chx + 0.18, D0 + 0.5, chz - 0.22, chx + 0.22, D0 + 1.0, chz + 0.22);
  if (!flo) { box(b, col("backpackRed", "#c8402f"), chx - 0.16, D0 + 0.5, chz - 0.17, chx + 0.12, D0 + 0.98, chz + 0.17); box(b, col("backpackPocket", "#a8322a"), chx - 0.2, D0 + 0.56, chz - 0.12, chx - 0.15, D0 + 0.8, chz + 0.12); }
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1).rotateX(-Math.PI / 2), lam("rugH" + flo, () => ({ map: ctex("rugH" + flo, 512, 352, (g) => {
    g.fillStyle = flo ? "#6a2a2a" : "#2f4a5a"; g.fillRect(0, 0, 512, 352); g.strokeStyle = "#e8c98e"; g.lineWidth = 12; g.strokeRect(24, 24, 464, 304);
    g.fillStyle = "#e8c98e"; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(256, 80 + k * 10); g.lineTo(330 - k * 10, 176); g.lineTo(256, 272 - k * 10); g.lineTo(182 + k * 10, 176); g.closePath(); g.globalAlpha = 0.3; g.fill(); } g.globalAlpha = 1;
  }) })));
  rug.position.set(bxc, D0 + 0.005, 0.55); rug.receiveShadow = true; root.add(rug);
  b.add(CYL(0.08, 0.08, 0.04, 16), col("ceilRose", "#f4ecd8"), M4(bxc, D0 + h - 0.02, 0.2));
  b.build(root);
  // ---- light: moon / morning stripes through the slats (additive), the headlight sweep, the lamp pool ----
  const slatMat = new THREE.MeshBasicMaterial({ map: slatsTex(), color: new THREE.Color("#5a72b8"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const slats: THREE.Mesh[] = [];
  if (!flo) {
    const onBed = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2 + 0.25), slatMat); onBed.position.set(bxc + 0.1, top + 0.1, -1.0);
    const onWall = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.0), slatMat); onWall.position.set(x0 + 0.03, D0 + 1.9, -0.6); onWall.rotation.y = Math.PI / 2;
    const onFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0).rotateX(-Math.PI / 2).rotateY(Math.PI / 2 + 0.3), slatMat); onFloor.position.set(x1 - 0.9, D0 + 0.01, -0.95);
    for (const m of [onBed, onWall, onFloor]) { m.layers.set(NOINK); m.renderOrder = 3; root.add(m); slats.push(m); }
  }
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: softTex(), color: new THREE.Color("#fff2c8").multiplyScalar(0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sweep.rotation.x = Math.PI / 2; sweep.position.set(bxc, D0 + h - 0.02, -0.5); sweep.layers.set(NOINK); sweep.visible = false; sweep.renderOrder = 3; root.add(sweep);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: softTex(), color: new THREE.Color("#ffb060").multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  pool.position.set(sx, D0 + 1.1, z0 + 0.02); pool.layers.set(NOINK); pool.renderOrder = 3; root.add(pool);
  return { lamp, lampOn, lampOff, slats, slatMat, sweep, pool, view, door, radiator };
};

// ======================================================================================================
// the sleep lab
// ======================================================================================================
export const buildSleepLab = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = SLAB;
  b.add(quad(V(x0 - 1, D0, z1 + 2), V(x1 + 1, D0, z1 + 2), V(x1 + 1, D0, z0), V(x0 - 1, D0, z0), 6, 6), lam("labVinyl", () => ({ map: rep(ctex("labVinyl", 512, 512, (g, r) => {
    g.fillStyle = "#b9c4c8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "60,70,80"},0.15)`; g.fillRect(r() * 512, r() * 512, 3, 2); }
    g.strokeStyle = "rgba(60,70,80,0.3)"; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512);
  }), 1, 1) })));
  const paint = col("slabWall", "#dfe7e4"), dado = col("slabDado", "#9fb7b4");
  const wall = (ax: number, az: number, cx: number, cz: number, y0 = 0, y1 = h) => {
    walls.add(quad(V(ax, D0 + Math.max(1.0, y0), az), V(cx, D0 + Math.max(1.0, y0), cz), V(cx, D0 + y1, cz), V(ax, D0 + y1, az)), paint);
    if (y0 < 1.0) walls.add(quad(V(ax, D0 + y0, az), V(cx, D0 + y0, cz), V(cx, D0 + Math.min(1.0, y1), cz), V(ax, D0 + Math.min(1.0, y1), az)), dado);
  };
  wall(x0, z1 + 2, x0, z0);
  wall(x0, z0, CTRL.x0, z0); wall(CTRL.x0, z0, CTRL.x1, z0, 0, CTRL.y0 - D0); wall(CTRL.x0, z0, CTRL.x1, z0, CTRL.y1 - D0, h); wall(CTRL.x1, z0, x1, z0);
  wall(x1, z0, x1, z1 + 2);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2), 6, 4), lam("ceilTile", () => ({ map: ctex("ceilTile", 128, 128, (g) => { g.fillStyle = "#eef1ee"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#b9bfbb"; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(120,120,120,0.25)"; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } }) })));
  walls.build(root, false);
  for (const x of [398.4, 401.6]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), glow("labPanel", "#f4fbff", 1.4)); m.position.set(x, D0 + h - 0.02, -0.4); m.layers.set(NOINK); root.add(m); }
  // the control-room window
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(CTRL.x1 - CTRL.x0, CTRL.y1 - CTRL.y0), unlit(ctrlTex(), 1.0));
  cw.position.set((CTRL.x0 + CTRL.x1) / 2, (CTRL.y0 + CTRL.y1) / 2, z0 - 0.3); cw.layers.set(NOINK); root.add(cw);
  const fr = col("ctrlFrame", "#8a969a");
  for (const x of [CTRL.x0 - 0.06, CTRL.x1]) box(b, fr, x, CTRL.y0 - 0.06, z0 - 0.05, x + 0.06, CTRL.y1 + 0.06, z0 + 0.06);
  for (const y of [CTRL.y0 - 0.06, CTRL.y1]) box(b, fr, CTRL.x0 - 0.06, y, z0 - 0.05, CTRL.x1 + 0.06, y + 0.06, z0 + 0.06);
  // the study bed: frame with side rails, white sheets, a blue blanket, pillow; the electrode junction box on the wall
  const { x0: bx0, x1: bx1, z0: bz0, z1: bz1, top } = LBED, bxc = (bx0 + bx1) / 2;
  const steel = col("labSteel", "#aeb6bf"), sheet = col("sheet", "#f6f3ec");
  box(b, steel, bx0, D0 + 0.3, bz0, bx1, D0 + 0.4, bz1);
  for (const [x, z] of [[bx0 + 0.05, bz0 + 0.05], [bx1 - 0.05, bz0 + 0.05], [bx0 + 0.05, bz1 - 0.05], [bx1 - 0.05, bz1 - 0.05]]) b.add(CYL(0.025, 0.025, 0.3, 8), steel, M4(x, D0 + 0.15, z));
  box(b, sheet, bx0 + 0.02, D0 + 0.4, bz0 + 0.03, bx1 - 0.02, top, bz1);
  box(b, col("labHead", "#c9d2d6"), bx0, D0 + 0.4, bz0, bx1, D0 + 1.1, bz0 + 0.05);
  b.add(new THREE.SphereGeometry(1, 24, 12), sheet, new THREE.Matrix4().compose(V(bxc, top + 0.07, bz0 + 0.3), new THREE.Quaternion(), V(0.45, 0.1, 0.17)));
  box(b, col("labBlanket", "#5a8fc2"), bx0 - 0.03, top - 0.12, -1.85, bx1 + 0.03, top + 0.06, bz1 + 0.02);
  b.add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col("labBlanket", "#5a8fc2"), new THREE.Matrix4().compose(V(bxc, top + 0.03, -1.15), new THREE.Quaternion(), V(0.4, 0.08, 0.6)));
  box(b, sheet, bx0 - 0.03, top - 0.02, -1.88, bx1 + 0.03, top + 0.08, -1.72);
  for (const s of [-1, 1]) box(b, steel, s < 0 ? bx0 - 0.06 : bx1 + 0.03, top + 0.05, -1.6, s < 0 ? bx0 - 0.03 : bx1 + 0.06, top + 0.3, -0.7);
  box(b, col("jbox", "#2f3a44"), bx0 - 0.55, D0 + 1.15, z0, bx0 - 0.15, D0 + 1.45, z0 + 0.08);
  const jc = ["#e2453c", "#f3b23a", "#7fbf4a", "#3f6fb5", "#f4f4f0", "#8a6a9a"];
  for (let i = 0; i < 12; i++) b.add(new THREE.SphereGeometry(0.014, 6, 5), col("jack" + (i % 6), jc[i % 6]), M4(bx0 - 0.5 + (i % 6) * 0.06, D0 + 1.36 - Math.floor(i / 6) * 0.1, z0 + 0.09));
  b.add(CYL(0.012, 0.012, 0.7, 6), col("cable", "#2a2a30"), new THREE.Matrix4().makeRotationZ(0.9).setPosition(bx0 - 0.05, D0 + 1.1, z0 + 0.08));
  // the EEG monitor on its wall arm (the screen itself is a live fx card from cast.ts)
  box(b, col("monCase", "#2a2d36"), EEG[0] - EEG_W / 2 - 0.05, EEG[1] - EEG_H / 2 - 0.05, z0 + 0.04, EEG[0] + EEG_W / 2 + 0.05, EEG[1] + EEG_H / 2 + 0.05, z0 + 0.1);
  box(b, steel, EEG[0] - 0.04, EEG[1] - 0.04, z0, EEG[0] + 0.04, EEG[1] + 0.04, z0 + 0.04);
  // a nightstand with a cup, the amplifier cart, the IR camera with its red light
  box(b, col("labStand", "#e8ecee"), bx1 + 0.15, D0, bz0 + 0.1, bx1 + 0.6, D0 + 0.6, bz0 + 0.55);
  b.add(CYL(0.035, 0.03, 0.1, 10), col("cupPaper", "#f4f4f0"), M4(bx1 + 0.35, D0 + 0.65, bz0 + 0.3));
  box(b, steel, 396.4, D0, -1.9, 397.1, D0 + 0.05, -1.3); box(b, steel, 396.4, D0 + 0.75, -1.9, 397.1, D0 + 0.8, -1.3);
  for (const [x, z] of [[396.45, -1.85], [397.05, -1.85], [396.45, -1.35], [397.05, -1.35]]) box(b, steel, x - 0.015, D0, z - 0.015, x + 0.015, D0 + 0.8, z + 0.015);
  box(b, col("amp", "#3a4450"), 396.5, D0 + 0.8, -1.85, 397.0, D0 + 1.05, -1.35);
  box(b, col("irCam", "#2a2d36"), x1 - 0.3, D0 + h - 0.35, z0 + 0.05, x1 - 0.08, D0 + h - 0.2, z0 + 0.3);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), glow("irLed", "#ff3030", 3.0)); led.position.set(x1 - 0.19, D0 + h - 0.31, z0 + 0.31); led.layers.set(NOINK); root.add(led);
  b.build(root);
};

// ======================================================================================================
// the pond at dusk
// ======================================================================================================
export const buildPond = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), { x, z, r, y } = POND;
  const grass = lam("pondGrass", () => ({ map: rep(grassHD(), 1, 1), color: "#a8b070" }));
  // ground with a hole for the pond: a ring of quads around the water
  const n = 48, R1 = 90;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const p = (a: number, rr: number, yy: number) => V(x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr * 0.7);
    b.add(quad(p(a1, r, D0), p(a0, r, D0), p(a0, R1, D0), p(a1, R1, D0), 20, 2), grass);
    b.add(quad(p(a0, r, D0), p(a1, r, D0), p(a1, r - 0.4, y - 0.05), p(a0, r - 0.4, y - 0.05)), col("bank", "#5a4632"));
  }
  const water = new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2).scale(1, 1, 0.7), lam("pondWater", () => ({ map: rep(waterTex(), 3, 3), color: "#ffffff" })));
  water.position.set(x, y, z); water.receiveShadow = true; root.add(water);
  // the golden glint path toward the low sun (behind the ducks), additive
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ctex("glint", 128, 512, (g, rr) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 160; i++) { const yy = rr() * 512, w = (1 - yy / 512) * 60 + 10; g.fillStyle = `rgba(255,${190 + rr() * 50},120,${0.3 + rr() * 0.6})`; g.fillRect(64 - w / 2 + (rr() - 0.5) * 30, yy, w * (0.3 + rr() * 0.7), 3); }
  }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glint.position.set(x, y + 0.01, z - 2.5); glint.layers.set(NOINK); root.add(glint);
  // lily pads, a half-sunk log behind the row, reeds with cattails around the edge and in the foreground
  const pad = lam("lilypad", () => ({ map: padTex(), transparent: true, alphaTest: 0.5 }));
  for (const [px, pz, s] of [[-2.2, 1.2, 0.5], [-1.6, 1.8, 0.35], [2.4, 1.0, 0.45], [3.1, 1.7, 0.38], [-3.4, -0.6, 0.42], [1.2, 2.6, 0.3], [3.8, -1.2, 0.5]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), pad); m.position.set(x + px, y + 0.008, z + pz); m.rotation.y = px; m.receiveShadow = true; root.add(m);
  }
  const bark = col("logBark", "#4a3626");
  b.add(CYL(0.22, 0.26, 3.4, 14).rotateZ(Math.PI / 2 - 0.06), bark, M4(x + 0.3, y + 0.05, z + 0.2));
  b.add(CYL(0.21, 0.21, 0.02, 14).rotateZ(Math.PI / 2), col("logEnd", "#b8905a"), M4(x + 2.01, y + 0.1, z + 0.2));
  const reed = col("reed", "#6a7a3a"), cat = col("cattail", "#5a3a22");
  const clump = (cx: number, cz: number, nn: number, hh: number) => {
    for (let i = 0; i < nn; i++) {
      const a = i * 2.4, rr = 0.05 + (i % 4) * 0.08, px = cx + Math.cos(a) * rr, pz = cz + Math.sin(a) * rr, H = hh * (0.7 + ((i * 37) % 10) / 25);
      const tilt = new THREE.Matrix4().makeRotationZ((Math.cos(a * 3) * 0.12)).setPosition(px, D0 + H / 2 - 0.1, pz);
      b.add(CYL(0.008, 0.014, H, 5), reed, tilt);
      if (i % 3 === 0) b.add(CYL(0.025, 0.025, 0.2, 8), cat, M4(px + Math.cos(a * 3) * 0.06 * H, D0 + H - 0.05, pz));
    }
  };
  for (const [cx, cz, nn, hh] of [[-6.5, 0.4, 26, 1.5], [-5.2, -2.6, 22, 1.4], [5.8, -1.6, 24, 1.5], [6.6, 1.2, 20, 1.3], [-3.0, -4.4, 18, 1.6], [3.4, -4.5, 22, 1.6], [-1.9, 4.6, 16, 1.0], [2.6, 4.8, 14, 1.1]] as const) clump(x + cx, z + cz, nn, hh);
  // trees and bushes ringing the far bank (the golden sun sets between them)
  const trees = ["tree_oak", "tree_default", "tree_fat", "tree_detailed"];
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (1.05 + (i / 25) * 0.9), rr = 11 + (i % 3) * 3.5;
    const tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr * 0.9;
    if (Math.abs(tx - x) < 2.5 && i % 2 === 0) continue;
    prop(b, kit, trees[i % 4], tx, D0, tz, 6 + (i % 4) * 1.5, i);
  }
  for (let i = 0; i < 10; i++) prop(b, kit, "plant_bushLarge", x - 9 + i * 2, D0, z - 8 - (i % 2), 1.1, i);
  b.build(root);
};
