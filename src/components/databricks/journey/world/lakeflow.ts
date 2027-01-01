import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clamp, lerp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { Pool, TONE, along, blend } from "./kit";
import { cube, lamp, solid, type Build } from "./parts";
import { INK, MARK_COLOR, card, createScreen, mark, text, type Mark } from "./screen";

type Span = readonly [state: Mark, from: number, to: number];
type Task = {
  name: string;
  col: number;
  row: number;
  after: number[];
  /** What happens to the task during the run. Between two spans it waits. */
  spans: Span[];
};

/** Two loads run side by side. One fails and is retried, and the next task waits for both. */
const TASKS: Task[] = [
  { name: "ingest_orders", col: 0, row: 0, after: [], spans: [["run", 0.1, 0.24]] },
  {
    name: "ingest_stores",
    col: 0,
    row: 2,
    after: [],
    spans: [
      ["run", 0.1, 0.22],
      ["fail", 0.22, 0.29],
      ["retry", 0.29, 0.38],
      ["run", 0.38, 0.49],
    ],
  },
  { name: "clean_sales", col: 1, row: 1, after: [0, 1], spans: [["run", 0.51, 0.63]] },
  { name: "build_gold", col: 2, row: 1, after: [2], spans: [["run", 0.65, 0.76]] },
  { name: "dashboard", col: 3, row: 1, after: [3], spans: [["run", 0.78, 0.89]] },
];
const RUN_STARTS = 0.08;
const RUN_ENDS = 0.91;
const endOf = (task: Task) => task.spans.at(-1)![2];

function stateOf(task: Task, p: number): Mark {
  if (p >= endOf(task)) return "ok";
  return task.spans.find(([, from, to]) => p >= from && p < to)?.[0] ?? "wait";
}
const stateText = (task: Task, state: Mark, p: number) => {
  if (state === "wait") return "Waiting";
  if (state === "fail") return "Failed";
  if (state === "retry") return "Retry soon";
  if (state === "ok") return task.spans.length > 1 ? "OK on try 2" : "Succeeded";
  return task.spans.length > 1 && p > 0.3 ? "Running, try 2" : "Running";
};

const WIDTH = 8.4;
const HEIGHT = 4.9;
const BOX = [284, 108] as const;
const place = (task: Task) => [24 + task.col * 338, 132 + task.row * 82, BOX[0], BOX[1]] as const;

/** The run page of a job: its graph on top, and the timeline of the same run below it. */
function drawRun(ctx: CanvasRenderingContext2D, p: number, time: number) {
  const started = p >= RUN_STARTS;
  const done = p >= RUN_ENDS;
  const status: Mark = done ? "ok" : started ? "run" : "wait";

  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, 0, WIDTH * 160, 92);
  text(ctx, "daily_sales", 28, 47, 42, INK.text, { weight: 700 });
  const arrived = p > 0.03;
  card(ctx, 292, 20, 366, 54, arrived ? "#173f4a" : INK.back, arrived ? INK.blue : INK.line, 27);
  text(ctx, "Trigger: file arrival", 475, 48, 32, INK.text, { align: "center" });
  mark(ctx, status, 708, 47, 20, time);
  text(ctx, done ? "Succeeded" : started ? "Running" : "Idle", 742, 48, 34, MARK_COLOR[status]);
  // Earlier runs, as in the history of the job. This run joins them when it ends.
  text(ctx, "Runs", 990, 48, 32, INK.soft);
  (["ok", "ok", "fail", "ok", "ok", status] as Mark[]).forEach((run, i) => {
    const now = i === 5;
    card(ctx, 1080 + i * 41, 30, 32, 34, MARK_COLOR[run], now ? INK.text : undefined, 7);
  });

  for (const task of TASKS) {
    const [x, y, , h] = place(task);
    for (const from of task.after) {
      const source = TASKS[from]!;
      const [sx, sy, sw, sh] = place(source);
      const ready = p >= endOf(source);
      const [ax, ay, bx, by] = [sx + sw, sy + sh / 2, x - 12, y + h / 2];
      const mid = (ax + bx) / 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(mid, ay, mid, by, bx, by);
      ctx.lineWidth = 7;
      ctx.strokeStyle = ready ? INK.green : INK.line;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 11, by);
      ctx.lineTo(bx - 9, by - 13);
      ctx.lineTo(bx - 9, by + 13);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }
  }
  for (const task of TASKS) {
    const [x, y, w, h] = place(task);
    const state = stateOf(task, p);
    const color = MARK_COLOR[state];
    card(ctx, x, y, w, h, INK.panel, state === "wait" ? INK.line : color);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, 12, h, [14, 0, 0, 14]);
    ctx.fill();
    text(ctx, task.name, x + 28, y + 35, 35, INK.text, { weight: 700 });
    mark(ctx, state, x + 43, y + 77, 14, time);
    text(ctx, stateText(task, state, p), x + 68, y + 78, 28, state === "wait" ? INK.soft : color);
  }

  // Timeline: overlapping bars ran in parallel, and the gap shows the wait before the retry.
  const top = 432;
  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, top, WIDTH * 160, HEIGHT * 160 - top);
  text(ctx, "Timeline", 28, top + 32, 32, INK.soft);
  const at = (t: number) => lerp(306, 1316, clamp((t - RUN_STARTS) / (RUN_ENDS - RUN_STARTS)));
  TASKS.forEach((task, i) => {
    const y = top + 82 + i * 53;
    text(ctx, task.name, 28, y, 32, INK.text);
    ctx.fillStyle = "#26343f";
    ctx.fillRect(306, y - 2, 1010, 4);
    task.spans.forEach(([state, from, to], k) => {
      if (p < from) return;
      const last = k === task.spans.length - 1;
      const shown: Mark = last && p >= to ? "ok" : state === "run" && p >= to ? "fail" : state;
      const [a, b] = [at(from), at(Math.min(p, to))];
      if (b - a > 2) card(ctx, a, y - 17, b - a, 34, MARK_COLOR[shown], undefined, 8);
    });
  });
  if (started && !done) {
    ctx.fillStyle = INK.text;
    ctx.fillRect(at(p) - 2, top + 56, 4, 270);
  }
}

