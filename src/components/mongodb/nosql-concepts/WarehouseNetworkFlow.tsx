import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* Warehouses on the left of each card are the analogy; the MongoDB names sit under them. */

const INK = "#e2e8f0";
const BODY = "#cbd5e1";
const SKY = "#38bdf8";
const MINT = "#34d399";
const ROSE = "#fb7185";

const X = [12, 112, 212];

type House = { stock: string; role: string; down?: boolean; lead?: boolean };

function Network({
  heading,
  houses,
  note,
  still,
  live,
}: {
  heading: string;
  houses: House[];
  note: string;
  still: boolean;
  live: boolean;
}) {
  const show = still || live;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 312 172" className="block w-full" role="img" aria-label={heading}>
        <text x="156" y="22" fill={INK} fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {houses.map((house, i) => {
          const tone = house.down ? ROSE : house.lead ? MINT : SKY;
          return (
            <motion.g
              key={`${i}:${house.stock}:${house.role}`}
              initial={still ? false : { opacity: 0.2 }}
              animate={{ opacity: show ? 1 : 0.2 }}
              transition={{ duration: still ? 0 : 0.6, delay: still ? 0 : i * 0.2 }}
            >
              <path
                d={`M${X[i]} 62 l44 -24 l44 24 v66 h-88 z`}
                fill="#0f172a"
                stroke={tone}
                strokeDasharray={house.down ? "5 4" : undefined}
              />
              <text
                x={X[i] + 44}
                y={92}
                fill={house.down ? ROSE : BODY}
                fontSize="11"
                textAnchor="middle"
                className="font-mono"
              >
                {house.stock}
              </text>
              <text
                x={X[i] + 44}
                y={146}
                fill={tone}
                fontSize="11"
                textAnchor="middle"
                className="font-mono"
              >
                {house.role}
              </text>
            </motion.g>
          );
        })}
        <text x="156" y="166" fill={BODY} fontSize="10" textAnchor="middle" className="font-mono">
          {note}
        </text>
      </svg>
    </div>
  );
}

const copy = (role: string, extra: Partial<House> = {}): House => ({
  stock: "all stock",
  role,
  ...extra,
});

const COPIES: House[][] = [
  [copy("primary", { lead: true }), copy("secondary"), copy("secondary")],
  [
    { stock: "closed", role: "down", down: true },
    copy("new primary", { lead: true }),
    copy("secondary"),
  ],
];
const PARTS: House[] = [
  { stock: "A to H", role: "shard A" },
  { stock: "I to P", role: "shard B" },
  { stock: "Q to Z", role: "shard C" },
];

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const shared = { still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <Network
        heading="replication"
        houses={COPIES[at >= 1 ? 1 : 0]}
        note={at >= 1 ? "another copy takes over" : "same records, three copies"}
        {...shared}
      />
      {at >= 2 ? (
        <Network heading="sharding" houses={PARTS} note="different records in each" {...shared} />
      ) : (
        <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-hairline font-mono text-[11px] text-muted-foreground">
          sharding comes next
        </div>
      )}
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4800 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "A retail warehouse network",
  steps: [
    step("Copies", "Each warehouse keeps the same inventory records."),
    step("Failure", "One warehouse closes. Another one takes over its work."),
    step("Split", "Sharding gives each warehouse a different part. More warehouses add capacity."),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const WarehouseNetworkFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
