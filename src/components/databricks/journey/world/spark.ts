import { SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clamp, seeded, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { Pool, TONE, along, type Stop } from "./kit";
import { cube, lamp, sign, solid, type Build } from "./parts";
import { INK, card, createScreen, mark, text, type Mark } from "./screen";

/** The rows are counted by colour. The numbers on the screen are the real counts of the cubes. */
const GROUPS = [
  { name: "red", color: TONE.red, rows: 10 },
  { name: "yellow", color: TONE.amber, rows: 8 },
  { name: "blue", color: TONE.blue, rows: 6 },
];
const ROWS = 24;
const PARTITIONS = 6;
const EXECUTORS = [-2.95, 0, 2.95];
const FLOOR = 0.86;

/** Moments of the job, shared by the cubes, the task lights and the driver's screen. */
const STAGE_1 = [0.24, 0.4] as const;
const SHUFFLE = [0.43, 0.58] as const;
const STAGE_2 = [0.63, 0.76] as const;
const COLLECT = [0.8, 0.9] as const;

const share = ([from, to]: readonly [number, number], p: number) => clamp((p - from) / (to - from));

function drawDriver(ctx: CanvasRenderingContext2D, p: number, time: number) {
  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, 0, 1120, 70);
  text(ctx, "Driver", 26, 36, 38, INK.text, { weight: 700 });
  text(ctx, "plans the work and sends tasks", 160, 37, 30, INK.soft);

  const code: [string, string][] = [
    ["sales", INK.text],
    ['  .groupBy("color")', INK.blue],
    ["  .count()", INK.blue],
    ["  .show()", INK.yellow],
  ];
  const calling = p > 0.02 && p < 0.1;
  if (calling) card(ctx, 18, 262, 470, 58, "#4a3b12", undefined, 10);
  code.forEach(([line, color], i) =>
    text(ctx, line, 30, 123 + i * 56, 38, color, { mono: true, weight: 600 }),
  );
  text(ctx, "action: starts the job", 30, 352, 30, calling ? INK.yellow : INK.soft);

  const stage = (
    y: number,
    name: string,
    detail: string,
    tasks: number,
    span: readonly [number, number],
  ) => {
    const at = share(span, p);
    const state: Mark = at >= 1 ? "ok" : at > 0 ? "run" : "wait";
    const color = at >= 1 ? INK.green : at > 0 ? INK.blue : INK.line;
    card(ctx, 526, y, 568, 104, INK.panel, color);
    mark(ctx, state, 562, y + 32, 16, time);
    text(ctx, name, 592, y + 33, 34, INK.text, { weight: 700 });
    text(ctx, detail, 1074, y + 33, 29, INK.soft, { align: "right" });
    const width = (532 - (tasks - 1) * 10) / tasks;
    for (let i = 0; i < tasks; i++) {
      const own = clamp(at * 1.25 - (((i * 5) % tasks) / tasks) * 0.25);
      card(ctx, 544 + i * (width + 10), y + 62, width, 26, "#2b3947", undefined, 7);
      if (own > 0.06)
        card(
          ctx,
          544 + i * (width + 10),
          y + 62,
          width * own,
          26,
          own >= 1 ? INK.green : INK.blue,
          undefined,
          7,
        );
    }
  };
  const result = share(COLLECT, p);
  if (result < 0.5) {
    stage(88, "Stage 1", "6 partitions, 6 tasks", 6, STAGE_1);
    const moving = p > SHUFFLE[0] && p < SHUFFLE[1] + 0.02;
    text(ctx, "Shuffle", 810, 226, 34, moving ? INK.yellow : INK.soft, {
      align: "center",
      weight: 700,
    });
    ctx.fillStyle = moving ? INK.yellow : INK.line;
    ctx.fillRect(526, 224, 200, 5);
    ctx.fillRect(894, 224, 200, 5);
    stage(258, "Stage 2", "3 keys, 3 tasks", 3, STAGE_2);
  } else {
    card(ctx, 526, 88, 568, 274, INK.panel, INK.green);
    text(ctx, "color", 560, 124, 32, INK.soft);
    text(ctx, "count", 1060, 124, 32, INK.soft, { align: "right" });
    GROUPS.forEach(({ name, color, rows }, i) => {
      const y = 180 + i * 62;
      card(ctx, 560, y - 17, 34, 34, color, undefined, 7);
      text(ctx, name, 614, y, 40);
      text(ctx, String(rows), 1060, y, 42, INK.text, { align: "right", weight: 700 });
    });
  }
}

/**
 * 2. One real job. An action makes the driver plan two stages. Executors run one task for each
 * partition, a shuffle brings rows with the same key together, and the counts go to the driver.
 */
