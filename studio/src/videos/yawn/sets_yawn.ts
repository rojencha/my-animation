// The places of "Catching" (coordinates from story.ts), in the same painted-toon look as the earlier shorts:
//  * the commuter train carriage: facing benches, window band with scenery scrolling past, grab poles, straps, a clock
//  * brain extras for the control room (sets_cringe.buildBrain): the big cooling fan and the gear lever
//  * a mild winter street (snow, bare trees, warm houses) and a scorching desert street (sand, adobe, cacti)
//  * the plane cabin with the open jump door; the running track with the stand; the park lawn
//  * the exam bed in the lab for the ultrasound
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, house } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { D0, TRAIN, FAN, LEVER, WINTER, DESERT, TRACK, PARK, PLANE, EXAM } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const r01 = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- painted textures ----------------
/** the view out of the train: fields, hedges, a town and poles, painted wide so it can scroll (u repeats) */
const sceneryTex = () => {
  const t = ctex("ySceneryV2", 2048, 512, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, "#8ec3f0"); sky.addColorStop(1, "#e8f1f6"); g.fillStyle = sky; g.fillRect(0, 0, 2048, 512);
    g.fillStyle = "#ffffff"; for (let i = 0; i < 9; i++) { const x = r() * 2048, y = 40 + r() * 90; g.beginPath(); g.ellipse(x, y, 70 + r() * 60, 18 + r() * 10, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#9cc4a0"; g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, 270 + 25 * Math.sin(x / 210) + 10 * Math.sin(x / 57)); g.lineTo(2048, 512); g.lineTo(0, 512); g.fill();
    // a little town on the hills
    for (let i = 0; i < 14; i++) { const x = 900 + i * 42 + r() * 10, h = 30 + r() * 40; g.fillStyle = ["#e9d9b4", "#d98f6a", "#c9b08a", "#f1e3c8"][i % 4]; g.fillRect(x, 300 - h, 34, h); g.fillStyle = "#b5543c"; g.beginPath(); g.moveTo(x - 4, 300 - h); g.lineTo(x + 17, 300 - h - 16); g.lineTo(x + 38, 300 - h); g.fill(); }
    g.fillStyle = "#6faa52"; g.fillRect(0, 330, 2048, 182);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${90 + r() * 40},${150 + r() * 40},${60 + r() * 30},0.8)`; g.fillRect(r() * 2048, 340 + r() * 160, 120 + r() * 200, 14 + r() * 20); }
    for (let i = 0; i < 18; i++) { const x = r() * 2048; g.fillStyle = "#3f7a3a"; g.beginPath(); g.ellipse(x, 320, 40 + r() * 30, 26 + r() * 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#5a3b2a"; g.fillRect(x - 4, 330, 8, 26); }
    g.strokeStyle = "#5a4a3a"; g.lineWidth = 6; for (let x = 60; x < 2048; x += 256) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 420); g.stroke(); }
    g.strokeStyle = "rgba(60,50,50,0.7)"; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 205 + 14 * Math.cos(((x - 60) / 256) * Math.PI * 2) ** 2); g.stroke();
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
};
const floorTex = () => ctex("yTrainFloor", 512, 512, (g, r) => {
  g.fillStyle = "#5c6470"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${200 + r() * 55},${200 + r() * 55},${200 + r() * 55},${0.08 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  g.fillStyle = "#f3c43a"; g.fillRect(0, 0, 512, 10); g.fillRect(0, 502, 512, 10);
});
const seatTex = () => ctex("ySeatMoquette", 256, 256, (g, r) => {
  g.fillStyle = "#2f5f9a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = ["#e2453c", "#f3b23a", "#3fb0a8"][i % 3]; const x = r() * 256, y = r() * 256; g.fillRect(x, y, 14, 5); g.fillRect(x + 5, y - 5, 5, 14); }
});
const snowTex = () => ctex("ySnow", 512, 512, (g, r) => {
  g.fillStyle = "#eef3f8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(170,190,215,${0.12 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 10 + r() * 16, r() * 3, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const sandTex = () => ctex("ySand", 512, 512, (g, r) => {
  g.fillStyle = "#e9be7c"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(190,130,70,0.35)"; g.lineWidth = 5;
  for (let i = 0; i < 26; i++) { const y = r() * 512; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 8 * Math.sin(x / 40 + i)); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(150,100,50,${0.1 + r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const trackTex = () => ctex("yTrack", 1024, 512, (g, r) => {
  g.fillStyle = "#c8553f"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(90,30,20,${0.08 + r() * 0.1})`; g.fillRect(r() * 1024, r() * 512, 3, 3); }
  g.fillStyle = "#f6f1e6"; for (let k = 0; k <= 4; k++) g.fillRect(0, 40 + k * 108, 1024, 8);
});
const cloudSeaTex = () => ctex("yCloudSea", 1024, 512, (g, r) => {
  g.fillStyle = "#f1c08e"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,${215 + r() * 30},${180 + r() * 40},${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 50 + r() * 90, 20 + r() * 30, 0, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(190,120,140,${0.15 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 60 + r() * 80, 14 + r() * 14, 0, 0, Math.PI * 2); g.fill(); }
});
const ringTex = () => ctex("yRings", 1024, 1024, (g) => {
  // three soft rings on the grass: warm family, friends, cool strangers
  const R = [[150, "rgba(255,150,90,0.55)"], [300, "rgba(255,210,110,0.45)"], [470, "rgba(140,170,230,0.4)"]] as const;
  for (const [rr, c] of R) { g.strokeStyle = c; g.lineWidth = 34; g.beginPath(); g.arc(512, 512, rr, 0, Math.PI * 2); g.stroke(); }
});

const cone = (b: Batch, x: number, z: number, h: number, col: string, snow = false) => {
  b.add(new THREE.CylinderGeometry(0.12, 0.16, h * 0.25, 8), lam("yTrunk", () => ({ color: "#6b4a30" })), M4(x, D0 + h * 0.125, z));
  for (let k = 0; k < 3; k++) {
    const r = (0.95 - k * 0.24) * h * 0.32, y = D0 + h * (0.22 + k * 0.22);
    b.add(new THREE.ConeGeometry(r, h * 0.4, 12), lam("yCone" + col, () => ({ color: col })), M4(x, y + h * 0.2, z));
    if (snow) b.add(new THREE.ConeGeometry(r * 0.55, h * 0.18, 12), lam("yConeSnow", () => ({ color: "#f4f7fb" })), M4(x, y + h * 0.33, z));
  }
};
const bareTree = (b: Batch, x: number, z: number, h: number) => {
  const m = lam("yBare", () => ({ color: "#5a4636" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.15, h, 8), m, M4(x, D0 + h / 2, z));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3, l = h * (0.35 + 0.1 * r01(i, x)), y = D0 + h * (0.5 + 0.1 * i);
    const g = new THREE.CylinderGeometry(0.03, 0.06, l, 6).translate(0, l / 2, 0).rotateZ(0.8).rotateY(a);
    b.add(g, m, M4(x, y, z));
  }
};
const cactus = (b: Batch, x: number, z: number, h: number) => {
  const m = lam("yCactus", () => ({ color: "#4f9a4a" }));
  b.add(new THREE.CylinderGeometry(0.16, 0.18, h, 10), m, M4(x, D0 + h / 2, z));
  b.add(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, M4(x, D0 + h, z));
  for (const s of [-1, 1]) {
    const ay = D0 + h * (s > 0 ? 0.45 : 0.6);
    b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.35, 8).rotateZ(Math.PI / 2), m, M4(x + s * 0.3, ay, z));
    b.add(new THREE.CylinderGeometry(0.1, 0.1, h * 0.35, 8), m, M4(x + s * 0.45, ay + h * 0.17, z));
    b.add(new THREE.SphereGeometry(0.1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, M4(x + s * 0.45, ay + h * 0.35, z));
  }
};
const bench = (b: Batch, x: number, z: number, ry = 0) => {
  const w = lam("yBenchWood", () => ({ color: "#a8693a" })), ir = lam("yBenchIron", () => ({ color: "#2f3440" }));
  b.add(boxGeo(V(-0.8, 0.42, -0.2), V(0.8, 0.47, 0.2)), w, M4(x, D0, z, ry));
  b.add(boxGeo(V(-0.8, 0.55, -0.24), V(0.8, 0.85, -0.2)), w, M4(x, D0, z, ry));
  for (const s of [-0.7, 0.7]) b.add(boxGeo(V(s - 0.04, 0, -0.22), V(s + 0.04, 0.85, 0.2)), ir, M4(x, D0, z, ry));
};
const lampPost = (b: Batch, root: THREE.Object3D, x: number, z: number, lit: boolean) => {
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 8), lam("yPost", () => ({ color: "#2f3440" })), M4(x, D0 + 1.6, z));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), lit ? glowMat("yLampOn", "#ffe2a0", 1.4) : lam("yLampOff", () => ({ color: "#f4efe2" })));
  head.position.set(x, D0 + 3.3, z); if (lit) head.layers.set(NOINK); root.add(head);
};
const ground = (b: Batch, x: number, w: number, mat: THREE.Material, tiles = 24) =>
  b.add(quad(V(x - w, D0, 60), V(x + w, D0, 60), V(x + w, D0, -80), V(x - w, D0, -80), tiles, tiles * 1.4), mat);

