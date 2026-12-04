// "Lending a Hand" props: the threat-monitor arm in the lab, and a small airplane cabin (two seats, a wall with a
// window frame) for the bumpy-flight quick cut.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { D0, SEATS, MONITOR_T } from "./story";

export const buildHandsSets = (root: THREE.Object3D) => {
  const b = new Batch();
  // the monitor arm: a floor stand, a pole, a hinge, and a dark back plate behind the fx screen
  const grey = lam("hPole", () => ({ color: "#5a5f6e" }));
  b.add(boxGeo(V(MONITOR_T[0] - 0.25, D0, MONITOR_T[2] - 0.25), V(MONITOR_T[0] + 0.25, D0 + 0.05, MONITOR_T[2] + 0.25)), grey);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, MONITOR_T[1] - D0 - 0.3, 10), grey, new THREE.Matrix4().setPosition(MONITOR_T[0], (D0 + MONITOR_T[1] - 0.3) / 2, MONITOR_T[2]));
  b.add(boxGeo(V(MONITOR_T[0] - 0.42, MONITOR_T[1] - 0.3, MONITOR_T[2] - 0.06), V(MONITOR_T[0] + 0.42, MONITOR_T[1] + 0.3, MONITOR_T[2] - 0.02)), lam("hMonBack", () => ({ color: "#2f3440" })));
  // the plane cabin: floor, a curved-looking wall behind the seats, two seats, an overhead bin
  const { x, z } = SEATS;
  b.add(quad(V(x - 2, D0, z + 2), V(x + 2, D0, z + 2), V(x + 2, D0, z - 1), V(x - 2, D0, z - 1)), lam("hCabinFloor", () => ({ color: "#5a6488" })));
  b.add(boxGeo(V(x - 2, D0, z - 0.75), V(x + 2, D0 + 2.2, z - 0.7)), lam("hCabinWall", () => ({ color: "#e9e4d6" })));
  b.add(boxGeo(V(x - 2, D0 + 1.85, z - 0.7), V(x + 2, D0 + 2.2, z - 0.25)), lam("hBin", () => ({ color: "#d9d2c2" })));
  const seat = lam("hSeat", () => ({ color: "#3f6fb5" }));
  for (const dx of [-0.27, 0.28]) {
    b.add(boxGeo(V(x + dx - 0.25, D0, z - 0.25), V(x + dx + 0.25, D0 + 0.45, z + 0.2)), seat);
    b.add(boxGeo(V(x + dx - 0.25, D0 + 0.45, z - 0.3), V(x + dx + 0.25, D0 + 1.25, z - 0.18)), seat);
    b.add(boxGeo(V(x + dx - 0.14, D0 + 1.1, z - 0.32), V(x + dx + 0.14, D0 + 1.25, z - 0.28)), lam("hHeadrest", () => ({ color: "#f4f1ea" })));
  }
  b.build(root);
};
