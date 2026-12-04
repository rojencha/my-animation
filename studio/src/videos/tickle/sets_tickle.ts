// "Tickle Robot" props: the lab table with the tickle robot (yellow base, red delay knob, two-part arm, a feather),
// and a small copy of the robot on Leo's bed for the ending. world.ts poses the arms every frame.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { D0, RTABLE, ROBOT, HOMEBOT } from "./story";

const featherTex = () => ctex("tFeather", 128, 384, (g) => {
  g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 128, 384);
  g.fillStyle = "#ff8ac2"; g.strokeStyle = "#241726"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(64, 370); g.quadraticCurveTo(10, 200, 64, 12); g.quadraticCurveTo(118, 200, 64, 370); g.fill(); g.stroke();
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 380); g.lineTo(64, 30); g.stroke();
  g.strokeStyle = "rgba(36,23,38,0.5)"; g.lineWidth = 3; for (let y = 60; y < 340; y += 26) { g.beginPath(); g.moveTo(64, y); g.lineTo(28, y - 20); g.moveTo(64, y); g.lineTo(100, y - 20); g.stroke(); }
});

export type Bot = { root: THREE.Group; arm1: THREE.Group; arm2: THREE.Group; knob: THREE.Mesh };
const makeBot = (parent: THREE.Object3D, at: [number, number, number], sc: number): Bot => {
  const root = new THREE.Group(); root.position.set(...at); root.scale.setScalar(sc); parent.add(root);
  const yellow = lam("tBotYellow", () => ({ color: "#f3c43a" })), grey = lam("tBotGrey", () => ({ color: "#5a5f6e" })), white = lam("tBotWhite", () => ({ color: "#f4f1ea" }));
  const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  root.add(box(0.32, 0.12, 0.26, yellow, 0, 0.06, 0));
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 18).rotateX(Math.PI / 2), lam("tKnob", () => ({ color: "#e2453c" })));
  knob.position.set(0.08, 0.06, 0.14); knob.castShadow = true; root.add(knob);
  root.add(box(0.008, 0.03, 0.006, white, 0.08, 0.075, 0.157)); // knob pointer (rotates with the knob in world.ts? kept simple)
  root.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 16), grey).translateY(0.16));
  // arm 1 pivots at the shoulder (top of the post); arm 2 at the elbow; the feather at the wrist
  const arm1 = new THREE.Group(); arm1.position.set(0, 0.2, 0); root.add(arm1);
  arm1.add(box(0.04, 0.34, 0.05, yellow, 0, 0.17, 0));
  arm1.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), grey));
  const arm2 = new THREE.Group(); arm2.position.set(0, 0.34, 0); arm1.add(arm2);
  arm2.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), grey));
  arm2.add(box(0.035, 0.28, 0.045, yellow, 0, 0.14, 0));
  const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.21), new THREE.MeshBasicMaterial({ map: featherTex(), transparent: true, side: THREE.DoubleSide, alphaTest: 0.1 }));
  feather.position.set(0, 0.36, 0); feather.layers.set(NOINK); arm2.add(feather);
  return { root, arm1, arm2, knob };
};

export type Robots = { lab: Bot; home: Bot };
export const buildRobots = (root: THREE.Object3D): Robots => {
  const b = new Batch();
  const { x, z, top } = RTABLE;
  b.add(boxGeo(V(x - 0.55, top - 0.04, z - 0.35), V(x + 0.55, top, z + 0.35)), lam("tTableTop", () => ({ color: "#e9e4d6" })));
  for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) b.add(boxGeo(V(x + dx - 0.025, D0, z + dz - 0.025), V(x + dx + 0.025, top - 0.04, z + dz + 0.025)), lam("tTableLeg", () => ({ color: "#5a5f6e" })));
  b.build(root);
  const lab = makeBot(root, ROBOT, 1.0);
  const home = makeBot(root, HOMEBOT, 0.55);
  return { lab, home };
};