// ======================================================================================================
// the train carriage
// ======================================================================================================
export type Train = { scenery: THREE.Texture[] };
export const buildTrain = (root: THREE.Object3D): Train => {
  const b = new Batch(), { x0, x1, z0, z1, h } = TRAIN;
  const wall = lam("yTrainWall", () => ({ color: "#e9e4d6" })), trim = lam("yTrainTrim", () => ({ color: "#3a6fa8" })), pole = lam("yPole", () => ({ color: "#f3c43a" }));
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 6, 1.4), lam("yFloor", () => ({ map: rep(floorTex(), 1, 1) })));
  b.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), lam("yCeil", () => ({ color: "#f4f1e8" })));
  // long walls with the window band (y 0.95 .. 1.85): below, above, and pillars between the windows
  const W0 = D0 + 0.95, W1 = D0 + 1.85;
  for (const [z, s] of [[z0, 1], [z1, -1]] as const) {
    b.add(boxGeo(V(x0, D0, z - 0.04), V(x1, W0, z + 0.04)), wall);
    b.add(boxGeo(V(x0, W1, z - 0.04), V(x1, D0 + h, z + 0.04)), wall);
    b.add(boxGeo(V(x0, W0 - 0.06, z - 0.06 * s), V(x1, W0, z + 0.1 * s)), trim); // sill
    for (let x = x0; x <= x1 + 0.01; x += 1.5) b.add(boxGeo(V(x - 0.12, W0, z - 0.05), V(x + 0.12, W1, z + 0.05)), wall);
    b.add(boxGeo(V(x0, D0 + 0.6, z - 0.05 * s), V(x1, D0 + 0.68, z + 0.06 * s)), trim); // stripe under the windows
  }
  // the end walls (a connecting door at -x) and the ceiling light strips
  b.add(boxGeo(V(x0 - 0.04, D0, z0), V(x0 + 0.04, D0 + h, z1)), wall);
  b.add(boxGeo(V(x0 + 0.04, D0, -0.45), V(x0 + 0.07, D0 + 1.95, 0.45)), lam("yEndDoor", () => ({ color: "#9aa6b5" })));
  b.add(boxGeo(V(x1 - 0.04, D0, z0), V(x1 + 0.04, D0 + h, z1)), wall);
  for (const z of [-0.55, 0.55]) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.6, 0.03, 0.18), glowMat("yStrip", "#fff6e0", 1.15)); m.position.set((x0 + x1) / 2, D0 + h - 0.02, z); m.layers.set(NOINK); root.add(m); }
  // benches along both walls (solid fronts hide the seated cards' feet), moquette seat + back
  const seat = lam("ySeat", () => ({ map: rep(seatTex(), 4, 1) }));
  for (const [z, s] of [[z0, 1], [z1, -1]] as const) {
    const zf = z + s * 0.55;
    b.add(boxGeo(V(x0 + 0.3, D0, Math.min(z, zf)), V(x1 - 0.3, D0 + 0.45, Math.max(z, zf))), seat);
    b.add(boxGeo(V(x0 + 0.3, D0 + 0.45, Math.min(z + s * 0.04, z + s * 0.16)), V(x1 - 0.3, D0 + 0.98, Math.max(z + s * 0.04, z + s * 0.16))), seat);
  }
  // grab poles down the aisle edges, an overhead rail on each side with hanging straps
  for (let x = x0 + 1.2; x < x1 - 0.5; x += 2.4) for (const z of [-0.62, 0.62]) b.add(new THREE.CylinderGeometry(0.025, 0.025, h, 10), pole, M4(x, D0 + h / 2, z));
  for (const z of [-0.62, 0.62]) {
    b.add(new THREE.CylinderGeometry(0.02, 0.02, x1 - x0, 8).rotateZ(Math.PI / 2), pole, M4((x0 + x1) / 2, D0 + 2.02, z));
    for (let x = x0 + 0.6; x < x1 - 0.3; x += 0.6) {
      b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), lam("yStrap", () => ({ color: "#2f3440" })), M4(x, D0 + 1.92, z));
      b.add(new THREE.TorusGeometry(0.06, 0.012, 6, 14).rotateY(Math.PI / 2), lam("yStrapRing", () => ({ color: "#f4f1e8" })), M4(x, D0 + 1.76, z));
    }
  }
  // the scenery outside each window band: wide planes with a scrolling painted landscape (world.ts moves the offset)
  const scenery: THREE.Texture[] = [];
  for (const [z, ry] of [[z0 - 1.2, 0], [z1 + 1.2, Math.PI]] as const) {
    const t = sceneryTex().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1.6, 1); t.needsUpdate = true; scenery.push(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 6, 3.4), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.15), fog: false }));
    m.position.set((x0 + x1) / 2, D0 + 1.4, z); m.rotation.y = ry; m.layers.set(NOINK); root.add(m);
  }
  b.build(root);
  return { scenery };
};

