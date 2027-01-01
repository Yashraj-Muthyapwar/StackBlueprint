import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "./FlowPlayer";

/*
 * Lesson 1.6: how classic compute scales and stops, and one sum that runs on
 * two kinds of compute. The vehicle analogy is in the lesson image.
 */

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  empty = "empty",
  span: Panel["span"] = 6,
): Panel => ({ id, title, items, empty, span, row: true });
const fly = (from: string, to: string, text: string, kind: Kind) => ({ from, to, text, kind });

/* ---------- inside classic compute ---------- */

/** `tasks[i]` is what worker i + 1 holds. `null` means the worker is not running. */
const cluster = (driver: string, waiting: number, tasks: (string | null)[]): Panel[] => [
  panel(
    "c-driver",
    "Driver node: coordinates",
    driver ? [item("c-d", driver, "amber")] : [],
    "off",
  ),
  panel(
    "c-queue",
    "Waiting tasks (2 to 4 workers allowed)",
    Array.from({ length: waiting }, (_, i) => item(`c-q${i}`, "task", "sky")),
    "none",
  ),
  ...tasks.map((task, i) =>
    panel(
      `c-w${i}`,
      `Worker ${i + 1}`,
      task === null ? [] : [item(`c-t${i}`, task, task === "ready" ? "plain" : "mint")],
      "not running",
      3,
    ),
  ),
];

const clusterScene: Scene = {
  eyebrow: "How it works",
  title: "One driver, a changing number of workers",
  board: "classic compute",
  steps: [
    {
      label: "Start",
      note: "The compute starts with one driver and the minimum of two workers.",
      panels: cluster("driver: ready", 0, ["ready", "ready", null, null]),
    },
    {
      label: "Assign",
      note: "The driver splits the work into tasks and sends them to the workers.",
      panels: cluster("driver: planning", 4, ["task", "task", null, null]),
      flights: [fly("c-d", "c-t0", "task", "amber"), fly("c-d", "c-t1", "task", "amber")],
    },
    {
      label: "Scale up",
      note: "Tasks are waiting, so autoscaling adds workers, up to the maximum.",
      panels: cluster("driver: planning", 0, ["task", "task", "task", "task"]),
      flights: [fly("c-q0", "c-t2", "task", "sky"), fly("c-q1", "c-t3", "task", "sky")],
    },
    {
      label: "Scale down",
      note: "The work is complete. Extra workers are removed.",
      panels: cluster("driver: ready", 0, ["ready", "ready", null, null]),
    },
    {
      label: "Stop",
      note: "No work arrives for the set idle time, so auto-termination stops the compute.",
      panels: cluster("", 0, [null, null, null, null]),
    },
  ],
};

/* ---------- one sum, two kinds of compute ---------- */

const code = [
  "# Python cell",
  "df = spark.range(1, ⟦end:100001⟧)",
  'df.agg(sum("id").alias("total")).show()',
  "",
  "-- SQL query",
  "SELECT SUM(id) AS total",
  "FROM range(1, ⟦sqlend:100001⟧);",
];

const computes = (notebook: Item[], warehouse: Item[]) => [
  panel("s-notebook", "Serverless notebook compute", notebook, "waiting"),
  panel("s-warehouse", "SQL warehouse", warehouse, "waiting"),
];
const pyRows = item("s-py", "ids 1 to 100000", "sky");
const sqlRows = item("s-sql", "ids 1 to 100000", "violet");
const total = ["total", "5000050000"];

const sumScene: Scene = {
  eyebrow: "The example",
  title: "The same sum on two kinds of compute",
  file: "compare.py",
  board: "where it runs",
  code,
  steps: [
    {
      label: "Range",
      note: "The notebook compute creates the numbers. The end value is not included.",
      active: [1],
      panels: computes([pyRows], []),
      flights: [fly("end", "s-py", "100001", "sky")],
    },
    {
      label: "PySpark",
      note: "PySpark adds the numbers and returns one row.",
      active: [2],
      panels: computes([pyRows], []),
      flights: [fly("s-py", "out1", "sum", "mint")],
      out: total,
    },
    {
      label: "SQL",
      note: "The same work runs as SQL on a SQL warehouse.",
      active: [5, 6],
      panels: computes([], [sqlRows]),
      flights: [fly("sqlend", "s-sql", "100001", "violet")],
    },
    {
      label: "Same",
      note: "The result is identical. The compute that ran it is different.",
      active: [5, 6],
      panels: computes([], [sqlRows]),
      flights: [fly("s-sql", "out1", "sum", "mint")],
      out: total,
    },
  ],
};

export const ClusterFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={clusterScene} caption={caption} />
);
export const SameSumFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={sumScene} caption={caption} />
);
