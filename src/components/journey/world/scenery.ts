import { Color, Group, InstancedMesh, Object3D, type BufferGeometry, type Material } from "three";
import type { BiomeId } from "../types";
import { STEP, seeded, type WorldLayout } from "./layout";
import { Sculpt } from "./sculpt";

type Kind = {
  build: (s: Sculpt) => void;
  /** Instances per level of the region, at full quality. */
  density: number;
  /** Closest distance to the centre of the path. */
  gap: number;
  /** Furthest distance from the middle of the world. */
  reach: number;
  size: [number, number];
  tints: string[];
  sway?: boolean;
  shadow?: boolean;
  maxSlope?: number;
  /** Tall enough to hide a platform, so it stays out of the camera's line of sight. */
  tall?: boolean;
};

const roundTree = (s: Sculpt) =>
  s
    .tube(0.14, 0.24, 1.5, "#7d5335", { at: [0, 0.7, 0] }, 6)
    .ball(1.05, "#5cb653", { at: [0, 2.2, 0] })
    .ball(0.75, "#74c85f", { at: [0.55, 2.7, 0.25] })
    .ball(0.68, "#4da549", { at: [-0.6, 2, 0.3] });

const pine = (leaf: [string, string, string], tip: string) => (s: Sculpt) =>
  s
    .tube(0.14, 0.22, 1, "#6b4630", { at: [0, 0.4, 0] }, 6)
    .cone(1.35, 1.7, leaf[0], { at: [0, 1.5, 0] })
    .cone(1.08, 1.5, leaf[1], { at: [0, 2.4, 0], rot: [0, 0.4, 0] })
    .cone(0.78, 1.3, leaf[2], { at: [0, 3.25, 0], rot: [0, 0.8, 0] })
    .cone(0.36, 0.62, tip, { at: [0, 3.76, 0], rot: [0, 0.8, 0] });

const rock = (top: string) => (s: Sculpt) =>
  s
    .ball(0.7, "#9a968e", { at: [0, 0.25, 0], scale: [1.2, 0.8, 1], rot: [0.3, 0.2, 0] }, 0)
    .ball(0.45, "#aeaaa0", { at: [0.65, 0.12, 0.3], rot: [0.5, 0, 0.2] }, 0)
    .ball(0.5, top, { at: [-0.05, 0.52, 0], scale: [1.15, 0.5, 0.9] }, 0);

const tuft = (color: string) => (s: Sculpt) => {
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256;
    s.cone(
      0.07,
      0.5 + (i % 2) * 0.18,
      color,
      {
        at: [Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12],
        rot: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35],
      },
      3,
    );
  }
};

const flower = (s: Sculpt) => {
  s.tube(0.025, 0.03, 0.5, "#4f9e46", { at: [0, 0.25, 0] }, 4);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256;
    s.ball(0.1, "#ffffff", { at: [Math.cos(a) * 0.12, 0.52, Math.sin(a) * 0.12] }, 0);
  }
  s.ball(0.085, "#ffd24a", { at: [0, 0.56, 0] }, 0);
};

const TUFT: Omit<Kind, "build" | "tints"> = {
  density: 70,
  gap: 1.9,
  reach: 26,
  size: [0.8, 1.5],
  sway: true,
  maxSlope: 0.9,
};

