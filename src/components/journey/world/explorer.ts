import {
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  CylinderGeometry,
  OctahedronGeometry,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { leafGeometry } from "./sculpt";

/** The explorer: a small hooded traveller with a leaf on top and a lit staff. */
export function createExplorer() {
  const materials: MeshStandardMaterial[] = [];
  const geometries: BufferGeometry[] = [];
  const paint = (color: string, extra: object = {}) => {
    const m = new MeshStandardMaterial({ color, roughness: 0.72, ...extra });
    materials.push(m);
    return m;
  };
  const coat = paint("#0f8f66");
  const coatDark = paint("#0a6a4c");
  const skin = paint("#f7cda8", { emissive: "#f0a878", emissiveIntensity: 0.22 });
  const dark = paint("#2a2230");
  const boot = paint("#6b432b");
  const pack = paint("#a86a3a");
  const scarf = paint("#ff8a3c");
  const leaf = paint("#2fe08d", { emissive: "#0fae66", emissiveIntensity: 0.35 });
  const wood = paint("#7a5030");
  const shine = paint("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 });
  const blush = paint("#f29a84");
  const gem = paint("#6ff5c0", { emissive: "#22e59a", emissiveIntensity: 1.4 });

  const part = (
    parent: Group,
    geometry: BufferGeometry,
    material: MeshStandardMaterial,
    at: [number, number, number],
    scale: [number, number, number] = [1, 1, 1],
  ) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    parent.add(mesh);
    geometries.push(geometry);
    return mesh;
  };
  const joint = (parent: Group, x: number, y: number, z = 0) => {
    const g = new Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const root = new Group();
  const body = joint(root, 0, 0);

  const legs = [-1, 1].map((side) => {
    const leg = joint(body, side * 0.14, 0.42);
    part(leg, new CapsuleGeometry(0.1, 0.2, 4, 10), coatDark, [0, -0.16, 0]);
    part(leg, new SphereGeometry(0.15, 14, 10), boot, [0, -0.33, 0.05], [0.9, 0.7, 1.3]);
    return leg;
  });

  part(body, new CapsuleGeometry(0.28, 0.24, 6, 18), coat, [0, 0.7, 0], [1, 1, 0.88]);
  part(body, new CylinderGeometry(0.29, 0.38, 0.26, 18), coat, [0, 0.52, 0], [1, 1, 0.88]);
  part(body, new TorusGeometry(0.295, 0.035, 8, 24), boot, [0, 0.62, 0], [1, 0.88, 1]).rotation.x =
    Math.PI / 2;
  part(body, new RoundedBoxGeometry(0.13, 0.1, 0.05, 2, 0.02), shine, [0, 0.62, 0.27]);
  part(body, new RoundedBoxGeometry(0.44, 0.48, 0.26, 3, 0.08), pack, [0, 0.8, -0.33]);
  part(body, new CapsuleGeometry(0.1, 0.4, 4, 12), scarf, [0, 1.09, -0.34]).rotation.z =
    Math.PI / 2;

  const arms = [-1, 1].map((side) => {
    const arm = joint(body, side * 0.32, 0.92);
    arm.rotation.z = side * 0.28;
    part(arm, new CapsuleGeometry(0.085, 0.24, 4, 10), coat, [0, -0.17, 0]);
    part(arm, new SphereGeometry(0.105, 12, 10), skin, [0, -0.38, 0]);
    return arm;
  });
  const staff = joint(arms[1]!, 0.02, -0.38, 0.08);
  staff.rotation.z = -0.28;
  part(staff, new CylinderGeometry(0.03, 0.04, 1.5, 8), wood, [0, 0.28, 0]);
  const gemMesh = part(staff, new OctahedronGeometry(0.14), gem, [0, 1.18, 0], [1, 1.35, 1]);
  gemMesh.castShadow = false;

  const head = joint(body, 0, 1.06);
  part(head, new TorusGeometry(0.21, 0.09, 10, 22), scarf, [0, 0.0, 0.01]).rotation.x = Math.PI / 2;
  const scarfTail = joint(head, -0.15, -0.02, -0.2);
  part(scarfTail, new RoundedBoxGeometry(0.15, 0.44, 0.05, 2, 0.02), scarf, [0, -0.2, -0.24]);
  part(head, new SphereGeometry(0.36, 26, 20), skin, [0, 0.33, 0.03]);
  // Hood: a shell tilted back so the face stays open.
  const hood = part(
    head,
    new SphereGeometry(0.42, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    coat,
    [0, 0.34, -0.03],
  );
  hood.rotation.x = -0.72;
  coat.side = 2;
  const rim = part(head, new TorusGeometry(0.385, 0.04, 8, 30), coatDark, [0, 0.35, 0.09]);
  rim.rotation.x = -0.12;

  const eyes = [-1, 1].map((side) => {
    const eye = joint(head, side * 0.13, 0.34, 0.355);
    part(eye, new SphereGeometry(0.052, 12, 10), dark, [0, 0, 0], [0.85, 1.25, 0.6]);
    part(eye, new SphereGeometry(0.017, 8, 6), shine, [0.015, 0.03, 0.03]);
    part(
      head,
      new SphereGeometry(0.05, 10, 8),
      blush,
      [side * 0.21, 0.24, 0.305],
      [1.1, 0.7, 0.45],
    );
    return eye;
  });
  part(head, new TorusGeometry(0.045, 0.012, 6, 12, Math.PI), dark, [0, 0.235, 0.38]).rotation.z =
    Math.PI;

  const sprout = joint(head, 0, 0.74, -0.06);
  part(sprout, new CylinderGeometry(0.018, 0.024, 0.16, 6), leaf, [0, 0.04, 0]);
  const leafGeo = leafGeometry(0.06);
  leafGeo.scale(0.19, 0.19, 0.19);
  leafGeo.translate(0, 0.19, 0);
  part(sprout, leafGeo, leaf, [0, 0.1, 0]).rotation.z = -0.5;
  const small = part(sprout, leafGeo.clone(), leaf, [0, 0.08, 0], [0.7, 0.7, 0.7]);
  small.rotation.set(0, 0.6, 0.85);

  root.scale.setScalar(1.75);

  let hop = 0;
  return {
    root,
    gem: gemMesh,
    cheer() {
      hop = 1;
    },
    /** `walk` blends from idle (0) to a full stride (1). */
    pose(time: number, dt: number, walk: number) {
      const stride = time * 11;
      const swing = Math.sin(stride) * 0.75 * walk;
      legs[0]!.rotation.x = swing;
      legs[1]!.rotation.x = -swing;
      arms[0]!.rotation.x = -swing * 0.9 + Math.sin(time * 1.6) * 0.05;
      arms[1]!.rotation.x = swing * 0.3 - 0.12;
      const breath = Math.sin(time * 2.1);
      body.scale.set(1 - breath * 0.008, 1 + breath * 0.014, 1 - breath * 0.008);
      hop = Math.max(0, hop - dt * 1.3);
      body.position.y =
        Math.abs(Math.sin(stride)) * 0.09 * walk +
        Math.abs(Math.sin(hop * Math.PI * 2)) * 0.6 * hop;
      body.rotation.z = Math.sin(stride) * 0.04 * walk;
      body.rotation.x = 0.09 * walk;
      arms[0]!.rotation.z = -0.28 - hop * 2.1;
      const idle = 1 - walk;
      head.rotation.y = Math.sin(time * 0.55) * 0.35 * idle * smoothPulse(time * 0.21);
      head.rotation.z = Math.sin(time * 0.9) * 0.03;
      sprout.rotation.z = Math.sin(time * 2.6) * 0.13 + swing * 0.2;
      scarfTail.rotation.x = -0.25 - walk * 0.6 + Math.sin(time * 3.1) * 0.12;
      const blink = time % 4.1 < 0.13 ? 0.1 : 1;
      eyes.forEach((e) => (e.scale.y = blink));
      gemMesh.rotation.y = time * 1.2;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

const smoothPulse = (t: number) => 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