// ======================================================================================================
// brain extras: the cooling fan (blades rotate, world.ts spins them) and the big gear lever on the console
// ======================================================================================================
export type BrainX = { blades: THREE.Group; lever: THREE.Group };
export const buildBrainX = (root: THREE.Object3D): BrainX => {
  const b = new Batch();
  const metal = lam("yFanMetal", () => ({ color: "#c9ccd2" })), dark = lam("yFanDark", () => ({ color: "#3a4150" }));
  b.add(new THREE.CylinderGeometry(FAN.r + 0.12, FAN.r + 0.12, 0.22, 36).rotateX(Math.PI / 2), dark, M4(FAN.x, FAN.y, FAN.z - 0.02));
  b.add(new THREE.TorusGeometry(FAN.r + 0.08, 0.05, 10, 40), metal, M4(FAN.x, FAN.y, FAN.z + 0.2));
  for (let i = 0; i < 4; i++) b.add(boxGeo(V(-0.015, -FAN.r, 0), V(0.015, FAN.r, 0.02)).rotateZ((i * Math.PI) / 4), metal, M4(FAN.x, FAN.y, FAN.z + 0.22));
  const blades = new THREE.Group(); blades.position.set(FAN.x, FAN.y, FAN.z + 0.14);
  const bm = new THREE.MeshLambertMaterial({ color: "#5fb3e0", side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Shape(); s.moveTo(0.06, -0.05); s.quadraticCurveTo(FAN.r * 0.7, -0.26, FAN.r * 0.95, -0.05); s.quadraticCurveTo(FAN.r * 0.8, 0.2, 0.06, 0.06); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), bm); m.rotation.z = (i * Math.PI * 2) / 5; m.castShadow = true; blades.add(m);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 18).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#f3c43a" })); blades.add(hub);
  root.add(blades);
  // the gear lever: a box base on the console top and a stick that tilts forward (world.ts sets rotation.x)
  const [lx, ly, lz] = LEVER;
  b.add(boxGeo(V(lx - 0.42, ly, lz - 0.12), V(lx - 0.18, ly + 0.08, lz + 0.12)), lam("yLeverBase", () => ({ color: "#2f3440" })));
  const lever = new THREE.Group(); lever.position.set(lx - 0.3, ly + 0.08, lz);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10).translate(0, 0.275, 0), new THREE.MeshLambertMaterial({ color: "#c9ccd2" }));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshLambertMaterial({ color: "#e2302a" })); knob.position.y = 0.58;
  stick.castShadow = knob.castShadow = true; lever.add(stick, knob); root.add(lever);
  b.build(root);
  return { blades, lever };
};

