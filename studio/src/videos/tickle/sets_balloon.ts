// The places of "Paper Balloons Over America" (coordinates from story.ts):
//  * the launch beach in Japan: sand, the sea to the horizon, pines, the launch pad (posts, ropes, gas cylinders)
//  * the sky: a cloud sea far below the jet stream (a glowing scrolling ribbon) and the open ocean for the low shots
//  * the school-hall workshop: plank floor, tall windows, long tables with paper panels and paste pots
//  * the US newsroom: desks, typewriters, telephones, a radio microphone, a live wall map of North America
//  * the Japanese command room: wood panels, the Pacific map table, a radio set
//  * the power works at night: a factory block with lit windows (they die), stacks, poles and wires
//  * the Oregon forest: golden ground, pines, the picnic blanket, the memorial stone
//  * the balloon itself (washi paper envelope, shroud lines, the ballast ring with sandbags and a bomb) and a fleet
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rep, planksHD, grassHD, stoneHD } from "./paint";
import { NOINK } from "./ink";
import { Pen } from "./toon";
import { D0, PAD, SKY, SHOP, SHOP_TABLE_Z, NEWS, NMAP, NMAP_W, NMAP_H, CMD, MAPT, RADIO, PLANT, FOREST, BLANKET, STONE, MICRO, EDITOR, ANNOUNCER } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const r01 = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- painted textures ----------------
const sandTex = () => ctex("bSand", 1024, 1024, (g, r) => {
  g.fillStyle = "#dcc08e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = ["#c9a874", "#e8d2a6", "#b8955f", "#f0e0bc"][Math.floor(r() * 4)]; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 2, 2 + r() * 2); }
  g.strokeStyle = "rgba(150,115,70,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const y = r() * 1024; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 10 * Math.sin(x / 90 + i)); g.stroke(); }
});
const seaTex = (key: string, a: string, b: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = b; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 420; i++) { const x = r() * 1024, y = r() * 1024, w = 14 + r() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 160; i++) { g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 8 + r() * 10, 2, 0, 0, Math.PI * 2); g.fill(); }
});
/** washi paper: cream gores with darker glued seams, fibres and patch marks */
const paperTex = () => ctex("bPaper", 1024, 512, (g, r) => {
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(${200 + r() * 40},${180 + r() * 30},${130 + r() * 30},0.25)`; g.fillRect(i * 1024 / 22, 0, 1024 / 22, 512); }
  g.strokeStyle = "rgba(150,120,80,0.8)"; g.lineWidth = 4;
  for (let i = 0; i <= 22; i++) { const x = (i * 1024) / 22; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.strokeStyle = "rgba(170,140,95,0.45)"; g.lineWidth = 2;
  for (let y = 40; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + 4); g.stroke(); }
  for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(160,130,90,${0.15 + r() * 0.2})`; g.lineWidth = 1; const x = r() * 1024, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 20 - 10, y + r() * 8); g.stroke(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = "rgba(225,205,160,0.9)"; const x = r() * 1024, y = 60 + r() * 380; g.fillRect(x, y, 30 + r() * 30, 22 + r() * 20); g.strokeStyle = "rgba(150,120,80,0.6)"; g.strokeRect(x, y, 30, 22); }
});
const cloudSeaTex = () => ctex("bCloudSea", 1024, 1024, (g, r) => {
  g.fillStyle = "#cfdcf2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 320; i++) {
    const x = r() * 1024, y = r() * 1024, rr = 30 + r() * 70;
    const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.3, rr * 0.1, x, y, rr);
    gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.7, "rgba(240,245,255,0.6)"); gr.addColorStop(1, "rgba(200,215,240,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
});
const wallTex = (key: string, top: string, low: string, rail: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = top; g.fillRect(0, 0, 512, 300); g.fillStyle = low; g.fillRect(0, 300, 512, 212);
  g.fillStyle = rail; g.fillRect(0, 292, 512, 16);
  g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 3; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 308); g.lineTo(x, 512); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,70,50,${0.02 + r() * 0.04})`; g.beginPath(); g.arc(r() * 512, r() * 300, 20 + r() * 50, 0, Math.PI * 2); g.fill(); }
});
const woodPanel = () => ctex("bWoodPanel", 512, 512, (g, r) => {
  g.fillStyle = "#7a4a2a"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) {
    g.fillStyle = "#8a5a34"; g.fillRect(x + 10, 10, 108, 492);
    g.strokeStyle = "rgba(60,35,20,0.7)"; g.lineWidth = 4; g.strokeRect(x + 10, 10, 108, 492);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(70,40,20,${0.2 + r() * 0.2})`; g.lineWidth = 2; g.beginPath(); const y = 20 + r() * 470; g.moveTo(x + 14, y); g.bezierCurveTo(x + 50, y + 8, x + 80, y - 8, x + 114, y + 3); g.stroke(); }
  }
});
/** the Pacific map on the command table: Japan on the left, North America on the right */
const pacificTex = () => ctex("bPacific", 1024, 640, (g) => {
  g.fillStyle = "#4f86b8"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 2; for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y <= 640; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  const land = (pts: number[][], col = "#d9c58f") => { g.fillStyle = col; g.strokeStyle = "#3a2e2a"; g.lineWidth = 5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
  land([[0, 120], [70, 100], [120, 160], [90, 240], [40, 300], [0, 320]]); // Asia edge
  land([[150, 160], [190, 150], [210, 210], [200, 290], [170, 360], [140, 400], [120, 380], [150, 300], [160, 230]]); // Japan
  land([[1024, 40], [900, 30], [860, 90], [900, 150], [930, 240], [940, 330], [960, 420], [1000, 520], [1024, 560]]); // North America
  g.fillStyle = "#2c3d6e"; g.font = "bold 40px sans-serif"; // compass rose
  g.strokeStyle = "#f4efe2"; g.lineWidth = 4; g.beginPath(); g.arc(520, 520, 50, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(520, 455); g.lineTo(535, 520); g.lineTo(520, 585); g.lineTo(505, 520); g.closePath(); g.fillStyle = "#f4efe2"; g.fill();
});
const windowsTex = () => ctex("bPlantWin", 1024, 512, (g) => {
  g.fillStyle = "#000000"; g.fillRect(0, 0, 1024, 512);
  for (let y = 40; y < 480; y += 110) for (let x = 30; x < 1000; x += 96) { g.fillStyle = (x * 7 + y) % 5 === 0 ? "#7a5a20" : "#ffd27a"; g.fillRect(x, y, 60, 60); }
});
const concreteTex = () => ctex("bConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#9a9488"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${60 + r() * 80},${60 + r() * 70},${60 + r() * 60},0.25)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(50,45,40,0.5)"; g.lineWidth = 3; for (let y = 0; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
const checkTex = () => ctex("bCheck", 256, 256, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(200,40,40,0.75)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, 256); g.fillRect(0, i * 32, 256, 32); }
});
const plaqueTex = () => ctex("bPlaque", 512, 384, (g) => {
  g.fillStyle = "#8f8a82"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#6b5a3a"; g.fillRect(120, 70, 272, 220); g.strokeStyle = "#c9a86a"; g.lineWidth = 8; g.strokeRect(130, 80, 252, 200);
  g.fillStyle = "#c9a86a"; for (let i = 0; i < 6; i++) g.fillRect(160, 110 + i * 28, 192 - (i % 2) * 40, 8);
});

