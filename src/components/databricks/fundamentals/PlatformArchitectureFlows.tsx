import { motion } from "motion/react";

import {
  FlowPlayer,
  type Item,
  type Kind,
  type Panel,
  type Scene,
  type StageState,
} from "./FlowPlayer";
import { Label, Move, Panel as Frame } from "./InventoryStory";

/*
 * Lesson 1.4: a factory beside the Databricks architecture, the path of one
 * request, and a table that outlives its compute.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const VIOLET = "#a78bfa";
const AMBER = "#fbbf24";
const OFF = "#334155";

/* ---------- the analogy ---------- */

type Props = StageState & { at: number };

/** `at`: 0 office, 1 production, 2 warehouse with the units stopped, 3 security. */
const PARTS = [
  { real: "Management office", tech: "Control plane", tone: AMBER },
  { real: "Production units", tech: "Compute plane", tone: MINT },
  { real: "Warehouse", tech: "Cloud storage", tone: SKY },
  { real: "Security department", tech: "Unity Catalog", tone: VIOLET },
];

function Site({ at, tech, still, live }: Props & { tech: boolean }) {
  const move = { still, live };
  const names = PARTS.map((part) => (tech ? part.tech : part.real));
  const running = at === 1;
  const lit = (i: number) => (at === i ? PARTS[i].tone : OFF);
  return (
    <>
      {/* office */}
      <rect x="30" y="44" width="160" height="42" rx="7" fill="#1a1608" stroke={lit(0)} />
      <Label x={110} y={69} fill={at === 0 ? AMBER : "#94a3b8"} size={10}>
        {names[0]}
      </Label>
      {/* security */}
      <path
        d="M248 42 l26 9 v16 c0 13 -12 20 -26 24 c-14 -4 -26 -11 -26 -24 v-16 z"
        fill="#1b1533"
        stroke={lit(3)}
      />
      <path
        d="M238 66 l7 7 l13 -15"
        fill="none"
        stroke={at === 3 ? VIOLET : OFF}
        strokeWidth="2.5"
      />
      <Label x={248} y={104} fill={at === 3 ? VIOLET : "#94a3b8"} size={9}>
        {names[3]}
      </Label>
      {/* production units or compute */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${58 + i * 64} 132)`}>
          {tech ? (
            <rect x="-22" y="-18" width="44" height="36" rx="5" fill="#0f172a" stroke={lit(1)} />
          ) : (
            <path
              d="M-22 18 V-8 l14 10 v-10 l14 10 v-20 h16 v36 z"
              fill="#0f172a"
              stroke={lit(1)}
            />
          )}
          {tech ? <path d="M-14 -7 H14 M-14 1 H14 M-14 9 H4" stroke={lit(1)} /> : null}
          <circle cx="14" cy="11" r="3" fill={running ? MINT : "#475569"} />
        </g>
      ))}
      <Label x={122} y={166} fill={running ? MINT : "#94a3b8"} size={10}>
        {names[1]}
        {at === 2 ? ": off" : ""}
      </Label>
      {/* warehouse or storage */}
      <rect x="30" y="178" width="256" height="44" rx="8" fill="#0b1f3a" stroke={lit(2)} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={46 + i * 30}
          y="189"
          width="22"
          height="22"
          rx={tech ? 4 : 2}
          fill="#10263a"
          stroke={SKY}
        />
      ))}
      <Label x={240} y={204} fill={at === 2 ? SKY : "#94a3b8"} size={9}>
        {names[2]}
      </Label>

      {at === 0 ? (
        <Move from={[110, 86]} to={[122, 114]} delay={0.4} {...move}>
          <rect x="-30" y="-9" width="60" height="18" rx="5" fill="#2a2113" stroke={AMBER} />
          <Label x={0} y={4} fill={AMBER} size={9}>
            {tech ? "run job" : "work order"}
          </Label>
        </Move>
      ) : null}
      {running ? (
        <>
          {[0, 1, 2].map((i) => (
            <Move
              key={i}
              from={[58 + i * 30, 200]}
              to={[58 + i * 64, 103]}
              delay={0.3 + i * 0.25}
              {...move}
            >
              <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#10263a" stroke={SKY} />
            </Move>
          ))}
        </>
      ) : null}
      {at === 3 ? (
        <motion.path
          d="M248 100 V176"
          fill="none"
          stroke={VIOLET}
          strokeDasharray="5 5"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: still ? 0 : 0.3 }}
        />
      ) : null}
    </>
  );
}

function Picture(props: Props) {
  const { at, wide } = props;
  return (
    <svg viewBox={wide ? "0 0 636 254" : "0 0 316 510"} className="block h-auto w-full" role="img">
      <title>{`${PARTS[at].real} compared with the ${PARTS[at].tech}`}</title>
      <Frame title="Factory" tone={AMBER}>
        <Site key={at} tech={false} {...props} />
      </Frame>
      <g transform={wide ? "translate(320 0)" : "translate(0 256)"}>
        <Frame title="Databricks" tone={MINT}>
          <Site key={at} tech {...props} />
        </Frame>
      </g>
    </svg>
  );
}

const stop = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const factoryScene: Scene = {
  eyebrow: "The mental model",
  title: "One factory, four responsibilities",
  render: (at, state) => (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
      <Picture at={at} {...state} />
    </div>
  ),
  steps: [
    stop(
      "Coordinate",
      "The management office allocates work. The control plane receives requests and coordinates them.",
    ),
    stop(
      "Process",
      "Production units do the manufacturing. The compute plane runs your Python and SQL.",
    ),
    stop(
      "Store",
      "Stop the machines and the materials stay in the warehouse. Data stays in cloud storage.",
    ),
    stop(
      "Secure",
      "The security department controls access. Unity Catalog governs who can use the data.",
    ),
  ],
};

/* ---------- panels shared by the two flows ---------- */

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  empty = "idle",
  span: Panel["span"] = 6,
): Panel => ({ id, title, items, empty, span, row: true });
const fly = (from: string, to: string, text: string, kind: Kind) => ({ from, to, text, kind });

/* ---------- one request through the layers ---------- */

const layers = (now: number) => [
  panel("p-user", "Workspace in your browser", [
    item("p-cell", "SELECT ... FROM sales", "sky"),
    ...(now >= 4 ? [item("p-answer", "result rows", "mint")] : []),
  ]),
  panel(
    "p-control",
    "Control plane",
    now >= 1 ? [item("p-job", "request received", "amber")] : [],
    "waiting",
    3,
  ),
  panel(
    "p-catalog",
    "Unity Catalog",
    now >= 2 ? [item("p-ok", "access allowed", "violet")] : [],
    "waiting",
    3,
  ),
  panel(
    "p-compute",
    "Compute plane: classic or serverless",
    now >= 2 ? [item("p-run", "running your code", "mint")] : [],
  ),
  panel("p-store", "Cloud object storage", [
    item("p-files", "data files", "plain"),
    item("p-log", "transaction log", "plain"),
  ]),
];

const requestScene: Scene = {
  eyebrow: "How it works",
  title: "One query, from your browser to storage and back",
  board: "request path",
  steps: [
    { label: "Run", note: "You run a cell in the workspace.", panels: layers(0) },
    {
      label: "Control",
      note: "The control plane receives the request and decides where it runs.",
      panels: layers(1),
      flights: [fly("p-cell", "p-job", "query", "sky")],
    },
    {
      label: "Check",
      note: "The work goes to compute, and Unity Catalog checks your permission on the table.",
      panels: layers(2),
      flights: [
        fly("p-job", "p-run", "work", "amber"),
        fly("p-run", "p-ok", "can they read sales?", "violet"),
      ],
    },
    {
      label: "Read",
      note: "Compute reads the committed table files from storage and processes them.",
      panels: layers(3),
      flights: [
        fly("p-files", "p-run", "data", "plain"),
        fly("p-log", "p-run", "which files", "plain"),
      ],
    },
    {
      label: "Return",
      note: "The result returns to your notebook. The data stays in storage.",
      panels: layers(4),
      flights: [fly("p-run", "p-answer", "result rows", "mint")],
    },
  ],
};

/* ---------- the table outlives the compute ---------- */

const code = [
  'df.write.format(⟦fmt:"delta"⟧) \\',
  '    .mode("overwrite") \\',
  '    .saveAsTable(⟦name:"architecture_sales"⟧)',
  "# stop the compute",
  "# connect again",
  'spark.table(⟦query:"architecture_sales"⟧).show()',
];

const state = (compute: Item[], empty: string, stored: boolean) => [
  panel("x-compute", "Compute", compute, empty),
  panel(
    "x-store",
    "Cloud storage: architecture_sales",
    stored
      ? [
          item("x-1", "101 Laptop 1200", "sky"),
          item("x-2", "102 Phone 800", "sky"),
          item("x-3", "103 Tablet 400", "sky"),
        ]
      : [],
    "no table yet",
  ),
];

const persistScene: Scene = {
  eyebrow: "The example",
  title: "Stop the compute, keep the table",
  file: "architecture.py",
  board: "what is running",
  code,
  steps: [
    {
      label: "Write",
      note: "The running compute writes the rows to storage as a Delta table.",
      active: [0, 1, 2],
      panels: state([item("x-a", "compute A: on", "mint")], "off", true),
      flights: [
        fly("x-a", "x-1", "101", "sky"),
        fly("x-a", "x-2", "102", "sky"),
        fly("x-a", "x-3", "103", "sky"),
      ],
    },
    {
      label: "Stop",
      note: "The compute stops. Its memory is gone, but the committed table stays.",
      active: [3],
      panels: state([], "off", true),
    },
    {
      label: "Reconnect",
      note: "A new compute resource starts. It holds no data yet.",
      active: [4],
      panels: state([item("x-b", "compute B: on", "mint")], "off", true),
    },
    {
      label: "Query",
      note: "The new compute reads the same table from storage.",
      active: [5],
      panels: state([item("x-b", "compute B: on", "mint")], "off", true),
      flights: [
        fly("x-1", "out1", "101", "sky"),
        fly("x-2", "out2", "102", "sky"),
        fly("x-3", "out3", "103", "sky"),
      ],
      out: [
        "order_id | product | amount",
        "101      | Laptop  | 1200",
        "102      | Phone   | 800",
        "103      | Tablet  | 400",
      ],
    },
  ],
};

export const FactoryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={factoryScene} caption={caption} />
);
export const RequestPathFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={requestScene} caption={caption} />
);
export const PersistFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={persistScene} caption={caption} />
);