const KINDS: Record<BiomeId, Kind[]> = {
  meadow: [
    {
      tall: true,
      build: roundTree,
      density: 13,
      gap: 4.6,
      reach: 30,
      size: [0.85, 1.35],
      tints: ["#ffffff", "#e8ffd0", "#fff3c4"],
      sway: true,
      shadow: true,
    },
    {
      build: (s) =>
        s
          .ball(0.6, "#66bb55", { at: [0, 0.35, 0] })
          .ball(0.42, "#7fd069", { at: [0.45, 0.3, 0.2] }),
      density: 14,
      gap: 3,
      reach: 28,
      size: [0.7, 1.2],
      tints: ["#ffffff", "#e4ffd4"],
      sway: true,
      shadow: true,
    },
    {
      build: flower,
      density: 46,
      gap: 1.9,
      reach: 20,
      size: [0.9, 1.4],
      tints: ["#ffffff", "#ff9fb4", "#ffd86b", "#c7a6ff"],
      sway: true,
    },
    {
      build: rock("#a6b78a"),
      density: 6,
      gap: 2.8,
      reach: 30,
      size: [0.5, 1.2],
      tints: ["#ffffff", "#e9e2d6"],
      shadow: true,
    },
    { ...TUFT, build: tuft("#6dbb4e"), tints: ["#ffffff", "#e6ffc9", "#c9f0b0"] },
  ],
  forest: [
    {
      tall: true,
      build: pine(["#23694a", "#2f8055", "#3c9862"], "#57b374"),
      density: 34,
      gap: 4.4,
      reach: 46,
      size: [0.85, 1.7],
      tints: ["#ffffff", "#d3ffe4", "#e9ffcf"],
      sway: true,
      shadow: true,
    },
    {
      tall: true,
      build: roundTree,
      density: 6,
      gap: 4.6,
      reach: 30,
      size: [0.8, 1.2],
      tints: ["#b9e8b0", "#ffffff"],
      sway: true,
      shadow: true,
    },
    {
      build: (s) =>
        s
          .tube(0.1, 0.14, 0.42, "#f6ead2", { at: [0, 0.2, 0] }, 7)
          .cone(0.36, 0.34, "#e2523f", { at: [0, 0.52, 0] }, 9)
          .ball(0.06, "#fff", { at: [0.13, 0.58, 0.14] }, 0)
          .ball(0.05, "#fff", { at: [-0.14, 0.54, 0.12] }, 0),
      density: 9,
      gap: 2.2,
      reach: 16,
      size: [0.8, 1.5],
      tints: ["#ffffff", "#ffe1b8"],
      shadow: true,
    },
    {
      build: rock("#5f8f5a"),
      density: 7,
      gap: 2.8,
      reach: 34,
      size: [0.6, 1.5],
      tints: ["#ffffff", "#d6e2d2"],
      shadow: true,
    },
    { ...TUFT, build: tuft("#3f9a55"), tints: ["#ffffff", "#d3ffd9"] },
  ],
  canyon: [
    {
      tall: true,
      build: (s) =>
        s
          .tube(0.34, 0.38, 2.6, "#5d9a5a", { at: [0, 1.3, 0] })
          .ball(0.35, "#69a865", { at: [0, 2.6, 0] })
          .box(0.8, 0.36, 0.36, "#5d9a5a", { at: [0.55, 1.2, 0] })
          .tube(0.2, 0.2, 1, "#69a865", { at: [0.88, 1.7, 0] })
          .box(0.7, 0.32, 0.32, "#5d9a5a", { at: [-0.5, 1.65, 0] })
          .tube(0.17, 0.17, 0.7, "#69a865", { at: [-0.8, 2, 0] })
          .ball(0.13, "#ff8fa3", { at: [0.1, 2.95, 0.1] }, 0),
      density: 8,
      gap: 4,
      reach: 32,
      size: [0.7, 1.25],
      tints: ["#ffffff", "#e8f5c8"],
      shadow: true,
    },
    {
      tall: true,
      build: (s) =>
        s
          .tube(0.13, 0.24, 1.7, "#6e452c", { at: [0, 0.8, 0] }, 6)
          .ball(1, "#e98a35", { at: [0, 2.3, 0] })
          .ball(0.72, "#f4a944", { at: [0.6, 2.7, 0.2] })
          .ball(0.65, "#d9702d", { at: [-0.6, 2.1, 0.2] }),
      density: 11,
      gap: 4.6,
      reach: 34,
      size: [0.8, 1.35],
      tints: ["#ffffff", "#ffdca8", "#ffc3a0"],
      sway: true,
      shadow: true,
    },
    {
      build: (s) =>
        s
          .ball(0.9, "#c46a43", { at: [0, 0.4, 0], scale: [1.2, 0.9, 1] }, 0)
          .ball(0.6, "#d8835a", { at: [0.7, 0.9, -0.1], rot: [0.4, 0.3, 0] }, 0),
      density: 11,
      gap: 3.2,
      reach: 38,
      size: [0.6, 1.6],
      tints: ["#ffffff", "#ffd9c0"],
      shadow: true,
    },
    { ...TUFT, density: 42, build: tuft("#d7b34e"), tints: ["#ffffff", "#ffe9b5"] },
  ],
  summit: [
    {
      tall: true,
      build: pine(["#2f6e63", "#cfe3ee", "#f2f8fd"], "#ffffff"),
      density: 18,
      gap: 4.4,
      reach: 38,
      size: [0.8, 1.55],
      tints: ["#ffffff", "#e3f0ff"],
      sway: true,
      shadow: true,
    },
    {
      build: (s) =>
        s
          .cone(0.32, 1.7, "#8fdcf5", { at: [0, 0.8, 0] }, 5)
          .cone(0.22, 1.1, "#b9ecfb", { at: [0.36, 0.45, 0.1], rot: [0, 0, -0.35] }, 5)
          .cone(0.2, 0.9, "#6ccbef", { at: [-0.3, 0.4, 0.12], rot: [0, 0, 0.4] }, 5),
      density: 9,
      gap: 3,
      reach: 24,
      size: [0.6, 1.3],
      tints: ["#ffffff", "#d9d4ff"],
      shadow: true,
    },
    {
      build: rock("#ffffff"),
      density: 13,
      gap: 2.8,
      reach: 34,
      size: [0.6, 1.6],
      tints: ["#ffffff", "#dfe8f5"],
      shadow: true,
    },
  ],
};