// ---------------- the balloon ----------------
/** one 10 m washi balloon: envelope, 16 shroud lines, the ballast ring (sandbags + bomb). set() poses it per frame. */
export class Balloon {
  g = new THREE.Group();
  private env: THREE.Mesh; private lines: THREE.LineSegments; private ring = new THREE.Group(); private bags: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D) {
    const paper = lam("bPaperMat", () => ({ map: paperTex() }));
    this.env = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), paper); this.env.castShadow = true; this.env.receiveShadow = true;
    this.g.add(this.env);
    // a little valve cap on top, the appendix sleeve at the bottom
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.3, 16), lam("bValve", () => ({ color: "#5a5f6e" }))); cap.position.y = 5.1; this.env.add(cap);
    const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(16 * 6), 3));
    this.lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: "#3a2e2a" })); this.lines.frustumCulled = false; this.g.add(this.lines);
    const dark = lam("bRing", () => ({ color: "#3a3d47" })), bag = lam("bSandbag", () => ({ color: "#b5996a" })), bomb = lam("bBomb", () => ({ color: "#4a5040" }));
    const tor = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 10, 40).rotateX(Math.PI / 2), dark); this.ring.add(tor);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.16), bag);
      m.position.set(Math.cos(a) * 0.75, -0.24, Math.sin(a) * 0.75); m.castShadow = true; this.bags.push(m); this.ring.add(m);
    }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.75, 16), bomb); body.position.y = -0.75; this.ring.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), bomb); nose.position.y = -1.12; this.ring.add(nose);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.04), dark); fin.position.y = -0.38; this.ring.add(fin, fin.clone().rotateY(Math.PI / 2));
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.34), lam("bBaro", () => ({ color: "#8a8f9a" }))); box.position.y = 0.1; this.ring.add(box);
    this.g.add(this.ring);
    this.g.visible = false;
    root.add(this.g);
  }
  /** pos = envelope centre; drop = metres from the centre down to the ring; flat < 1 squashes a deflated envelope; bags = sandbags left */
  set(pos: THREE.Vector3, s: number, drop = 9.5, flat = 1, bags = 8) {
    this.g.visible = true; this.g.position.copy(pos); this.g.scale.setScalar(s);
    this.env.scale.set(1 + (1 - flat) * 0.6, 1.05 * flat, 1 + (1 - flat) * 0.35);
    this.env.rotation.set(flat < 0.9 ? 0.3 : 0, flat < 0.9 ? 0.5 : 0, flat < 0.9 ? 0.22 : 0); // a deflated envelope slumps and leans
    const rigged = flat > 0.9;
    this.lines.visible = this.ring.visible = rigged;
    if (!rigged) return;
    this.ring.position.set(0, -drop, 0);
    const p = this.lines.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, e = -0.55;
      p.setXYZ(i * 2, Math.cos(a) * 5 * Math.cos(e), 5 * 1.05 * Math.sin(e), Math.sin(a) * 5 * Math.cos(e));
      p.setXYZ(i * 2 + 1, Math.cos(a) * 0.7, -drop + 0.02, Math.sin(a) * 0.7);
    }
    p.needsUpdate = true;
    this.bags.forEach((b, i) => (b.visible = i < bags));
  }
  hide() { this.g.visible = false; }
  /** world position of the ring (for the falling sandbag) */
  ringAt(out: THREE.Vector3) { return this.ring.getWorldPosition(out); }
}

