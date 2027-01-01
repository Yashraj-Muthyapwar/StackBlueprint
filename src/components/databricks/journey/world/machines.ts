import {
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  TorusGeometry,
} from "three";
import { clamp, lerp, seeded, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { catalogCitadel } from "./catalog";
import { lakehouseDeck } from "./foundations";
import { lakeflowTower } from "./lakeflow";
import { BACK, FLAT, cube, lamp, sign, solid, type Build } from "./parts";
import { sparkReactor } from "./spark";
import { Pool, TONE, along, blend, type Materials, type Metal, type Stop } from "./kit";

/** 3. Every change adds a version to the log, and an older version can still be read. */
const timeVault: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.ring(2.7, 0.3, metal.dark, { at: [0, 3, -2.2] })
    .ring(2.7, 0.18, metal.main, { at: [0, 3, -1.9] })
    .tube(2.6, 2.6, 0.2, "#38241c", { at: [0, 3, -2.5], rot: FLAT }, 32);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    s.box(0.14, 0.42, 0.14, metal.light, {
      at: [Math.sin(a) * 2.2, 3 + Math.cos(a) * 2.2, -2.3],
      rot: [0, 0, -a],
    });
  }
  s.box(2.9, 0.4, 2, metal.dark, { at: [-1.75, 0.2, 0.9] })
    .box(2.5, 0.4, 2, metal.dark, { at: [1.9, 0.2, 0.9] })
    .box(0.16, 3.7, 0.16, metal.main, { at: [-3.05, 2, 0.2] })
    .box(0.16, 3.7, 0.16, metal.main, { at: [-0.45, 2, 0.2] });
  solid(parent, s, m);
  const hand = new Group();
  hand.position.set(0, 3, -2.05);
  const pointer = new Sculpt();
  pointer
    .box(0.16, 1.9, 0.1, TONE.amber, { at: [0, 0.85, 0] })
    .tube(0.24, 0.24, 0.16, metal.main, { rot: FLAT }, 12);
  hand.add(new Mesh(pointer.bake(), m.metal));
  parent.add(hand);
  const layers = new Pool(parent, cube(), m.data, 6);
  const table = new Pool(parent, cube(), m.data, 9);
  const names = Array.from({ length: 5 }, (_, i) =>
    sign(parent, `v${i}`, -1.75, 0.76 + i * 0.64, 1.75, 1.25),
  );
  // Rows in the table after each version: insert, insert, update, delete, merge.
  const rows = [3, 6, 6, 4, 9];
  return {
    rest: 0.62,
    pose(p, time, power) {
      const written = clamp(p / 0.55) * 5;
      const back = smooth(0.66, 0.8, p);
      const newest = Math.max(0, Math.min(4, Math.ceil(written) - 1));
      const reading = lerp(newest, 1, back);
      const version = Math.round(reading);
      for (let i = 0; i < 5; i++) {
        const drop = clamp(written - i);
        const eased = 1 - (1 - drop) ** 3;
        const faded = back * (i > version ? 0.7 : 0);
        layers.set(
          i,
          -1.75,
          0.72 + i * 0.64 + (1 - eased) * 1.6,
          0.9,
          drop ? [2.2, 0.46, 1.5] : 0,
          blend(TONE.orange, TONE.dim, faded + (1 - power) * 0.5),
        );
        names[i]!.material.opacity = eased * (1 - faded * 0.6);
      }
      layers.set(
        5,
        -1.75,
        0.72 + reading * 0.64,
        0.9,
        written > 0.3 ? [2.5, 0.1, 1.75] : 0,
        TONE.white,
      );
      for (let i = 0; i < 9; i++) {
        const shown = i < rows[version]! && written > 0.6;
        const updated = version >= 2 && i < 2;
        table.set(
          i,
          1.25 + (i % 3) * 0.66,
          0.75 + Math.floor(i / 3) * 0.66,
          0.9,
          shown ? 0.52 : 0,
          updated ? TONE.blue : TONE.amber,
        );
      }
      hand.rotation.z = -written * 0.9 + back * 2.7 - Math.sin(time * 0.6) * 0.04;
      layers.commit();
      table.commit();
    },
  };
};