export const sparkReactor: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.box(7.3, 2.7, 0.2, metal.dark, { at: [0, 4.35, -1.76] })
    .box(7.5, 0.16, 0.36, metal.main, { at: [0, 5.74, -1.7] })
    .box(7.5, 0.16, 0.36, metal.main, { at: [0, 2.96, -1.7] });
  for (const x of [-2.6, 2.6]) s.box(0.34, 3, 0.4, metal.main, { at: [x, 1.5, -1.9] });
  for (const x of EXECUTORS) {
    s.box(2.7, 0.5, 1.7, metal.dark, { at: [x, 0.27, 0.9] }).box(2.8, 0.1, 1.8, metal.main, {
      at: [x, 0.55, 0.9],
    });
    // Two cores: each one runs one task at a time.
    for (const side of [-0.62, 0.62])
      s.box(1.08, 0.06, 1.3, "#241d1a", { at: [x + side, 0.62, 0.8] });
    // A cable from the driver to each executor.
    s.box(0.12, 0.12, 2.2, metal.main, { at: [x * 0.8, 0.2, -0.9], rot: [0, x * 0.07, 0] });
  }
  solid(parent, s, m);
  EXECUTORS.forEach((x, i) => sign(parent, `Executor ${i + 1}`, x, 0.24, 2.05, 1.75, 380));
  const totals = GROUPS.map(({ rows }, i) =>
    sign(parent, String(rows), EXECUTORS[i]!, 1.5, 1.6, 1.7),
  );
  const screen = createScreen(parent, [7, 2.4], [0, 4.35, -1.64], drawDriver);

  // Deal the colours over the partitions, so every partition starts mixed.
  const random = seeded(31);
  const keys = GROUPS.flatMap(({ rows }, key) => Array<number>(rows).fill(key));
  for (let i = keys.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [keys[i], keys[j]] = [keys[j]!, keys[i]!];
  }
  const seen = [0, 0, 0];
  const rows = keys.map((key, i) => {
    const part = i % PARTITIONS;
    const line = Math.floor(i / PARTITIONS);
    const n = seen[key]!++;
    const core = EXECUTORS[Math.floor(part / 2)]! + (part % 2 ? 0.62 : -0.62);
    const inBlock = [(part - 2.5) * 0.42, FLOOR + 0.1 + line * 0.42, 3] as const;
    const inCore = [
      core + ((line % 2) - 0.5) * 0.44,
      FLOOR + Math.floor(line / 2) * 0.42,
      0.8,
    ] as const;
    const target = EXECUTORS[key]!;
    const inGroup = [target + ((n % 5) - 2) * 0.42, FLOOR + Math.floor(n / 5) * 0.42, 0.8] as const;
    const late = (i % 8) * 0.004;
    const stops: Stop[] = [
      [0.1, ...inBlock],
      [0.2, ...inCore, 0.7],
      [SHUFFLE[0] + late, ...inCore],
      [SHUFFLE[1] - 0.03 + late, ...inGroup, 1.3],
      [STAGE_2[1], ...inGroup],
      [STAGE_2[1] + 0.03, target, FLOOR + 0.2, 0.8],
    ];
    return { key, stops };
  });

  const data = new Pool(parent, new RoundedBoxGeometry(1, 1, 1, 2, 0.12), m.data, ROWS + 6);
  const bars = new Pool(parent, cube(), m.glow, PARTITIONS);
  const tasks = new Pool(parent, new SphereGeometry(0.13, 12, 8), m.glow, PARTITIONS + 3);
  return {
    rest: 0.34,
    seconds: 16,
    pose(p, time, power) {
      screen.update(p, time, power);
      const first = share(STAGE_1, p);
      const second = share(STAGE_2, p);
      const merged = smooth(STAGE_2[1], STAGE_2[1] + 0.03, p);
      const working = (first > 0 && first < 1) || (second > 0 && second < 1);
      rows.forEach(({ key, stops }, i) => {
        const spot = along(p, stops);
        const beat = working ? Math.sin(time * 8 + i) * 0.02 * power : 0;
        data.set(i, spot.x, spot.y, spot.z, (0.37 + beat) * (1 - merged), GROUPS[key]!.color);
      });
      GROUPS.forEach(({ color }, i) => {
        const x = EXECUTORS[i]!;
        data.set(ROWS + i, x, FLOOR + 0.12, 0.8, merged ? [1.5 * merged, 0.6, 0.9] : 0, color);
        totals[i]!.material.opacity = merged;
        // A copy of each count goes back to the driver.
        const spot = along(p, [
          [COLLECT[0], x, FLOOR + 0.5, 0.8],
          [COLLECT[1] - 0.03, x * 0.5, 4.2, -1.4, 0.9],
        ]);
        const flying = p > COLLECT[0] && p < COLLECT[1] - 0.03;
        data.set(ROWS + 3 + i, spot.x, spot.y, spot.z, flying ? 0.36 : 0, color, p * 14);
      });
      for (let i = 0; i < PARTITIONS; i++) {
        const x = EXECUTORS[Math.floor(i / 2)]! + (i % 2 ? 0.62 : -0.62);
        const own = clamp(first * 1.25 - (((i * 5) % PARTITIONS) / PARTITIONS) * 0.25);
        const late = p >= STAGE_2[0] - 0.02;
        const used = late ? (i % 2 ? 0 : second) : own;
        const width = Math.max(0.02, used) * (late ? 2.32 : 1.04);
        const left = x - 0.52;
        bars.set(
          i,
          left + width / 2,
          0.68,
          1.52,
          used > 0 ? [width, 0.1, 0.1] : 0,
          lamp(1, power, used >= 1 ? TONE.green : TONE.blue),
        );
        const spot = along(p, [
          [STAGE_1[0] - 0.05, 0, 3.1, -1.4],
          [STAGE_1[0], x, FLOOR + 0.9, 0.9, 0.5],
        ]);
        const sent = p > STAGE_1[0] - 0.05 && p < STAGE_1[0];
        tasks.set(i, spot.x, spot.y, spot.z, sent ? 1 : 0, TONE.white);
      }
      for (let i = 0; i < 3; i++) {
        const spot = along(p, [
          [STAGE_2[0] - 0.05, 0, 3.1, -1.4],
          [STAGE_2[0], EXECUTORS[i]!, FLOOR + 1, 0.9, 0.5],
        ]);
        const sent = p > STAGE_2[0] - 0.05 && p < STAGE_2[0];
        tasks.set(PARTITIONS + i, spot.x, spot.y, spot.z, sent ? 1 : 0, TONE.white);
      }
      [data, bars, tasks].forEach((pool) => pool.commit());
    },
  };
};
