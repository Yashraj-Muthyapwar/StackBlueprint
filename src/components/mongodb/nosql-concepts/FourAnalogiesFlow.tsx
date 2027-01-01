import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* An everyday object on the left, the database that works like it on the right. */

const MINT = "#34d399";
const SKY = "#38bdf8";
const AMBER = "#fbbf24";
const VIOLET = "#a78bfa";

type Props = { still: boolean; live: boolean };

function Text({
  x,
  y,
  children,
  fill = "#cbd5e1",
}: {
  x: number;
  y: number;
  children: string;
  fill?: string;
}) {
  return (
    <text x={x} y={y} fill={fill} fontSize="11" textAnchor="middle" className="font-mono">
      {children}
    </text>
  );
}

function Box({
  x,
  y,
  w,
  tone,
  label,
}: {
  x: number;
  y: number;
  w: number;
  tone: string;
  label: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="28" rx="6" fill="#0f172a" stroke={tone} />
      <Text x={x + w / 2} y={y + 18}>
        {label}
      </Text>
    </g>
  );
}

function Appear({
  still,
  live,
  delay,
  children,
}: Props & { delay: number; children: React.ReactNode }) {
  return (
    <motion.g
      initial={still ? false : { opacity: 0, y: 12 }}
      animate={still || live ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: still ? 0 : 0.5, delay: still ? 0 : delay }}
    >
      {children}
    </motion.g>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 180" className="block w-full" role="img" aria-label={title}>
        <Text x={158} y={22} fill="#e2e8f0">
          {title}
        </Text>
        {children}
      </svg>
    </div>
  );
}

function Locker(p: Props) {
  return (
    <Panel title="lockers">
      {["101", "102", "103"].map((n, i) => (
        <g key={n}>
          <rect
            x={52 + i * 76}
            y="40"
            width="62"
            height="100"
            rx="6"
            fill="#0f172a"
            stroke={i === 0 ? MINT : "#475569"}
          />
          <Text x={83 + i * 76} y={60}>
            {n}
          </Text>
        </g>
      ))}
      <Appear delay={0.4} {...p}>
        <circle cx="83" cy="92" r="9" fill="none" stroke={AMBER} strokeWidth="3" />
        <path d="M83 101 V126 M83 117 H92 M83 126 H90" stroke={AMBER} strokeWidth="3" fill="none" />
      </Appear>
      <Text x={158} y={165} fill="#94a3b8">
        one key opens one locker
      </Text>
    </Panel>
  );
}

function Folder(p: Props) {
  return (
    <Panel title="a folder">
      <path d="M44 46 H112 L126 60 H272 V148 H44 Z" fill="#111c33" stroke={SKY} />
      {["ID card", "lease", "receipt"].map((label, i) => (
        <Appear key={label} delay={0.3 + i * 0.3} {...p}>
          <Box x={58 + i * 70} y={82 + (i % 2) * 18} w={62} tone={SKY} label={label} />
        </Appear>
      ))}
      <Text x={158} y={168} fill="#94a3b8">
        different records kept together
      </Text>
    </Panel>
  );
}

function Sheet(p: Props) {
  return (
    <Panel title="a spreadsheet">
      {["Mon", "Mon", "Tue", "Tue"].map((day, i) => (
        <Appear key={i} delay={0.2 + i * 0.25} {...p}>
          <Box
            x={70}
            y={36 + i * 30 + (i > 1 ? 8 : 0)}
            w={176}
            tone={i < 2 ? AMBER : MINT}
            label={`${day}   ${9 + (i % 2)}:00   reading`}
          />
        </Appear>
      ))}
      <Text x={158} y={174} fill="#94a3b8">
        related rows stay in one group
      </Text>
    </Panel>
  );
}

function People(p: Props & { labels: string[]; title: string; footer: string }) {
  const at = [
    [70, 70],
    [246, 62],
    [158, 130],
  ];
  return (
    <Panel title={p.title}>
      {[
        [0, 1],
        [0, 2],
        [1, 2],
      ].map(([a, b], i) => (
        <motion.path
          key={i}
          d={`M${at[a][0]} ${at[a][1]} L${at[b][0]} ${at[b][1]}`}
          stroke={VIOLET}
          strokeWidth="2"
          initial={p.still ? false : { pathLength: 0 }}
          animate={{ pathLength: p.still || p.live ? 1 : 0 }}
          transition={{ duration: p.still ? 0 : 0.6, delay: p.still ? 0 : 0.3 + i * 0.4 }}
        />
      ))}
      {at.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="24" fill="#1e1b3a" stroke={VIOLET} />
          <Text x={x} y={y + 4}>
            {p.labels[i]}
          </Text>
        </g>
      ))}
      <Text x={158} y={172} fill="#94a3b8">
        {p.footer}
      </Text>
    </Panel>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const p = { still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      {at === 0 ? (
        <>
          <Locker {...p} />
          <Panel title="key-value: Redis">
            {[
              ["session:101", "active"],
              ["user:12:name", "Carol"],
            ].map(([key, value], i) => (
              <Appear key={key} delay={0.3 + i * 0.4} {...p}>
                <Box x={22} y={48 + i * 48} w={130} tone={AMBER} label={key} />
                <path d={`M158 ${62 + i * 48} H186`} stroke="#94a3b8" />
                <Box x={192} y={48 + i * 48} w={100} tone={MINT} label={value} />
              </Appear>
            ))}
            <Text x={158} y={165} fill="#94a3b8">
              one key returns one value
            </Text>
          </Panel>
        </>
      ) : at === 1 ? (
        <>
          <Folder {...p} />
          <Panel title="document: MongoDB">
            {["name: Carol", "hobbies: [hiking]", "address: { city }"].map((label, i) => (
              <Appear key={label} delay={0.3 + i * 0.3} {...p}>
                <Box x={68} y={40 + i * 36} w={180} tone={SKY} label={label} />
              </Appear>
            ))}
            <Text x={158} y={168} fill="#94a3b8">
              fields of one record together
            </Text>
          </Panel>
        </>
      ) : at === 2 ? (
        <>
          <Sheet {...p} />
          <Panel title="wide-column: Cassandra">
            {["D1   10:00   25", "D1   10:05   26", "D2   10:00   23"].map((label, i) => (
              <Appear key={label} delay={0.3 + i * 0.3} {...p}>
                <Box
                  x={70}
                  y={40 + i * 34 + (i > 1 ? 10 : 0)}
                  w={176}
                  tone={i < 2 ? VIOLET : MINT}
                  label={label}
                />
              </Appear>
            ))}
            <Text x={158} y={172} fill="#94a3b8">
              one partition for each device
            </Text>
          </Panel>
        </>
      ) : (
        <>
          <People title="people" labels={["Asha", "Ben", "Mei"]} footer="who knows whom" {...p} />
          <People
            title="graph: Neo4j"
            labels={["Carol", "Ben", "item"]}
            footer="nodes joined by edges"
            {...p}
          />
        </>
      )}
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4500 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "Four models, four objects",
  steps: [
    step(
      "Key-Value",
      "You do not search a locker room. You take the key and open exactly one locker.",
    ),
    step(
      "Document",
      "A folder keeps different records about one subject together, as a document keeps its fields.",
    ),
    step(
      "Wide-Column",
      "Rows that belong together are grouped. The partition key picks the group and the clustering key orders it.",
    ),
    step(
      "Graph",
      "In a network of people, the connections matter as much as the people. A graph stores both.",
    ),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const FourAnalogiesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