/** the sky full of balloons over the beach ("nine thousand times"): instanced envelopes rising out to sea */
export class Fleet {
  private mesh: THREE.InstancedMesh; private m = new THREE.Matrix4();
  constructor(root: THREE.Object3D) {
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(5, 24, 16), lam("bPaperMat", () => ({ map: paperTex() })), 90);
    this.mesh.visible = false; this.mesh.frustumCulled = false; root.add(this.mesh);
  }
  set(f: number, on: boolean) {
    this.mesh.visible = on;
    if (!on) return;
    for (let i = 0; i < 90; i++) {
      const d = 40 + r01(i, 1) * 360, a = -0.9 + r01(i, 2) * 1.8, rise = (f - 60) * (0.08 + 0.05 * r01(i, 3));
      const x = PAD[0] + Math.sin(a) * d, z = PAD[2] - Math.cos(a) * d, y = D0 + 12 + r01(i, 4) * (20 + d * 0.25) + rise;
      this.m.makeScale(1, 1.05, 1).setPosition(x, y, z);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** the jet stream: a long glowing tube whose stripes scroll east */
export class JetStream {
  private mesh: THREE.Mesh; private tex: THREE.CanvasTexture;
  constructor(root: THREE.Object3D) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) { const x = SKY.x - 400 + i * 30; pts.push(V(x, SKY.hi - 4 + 7 * Math.sin(i * 0.45), -6 + 9 * Math.sin(i * 0.3 + 1))); }
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 64;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = "rgba(120,200,255,0.35)"; g.fillRect(0, 0, 512, 64);
    for (let x = 0; x < 512; x += 64) { g.fillStyle = gr; g.globalAlpha = 0.8; g.fillRect(x, 0, 26, 64); }
    this.tex = new THREE.CanvasTexture(cv); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping; this.tex.repeat.set(30, 1);
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, color: new THREE.Color(1.6, 2.2, 2.8), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 5, 16, false), mat);
    this.mesh.layers.set(NOINK); this.mesh.visible = false; root.add(this.mesh);
  }
  set(f: number, on: boolean) { this.mesh.visible = on; if (on) this.tex.offset.x = -f * 0.05; }
}

/** the newsroom wall map: North America with drop pins appearing top to bottom (n = 0..1) */
export class MapWall {
  private cv = document.createElement("canvas"); private tex: THREE.CanvasTexture; private mesh: THREE.Mesh; private last = -1;
  constructor(root: THREE.Object3D) {
    this.cv.width = 1024; this.cv.height = 768;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(NMAP_W, NMAP_H), lam("bMapWall", () => ({ map: this.tex })));
    this.mesh.position.set(NMAP[0], NMAP[1], NMAP[2] + 0.02); this.mesh.receiveShadow = true; root.add(this.mesh);
    this.draw(0);
  }
  private draw(n: number) {
    const g = this.cv.getContext("2d")!;
    g.fillStyle = "#e9dcb8"; g.fillRect(0, 0, 1024, 768);
    g.fillStyle = "#9cc3dc"; g.fillRect(24, 24, 976, 720);
    g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 2; for (let x = 24; x < 1000; x += 80) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 744); g.stroke(); }
    // North America (rough cartoon outline): Alaska top-left, the west coast down to Mexico
    const na = [[90, 90], [250, 60], [380, 120], [520, 80], [700, 70], [860, 110], [930, 200], [880, 300], [900, 380], [820, 470], [760, 520], [640, 560], [560, 640], [470, 720], [420, 700], [380, 610], [330, 520], [300, 430], [270, 330], [230, 250], [180, 200], [120, 210], [70, 160]];
    g.fillStyle = "#e4cf8c"; g.strokeStyle = "#3a2e2a"; g.lineWidth = 6; g.beginPath(); na.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(90,70,50,0.5)"; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(300, 260); g.lineTo(860, 260); g.stroke(); g.beginPath(); g.moveTo(380, 560); g.lineTo(700, 520); g.stroke(); g.setLineDash([]);
    // drop pins along the west, top (Alaska) to bottom (Mexico)
    const pins = [[150, 140], [230, 200], [290, 300], [320, 360], [360, 330], [300, 420], [420, 380], [350, 480], [470, 300], [400, 560], [430, 640], [560, 420]];
    const k = Math.round(n * pins.length);
    for (let i = 0; i < k; i++) { const [x, y] = pins[i]; g.fillStyle = "#e2453c"; g.strokeStyle = "#2a1a1a"; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 22, 14, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x, y + 6); g.stroke(); }
    g.strokeStyle = "#6b4a2a"; g.lineWidth = 18; g.strokeRect(9, 9, 1006, 750);
  }
  set(n: number) { const q = Math.round(n * 12); if (q !== this.last) { this.last = q; this.draw(q / 12); this.tex.needsUpdate = true; } }
}