/** 4. Files land in batches, a stream never stops, and only new files are loaded. */
const intakeDocks: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.box(4.2, 0.4, 2.2, metal.dark, { at: [-2, 0.7, 1.5] })
    .box(4.3, 0.12, 0.16, metal.main, { at: [-2, 0.95, 2.55] })
    .box(4.3, 0.12, 0.16, metal.main, { at: [-2, 0.95, 0.45] });
  for (const x of [-3.7, -0.4]) s.tube(0.16, 0.16, 0.7, metal.main, { at: [x, 0.3, 1.5] });
  s.tube(1.5, 0.55, 1.4, metal.main, { at: [0.4, 3.3, -1.6] }, 16)
    .tube(0.55, 0.55, 2.6, metal.dark, { at: [0.4, 1.3, -1.6] }, 12)
    .ring(1.52, 0.1, metal.light, { at: [0.4, 4, -1.6], rot: FLAT })
    .box(1.5, 2.6, 0.2, metal.dark, { at: [-3, 2.7, -1.6] })
    .box(0.18, 1.6, 0.18, metal.main, { at: [-3, 0.8, -1.7] })
    .tube(0.7, 0.7, 0.35, metal.main, { at: [3.9, 1.9, 1.7], rot: [0, 0, Math.PI / 2] }, 14)
    .tube(0.2, 0.26, 1.9, metal.dark, { at: [3.9, 0.9, 1.7] });
  solid(parent, s, m);
  sign(parent, "Loaded", -3, 4.35, -1.5, 1.8);
  const files = new Pool(parent, cube(), m.data, 10);
  const lights = new Pool(parent, cube(), m.glow, 6);
  const stream = new Pool(parent, cube(), m.data, 22);
  const dock = (i: number) => -3.6 + i * 0.8;
  return {
    rest: 0.36,
    pose(p, time, power) {
      const scan = smooth(0.52, 0.66, p);
      for (let i = 0; i < 5; i++) {
        const fresh = i > 2;
        const lands = fresh ? 0.4 + (i - 3) * 0.03 : 0.02 + i * 0.03;
        const leaves = fresh ? 0.7 + (i - 3) * 0.05 : 0.18 + i * 0.05;
        const spot = along(p, [
          [lands, dock(i), 6.5, 1.5],
          [lands + 0.09, dock(i), 1.35, 1.5],
        ]);
        const loaded = p > leaves;
        const checked = scan > (i + 0.5) / 5 && scan < 1 && !fresh;
        // Files stay in storage after loading. They only turn grey.
        files.set(
          i,
          spot.x,
          spot.y,
          spot.z,
          p < lands ? 0 : [0.56, 0.74, 0.12],
          checked ? TONE.dim : loaded ? "#7f8b97" : TONE.orange,
          0,
          -0.18,
        );
        const copy = along(p, [
          [leaves, dock(i), 1.35, 1.5],
          [leaves + 0.12, 0.4, 4.1, -1.6, 1.6],
          [leaves + 0.16, 0.4, 3.2, -1.6],
        ]);
        const flying = p > leaves && p < leaves + 0.16;
        files.set(5 + i, copy.x, copy.y, copy.z, flying ? [0.5, 0.66, 0.12] : 0, TONE.amber, p * 9);
        lights.set(
          i,
          -3,
          3.65 - i * 0.44,
          -1.46,
          [1.05, 0.24, 0.06],
          lamp(p > leaves + 0.14 ? 1 : 0.06, power, TONE.green),
        );
      }
      lights.set(5, -4 + scan * 4, 1.4, 1.5, scan > 0 && scan < 1 ? [0.06, 1, 2] : 0, TONE.blue);
      for (let i = 0; i < 22; i++) {
        const t = (time * 0.16 + i / 22) % 1;
        const u = 1 - t;
        const x = 3.9 * u * u + 2 * 3 * u * t + 0.4 * t * t;
        const y = 1.9 * u * u + 2 * 6.2 * u * t + 3.7 * t * t;
        const z = 1.7 * u * u - 1.6 * t * t;
        stream.set(
          i,
          x,
          y,
          z,
          0.2 * smooth(0, 0.06, t) * lerp(0.6, 1, power),
          TONE.blue,
          i + time,
          i,
        );
      }
      files.commit();
      lights.commit();
      stream.commit();
    },
  };
};