/** Scatters instanced plants and rocks region by region, so off-screen regions are culled. */
export function createScenery(
  layout: WorldLayout,
  regions: { biome: BiomeId; from: number; to: number }[],
  quality: number,
  solid: Material,
  swaying: Material,
) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const dummy = new Object3D();
  const tint = new Color();
  const random = seeded(2009);

  for (const region of regions) {
    for (const kind of KINDS[region.biome]) {
      const sculpt = new Sculpt();
      kind.build(sculpt);
      const geometry = sculpt.bake();
      geometries.push(geometry);

      const span = region.to - region.from;
      const wanted = Math.round(kind.density * span * quality);
      const mesh = new InstancedMesh(geometry, kind.sway ? swaying : solid, wanted);
      let placed = 0;
      for (let tries = 0; tries < wanted * 8 && placed < wanted; tries++) {
        const u = region.from + random() * span;
        const z = -u * STEP;
        const x = (random() * 2 - 1) * kind.reach;
        if (layout.pathDistance(x, z) < kind.gap) continue;
        if (Math.hypot(x, z + layout.castleU * STEP) < 13) continue;
        if (layout.landmarks.some((m) => Math.hypot(m.x - x, m.z - z) < 3.6)) continue;
        if (kind.tall && layout.blocksView(x, z)) continue;
        if (layout.rivers.some((r) => Math.abs(z - layout.riverCentre(r, x)) < 3.6)) continue;
        const y = layout.height(x, z);
        if (y < 0.7) continue;
        const slope =
          Math.hypot(layout.height(x + 0.6, z) - y, layout.height(x, z + 0.6) - y) / 0.6;
        if (slope > (kind.maxSlope ?? 0.75)) continue;

        const size = kind.size[0] + random() * (kind.size[1] - kind.size[0]);
        dummy.position.set(x, y - 0.06, z);
        dummy.rotation.set(0, random() * Math.PI * 2, 0);
        dummy.scale.set(size, size * (0.9 + random() * 0.25), size);
        dummy.updateMatrix();
        mesh.setMatrixAt(placed, dummy.matrix);
        mesh.setColorAt(placed, tint.set(kind.tints[Math.floor(random() * kind.tints.length)]!));
        placed++;
      }
      mesh.count = placed;
      mesh.castShadow = !!kind.shadow;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
  }
  return {
    group,
    dispose() {
      group.children.forEach((c) => (c as InstancedMesh).dispose());
      geometries.forEach((g) => g.dispose());
    },
  };
}