// ---------------- builders ----------------
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, at?: THREE.Matrix4) => {
  const me = new THREE.Mesh(geo, m); if (at) me.applyMatrix4(at); me.castShadow = true; me.receiveShadow = true; g.add(me); return me;
};
/** a toon pine: trunk + 3 stacked cones */
const pine = (b: Batch, x: number, z: number, h: number, dark = "#2f5a3a") => {
  b.add(new THREE.CylinderGeometry(0.09 * h / 4, 0.14 * h / 4, h * 0.35, 8), lam("bTrunk", () => ({ color: "#6b4a2a" })), M4(x, D0 + h * 0.17, z));
  for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry(h * (0.3 - k * 0.07), h * 0.42, 10), lam("bPine" + dark, () => ({ color: dark })), M4(x, D0 + h * (0.38 + k * 0.2), z));
};

export const buildBeach = (root: THREE.Object3D) => {
  const b = new Batch();
  b.add(quad(V(-150, D0, 60), V(150, D0, 60), V(150, D0, -28), V(-150, D0, -28), 30, 9), lam("bSand", () => ({ map: sandTex() })));
  // the sea to the horizon (the fog swallows it) and a strip of wet sand
  b.add(quad(V(-1500, D0 - 0.05, -26), V(800, D0 - 0.05, -26), V(800, D0 - 0.05, -900), V(-1500, D0 - 0.05, -900), 90, 35), lam("bSea", () => ({ map: seaTex("bSeaT", "#3f7fb0", "rgba(255,255,255,0.45)") })));
  b.add(quad(V(-150, D0 + 0.01, -24), V(150, D0 + 0.01, -24), V(150, D0 + 0.01, -28), V(-150, D0 + 0.01, -28)), lam("bWet", () => ({ color: "#b39a6e" })));
  // the pad: four posts with ropes, sandbag piles, two gas cylinders on a cart, crates
  const wood = lam("bPost", () => ({ color: "#8a5a34" })), rope = lam("bRope", () => ({ color: "#d8c08a" }));
  for (const [dx, dz] of [[-3.2, -3], [3.2, -3], [-3.2, 3], [3.2, 3]]) {
    b.add(new THREE.CylinderGeometry(0.1, 0.12, 1.6, 8), wood, M4(PAD[0] + dx, D0 + 0.8, PAD[2] + dz));
    b.add(new THREE.CylinderGeometry(0.02, 0.02, Math.hypot(dx, dz) * 0.9, 6).rotateZ(Math.PI / 2).rotateY(Math.atan2(dz, -dx)), rope, M4(PAD[0] + dx * 0.55, D0 + 0.6, PAD[2] + dz * 0.55));
  }
  for (let i = 0; i < 7; i++) b.add(new THREE.BoxGeometry(0.5, 0.25, 0.32), lam("bSandbag", () => ({ color: "#b5996a" })), M4(PAD[0] - 5 + (i % 4) * 0.52, D0 + 0.13 + Math.floor(i / 4) * 0.25, PAD[2] + 4.2));
  for (const dx of [5, 5.6]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 14).rotateZ(Math.PI / 2), lam("bGasTank", () => ({ color: "#3f6f5a" })), M4(PAD[0] + dx, D0 + 0.5, PAD[2] + 3.4 + (dx - 5)));
  for (const [x, z] of [[-6.5, 0], [-7.2, 1], [6.8, -2]]) b.add(boxGeo(V(PAD[0] + x - 0.45, D0, PAD[2] + z - 0.35), V(PAD[0] + x + 0.45, D0 + 0.7, PAD[2] + z + 0.35)), lam("bCrate", () => ({ color: "#b5864e" })));
  // pines along the dunes, a far ridge
  for (let i = 0; i < 16; i++) pine(b, -40 + i * 6 + r01(i, 5) * 3, 10 + r01(i, 6) * 14, 7 + r01(i, 7) * 4, "#2f4f3a");
  for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(40 + i * 8, 26 + i * 6, 6), lam("bRidge", () => ({ color: "#4a5a6e" })), M4(-120 + i * 70, D0 + 10, 90 + (i % 2) * 20));
  b.build(root);
};

