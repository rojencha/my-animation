// The places of "You Too" (coordinates from story.ts):
//  * the restaurant: deep red wallpaper, wood floor, round tables with white cloths, hanging lamps, a bar at the back
//  * the brain control room: pink brain-fold walls, the alarm console with its big red button and siren, pipes and
//    tanks of noradrenaline, the seahorse's filing desk and cabinets, a round "eye" window, a floor that can flood
//  * the classroom: green chalkboard (doodles only, no words), desks in rows, tall windows, the door
//  * the campfire in the dusk forest (the forest itself comes from sets_balloon.buildForest)
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rep, planksHD } from "./paint";
import { NOINK } from "./ink";
import { D0, REST, TABLES, BRAIN, CONSOLE, DESK, CABS, PORT, CLASS, DESKS_C, FIRE } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const r01 = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- painted textures ----------------
/** damask-ish red wallpaper over a dark wood dado */
const redPaper = () => ctex("cRedPaper", 512, 512, (g, r) => {
  g.fillStyle = "#6a2628"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(140,52,50,0.55)";
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    const ox = (y / 128) % 2 ? 64 : 0;
    g.beginPath(); g.ellipse(x + ox + 32, y + 64, 18, 34, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + ox + 32, y + 64, 34, 10, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,10,12,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * 512, r() * 512, 20 + r() * 60, 0, Math.PI * 2); g.fill(); }
});
/** pink brain-fold wall: wiggly ridges in two pinks with darker grooves */
const foldTex = () => ctex("cFolds", 1024, 1024, (g, r) => {
  g.fillStyle = "#f2a3b3"; g.fillRect(0, 0, 1024, 1024);
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 70; i++) {
    let x = r() * 1024, y = r() * 1024, a = r() * Math.PI * 2;
    g.strokeStyle = "rgba(196,88,118,0.75)"; g.lineWidth = 9;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 26; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,220,228,${0.12 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 40, 14 + r() * 12, r() * 3, 0, Math.PI * 2); g.fill(); }
});
/** green chalkboard with chalk doodles (shapes only, no words) */
const boardTex = () => ctex("cBoard", 1024, 512, (g, r) => {
  g.fillStyle = "#2f5a46"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; g.fillRect(r() * 1024, r() * 512, 80 + r() * 200, 20 + r() * 40); }
  g.strokeStyle = "rgba(240,240,225,0.85)"; g.lineWidth = 6; g.lineCap = "round";
  // a brain doodle, an arrow, a star, a sine wave, a triangle
  g.beginPath(); g.ellipse(230, 230, 130, 95, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); for (let x = 120; x < 340; x += 6) g.lineTo(x, 230 + 22 * Math.sin(x / 14)); g.stroke();
  g.beginPath(); g.moveTo(400, 240); g.lineTo(560, 240); g.lineTo(530, 215); g.moveTo(560, 240); g.lineTo(530, 265); g.stroke();
  g.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 30 : 75; g.lineTo(720 + Math.cos(a) * rr, 220 + Math.sin(a) * rr); } g.stroke();
  g.beginPath(); for (let x = 600; x < 960; x += 6) g.lineTo(x, 400 + 30 * Math.sin(x / 24)); g.stroke();
  g.beginPath(); g.moveTo(860, 120); g.lineTo(950, 280); g.lineTo(780, 280); g.closePath(); g.stroke();
});
const clothTex = () => ctex("cCloth", 256, 256, (g) => {
  g.fillStyle = "#f6f1e6"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(200,190,170,0.6)"; g.lineWidth = 2; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
});
const tileTex = () => ctex("cTile", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#2f8a86" : "#3fa49c"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(20,60,60,0.5)"; g.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
});
const winTex = () => ctex("cClassWin", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7fb6ee"); gr.addColorStop(1, "#d3e6f6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#6aab4f"; g.beginPath(); g.ellipse(60, 520, 140, 120, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(220, 540, 120, 110, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(150, 120, 60, 22, 0, 0, Math.PI * 2); g.fill();
});

const room = (b: Batch, walls: Batch, R: { x0: number; x1: number; z0: number; z1: number; h: number }, floor: THREE.Material, wall: THREE.Material, ceil: string, tile = 3) => {
  const { x0, x1, z0, z1, h } = R;
  b.add(quad(V(x0, D0, z1 + 2), V(x1, D0, z1 + 2), V(x1, D0, z0), V(x0, D0, z0), (x1 - x0) / tile, (z1 - z0 + 2) / tile), floor);
  const W = (a: THREE.Vector3, c: THREE.Vector3, len: number) => walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z), len / 2.5, h / 2.5), wall);
  W(V(x0, 0, z0), V(x1, 0, z0), x1 - x0); W(V(x0, 0, z1 + 2), V(x0, 0, z0), z1 - z0 + 2); W(V(x1, 0, z0), V(x1, 0, z1 + 2), z1 - z0 + 2);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), lam("c" + ceil, () => ({ color: ceil })));
};