// ======================================================================================================
// the winter street and the desert street (houses from build.house, the same painted facades as the town)
// ======================================================================================================
export const buildWinter = (root: THREE.Object3D) => {
  const b = new Batch(), X = WINTER.x;
  ground(b, X, 70, lam("ySnowG", () => ({ map: rep(snowTex(), 1, 1) })));
  [[-9.5, 9, 8.4, 3], [-0.8, 7, 9.8, 0], [7.6, 9, 7, 7], [16, 7, 8.4, 2], [-17.5, 7, 8.4, 6]].forEach(([dx, w, h, si]) => house(b, X + dx, -9, 0, w, 7, h, si));
  for (let i = 0; i < 9; i++) { const x = X - 14 + i * 3.6, z = -4.2 + (i % 2) * 0.6; i % 3 === 1 ? cone(b, x, z, 4.2 + r01(i, 2) * 1.5, "#2f5a4a", true) : bareTree(b, x, z, 3.6 + r01(i, 3)); }
  bench(b, X - 2.6, -1.8); bench(b, X + 3.0, -1.6, -0.2);
  lampPost(b, root, X - 4.2, -2.4, false); lampPost(b, root, X + 4.6, -2.4, false);
  for (let i = 0; i < 12; i++) b.add(new THREE.SphereGeometry(0.4 + r01(i, 4) * 0.5, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("yDrift", () => ({ color: "#f4f7fb" })), M4(X - 16 + i * 2.9, D0, -3.0 - r01(i, 5) * 2));
  b.build(root);
};
export const buildDesert = (root: THREE.Object3D) => {
  const b = new Batch(), X = DESERT.x;
  ground(b, X, 70, lam("ySandG", () => ({ map: rep(sandTex(), 1, 1) })));
  [[-9.5, 9, 7, 5], [-0.8, 7, 8.4, 4], [7.6, 9, 7, 1], [16, 7, 7, 6], [-17.5, 7, 7, 4]].forEach(([dx, w, h, si]) => house(b, X + dx, -9, 0, w, 7, h, si));
  for (let i = 0; i < 7; i++) cactus(b, X - 13 + i * 4.3 + r01(i, 6), -3.6 - r01(i, 7) * 1.5, 1.5 + r01(i, 8) * 1.2);
  bench(b, X - 2.6, -1.8);
  // an awning with a striped shade over the left door
  b.add(boxGeo(V(X - 12, D0 + 2.6, -5.6), V(X - 7, D0 + 2.68, -4.0)), lam("yAwning", () => ({ color: "#e2453c" })));
  b.build(root);
};

// ======================================================================================================
// the plane cabin with the open jump door; the cloud sea far below the door
// ======================================================================================================
export const buildPlane = (root: THREE.Object3D) => {
  const b = new Batch(), { x0, x1, z0, z1, h, door0, door1 } = PLANE;
  const skin = lam("yCabin", () => ({ color: "#7d8a6a" })), rib = lam("yRib", () => ({ color: "#5f6a50" })), floor = lam("yCabinFloor", () => ({ color: "#4a4f46" }));
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0)), floor);
  b.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), skin);
  b.add(boxGeo(V(x0, D0, z0 - 0.05), V(x1, D0 + h, z0)), skin);
  b.add(boxGeo(V(x0 - 0.05, D0, z0), V(x0, D0 + h, z1)), skin); b.add(boxGeo(V(x1, D0, z0), V(x1 + 0.05, D0 + h, z1)), skin);
  // the door wall at z1 with the opening between door0 and door1 (y 0 .. 1.9)
  b.add(boxGeo(V(x0, D0, z1), V(door0, D0 + h, z1 + 0.05)), skin);
  b.add(boxGeo(V(door1, D0, z1), V(x1, D0 + h, z1 + 0.05)), skin);
  b.add(boxGeo(V(door0, D0 + 1.9, z1), V(door1, D0 + h, z1 + 0.05)), skin);
  b.add(boxGeo(V(door0 - 0.06, D0, z1 - 0.04), V(door1 + 0.06, D0 + 0.05, z1 + 0.08)), lam("yDoorSill", () => ({ color: "#f3c43a" })));
  for (let x = x0 + 0.5; x < x1; x += 1.0) { if (x > door0 - 0.1 && x < door1 + 0.1) continue; b.add(boxGeo(V(x - 0.05, D0, z0), V(x + 0.05, D0 + h, z0 + 0.06)), rib); b.add(boxGeo(V(x - 0.05, D0 + h - 0.06, z0), V(x + 0.05, D0 + h, z1)), rib); }
  // a red jump light by the door, a bench along the back wall, the static line cable
  const jl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glowMat("yJumpLight", "#5aff7a", 2.0)); jl.position.set(door0 - 0.25, D0 + 1.85, z1 - 0.06); jl.layers.set(NOINK); root.add(jl);
  b.add(boxGeo(V(x0 + 0.3, D0 + 0.4, z0), V(x1 - 0.3, D0 + 0.46, z0 + 0.45)), lam("yJumpBench", () => ({ color: "#3a3f36" })));
  b.add(new THREE.CylinderGeometry(0.01, 0.01, x1 - x0, 6).rotateZ(Math.PI / 2), lam("yCable", () => ({ color: "#c9ccd2" })), M4((x0 + x1) / 2, D0 + 2.0, 0.3));
  // the cloud sea, 400 m below, seen through the door
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(cloudSeaTex(), 6, 6), fog: false }));
  sea.position.set((x0 + x1) / 2, D0 - 400, 0); sea.layers.set(NOINK); root.add(sea);
  b.build(root);
};