export const buildSky = (root: THREE.Object3D) => {
  const b = new Batch();
  // the cloud sea under the jet stream (seen from above only) and the open ocean far below the low shots
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(cloudSeaTex(), 30, 30), color: new THREE.Color(1.15, 1.15, 1.2) }));
  cs.position.set(SKY.x, SKY.cloud, 0); cs.layers.set(NOINK); root.add(cs);
  b.add(quad(V(SKY.x - 1500, D0 - 0.5, 2500), V(SKY.x + 2500, D0 - 0.5, 2500), V(SKY.x + 2500, D0 - 0.5, -2500), V(SKY.x - 1500, D0 - 0.5, -2500), 128, 160), lam("bOcean", () => ({ map: seaTex("bOceanT", "#2f6fa8", "rgba(255,255,255,0.5)") })));
  b.build(root, false);
};

export const buildShop = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = SHOP;
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), (x1 - x0) / 3, (z1 - z0) / 3), lam("bShopFloor", () => ({ map: planksHD() })));
  const wall = lam("bShopWall", () => ({ map: wallTex("bShopWallT", "#e8dcc0", "#8a5a34", "#5a3a22") }));
  const W = (a: THREE.Vector3, c: THREE.Vector3, len: number) => walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z), len / 4, 2), wall);
  W(V(x0, 0, z0), V(x1, 0, z0), x1 - x0); W(V(x0, 0, z1), V(x0, 0, z0), z1 - z0); W(V(x1, 0, z0), V(x1, 0, z1), z1 - z0);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), lam("bShopCeil", () => ({ color: "#6b4a2a" })));
  walls.build(root, false);
  for (let i = 0; i < 4; i++) b.add(boxGeo(V(x0, D0 + h - 0.6, z0 + 1 + i * 3.5), V(x1, D0 + h - 0.3, z0 + 1.3 + i * 3.5)), lam("bBeam", () => ({ color: "#5a3a22" })));
  // tall glowing windows on the back wall
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.2), glowMat("bShopWin", "#fff1cf", 1.25)); m.position.set(x0 + 2.2 + i * 3.8, D0 + 6.5, z0 + 0.03); m.layers.set(NOINK); root.add(m); }
  // two long tables with paper panels, paste pots and brushes, a rack of hanging panels
  const top = lam("bTable", () => ({ color: "#b5864e" })), leg = lam("bTableLeg", () => ({ color: "#6b4a2a" })), sheet = lam("bSheet", () => ({ color: "#f2e8d0" }));
  for (const tz of [SHOP_TABLE_Z, SHOP_TABLE_Z + 2.6]) {
    b.add(boxGeo(V(x0 + 1.5, D0 + 0.72, tz - 0.45), V(x1 - 1.5, D0 + 0.78, tz + 0.45)), top);
    for (const lx of [x0 + 1.7, x1 - 1.7]) for (const lz of [tz - 0.38, tz + 0.38]) b.add(boxGeo(V(lx - 0.05, D0, lz - 0.05), V(lx + 0.05, D0 + 0.72, lz + 0.05)), leg);
    for (let i = 0; i < 7; i++) {
      const x = x0 + 2.4 + i * 1.6;
      b.add(boxGeo(V(x - 0.45, D0 + 0.78, tz - 0.3), V(x + 0.45, D0 + 0.785, tz + 0.3)), sheet);
      b.add(new THREE.CylinderGeometry(0.08, 0.07, 0.12, 12), lam("bPastePot", () => ({ color: "#7a8fa8" })), M4(x + 0.6, D0 + 0.84, tz + 0.2));
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), lam("bPaste", () => ({ color: "#e8e2cf" })), M4(x + 0.6, D0 + 0.905, tz + 0.2));
    }
  }
  for (let i = 0; i < 8; i++) b.add(boxGeo(V(x0 + 1 + i * 0.75, D0 + 1.2, z1 - 0.25), V(x0 + 1.6 + i * 0.75, D0 + 2.6, z1 - 0.24)), sheet);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 7, 6).rotateZ(Math.PI / 2), lam("bRope", () => ({ color: "#d8c08a" })), M4(x0 + 3.9, D0 + 2.62, z1 - 0.24));
  b.build(root);
};