// ======================================================================================================
// the restaurant
// ======================================================================================================
export type Restaurant = { lamps: THREE.Mesh[]; plate: THREE.Object3D };
export const buildRestaurant = (root: THREE.Object3D): Restaurant => {
  const b = new Batch(), walls = new Batch();
  room(b, walls, REST, lam("cRestFloor", () => ({ map: planksHD() })), lam("cRestWall", () => ({ map: rep(redPaper(), 1, 1) })), "#3a1a16");
  walls.build(root, false);
  const { x0, x1, z0, h } = REST;
  const wood = lam("cDado", () => ({ color: "#4a2a1a" })), cloth = lam("cClothM", () => ({ map: clothTex() })), plateM = lam("cPlate", () => ({ color: "#fbfaf4" }));
  // dado rail + skirting on the back and side walls
  b.add(boxGeo(V(x0, D0, z0), V(x1, D0 + 0.95, z0 + 0.04)), wood);
  b.add(boxGeo(V(x0, D0, z0), V(x0 + 0.04, D0 + 0.95, REST.z1 + 2)), wood);
  b.add(boxGeo(V(x1 - 0.04, D0, z0), V(x1, D0 + 0.95, REST.z1 + 2)), wood);
  b.add(boxGeo(V(x0, D0 + 0.95, z0), V(x1, D0 + 1.0, z0 + 0.07)), lam("cRail", () => ({ color: "#c9a26b" })));
  // the round tables: cloth drum + top, a plate, glasses, a candle; two chairs each (backs only behind the table)
  const chair = lam("cChair", () => ({ color: "#7a3e22" }));
  TABLES.forEach(([x, z], i) => {
    b.add(new THREE.CylinderGeometry(0.62, 0.66, 0.74, 28, 1, true), cloth, M4(x, D0 + 0.37, z));
    b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.03, 28), cloth, M4(x, D0 + 0.755, z));
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10), lam("cCandle", () => ({ color: "#f4ecd8" })), M4(x - 0.1, D0 + 0.84, z - 0.18));
    if (i > 0) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.12, 0.1, 0.02, 20), plateM, M4(x + s * 0.3, D0 + 0.78, z + 0.05));
    for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35]]) {
      b.add(boxGeo(V(x + dx - 0.2, D0 + 0.44, z + dz - 0.2), V(x + dx + 0.2, D0 + 0.49, z + dz + 0.2)), chair);
      b.add(boxGeo(V(x + dx - 0.2, D0 + 0.49, z + dz - 0.22), V(x + dx + 0.2, D0 + 1.02, z + dz - 0.18)), chair);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) b.add(boxGeo(V(x + dx + lx - 0.02, D0, z + dz + lz - 0.02), V(x + dx + lx + 0.02, D0 + 0.44, z + dz + lz + 0.02)), chair);
    }
  });
  // Dev's table (TABLES[0]): three plates, his own a separate object so the memory can lose it
  const [tx, tz] = TABLES[0];
  for (const [dx, dz] of [[0.0, -0.32], [0.32, 0.12]]) b.add(new THREE.CylinderGeometry(0.12, 0.1, 0.02, 20), plateM, M4(tx + dx, D0 + 0.78, tz + dz));
  const plate = new THREE.Group();
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 20), plateM); plate.add(pm);
  const food = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("cFood", () => ({ color: "#e0873a" }))); food.position.y = 0.01; food.scale.y = 0.6; plate.add(food);
  const peas = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), lam("cPeas", () => ({ color: "#6fae3a" }))); peas.position.set(0.06, 0.02, 0.04); plate.add(peas);
  plate.position.set(tx - 0.3, D0 + 0.78, tz + 0.12); plate.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); root.add(plate);
  // hanging lamps with glowing shades
  const lamps: THREE.Mesh[] = [];
  TABLES.forEach(([x, z]) => {
    b.add(new THREE.CylinderGeometry(0.006, 0.006, 1.0, 6), lam("cCord", () => ({ color: "#2a2018" })), M4(x, D0 + h - 0.5, z));
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 18, 1, true), glowMat("cLampGlow", "#ffcf86", 1.25)); m.position.set(x, D0 + h - 1.05, z); m.layers.set(NOINK); root.add(m); lamps.push(m);
  });
  // a bar counter with bottles at the back, two framed pictures, a plant
  b.add(boxGeo(V(x1 - 2.6, D0, z0 + 0.1), V(x1 - 0.3, D0 + 1.05, z0 + 0.62)), lam("cBar", () => ({ color: "#5a2e1a" })));
  b.add(boxGeo(V(x1 - 2.65, D0 + 1.05, z0 + 0.05), V(x1 - 0.25, D0 + 1.1, z0 + 0.68)), lam("cBarTop", () => ({ color: "#c9a26b" })));
  for (let i = 0; i < 9; i++) b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.26 + 0.06 * (i % 3), 8), lam("cBottle" + (i % 3), () => ({ color: ["#3f7f4a", "#8a3a2a", "#c9a24a"][i % 3] })), M4(x1 - 2.4 + i * 0.25, D0 + 1.65, z0 + 0.12));
  b.add(boxGeo(V(x1 - 2.6, D0 + 1.5, z0 + 0.04), V(x1 - 0.3, D0 + 1.53, z0 + 0.22)), lam("cShelf", () => ({ color: "#4a2a1a" })));
  const pic = (key: string, x: number, col: string) => {
    b.add(boxGeo(V(x - 0.42, D0 + 1.55, z0 + 0.02), V(x + 0.42, D0 + 2.2, z0 + 0.06)), lam("cFrame", () => ({ color: "#c9a24a" })));
    const t = ctex(key, 256, 200, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 200); g.fillStyle = "#f3d27a"; g.beginPath(); g.arc(180, 60, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3f6a4a"; g.beginPath(); g.ellipse(90, 200, 150, 80, 0, 0, Math.PI * 2); g.fill(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.56), lam(key, () => ({ map: t }))); m.position.set(x, D0 + 1.875, z0 + 0.065); root.add(m);
  };
  pic("cPicA", x0 + 1.6, "#7fa6c9"); pic("cPicB", x0 + 3.4, "#d9a46b");
  b.add(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 12), lam("cPot", () => ({ color: "#b5643a" })), M4(x0 + 0.5, D0 + 0.2, z0 + 0.5));
  b.add(new THREE.SphereGeometry(0.42, 12, 10), lam("cLeaves", () => ({ color: "#3f7a3a" })), M4(x0 + 0.5, D0 + 0.85, z0 + 0.5));
  b.build(root);
  return { lamps, plate };
};