/** 5. Raw records become clean Silver rows, and then a few Gold results. */
const threeForges: Build = (parent, _metal, m) => {
  const s = new Sculpt();
  const metals = [
    [TONE.bronze, TONE.bronzeDark],
    [TONE.silver, TONE.silverDark],
    [TONE.gold, TONE.goldDark],
  ] as const;
  metals.forEach(([main, dark], i) => {
    const x = (i - 1) * 2.8;
    s.box(2.2, 0.7, 2.2, dark, { at: [x, 0.35, -0.2] })
      .box(2.35, 0.16, 2.35, main, { at: [x, 0.74, -0.2] })
      .box(0.36, 3.6, 0.5, main, { at: [x - 0.95, 2.3, -1.2] })
      .box(0.36, 3.6, 0.5, main, { at: [x + 0.95, 2.3, -1.2] })
      .box(1.7, 3.3, 0.12, BACK, { at: [x, 2.4, -1.4] })
      .box(2.5, 0.55, 0.7, dark, { at: [x, 4.2, -1.2] })
      .cone(0.75, 1, main, { at: [x, 5, -1.2] }, 4);
  });
  s.box(1.7, 0.3, 1, "#6b2c22", { at: [1.4, 0.15, 2.4] });
  solid(parent, s, m);
  ["Bronze", "Silver", "Gold"].forEach((name, i) =>
    sign(parent, name, (i - 1) * 2.8, 4.22, -0.75, 1.9),
  );
  const data = new Pool(parent, cube(), m.data, 15);
  const random = seeded(4);
  const mess = Array.from({ length: 12 }, () => [random() - 0.5, random() * 6, random()] as const);
  const grid = (i: number, x: number) =>
    [x + ((i % 3) - 1) * 0.6, 1.1 + Math.floor(i / 3) * 0.55, -0.1] as const;
  return {
    rest: 0.24,
    pose(p, _time, power) {
      const clean = smooth(0.34, 0.5, p);
      for (let i = 0; i < 12; i++) {
        const [jitter, turn, size] = mess[i]!;
        const bad = i === 9;
        // Pieces 10 and 11 are copies of 0 and 1, so they end in the same place.
        const place = i > 9 ? i - 10 : i;
        const [bx, by, bz] = grid(i, -2.8);
        const [sx, sy, sz] = grid(place, 0);
        const start = 0.02 + i * 0.008;
        const stops: Stop[] = [
          [start, -2.8 + jitter * 1.6, 6.4, 0],
          [start + 0.12, bx + jitter * 0.3, by, bz + jitter * 0.6],
          [0.32 + i * 0.008, bx + jitter * 0.3, by, bz + jitter * 0.6],
          bad ? [0.52, 1.4, 0.55, 2.4, 1.2] : [0.48 + i * 0.004, sx, sy, sz, 1.1],
        ];
        if (!bad)
          stops.push(
            [0.68, sx, sy, sz],
            [0.82, 2.8, 1.35 + Math.floor(place / 3) * 0.62, -0.1, 1.1],
          );
        const spot = along(p, stops);
        const merged = i > 9 ? smooth(0.5, 0.54, p) : 0;
        const melted = bad ? 0 : smooth(0.79, 0.83, p);
        const scale = lerp(0.3 + size * 0.28, 0.44, clean) * (1 - merged) * (1 - melted);
        const color =
          bad && p > 0.4
            ? TONE.red
            : blend(["#8a5030", "#a8475e", "#6a5a8e", "#b06a38"][i % 4]!, TONE.silver, clean);
        const spin = bad ? turn : turn * (1 - clean);
        data.set(i, spot.x, spot.y, spot.z, p < start ? 0 : scale, color, spin, spin * 0.6);
      }
      for (let i = 0; i < 3; i++) {
        const made = smooth(0.8 + i * 0.02, 0.87 + i * 0.02, p);
        data.set(
          12 + i,
          2.8,
          1.12 + i * 0.58,
          -0.1,
          made ? [1.7 * made, 0.42, 0.9 * made] : 0,
          blend(TONE.goldDark, TONE.gold, 0.5 + power),
        );
      }
      data.commit();
    },
  };
};