export const buildNews = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = NEWS;
  b.add(quad(V(x0, D0, z1 + 2), V(x1, D0, z1 + 2), V(x1, D0, z0), V(x0, D0, z0), 3, 2), lam("bNewsFloor", () => ({ map: planksHD() })));
  const wall = lam("bNewsWall", () => ({ map: wallTex("bNewsWallT", "#d9cf9e", "#4f6a5a", "#2f3f35") }));
  const W = (a: THREE.Vector3, c: THREE.Vector3, len: number) => walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z), len / 3, 1), wall);
  W(V(x0, 0, z0), V(x1, 0, z0), x1 - x0); W(V(x0, 0, z1 + 2), V(x0, 0, z0), z1 - z0 + 2); W(V(x1, 0, z0), V(x1, 0, z1 + 2), z1 - z0 + 2);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), lam("bNewsCeil", () => ({ color: "#efe6cf" })));
  walls.build(root, false);
  // desks with typewriters, paper stacks, telephones; the editor's desk; a radio microphone on a stand
  const desk = lam("bDesk", () => ({ color: "#7a4a2a" })), tw = lam("bTypewriter", () => ({ color: "#2a2833" })), paper = lam("bNewsPaper", () => ({ color: "#f4efe2" }));
  const desks: [number, number][] = [[EDITOR[0], EDITOR[2] - 0.55], [301.5, -0.9], [303.0, 1.2], [297.6, -1.6], [300.6, 1.8]];
  for (const [x, z] of desks) {
    b.add(boxGeo(V(x - 0.7, D0 + 0.7, z - 0.35), V(x + 0.7, D0 + 0.76, z + 0.35)), desk);
    b.add(boxGeo(V(x - 0.66, D0, z - 0.3), V(x - 0.3, D0 + 0.7, z + 0.3)), desk);
    b.add(boxGeo(V(x - 0.1, D0 + 0.76, z - 0.12), V(x + 0.25, D0 + 0.9, z + 0.14)), tw);
    b.add(boxGeo(V(x - 0.05, D0 + 0.9, z - 0.13), V(x + 0.2, D0 + 1.04, z - 0.11)), paper);
    for (let k = 0; k < 4; k++) b.add(boxGeo(V(x + 0.35, D0 + 0.76 + k * 0.012, z - 0.1 + k * 0.01), V(x + 0.6, D0 + 0.77 + k * 0.012, z + 0.14 + k * 0.01)), paper);
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 12), tw, M4(x - 0.45, D0 + 0.8, z + 0.05));
  }
  const [ax, , az] = ANNOUNCER;
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.45, 8), lam("bMicStand", () => ({ color: "#b9c0c8" })), M4(ax + 0.32, D0 + 0.72, az + 0.25));
  b.add(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 16), tw, M4(ax + 0.32, D0 + 0.015, az + 0.25));
  b.add(new THREE.CapsuleGeometry(0.06, 0.12, 6, 12), lam("bMic", () => ({ color: "#c9ccd2" })), M4(ax + 0.32, D0 + 1.5, az + 0.25));
  // pendant lamps (glow), a window with blinds on the side wall
  for (const x of [298.4, 301.6]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), glowMat("bNewsLamp", "#ffe2a0", 1.1)); m.position.set(x, D0 + h - 0.45, -0.3); m.layers.set(NOINK); root.add(m); }
  const blinds = ctex("bBlinds", 256, 256, (g) => { g.fillStyle = "#e8e4d6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c9c4b4"; for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 256, 4); });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), lam("bBlindsM", () => ({ map: blinds }))); bl.position.set(x0 + 0.02, D0 + 1.8, -0.5); bl.rotation.y = Math.PI / 2; root.add(bl);
  b.build(root);
};

export const buildCmd = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = CMD;
  b.add(quad(V(x0, D0, z1 + 2), V(x1, D0, z1 + 2), V(x1, D0, z0), V(x0, D0, z0), 3, 2), lam("bCmdFloor", () => ({ map: planksHD() })));
  const panel = lam("bCmdWall", () => ({ map: woodPanel() }));
  const W = (a: THREE.Vector3, c: THREE.Vector3, len: number) => walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z), len / 2.5, 1), panel);
  W(V(x0, 0, z0), V(x1, 0, z0), x1 - x0); W(V(x0, 0, z1 + 2), V(x0, 0, z0), z1 - z0 + 2); W(V(x1, 0, z0), V(x1, 0, z1 + 2), z1 - z0 + 2);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 2), V(x0, D0 + h, z1 + 2)), lam("bCmdCeil", () => ({ color: "#4a3020" })));
  walls.build(root, false);
  // the map table (Pacific map on top), the radio set on a side table, a wall clock, chairs
  const [mx, my, mz] = MAPT;
  b.add(boxGeo(V(mx - 1.0, my - 0.08, mz - 0.62), V(mx + 1.0, my, mz + 0.62)), lam("bMapTable", () => ({ color: "#5a3a22" })));
  for (const [dx, dz] of [[-0.9, -0.55], [0.9, -0.55], [-0.9, 0.55], [0.9, 0.55]]) b.add(boxGeo(V(mx + dx - 0.05, D0, mz + dz - 0.05), V(mx + dx + 0.05, my - 0.08, mz + dz + 0.05)), lam("bTableLeg", () => ({ color: "#6b4a2a" })));
  const mapTop = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.15).rotateX(-Math.PI / 2), lam("bPacific", () => ({ map: pacificTex() })));
  mapTop.position.set(mx, my + 0.005, mz); mapTop.receiveShadow = true; root.add(mapTop);
  const [rx, ry, rz] = RADIO;
  b.add(boxGeo(V(rx - 0.6, D0, rz - 0.35), V(rx + 0.6, ry, rz + 0.35)), lam("bSideTable", () => ({ color: "#6b4a2a" })));
  b.add(boxGeo(V(rx - 0.4, ry, rz - 0.22), V(rx + 0.4, ry + 0.45, rz + 0.22)), lam("bRadio", () => ({ color: "#3a3d47" })));
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12).rotateX(Math.PI / 2), lam("bKnob" + i, () => ({ color: ["#d9b04a", "#c9ccd2", "#d9b04a"][i] })), M4(rx - 0.22 + i * 0.22, ry + 0.14, rz + 0.235));
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.14), glowMat("bRadioDial", "#ffcf7a", 0.9)); dial.position.set(rx, ry + 0.32, rz + 0.226); dial.layers.set(NOINK); root.add(dial);
  b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 24).rotateX(Math.PI / 2), lam("bClock", () => ({ color: "#f4efe2" })), M4(x0 + 2.2, D0 + 2.4, z0 + 0.05));
  b.build(root);
};