// ======================================================================================================
// the brain control room
// ======================================================================================================
export type Brain = { siren: THREE.Mesh; sirenMat: THREE.MeshLambertMaterial; button: THREE.Mesh; flood: THREE.Mesh; floodMat: THREE.MeshBasicMaterial; port: THREE.MeshBasicMaterial };
export const buildBrain = (root: THREE.Object3D): Brain => {
  const b = new Batch(), walls = new Batch();
  room(b, walls, BRAIN, lam("cBrainFloor", () => ({ map: rep(tileTex(), 1, 1) })), lam("cFoldWall", () => ({ map: rep(foldTex(), 1, 1) })), "#c96f8a", 2);
  walls.build(root, false);
  const { x0, x1, z0, h } = BRAIN;
  // the alarm console: a teal desk with dials, the big red button on top, a siren on a post
  const [cx, cy, cz] = CONSOLE, teal = lam("cConsole", () => ({ color: "#2f8a86" })), dark = lam("cConsoleDark", () => ({ color: "#1f4f4c" }));
  b.add(boxGeo(V(cx - 0.6, D0, cz - 0.35), V(cx + 0.6, cy, cz + 0.35)), teal);
  b.add(boxGeo(V(cx - 0.62, cy, cz - 0.37), V(cx + 0.62, cy + 0.04, cz + 0.37)), dark);
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16).rotateX(Math.PI / 2), lam("cDial", () => ({ color: "#f4efe2" })), M4(cx - 0.35 + i * 0.35, cy - 0.25, cz + 0.36));
  b.add(new THREE.CylinderGeometry(0.17, 0.19, 0.06, 24), lam("cBtnBase", () => ({ color: "#d9b04a" })), M4(cx + 0.1, cy + 0.07, cz));
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 24), lam("cBtn", () => ({ color: "#e2302a" })));
  button.position.set(cx + 0.1, cy + 0.14, cz); button.castShadow = true; button.receiveShadow = true; root.add(button);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), dark, M4(cx - 0.5, cy + 0.6, cz - 0.25));
  const sirenMat = new THREE.MeshLambertMaterial({ color: "#ff3a2a", emissive: new THREE.Color("#000000") });
  const siren = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sirenMat); siren.position.set(cx - 0.5, cy + 1.2, cz - 0.25); siren.layers.set(NOINK); root.add(siren);
  // pipes and tanks of noradrenaline along the west wall, ending in spouts over the floor
  const pipe = lam("cPipe", () => ({ color: "#c9ccd2" })), tank = lam("cTank", () => ({ color: "#e98a2a" }));
  for (let i = 0; i < 3; i++) {
    const z = z0 + 0.8 + i * 1.3;
    b.add(new THREE.CylinderGeometry(0.32, 0.32, 1.5, 20), tank, M4(x0 + 0.5, D0 + 0.75, z));
    b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 20), pipe, M4(x0 + 0.5, D0 + 1.52, z));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, h - 1.5, 10), pipe, M4(x0 + 0.5, D0 + 1.5 + (h - 1.5) / 2, z));
  }
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 10).rotateX(Math.PI / 2), pipe, M4(x0 + 0.5, D0 + h - 0.35, z0 + 2.1));
  // the seahorse's filing desk with a lamp, an inbox, and the tall cabinets behind
  const [dx, dy, dz] = DESK, desk = lam("cDesk", () => ({ color: "#7a4a2a" })), cab = lam("cCab", () => ({ color: "#5a7fa6" })), handle = lam("cHandle", () => ({ color: "#d9b04a" }));
  b.add(boxGeo(V(dx - 0.75, dy - 0.05, dz - 0.4), V(dx + 0.75, dy, dz + 0.4)), desk);
  b.add(boxGeo(V(dx - 0.72, D0, dz - 0.36), V(dx - 0.3, dy - 0.05, dz + 0.36)), desk);
  b.add(boxGeo(V(dx + 0.3, D0, dz - 0.36), V(dx + 0.72, dy - 0.05, dz + 0.36)), desk);
  b.add(boxGeo(V(dx + 0.35, dy, dz - 0.3), V(dx + 0.7, dy + 0.12, dz - 0.02)), lam("cInbox", () => ({ color: "#f4efe2" })));
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), handle, M4(dx - 0.55, dy + 0.2, dz - 0.25));
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 14, 1, true), glowMat("cDeskLamp", "#ffe2a0", 1.2)); lampHead.position.set(dx - 0.5, dy + 0.42, dz - 0.2); lampHead.layers.set(NOINK); root.add(lampHead);
  CABS.forEach(([x, z]) => {
    b.add(boxGeo(V(x - 0.38, D0, z - 0.3), V(x + 0.38, D0 + 2.2, z + 0.3)), cab);
    for (let k = 0; k < 5; k++) {
      b.add(boxGeo(V(x - 0.34, D0 + 0.12 + k * 0.42, z + 0.3), V(x + 0.34, D0 + 0.48 + k * 0.42, z + 0.32)), lam("cDrawer", () => ({ color: "#6f93b8" })));
      b.add(boxGeo(V(x - 0.08, D0 + 0.28 + k * 0.42, z + 0.32), V(x + 0.08, D0 + 0.32 + k * 0.42, z + 0.35)), handle);
    }
  });
  // the round window on the back wall: a glowing screen that shows what Dev sees (a picture drawn by world.ts)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(PORT.r + 0.06, 0.07, 10, 40), lam("cPortRing", () => ({ color: "#d9b04a" }))); ring.position.set(PORT.x, PORT.y, z0 + 0.06); root.add(ring);
  const port = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false });
  const pm = new THREE.Mesh(new THREE.CircleGeometry(PORT.r, 40), port); pm.position.set(PORT.x, PORT.y, z0 + 0.04); pm.layers.set(NOINK); root.add(pm);
  // the flood of noradrenaline: an orange sheet that rises a little over the floor (world.ts drives height + opacity)
  const floodMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a2e").multiplyScalar(1.15), transparent: true, opacity: 0.85, depthWrite: false });
  const flood = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.1, BRAIN.z1 - z0 + 1.8).rotateX(-Math.PI / 2), floodMat);
  flood.position.set((x0 + x1) / 2, D0 + 0.02, (z0 + BRAIN.z1 + 2) / 2); flood.layers.set(NOINK); flood.visible = false; root.add(flood);
  // ceiling lights
  for (const x of [x0 + 2.2, x1 - 2.2]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 20), glowMat("cCeilLight", "#fff1d8", 1.1)); m.position.set(x, D0 + h - 0.03, -0.4); m.layers.set(NOINK); root.add(m); }
  b.build(root);
  return { siren, sirenMat, button, flood, floodMat, port };
};