/** 6. A job run as its own run page shows it, and the data that each finished task moves on. */
export const lakeflowTower: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.box(WIDTH + 0.36, HEIGHT + 0.36, 0.2, metal.dark, { at: [0, 3.5, -1.16] })
    .box(WIDTH + 0.5, 0.16, 0.36, metal.main, { at: [0, 6.02, -1.1] })
    .box(WIDTH + 0.5, 0.16, 0.36, metal.main, { at: [0, 0.98, -1.1] });
  for (const x of [-3, 3]) s.box(0.36, 1.2, 0.5, metal.main, { at: [x, 0.5, -1.3] });
  // The conveyor under the screen: one stand for each step of the graph.
  s.box(8.2, 0.22, 1.1, metal.dark, { at: [0, 0.36, 1.7] })
    .box(8.2, 0.08, 0.1, metal.main, { at: [0, 0.5, 2.24] })
    .box(8.2, 0.08, 0.1, metal.main, { at: [0, 0.5, 1.16] });
  const stands = [-3.1, -1, 1.1, 3.2];
  solid(parent, s, m);
  const screen = createScreen(parent, [WIDTH, HEIGHT], [0, 3.5, -1.04], drawRun);
  const lights = new Pool(parent, cube(), m.glow, 4);
  const data = new Pool(parent, new RoundedBoxGeometry(1, 1, 1, 2, 0.12), m.data, 8);
  /** When each step is finished, so its data may leave. */
  const ends = [0.49, 0.63, 0.76, 0.89];
  const colors = [TONE.orange, TONE.bronze, TONE.silver, TONE.gold];
  return {
    rest: 0.7,
    seconds: 16,
    pose(p, time, power) {
      screen.update(p, time, power);
      stands.forEach((x, i) => {
        const from = i ? ends[i - 1]! + 0.02 : 0.1;
        const stuck = i === 0 && p > 0.22 && p < 0.38;
        const color = p >= ends[i]! ? TONE.green : stuck ? TONE.red : TONE.blue;
        lights.set(i, x, 0.5, 1.7, [1.6, 0.06, 0.9], lamp(p >= from ? 1 : 0, power, color));
      });
      for (let i = 0; i < 8; i++) {
        const [dx, dz] = [((i % 4) - 1.5) * 0.36, i < 4 ? -0.2 : 0.2];
        const late = (i % 4) * 0.004;
        const spot = along(p, [
          [0.02 + late, stands[0]! + dx, 4.6, 3 + dz],
          [0.08 + late, stands[0]! + dx, 0.72, 1.7 + dz],
          [ends[0]! + late, stands[0]! + dx, 0.72, 1.7 + dz],
          [ends[0]! + 0.04 + late, stands[1]! + dx, 0.72, 1.7 + dz, 0.5],
          [ends[1]! + late, stands[1]! + dx, 0.72, 1.7 + dz],
          [ends[1]! + 0.04 + late, stands[2]! + dx, 0.72, 1.7 + dz, 0.5],
          [ends[2]! + late, stands[2]! + dx, 0.72, 1.7 + dz],
          [ends[2]! + 0.04 + late, stands[3]! + dx, 0.72, 1.7 + dz, 0.5],
        ]);
        const step = p < ends[0]! ? 0 : p < ends[1]! ? 1 : p < ends[2]! ? 2 : 3;
        const into = smooth(ends[step - 1] ?? 0, (ends[step - 1] ?? 0) + 0.04, p);
        const color = step ? blend(colors[step - 1]!, colors[step]!, into) : colors[0]!;
        data.set(i, spot.x, spot.y, spot.z, p < 0.02 ? 0 : 0.32, color);
      }
      lights.commit();
      data.commit();
    },
  };
};
