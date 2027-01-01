import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Mesh,
  Object3D,
  type Material,
} from "three";
import type { BiomeId } from "../types";
import { STEP, fbm, lerp, noise, seeded, smooth, type WorldLayout } from "./layout";
import { GROUND } from "./palettes";
import { Sculpt } from "./sculpt";

const SAND = new Color("#f3dfae");
const WET = new Color("#c9b98a");
const STRATA = [new Color("#c9683f"), new Color("#e09a5c"), new Color("#a94f36")];

/** Grid lines across the world: fine near the path, coarse in the distance. */
const COLUMNS = (() => {
  const half: number[] = [];
  for (let x = 0; x < 26; x += 1) half.push(x);
  for (let x = 26; x < 48; x += 1.8) half.push(x);
  for (let x = 48; x <= 92; x += 4) half.push(x);
  return [
    ...half
      .slice(1)
      .reverse()
      .map((x) => -x),
    ...half,
  ];
})();

export function createTerrain(layout: WorldLayout, material: Material) {
  const group = new Group();
  const front = 24;
  const back = -(layout.castleU * STEP + 46);
  const chunk = 32;
  const color = new Color();
  const other = new Color();

  const ground = (out: Color, biome: BiomeId, n: number, steep: number, y: number) => {
    const g = GROUND[biome];
    out.lerpColors(g.a, g.b, smooth(0.3, 0.7, n));
    if (biome === "canyon" && steep > 0.35) {
      out.lerp(STRATA[Math.abs(Math.floor(y * 0.9)) % 3]!, smooth(0.35, 0.8, steep));
    } else {
      out.lerp(
        g.rock,
        smooth(biome === "summit" ? 0.95 : 1, biome === "summit" ? 1.6 : 1.9, steep),
      );
    }
    return out;
  };

  for (let z0 = front; z0 > back; z0 -= chunk) {
    const rows = chunk + 1;
    const cols = COLUMNS.length;
    const position = new Float32Array(rows * cols * 3);
    const colors = new Float32Array(rows * cols * 3);
    const index: number[] = [];
    for (let r = 0; r < rows; r++) {
      const z = z0 - r;
      const { from, to, t } = layout.biomeAt(-z / STEP);
      for (let c = 0; c < cols; c++) {
        const x = COLUMNS[c]!;
        const y = layout.height(x, z);
        const steep =
          Math.hypot(layout.height(x + 0.7, z) - y, layout.height(x, z - 0.7) - y) / 0.7;
        const n = fbm(x * 0.16 + 50, z * 0.16);
        ground(color, from, n, steep, y);
        if (t > 0)
          color.lerp(ground(other, to, n, steep, y), smooth(0.25, 0.75, t + (n - 0.5) * 0.6));
        // Worn earth where people walk.
        const d = layout.pathDistance(x, z);
        color.lerp(GROUND[t > 0.5 ? to : from].path, 0.55 * (1 - smooth(1.3, 2.9 + n, d)));
        const shore = 1 - smooth(0.55, 1.25 + n * 0.6, y);
        if (shore > 0 && z > -40) color.lerp(y < -0.5 ? WET : SAND, shore);
        const shade = 0.94 + noise(x * 0.9, z * 0.9) * 0.12;
        const i = (r * cols + c) * 3;
        position.set([x, y, z], i);
        colors.set([color.r * shade, color.g * shade, color.b * shade], i);
        if (r < rows - 1 && c < cols - 1) {
          const a = r * cols + c;
          if ((r + c) % 2) index.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
          else index.push(a, a + 1, a + cols + 1, a, a + cols + 1, a + cols);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}

/** The walkable path: a worn ribbon, edge stones, bridges and lantern posts. */
export function createPath(layout: WorldLayout, material: Material, propMaterial: Material) {
  const group = new Group();
  const from = -0.78;
  const to = layout.castleU - 0.56;
  const onBridge = (u: number) => layout.rivers.some((r) => Math.abs(u - r.u) * STEP < 3.5);
  const random = seeded(404);

  const frame = (u: number) => {
    const dx = layout.pathX(u + 0.01) - layout.pathX(u - 0.01);
    const dz = -0.02 * STEP;
    const len = Math.hypot(dx, dz);
    return {
      x: layout.pathX(u),
      z: -u * STEP,
      nx: -dz / len,
      nz: dx / len,
      turn: Math.atan2(dx, dz),
    };
  };

  const position: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const steps = Math.round((to - from) * 26);
  const color = new Color();
  const rail = [-1.42, -0.95, 0, 0.95, 1.42];
  for (let i = 0; i <= steps; i++) {
    const u = from + ((to - from) * i) / steps;
    const f = frame(u);
    const { from: a, to: b, t } = layout.biomeAt(u);
    for (let k = 0; k < rail.length; k++) {
      const edge = k === 0 || k === rail.length - 1;
      const w = rail[k]! * (edge ? 0.9 + noise(u * 9, k) * 0.35 : 1);
      position.push(f.x + f.nx * w, layout.elevation(u) + (edge ? -0.05 : 0.1), f.z + f.nz * w);
      color.lerpColors(GROUND[a].path, GROUND[b].path, t);
      color.multiplyScalar((edge ? 0.8 : 1) * (0.93 + noise(u * 14, k * 3) * 0.14));
      colors.push(color.r, color.g, color.b);
    }
    if (i < steps && !onBridge(u)) {
      for (let k = 0; k < rail.length - 1; k++) {
        const v = i * rail.length + k;
        index.push(v, v + 1, v + rail.length, v + 1, v + rail.length + 1, v + rail.length);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const ribbon = new Mesh(geometry, material);
  ribbon.receiveShadow = true;
  group.add(ribbon);

  // Edge stones
  const pebble = new Sculpt();
  pebble.ball(0.3, "#ffffff", { scale: [1.2, 0.6, 1] }, 0);
  const stones = new InstancedMesh(pebble.bake(), propMaterial, Math.round((to - from) * 34));
  const dummy = new Object3D();
  let n = 0;
  for (let i = 0; i < stones.count; i++) {
    const u = from + ((to - from) * i) / stones.count;
    const near =
      Math.abs(u - Math.round(u)) * STEP < 2.7 &&
      Math.round(u) >= 0 &&
      Math.round(u) < layout.count;
    if (near || onBridge(u) || random() < 0.2) continue;
    const f = frame(u);
    const w = (i % 2 ? 1 : -1) * (1.5 + random() * 0.3);
    dummy.position.set(f.x + f.nx * w, layout.elevation(u) + 0.08, f.z + f.nz * w);
    dummy.rotation.set(random(), random() * 6, random() * 0.4);
    dummy.scale.setScalar(0.6 + random() * 0.8);
    dummy.updateMatrix();
    stones.setMatrixAt(n, dummy.matrix);
    const { from: a, to: b, t } = layout.biomeAt(u);
    color.lerpColors(GROUND[a].rock, GROUND[b].rock, t).lerp(new Color("#ffffff"), 0.35);
    stones.setColorAt(n++, color);
  }
  stones.count = n;
  stones.castShadow = stones.receiveShadow = true;
  stones.computeBoundingSphere();
  group.add(stones);

  // Bridges
  const wood = new Sculpt();
  for (const river of layout.rivers) {
    for (let k = -8; k <= 8; k++) {
      const u = river.u + (k * 0.46) / STEP;
      const f = frame(u);
      const y = layout.walkY(u) - 0.06;
      const turn: [number, number, number] = [0, f.turn, 0];
      wood.box(3, 0.16, 0.52, k % 2 ? "#a8703f" : "#b98350", { at: [f.x, y, f.z], rot: turn });
      if (k % 4 === 0) {
        for (const side of [-1, 1]) {
          const px = f.x + f.nx * side * 1.42;
          const pz = f.z + f.nz * side * 1.42;
          wood.box(0.17, 1.2, 0.17, "#7d5130", { at: [px, y + 0.5, pz], rot: turn });
        }
      }
      if (k < 8) {
        for (const side of [-1, 1]) {
          wood.box(0.09, 0.11, 0.78, "#8f5f38", {
            at: [f.x + f.nx * side * 1.42, y + 0.92, f.z + f.nz * side * 1.42],
            rot: turn,
          });
        }
      }
    }
  }
  if (layout.rivers.length) {
    const bridges = new Mesh(wood.bake(), propMaterial);
    bridges.castShadow = bridges.receiveShadow = true;
    group.add(bridges);
  }

  // Lantern posts, one between each pair of levels
  const lamps: { x: number; y: number; z: number }[] = [];
  const posts = new Sculpt();
  for (let i = 0; i < layout.count + 1; i++) {
    const u = i + 0.68;
    if (u < from || u > to) continue;
    const f = frame(u);
    const side = i % 2 ? 1 : -1;
    const x = f.x + f.nx * side * 2.1;
    const z = f.z + f.nz * side * 2.1;
    const y = layout.height(x, z);
    posts
      .tube(0.07, 0.11, 2.3, "#4b3a30", { at: [x, y + 1.1, z] }, 6)
      .box(0.66, 0.08, 0.08, "#4b3a30", { at: [x - side * f.nx * 0.24, y + 2.2, z] })
      .cone(0.24, 0.2, "#4b3a30", { at: [x - side * f.nx * 0.5, y + 2.1, z] }, 6);
    lamps.push({ x: x - side * f.nx * 0.5, y: y + 1.84, z });
  }
  const postMesh = new Mesh(posts.bake(), propMaterial);
  postMesh.castShadow = true;
  group.add(postMesh);

  return { group, lamps, onBridge };
}

export const riverRibbon = (layout: WorldLayout) => {
  const geometries: BufferGeometry[] = [];
  for (const river of layout.rivers) {
    const position: number[] = [];
    const index: number[] = [];
    const lanes = [-1, -0.33, 0.33, 1];
    const steps = 70;
    for (let i = 0; i <= steps; i++) {
      const x = lerp(-74, 74, i / steps);
      const reach = 3.4 + smooth(14, 34, Math.abs(x)) * 3;
      for (const lane of lanes)
        position.push(x, river.y - 0.62, layout.riverCentre(river, x) + lane * reach);
      if (i < steps) {
        for (let k = 0; k < 3; k++) {
          const v = i * 4 + k;
          index.push(v, v + 1, v + 4, v + 1, v + 5, v + 4);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    geometries.push(geometry);
  }
  return geometries;
};
