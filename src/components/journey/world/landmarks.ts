import type { LandmarkId } from "../types";
import { Sculpt } from "./sculpt";

const WOOD = "#8a5a36";
const WOOD_LIGHT = "#b98350";
const STONE = "#c9c3b6";
const STONE_DARK = "#928d84";
const CREAM = "#f7efdc";
const GREEN = "#13a06f";
const DEEP = "#0b6b4d";
const GOLD = "#f2b63c";

/** One landmark per level. They face +z, stand on y = 0 and are roughly 5 units tall. */
const BUILDERS: Record<LandmarkId, (s: Sculpt) => void> = {
  // An open book on a stone plinth: the document model.
  book: (s) => {
    s.box(3.4, 0.5, 2.4, STONE_DARK, { at: [0, 0.25, 0] }).box(2.7, 1.2, 1.7, STONE, {
      at: [0, 1, 0],
    });
    for (const side of [-1, 1]) {
      s.box(2.1, 0.16, 2.7, DEEP, { at: [side * 0.98, 2.2, 0.1], rot: [0.5, 0, side * 0.2] });
      s.box(1.95, 0.3, 2.5, CREAM, { at: [side * 0.94, 2.42, 0.14], rot: [0.5, 0, side * 0.2] });
      for (let i = 0; i < 4; i++) {
        s.box(i % 2 ? 0.9 : 1.3, 0.04, 0.12, i ? "#8fa3a0" : GREEN, {
          at: [side * 0.94, 2.98 - i * 0.24, -0.62 + i * 0.44],
          rot: [0.5, 0, side * 0.2],
        });
      }
    }
  },
  // Tent, campfire and toolbox: getting the tools ready.
  camp: (s) => {
    s.cone(2.5, 3.1, "#f08a4b", { at: [0, 1.55, -0.2], rot: [0, Math.PI / 4, 0] }, 4);
    s.cone(1.05, 2.1, "#5b3320", { at: [0, 1.02, 1.02], rot: [-0.18, Math.PI / 4, 0] }, 4);
    s.tube(0.06, 0.06, 1, WOOD, { at: [0, 3.4, -0.2] });
    s.box(0.85, 0.42, 0.05, GREEN, { at: [0.44, 3.64, -0.2] });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      s.ball(0.2, STONE_DARK, { at: [2.4 + Math.cos(a) * 0.5, 0.12, 1.7 + Math.sin(a) * 0.5] }, 0);
    }
    s.cone(0.3, 0.8, "#ffb326", { at: [2.4, 0.5, 1.7] }, 5);
    s.box(1, 0.6, 0.6, "#d8483e", { at: [-2.4, 0.3, 1.2], rot: [0, 0.4, 0] });
    s.ring(0.24, 0.05, STONE_DARK, { at: [-2.4, 0.64, 1.2], rot: [0, 0.4, 0] }, Math.PI);
  },
  // A workshop with crates in and crates out: writes.
  workshop: (s) => {
    s.box(3.6, 2.1, 2.6, "#e9d5ae", { at: [0, 1.05, 0] });
    for (const x of [-1.75, 0, 1.75]) s.box(0.2, 2.2, 2.75, WOOD, { at: [x, 1.1, 0] });
    s.box(2.6, 0.22, 3.4, DEEP, { at: [-1.02, 2.75, 0], rot: [0, 0, 0.62] });
    s.box(2.6, 0.22, 3.4, GREEN, { at: [1.02, 2.75, 0], rot: [0, 0, -0.62] });
    s.box(0.9, 1.4, 0.1, WOOD, { at: [-0.85, 0.7, 1.34] }).box(0.8, 0.7, 0.1, "#ffd98a", {
      at: [0.9, 1.2, 1.34],
    });
    s.box(0.5, 1.6, 0.5, STONE_DARK, { at: [1.1, 3.1, -0.6] });
    s.box(0.95, 0.95, 0.95, WOOD_LIGHT, { at: [2.6, 0.48, 1.3], rot: [0, 0.3, 0] });
    s.box(0.8, 0.8, 0.8, GOLD, { at: [2.65, 1.34, 1.3], rot: [0, -0.2, 0] });
    s.box(0.7, 0.7, 0.7, WOOD_LIGHT, { at: [1.7, 0.35, 2.2], rot: [0, 0.7, 0] });
  },
  // A lookout with a spyglass: finding documents.
  lookout: (s) => {
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        s.tube(0.13, 0.18, 4, WOOD, { at: [x * 1.05, 2, z * 1.05], rot: [z * 0.09, 0, -x * 0.09] });
      }
    }
    for (const y of [1.2, 2.5])
      s.box(2.3, 0.14, 0.14, WOOD_LIGHT, { at: [0, y, 1.1], rot: [0, 0, 0.35] });
    s.box(3, 0.24, 3, WOOD_LIGHT, { at: [0, 4, 0] });
    for (const x of [-1.4, 1.4]) s.box(0.12, 0.7, 3, WOOD, { at: [x, 4.4, 0] });
    s.box(3, 0.12, 0.12, WOOD, { at: [0, 4.75, 1.4] });
    for (const x of [-1.2, 1.2]) s.tube(0.08, 0.08, 1.7, WOOD, { at: [x, 4.95, -1.2] });
    s.cone(2.4, 1.3, GREEN, { at: [0, 6.3, 0], rot: [0, Math.PI / 4, 0] }, 4);
    for (const x of [-1.2, 1.2]) s.tube(0.08, 0.08, 1.7, WOOD, { at: [x, 4.95, 1.2] });
    s.tube(0.2, 0.32, 1.5, GOLD, { at: [0.2, 5.05, 1.2], rot: [1.35, 0, 0.25] });
  },
  // Blocks nested and stacked: schema design.
  blocks: (s) => {
    s.box(3.8, 0.3, 3, STONE_DARK, { at: [0, 0.15, 0] });
    s.box(1.5, 1.5, 1.5, "#3f8fd6", { at: [-0.95, 1.05, 0] }).box(1.5, 1.5, 1.5, GOLD, {
      at: [0.85, 1.05, 0.1],
    });
    s.box(1.5, 1.5, 1.5, GREEN, { at: [-0.1, 2.56, 0], rot: [0, 0.35, 0] });
    s.box(0.8, 0.8, 0.8, "#e5604d", { at: [0, 3.72, 0], rot: [0, 0.8, 0] });
    for (const x of [-1.95, 1.95]) s.tube(0.08, 0.08, 4.6, WOOD, { at: [x, 2.3, -1.2] });
    for (const y of [1.6, 3.2, 4.5]) s.box(4.3, 0.12, 0.3, WOOD_LIGHT, { at: [0, y, -1.2] });
  },
  // The windmill grinds raw input into results: aggregation. Its sails are added separately.
  windmill: (s) => {
    s.tube(1.1, 1.75, 4.2, CREAM, { at: [0, 2.1, 0] }, 8).tube(
      1.8,
      1.9,
      0.6,
      STONE_DARK,
      { at: [0, 0.3, 0] },
      8,
    );
    s.cone(1.5, 1.5, "#c9553d", { at: [0, 4.95, 0] }, 8);
    s.box(0.8, 1.4, 0.2, WOOD, { at: [0, 0.95, 1.6], rot: [-0.13, 0, 0] });
    s.box(0.5, 0.6, 0.2, "#ffd98a", { at: [0, 2.7, 1.32], rot: [-0.13, 0, 0] });
    s.tube(0.14, 0.14, 1, WOOD, { at: [0, 4.1, 1.3], rot: [Math.PI / 2, 0, 0] });
    s.ball(0.5, "#e2c48d", { at: [2.1, 0.4, 0.9], scale: [1, 0.9, 1] }).ball(0.45, "#d6b478", {
      at: [2.6, 0.36, 0.2],
    });
  },
  // A signpost with many arms: indexes tell you where to go.
  signpost: (s) => {
    s.tube(0.2, 0.26, 5, WOOD, { at: [0, 2.5, 0] });
    s.ball(0.32, GOLD, { at: [0, 5.15, 0] });
    const arms: [number, number, string][] = [
      [4.4, 0.25, GREEN],
      [3.6, -0.35, "#3f8fd6"],
      [2.8, 0.5, GOLD],
      [2, -0.15, "#e5604d"],
    ];
    arms.forEach(([y, turn, color], i) => {
      const side = i % 2 ? -1 : 1;
      const c = Math.cos(turn);
      const k = Math.sin(turn);
      s.box(2, 0.55, 0.16, color, {
        at: [side * c * 0.95, y, 0.2 - side * k * 0.95],
        rot: [0, turn, 0],
      });
      s.box(0.4, 0.4, 0.15, color, {
        at: [side * c * 1.95, y, 0.2 - side * k * 1.95],
        rot: [0, turn, Math.PI / 4],
      });
    });
    for (let i = 0; i < 5; i++) {
      s.ball(
        0.35 + (i % 3) * 0.12,
        "#b9734a",
        { at: [Math.cos(i * 1.3) * 0.7, 0.15, Math.sin(i * 1.3) * 0.7] },
        0,
      );
    }
  },
  // An observatory: search.
  observatory: (s) => {
    s.tube(2, 2.25, 2.2, CREAM, { at: [0, 1.1, 0] }, 12).tube(
      2.2,
      2.2,
      0.25,
      "#b5673e",
      { at: [0, 2.3, 0] },
      12,
    );
    s.orb(1.95, "#2f6f8f", { at: [0, 2.4, 0] });
    s.box(0.7, 2, 1.2, "#16384d", { at: [0, 3.5, 0.85], rot: [0.75, 0, 0] });
    s.tube(0.34, 0.46, 2.6, GOLD, { at: [0, 4.2, 1.6], rot: [0.85, 0, 0] }, 10);
    s.box(0.9, 1.4, 0.2, WOOD, { at: [0, 0.7, 2.15] });
    for (const x of [-1.3, 1.3])
      s.box(0.45, 0.6, 0.2, "#ffd98a", { at: [x, 1.3, 1.72], rot: [0, x * 0.5, 0] });
  },
  // Two serpents around one pillar: Python and MongoDB.
  serpents: (s) => {
    s.tube(1.6, 1.8, 0.6, STONE_DARK, { at: [0, 0.3, 0] }, 8).tube(
      0.55,
      0.7,
      4.4,
      "#ead2a4",
      { at: [0, 2.6, 0] },
      8,
    );
    s.tube(0.95, 0.7, 0.4, STONE, { at: [0, 4.95, 0] }, 8);
    for (const [phase, color] of [
      [0, "#3c7bb8"],
      [Math.PI, "#ffd043"],
    ] as const) {
      for (let i = 0; i <= 46; i++) {
        const t = i / 46;
        const a = phase + t * Math.PI * 4;
        s.ball(0.32 - t * 0.04, color, { at: [Math.cos(a) * 1, 0.8 + t * 4, Math.sin(a) * 1] }, 1);
      }
      const hx = Math.cos(phase);
      s.ball(0.52, color, { at: [hx * 1.25, 5.1, 0.25], scale: [1, 0.8, 1.25] });
      for (const e of [-0.24, 0.24]) s.ball(0.1, "#14202a", { at: [hx * 1.25 + e, 5.3, 0.74] });
    }
  },
  // Balance scales: transactions and consistency.
  scales: (s) => {
    s.tube(1.2, 1.5, 0.5, STONE_DARK, { at: [0, 0.25, 0] }, 8).tube(
      0.2,
      0.32,
      4.4,
      GOLD,
      { at: [0, 2.6, 0] },
      8,
    );
    s.ball(0.38, GOLD, { at: [0, 4.95, 0] }).box(4.6, 0.2, 0.24, GOLD, { at: [0, 4.4, 0] });
    for (const x of [-2.1, 2.1]) {
      for (const k of [-0.42, 0.42])
        s.tube(0.03, 0.03, 1.9, STONE, { at: [x + k, 3.45, 0], rot: [0, 0, k * 1.05] });
      s.tube(0.95, 0.55, 0.32, GOLD, { at: [x, 2.4, 0] }, 12);
      s.box(0.7, 0.7, 0.7, x < 0 ? GREEN : "#3f8fd6", { at: [x, 2.9, 0], rot: [0, 0.4, 0] });
    }
  },
  // Three matching towers: a replica set.
  triplets: (s) => {
    [
      [0, 0, 1.15],
      [-1.9, 0.8, 0.9],
      [1.9, 0.8, 0.9],
    ].forEach(([x, z, k], i) => {
      const at = (y: number): [number, number, number] => [x!, y * k!, z!];
      s.tube(0.85 * k!, 1 * k!, 3.4 * k!, i ? "#dfe8f2" : "#f3f7fb", { at: at(1.7) }, 8);
      s.tube(1.05 * k!, 1.05 * k!, 0.3, "#8ea2ba", { at: at(3.4) }, 8);
      s.cone(1.15 * k!, 1.6 * k!, i ? "#4a89c8" : GREEN, { at: at(4.3) }, 8);
      s.box(0.42, 0.6, 0.2, "#ffd98a", { at: [x!, 2.3 * k!, z! + 0.86 * k!] });
      s.box(0.5, 0.9, 0.2, "#55657a", { at: [x!, 0.45, z! + 0.97 * k!] });
    });
  },
  // One crystal split into pieces that still belong together: sharding.
  shards: (s) => {
    s.tube(1.9, 2.2, 0.5, "#8796ab", { at: [0, 0.25, 0] }, 6);
    const pieces: [number, number, number, number, string][] = [
      [0, 0, 4.6, 0, "#5fd4f0"],
      [-1.15, 0.35, 3.2, 0.24, "#3fb4e4"],
      [1.15, 0.3, 3.4, -0.24, "#86e4f6"],
      [-0.55, 1.05, 2, 0.12, "#a6eefb"],
      [0.65, 1.05, 1.7, -0.14, "#4cc4ea"],
    ];
    for (const [x, z, h, lean, color] of pieces) {
      s.tube(
        0.52,
        0.42,
        h * 0.7,
        color,
        { at: [x, 0.5 + h * 0.35, z], rot: [z * 0.18, 0.3, lean] },
        6,
      );
      s.cone(
        0.52,
        h * 0.3,
        color,
        {
          at: [
            x - Math.sin(lean) * h * 0.5,
            0.5 + h * 0.35 + Math.cos(lean) * h * 0.5,
            z + z * 0.18 * h * 0.5,
          ],
          rot: [z * 0.18, 0.3, lean],
        },
        6,
      );
    }
  },
  // An airship ready to leave the dock: production.
  airship: (s) => {
    for (const x of [-1.1, 1.1]) s.box(0.25, 1.6, 0.25, WOOD, { at: [x, 0.8, 0] });
    s.box(3, 0.22, 1.9, WOOD_LIGHT, { at: [0, 1.6, 0] });
    s.orb(1.6, CREAM, { at: [0, 5.2, 0], scale: [1.7, 1, 1] });
    s.orb(1.61, GREEN, { at: [0, 5.2, 0], scale: [0.55, 1.01, 1.01] });
    for (const r of [0, Math.PI / 2, Math.PI]) {
      s.box(1, 0.9, 0.1, "#e5604d", {
        at: [-2.7, 5.2 + Math.cos(r) * 0.7, Math.sin(r) * 0.6],
        rot: [r, 0, 0],
      });
    }
    s.box(2.1, 0.75, 0.95, WOOD, { at: [0, 3, 0] }).box(2.3, 0.14, 1.1, GOLD, { at: [0, 3.4, 0] });
    for (const x of [-0.8, 0.8]) s.tube(0.04, 0.04, 0.7, STONE_DARK, { at: [x, 3.7, 0.35] });
    s.tube(0.04, 0.04, 1.2, STONE_DARK, { at: [0.9, 2.2, 0], rot: [0, 0, 0.3] });
  },
};

