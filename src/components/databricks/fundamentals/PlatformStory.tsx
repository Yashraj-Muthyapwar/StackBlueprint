import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "./FlowPlayer";

/*
 * The Databricks platform built from the ground up: storage, data, governance,
 * engine, and then the workloads that stand on top of them.
 */

const LAYERS = [
  { title: "Open data lake", detail: "files in your cloud storage", tone: "#38bdf8", y: 318 },
  { title: "Unified data", detail: "Delta Lake and Iceberg tables", tone: "#34d399", y: 258 },
  { title: "Unified governance", detail: "Unity Catalog", tone: "#a78bfa", y: 198 },
  { title: "Data Intelligence Engine", detail: "AI that knows your data", tone: "#fbbf24", y: 138 },
];

const WORK = [
  { name: ["Business", "intelligence"], tool: "Dashboards, Genie" },
  { name: ["Data", "warehousing"], tool: "Databricks SQL" },
  { name: ["AI and data", "science"], tool: "Notebooks, MLflow" },
  { name: ["ETL and", "streaming"], tool: "Lakeflow pipelines" },
  { name: ["Orchestration", ""], tool: "Lakeflow Jobs" },
];

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const W = wide ? 640 : 360;
  const mid = W / 2;
  const moving = live && !still;
  const shown = still || live;

  /** Five across on a wide screen, three then two on a narrow one. */
  const tile = (i: number) => {
    if (wide) return { x: 10 + i * 125, y: 30, w: 120 };
    const top = i < 3;
    return { x: top ? 10 + i * 115 : 67 + (i - 3) * 115, y: top ? 6 : 66, w: 110 };
  };

  return (
    <svg viewBox={`0 0 ${W} 390`} className="block h-auto w-full" role="img">
      <title>The layers of the Databricks platform</title>

      {LAYERS.map((layer, i) => {
        const built = at >= i && shown;
        const current = at === i;
        return (
          <g key={layer.title}>
            <rect
              x="10"
              y={layer.y}
              width={W - 20}
              height="52"
              rx="10"
              fill="none"
              stroke="#1e293b"
              strokeDasharray="5 5"
            />
            <motion.g
              initial={still ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: built ? 1 : 0, y: built ? 0 : 24 }}
              transition={{ duration: still ? 0 : 0.7 }}
            >
              <rect
                x="10"
                y={layer.y}
                width={W - 20}
                height="52"
                rx="10"
                fill={layer.tone}
                fillOpacity={current ? 0.2 : 0.09}
                stroke={layer.tone}
                strokeWidth={current ? 2 : 1}
              />
              <text
                x={mid}
                y={layer.y + 23}
                textAnchor="middle"
                fontSize="13"
                fill={layer.tone}
                className="font-mono"
              >
                {layer.title}
              </text>
              <text
                x={mid}
                y={layer.y + 40}
                textAnchor="middle"
                fontSize="10"
                fill="#94a3b8"
                className="font-mono"
              >
                {layer.detail}
              </text>
            </motion.g>
          </g>
        );
      })}

      {/* Files arriving in storage */}
      {at === 0 && moving
        ? [0.09, 0.2, 0.8, 0.91].map((part, i) => (
            <motion.rect
              key={part}
              width="12"
              height="15"
              rx="3"
              fill="#0f172a"
              stroke="#38bdf8"
              initial={{ x: W * part - 6, y: 90, opacity: 0 }}
              animate={{ y: [90, 336], opacity: [0, 1, 1] }}
              transition={{ duration: 1.3, delay: 0.5 + i * 0.3, ease: "easeIn" }}
            />
          ))
        : null}

      {/* Workloads */}
      {WORK.map((work, i) => {
        const { x, y, w } = tile(i);
        const built = at >= 4 && shown;
        const cx = x + w / 2;
        return (
          <g key={work.tool}>
            <rect
              x={x}
              y={y}
              width={w}
              height={wide ? 76 : 56}
              rx="10"
              fill="none"
              stroke="#1e293b"
              strokeDasharray="5 5"
            />
            <motion.g
              initial={still ? false : { opacity: 0, y: -18 }}
              animate={{ opacity: built ? 1 : 0, y: built ? 0 : -18 }}
              transition={{ duration: still ? 0 : 0.5, delay: built && !still ? i * 0.25 : 0 }}
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={wide ? 76 : 56}
                rx="10"
                fill="#111c33"
                stroke="#475569"
              />
              {work.name.map((word, row) => (
                <text
                  key={row}
                  x={cx}
                  y={y + 18 + row * 14}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#e2e8f0"
                  className="font-mono"
                >
                  {word}
                </text>
              ))}
              <text
                x={cx}
                y={y + (wide ? 62 : 48)}
                textAnchor="middle"
                fontSize={wide ? 9 : 8.5}
                fill="#fbbf24"
                className="font-mono"
              >
                {work.tool}
              </text>
            </motion.g>
          </g>
        );
      })}

      {/* Every workload reaches the same data through the same layers */}
      {at === 4 && moving
        ? [0.07, 0.14, 0.86, 0.93].map((part, i) => (
            <motion.circle
              key={part}
              r="4"
              fill="#34d399"
              initial={{ x: W * part, y: 344, opacity: 0 }}
              animate={{ y: [344, wide ? 108 : 124], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 1.8,
                delay: 1.6 + i * 0.2,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))
        : null}
    </svg>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4800 });

const scene: Scene = {
  eyebrow: "The big picture",
  title: "The platform, layer by layer",
  render: (at, state) => (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
      <Picture at={at} {...state} />
    </div>
  ),
  steps: [
    step("Storage", "It starts with an open data lake: your files stay in your own cloud storage."),
    step(
      "Data",
      "Open table formats turn those files into reliable tables that any workload can use.",
    ),
    step(
      "Governance",
      "Unity Catalog sets who can see and change each table, file and model, in one place.",
    ),
    step(
      "Intelligence",
      "The Data Intelligence Engine uses AI and your catalog's metadata to understand what your data means.",
    ),
    step(
      "Workloads",
      "BI, warehousing, AI, pipelines and jobs all run on the same data, under the same rules.",
    ),
  ],
};

export const PlatformFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