/** 8. Small files merge, files that cannot match are skipped, and the rest moves fast. */
const hyperlane: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.box(8.8, 3.3, 0.12, BACK, { at: [0, 2.6, -1.7] })
    .box(8.8, 0.24, 1.9, metal.dark, { at: [0, 1, 0] })
    .box(8.8, 0.14, 0.14, metal.main, { at: [0, 1.2, 0.95] })
    .box(8.8, 0.14, 0.14, metal.main, { at: [0, 1.2, -0.95] });
  for (const x of [-3, 0, 3]) s.box(0.4, 1, 1.2, metal.main, { at: [x, 0.5, 0] });
  for (const x of [0.6, 1.8, 3, 4.2]) {
    s.ring(1.5, 0.12, x > 2 ? metal.light : metal.main, {
      at: [x, 2.3, 0],
      rot: [0, Math.PI / 2, 0],
    });
  }
  s.box(0.3, 3.6, 0.3, metal.main, { at: [-0.7, 2.7, -1.2] })
    .box(0.3, 3.6, 0.3, metal.main, { at: [-0.7, 2.7, 1.2] })
    .box(0.4, 0.3, 2.8, metal.dark, { at: [-0.7, 4.5, 0] });
  solid(parent, s, m);
  const data = new Pool(parent, cube(), m.data, 28);
  const lights = new Pool(parent, cube(), m.glow, 16);
  const random = seeded(9);
  const bits = Array.from({ length: 24 }, () => [random(), random(), random()] as const);
  const lane = (k: number) => -3.7 + k * 0.78;
  return {
    rest: 0.36,
    pose(p, time, power) {
      const merge = smooth(0.12, 0.3, p);
      for (let i = 0; i < 24; i++) {
        const [a, b, c] = bits[i]!;
        const k = i % 4;
        data.set(
          i,
          lerp(-4 + a * 2.9, lane(k), merge),
          lerp(1.5 + b * 1.9, 1.75, merge),
          lerp((c - 0.5) * 1.6, 0, merge),
          0.27 * (1 - smooth(0.27, 0.31, p)),
          blend(TONE.orange, TONE.amber, merge),
          a * 6 * (1 - merge),
        );
      }
      const beam = smooth(0.38, 0.56, p);
      const fast = smooth(0.66, 0.9, p) ** 2;
      for (let k = 0; k < 4; k++) {
        const made = smooth(0.27, 0.33, p);
        const wanted = k === 2;
        const skipped = wanted ? 0 : smooth(0.4 + k * 0.045, 0.46 + k * 0.045, p);
        const x = wanted ? lerp(lane(k), 5.6, fast) : lane(k);
        const stretch = wanted ? 1 + fast * (1 - fast) * 5 : 1;
        data.set(
          24 + k,
          x,
          (wanted ? lerp(1.75, 2.3, smooth(0.6, 0.68, p)) : 1.75) - skipped * 0.2,
          0,
          made ? [0.66 * made * stretch, 0.8 * made * (1 - skipped * 0.45), 1.1 * made] : 0,
          blend(TONE.orange, "#6b6f75", skipped),
        );
      }
      lights.set(
        0,
        -4.2 + beam * 3.4,
        2.1,
        0,
        beam > 0 && beam < 1 ? [0.06, 1.7, 1.9] : 0,
        TONE.blue,
      );
      const rush = Math.max(0.25 * power, smooth(0.64, 0.7, p));
      for (let i = 1; i < 16; i++) {
        const t = (time * (0.3 + rush * 1.3) + i * 0.137) % 1;
        const a = i * 2.4;
        lights.set(
          i,
          0.2 + t * 4.6,
          2.3 + Math.sin(a) * 1.15,
          Math.cos(a) * 1.15,
          [0.5 + rush, 0.04, 0.04],
          lamp(rush * Math.sin(t * Math.PI), 1, TONE.white),
        );
      }
      data.commit();
      lights.commit();
    },
  };
};