export type Plant = { lit: THREE.Mesh };
export const buildPlant = (root: THREE.Object3D): Plant => {
  const b = new Batch();
  b.add(quad(V(PLANT.x - 120, D0, 80), V(PLANT.x + 120, D0, 80), V(PLANT.x + 120, D0, -160), V(PLANT.x - 120, D0, -160), 40, 40), lam("bGround", () => ({ map: rep(grassHD(), 1, 1), color: "#8c9070" })));
  // the works: a long block with a lit window grid, two tall stacks, a water tower, a fence
  const conc = lam("bConc", () => ({ map: concreteTex() }));
  b.add(boxGeo(V(PLANT.x + 4, D0, -34), V(PLANT.x + 34, D0 + 12, -18)), conc);
  b.add(boxGeo(V(PLANT.x + 8, D0 + 12, -30), V(PLANT.x + 22, D0 + 16, -22)), conc);
  for (const x of [PLANT.x + 26, PLANT.x + 30]) b.add(new THREE.CylinderGeometry(0.9, 1.2, 24, 16), lam("bStack", () => ({ color: "#6b625a" })), M4(x, D0 + 12, -27));
  b.add(new THREE.CylinderGeometry(2.2, 2.2, 3, 16), lam("bTank", () => ({ color: "#8a8f9a" })), M4(PLANT.x - 8, D0 + 9, -26));
  for (const dx of [-1.6, 1.6]) for (const dz of [-1.6, 1.6]) b.add(new THREE.CylinderGeometry(0.12, 0.12, 7.5, 6), lam("bTankLeg", () => ({ color: "#5a5f6e" })), M4(PLANT.x - 8 + dx, D0 + 3.75, -26 + dz));
  for (let i = 0; i < 30; i++) b.add(boxGeo(V(PLANT.x - 20 + i * 2, D0, -14), V(PLANT.x - 19.9 + i * 2, D0 + 1.6, -13.9)), lam("bFence", () => ({ color: "#5a5f6e" })));
  b.add(boxGeo(V(PLANT.x - 20, D0 + 1.4, -14), V(PLANT.x + 40, D0 + 1.45, -13.9)), lam("bFence", () => ({ color: "#5a5f6e" })));
  b.build(root);
  const windows = lam("bPlantWin", () => ({ color: "#000000", emissiveMap: windowsTex(), emissive: new THREE.Color(2.2, 2.0, 1.6) })) as THREE.MeshLambertMaterial;
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(28, 10), windows); wm.position.set(PLANT.x + 19, D0 + 6, -17.97); wm.layers.set(NOINK); root.add(wm);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(28, 10), lam("bPlantDark", () => ({ map: windowsTex(), color: "#3a3a48" }))); dark.position.set(PLANT.x + 19, D0 + 6, -17.985); root.add(dark);
  // poles and the three sagging wires along z = wireZ
  const pole = new Batch(), wood = lam("bPole", () => ({ color: "#5a3a22" }));
  for (let i = 0; i < 6; i++) {
    const x = PLANT.x - 30 + i * 12;
    pole.add(new THREE.CylinderGeometry(0.14, 0.18, PLANT.wireY - D0 + 0.8, 8), wood, M4(x, (D0 + PLANT.wireY + 0.8) / 2, PLANT.wireZ));
    pole.add(boxGeo(V(x - 0.08, PLANT.wireY + 0.05, PLANT.wireZ - 1.0), V(x + 0.08, PLANT.wireY + 0.2, PLANT.wireZ + 1.0)), wood);
    if (i < 5) for (const dz of [-0.85, 0, 0.85]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(x + 12 * u, PLANT.wireY + 0.2 - 0.9 * Math.sin(Math.PI * u), PLANT.wireZ + dz)); }
      pole.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 5), lam("bWire", () => ({ color: "#1d1a22" })));
    }
  }
  pole.build(root);
  return { lit: wm };
};