// ======================================================================================================
// the classroom
// ======================================================================================================
export const buildClass = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  room(b, walls, CLASS, lam("cClassFloor", () => ({ map: planksHD() })), lam("cClassWall", () => ({ color: "#efe2bf" })), "#f4efe2");
  walls.build(root, false);
  const { x0, x1, z0 } = CLASS;
  b.add(boxGeo(V(x0, D0, z0), V(x1, D0 + 0.9, z0 + 0.03)), lam("cClassDado", () => ({ color: "#8fb3c9" })));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.3), lam("cBoardM", () => ({ map: boardTex() }))); board.position.set((x0 + x1) / 2 - 0.4, D0 + 1.75, z0 + 0.04); board.receiveShadow = true; root.add(board);
  b.add(boxGeo(V((x0 + x1) / 2 - 2.3, D0 + 1.05, z0 + 0.02), V((x0 + x1) / 2 + 1.5, D0 + 1.1, z0 + 0.12)), lam("cChalkLedge", () => ({ color: "#7a5a3a" })));
  // windows on the west wall, the door on the east wall
  for (const z of [-1.6, 0.6]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ map: winTex(), color: new THREE.Color(1.2, 1.2, 1.2) })); w.position.set(x0 + 0.03, D0 + 1.7, z); w.rotation.y = Math.PI / 2; w.layers.set(NOINK); root.add(w);
    b.add(boxGeo(V(x0, D0 + 0.9, z - 0.6), V(x0 + 0.08, D0 + 0.95, z + 0.6)), lam("cSill", () => ({ color: "#f7f2e8" })));
  }
  b.add(boxGeo(V(x1 - 0.05, D0, 0.6), V(x1, D0 + 2.1, 1.6)), lam("cDoor", () => ({ color: "#7a4a2c" })));
  // student desks + chairs
  const desk = lam("cSDesk", () => ({ color: "#c98a4a" })), leg = lam("cSLeg", () => ({ color: "#5a5f6e" }));
  DESKS_C.forEach(([x, z]) => {
    b.add(boxGeo(V(x - 0.36, D0 + 0.7, z - 0.25), V(x + 0.36, D0 + 0.74, z + 0.25)), desk);
    for (const [lx, lz] of [[-0.32, -0.21], [0.32, -0.21], [-0.32, 0.21], [0.32, 0.21]]) b.add(boxGeo(V(x + lx - 0.02, D0, z + lz - 0.02), V(x + lx + 0.02, D0 + 0.7, z + lz + 0.02)), leg);
    b.add(boxGeo(V(x - 0.2, D0 + 0.42, z - 0.75), V(x + 0.2, D0 + 0.46, z - 0.4)), desk);
    b.add(boxGeo(V(x - 0.2, D0 + 0.46, z - 0.78), V(x + 0.2, D0 + 0.9, z - 0.74)), desk);
    b.add(boxGeo(V(x - 0.12, D0 + 0.74, z - 0.12), V(x + 0.1, D0 + 0.76, z + 0.12)), lam("cBook" + (Math.round(x * 3) % 3), () => ({ color: ["#e2453c", "#3f6fb5", "#f3b23a"][Math.abs(Math.round(x * 3)) % 3] })));
  });
  b.build(root);
};

// ======================================================================================================
// the campfire (dusk forest)
// ======================================================================================================
export const buildFire = (root: THREE.Object3D) => {
  const b = new Batch();
  const [fx, , fz] = FIRE, logM = lam("cLog", () => ({ color: "#6b4226" })), stone = lam("cFireStone", () => ({ color: "#8a8680" }));
  for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 8).rotateZ(Math.PI / 2), logM, M4(fx, D0 + 0.09, fz, (i * Math.PI) / 4));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.add(new THREE.SphereGeometry(0.11 + 0.03 * r01(i, 3), 8, 6), stone, M4(fx + Math.cos(a) * 0.62, D0 + 0.05, fz + Math.sin(a) * 0.62)); }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), glowMat("cEmbers", "#ff8a3a", 2.2)); glow.position.set(fx, D0 + 0.12, fz); glow.scale.y = 0.45; glow.layers.set(NOINK); root.add(glow);
  b.build(root);
};