const BUILD: Record<string, Build> = {
  fundamentals: lakehouseDeck,
  "apache-spark-pyspark": sparkReactor,
  "delta-lake": timeVault,
  "ingestion-streaming": intakeDocks,
  "medallion-etl": threeForges,
  "lakeflow-orchestration": lakeflowTower,
  "unity-catalog": catalogCitadel,
  "performance-optimization": hyperlane,
};

export const buildMachine = (slug: string, parent: Group, metal: Metal, m: Materials) =>
  BUILD[slug]!(parent, metal, m);

/** The deck under every machine, with a rim light that shows the level's state. */
export function buildDeck(parent: Group, metal: Metal, m: Materials) {
  const s = new Sculpt();
  // Layered, chamfered machinery bases catch light at different angles.
  s.tube(4.92, 5.18, 0.18, metal.main, { at: [0, -0.09, 0], smooth: true }, 48)
    .tube(5.18, 5.18, 0.38, metal.dark, { at: [0, -0.37, 0], smooth: true }, 48)
    .tube(5.18, 4.72, 0.2, metal.main, { at: [0, -0.66, 0], smooth: true }, 48)
    .tube(4.3, 1.5, 1.8, metal.dark, { at: [0, -1.66, 0] }, 20)
    .tube(1.5, 0.5, 1.4, metal.main, { at: [0, -3.2, 0] }, 16)
    .box(1.6, 0.7, 9, metal.dark, { at: [0, -1, -8] })
    .box(0.24, 0.24, 9, metal.main, { at: [0.8, -0.6, -8] })
    .box(0.24, 0.24, 9, metal.main, { at: [-0.8, -0.6, -8] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = Math.sin(a),
      z = Math.cos(a);
    s.box(0.16, 0.32, 0.22, metal.main, {
      at: [x * 5.15, -0.38, z * 5.15],
      rot: [0, a, 0],
    });
    s.box(0.48, 0.035, 0.09, metal.light, {
      at: [x * 4.55, 0.025, z * 4.55],
      rot: [0, a, 0],
    });
    if (i % 2 === 0) {
      s.box(0.34, 1.25, 0.55, metal.main, {
        at: [x * 3.75, -1.32, z * 3.75],
        rot: [0.55, a, 0],
      });
    }
  }
  solid(parent, s, m);
  const floor = new Mesh(
    new TorusGeometry(4.38, 0.025, 6, 80),
    new MeshStandardMaterial({ color: metal.main, metalness: 0.8, roughness: 0.3 }),
  );
  floor.rotation.x = Math.PI / 2;
  floor.position.y = 0.035;
  parent.add(floor);
  const rimMaterial = new MeshBasicMaterial({ color: TONE.dim, toneMapped: false });
  const rim = new Mesh(new TorusGeometry(5.19, 0.075, 8, 80), rimMaterial);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.34;
  parent.add(rim);

  // A moving light travels around the rim of an active/selected station.
  const sweepMaterial = new MeshBasicMaterial({
    color: TONE.amber,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const sweep = new Mesh(new TorusGeometry(5.22, 0.12, 8, 48, Math.PI * 0.55), sweepMaterial);
  sweep.rotation.x = Math.PI / 2;
  sweep.position.y = -0.34;
  parent.add(sweep);
  return {
    rim: rimMaterial,
    update(time: number, focus: boolean, power: number, color: string) {
      sweep.rotation.z = -time * 0.75;
      sweepMaterial.color.set(color);
      sweepMaterial.opacity = (focus ? 0.95 : 0.16) * power;
    },
  };
}

export const hitPlane = () => new PlaneGeometry(9.5, 8);