export const buildForest = (root: THREE.Object3D, picnic = true) => {
  const b = new Batch();
  b.add(quad(V(FOREST.x - 120, D0, 80), V(FOREST.x + 120, D0, 80), V(FOREST.x + 120, D0, -160), V(FOREST.x - 120, D0, -160), 40, 40), lam("bForestGround", () => ({ map: rep(grassHD(), 1, 1), color: "#b8a86a" })));
  for (let i = 0; i < 70; i++) {
    const x = FOREST.x - 40 + r01(i, 8) * 80, z = -60 + r01(i, 9) * 66;
    if (Math.abs(x - BLANKET[0]) < 4 && Math.abs(z - BLANKET[2]) < 4) continue;
    if (Math.abs(x - STONE[0]) < 2 && Math.abs(z - STONE[2]) < 2) continue;
    if (z > -4 && Math.abs(x - FOREST.x) < 6) continue;
    pine(b, x, z, 8 + r01(i, 10) * 7, i % 3 ? "#2f5a3a" : "#3d6a3f");
  }
  // the picnic blanket and basket; the memorial stone with its plaque
  if (!picnic) { b.build(root); return; }
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4).rotateX(-Math.PI / 2), lam("bBlanket", () => ({ map: checkTex() })));
  bl.position.set(BLANKET[0], D0 + 0.01, BLANKET[2]); bl.rotation.y = 0.2; bl.receiveShadow = true; root.add(bl);
  b.add(boxGeo(V(BLANKET[0] + 0.4, D0, BLANKET[2] - 0.2), V(BLANKET[0] + 0.85, D0 + 0.3, BLANKET[2] + 0.1)), lam("bBasket", () => ({ color: "#b5864e" })));
  b.add(new THREE.TorusGeometry(0.2, 0.02, 6, 16, Math.PI), lam("bBasket", () => ({ color: "#b5864e" })), M4(BLANKET[0] + 0.625, D0 + 0.3, BLANKET[2] - 0.05));
  const [sx, , sz] = STONE;
  b.add(boxGeo(V(sx - 0.65, D0, sz - 0.25), V(sx + 0.65, D0 + 1.0, sz + 0.25)), lam("bStone", () => ({ map: stoneHD("bStoneT", ["#9a958c", "#8f8a82", "#a39d93", "#87827a"], "#6e6a63") })));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.66), lam("bPlaque", () => ({ map: plaqueTex() })));
  pl.position.set(sx, D0 + 0.55, sz + 0.255); root.add(pl);
  for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(0.08, 8, 6), lam("bFlower" + (i % 3), () => ({ color: ["#f3b23a", "#e2453c", "#f4efe2"][i % 3] })), M4(sx - 0.5 + i * 0.2, D0 + 0.05, sz + 0.45));
  b.build(root);
};

/** the geology bench in the lab: a microscope, sample jars of sand, a tray */
export const buildGeo = (root: THREE.Object3D) => {
  const g = new THREE.Group();
  const [mx, my, mz] = MICRO, black = lam("bScope", () => ({ color: "#2a2833" })), brass = lam("bBrass", () => ({ color: "#c9a24a" }));
  add(g, boxGeo(V(mx - 0.9, my - 0.06, mz - 0.4), V(mx + 0.9, my, mz + 0.4)), lam("bBench", () => ({ color: "#c9a26b" })));
  for (const [dx, dz] of [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]]) add(g, boxGeo(V(mx + dx - 0.04, D0, mz + dz - 0.04), V(mx + dx + 0.04, my - 0.06, mz + dz + 0.04)), lam("bTableLeg", () => ({ color: "#6b4a2a" })));
  add(g, boxGeo(V(mx - 0.12, my, mz - 0.1), V(mx + 0.12, my + 0.04, mz + 0.12)), black);
  add(g, boxGeo(V(mx - 0.03, my + 0.04, mz - 0.1), V(mx + 0.03, my + 0.36, mz - 0.04)), black);
  add(g, new THREE.CylinderGeometry(0.045, 0.04, 0.3, 14), brass, new THREE.Matrix4().makeRotationX(0.35).setPosition(mx, my + 0.36, mz - 0.01));
  add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), black, M4(mx, my + 0.53, mz - 0.06));
  add(g, boxGeo(V(mx - 0.1, my + 0.14, mz - 0.06), V(mx + 0.1, my + 0.16, mz + 0.08)), black);
  for (let i = 0; i < 4; i++) {
    add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), lam("bJar", () => ({ color: "#cfe3f2", transparent: true, opacity: 0.7 })), M4(mx + 0.35 + i * 0.12, my + 0.07, mz + 0.15));
    add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.07, 12), lam("bJarSand", () => ({ color: "#c9a874" })), M4(mx + 0.35 + i * 0.12, my + 0.035, mz + 0.15));
  }
  g.visible = false; root.add(g);
  return g;
};
export { Pen };