export function buildLandmark(id: LandmarkId) {
  const s = new Sculpt();
  BUILDERS[id](s);
  return s.bake();
}

export function buildSails() {
  const s = new Sculpt();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const dir = (r: number, k = 0): [number, number, number] => [
      -Math.sin(a) * r + Math.cos(a) * k,
      Math.cos(a) * r + Math.sin(a) * k,
      0,
    ];
    s.box(0.12, 2.9, 0.1, WOOD, { at: dir(1.45), rot: [0, 0, a] });
    s.box(0.62, 2.1, 0.05, CREAM, { at: dir(1.75, 0.36), rot: [0, 0, a] });
  }
  s.ball(0.26, WOOD, { at: [0, 0, 0.05] });
  return s.bake();
}

export function buildCitadel() {
  const s = new Sculpt();
  const wall = "#efe6d3";
  const wallDark = "#cfc3ac";
  const tower = (x: number, z: number, r: number, h: number, roof = GREEN) => {
    s.tube(r, r * 1.12, h, wall, { at: [x, h / 2, z] }, 10);
    s.tube(r * 1.22, r * 1.05, 0.7, wallDark, { at: [x, h, z] }, 10);
    s.cone(r * 1.4, r * 2.5, roof, { at: [x, h + 0.35 + r * 1.25, z] }, 10);
    s.ball(r * 0.16, GOLD, { at: [x, h + 0.4 + r * 2.55, z] });
  };
  const battlement = (x: number, z: number, w: number, h: number, turn = 0) => {
    s.box(w, h, 1.2, wall, { at: [x, h / 2, z], rot: [0, turn, 0] });
    const n = Math.round(w / 1.3);
    for (let i = 0; i < n; i++) {
      const k = (i - (n - 1) / 2) * 1.3;
      s.box(0.7, 0.7, 1.3, wallDark, {
        at: [x + Math.cos(turn) * k, h + 0.35, z - Math.sin(turn) * k],
        rot: [0, turn, 0],
      });
    }
  };
  battlement(-4.6, 5.4, 5.4, 3.6);
  battlement(4.6, 5.4, 5.4, 3.6);
  battlement(-7, 0, 11, 3.6, Math.PI / 2);
  battlement(7, 0, 11, 3.6, Math.PI / 2);
  battlement(0, -5.4, 14, 3.6);
  for (const x of [-7, 7]) {
    tower(x, 5.4, 1.4, 6.2);
    tower(x, -5.4, 1.5, 8, DEEP);
  }
  // Gatehouse
  s.box(4.6, 5, 2, wall, { at: [0, 2.5, 5.4] }).box(5, 0.5, 2.3, wallDark, { at: [0, 5.1, 5.4] });
  s.box(2, 2.5, 0.3, "#4a2f1f", { at: [0, 1.25, 6.4] });
  s.tube(1, 1, 0.3, "#4a2f1f", { at: [0, 2.5, 6.4], rot: [Math.PI / 2, 0, 0] }, 16);
  tower(-2.5, 5.7, 0.8, 6.6, DEEP);
  tower(2.5, 5.7, 0.8, 6.6, DEEP);
  // Keep
  s.box(7.4, 7.4, 6, wall, { at: [0, 3.7, -1.2] }).box(7.9, 0.6, 6.5, wallDark, {
    at: [0, 7.5, -1.2],
  });
  tower(-3.5, 1.4, 1, 10.4);
  tower(3.5, 1.4, 1, 10.4);
  tower(0, -1.4, 2.1, 13.2);
  for (const x of [-7, 7]) {
    s.tube(0.06, 0.06, 1.8, GOLD, { at: [x, 10.6, 5.4] });
    s.box(1.3, 0.7, 0.05, "#ffb020", { at: [x + 0.65, 11.1, 5.4] });
  }
  for (let i = 0; i < 6; i++) {
    s.box(4.2 - i * 0.12, 0.28, 0.75, wallDark, { at: [0, 0.5 - i * 0.16, 7 + i * 0.7] });
  }
  return s.bake();
}

/** Lit windows, kept apart from the walls so they can glow at night. */
export function buildCitadelWindows() {
  const s = new Sculpt();
  const lit = "#ffd27a";
  for (const x of [-2.2, 0, 2.2]) s.box(0.7, 1.5, 0.15, lit, { at: [x, 5.6, 1.86] });
  for (const y of [9.4, 11.4]) s.box(0.65, 1.1, 0.15, lit, { at: [0, y, 0.72] });
  for (const x of [-3.5, 3.5]) s.box(0.45, 1, 0.15, lit, { at: [x, 8.8, 2.42] });
  for (const x of [-7, 7]) s.box(0.5, 0.9, 0.15, lit, { at: [x, 4.7, 6.8] });
  for (const x of [-1.1, 1.1]) s.box(0.5, 0.8, 0.15, lit, { at: [x, 4, 6.42] });
  return s.bake();
}