// ======================================================================================================
// the running track (three lanes, a start line, a stand behind) and the park lawn with the three rings
// ======================================================================================================
export const buildTrack = (root: THREE.Object3D) => {
  const b = new Batch(), X = TRACK.x;
  ground(b, X, 70, lam("yInfield", () => ({ map: rep(grassHD(), 1, 1), color: "#a8c97a" })));
  b.add(quad(V(X - 40, D0 + 0.01, 1.8), V(X + 40, D0 + 0.01, 1.8), V(X + 40, D0 + 0.01, -2.2), V(X - 40, D0 + 0.01, -2.2), 8, 1), lam("yTrackM", () => ({ map: rep(trackTex(), 1, 1) })));
  b.add(quad(V(X + 1.6, D0 + 0.015, 1.8), V(X + 1.75, D0 + 0.015, 1.8), V(X + 1.75, D0 + 0.015, -2.2), V(X + 1.6, D0 + 0.015, -2.2)), lam("yStartLine", () => ({ color: "#f6f1e6" })));
  // the stand: stepped rows of coloured seats behind the track
  const cols = ["#e2453c", "#3f6fb5", "#f3b23a", "#7fbf4a"];
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(X - 30, D0, -6 - k * 0.8), V(X + 30, D0 + 0.5 + k * 0.5, -5.2 - k * 0.8)), lam("yStand" + (k % 4), () => ({ color: cols[k % 4] })));
  b.add(boxGeo(V(X - 30, D0, -11), V(X + 30, D0 + 4.5, -10.6)), lam("yStandBack", () => ({ color: "#e9e4d6" })));
  // starting blocks in each lane
  for (const z of [-1.1, 0, 1.1]) b.add(boxGeo(V(X + 1.0, D0, z - 0.15), V(X + 1.3, D0 + 0.12, z + 0.15)), lam("yBlocks", () => ({ color: "#2f3440" })));
  b.build(root);
};
export const buildPark = (root: THREE.Object3D) => {
  const b = new Batch(), X = PARK.x;
  ground(b, X, 70, lam("yParkG", () => ({ map: rep(grassHD(), 1, 1), color: "#b8d08a" })));
  const rings = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false }));
  rings.position.set(X, D0 + 0.02, 0); rings.layers.set(NOINK); root.add(rings);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, rr = 9 + r01(i, 9) * 4; cone(b, X + Math.cos(a) * rr, Math.sin(a) * rr - 3, 3.5 + r01(i, 10) * 2, i % 2 ? "#3f7a3a" : "#4f8a3a"); }
  bench(b, X - 5.2, -5.0, 0.3); bench(b, X + 5.4, -4.8, -0.3);
  b.build(root);
};

// ======================================================================================================
// the exam bed in the lab (ultrasound)
// ======================================================================================================
export const buildExam = (root: THREE.Object3D) => {
  const b = new Batch(), { x, z, top } = EXAM;
  b.add(boxGeo(V(x - 0.95, top - 0.12, z - 0.35), V(x + 0.95, top, z + 0.35)), lam("yExamPad", () => ({ color: "#9fd0c9" })));
  b.add(boxGeo(V(x - 0.85, D0, z - 0.25), V(x + 0.85, top - 0.12, z + 0.25)), lam("yExamBase", () => ({ color: "#e9e4d6" })));
  b.add(boxGeo(V(x - 0.95, top, z - 0.36), V(x + 0.95, top + 0.01, z + 0.36)), lam("yExamSheet", () => ({ color: "#f8f6f0" })));
  // the ultrasound cart beside the bed
  b.add(boxGeo(V(x + 1.25, D0, z - 0.25), V(x + 1.7, D0 + 0.85, z + 0.2)), lam("yCart", () => ({ color: "#d9dde3" })));
  b.build(root);
};
