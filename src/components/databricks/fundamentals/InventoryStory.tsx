import { motion } from "motion/react";
import type { ReactNode } from "react";

import { FlowPlayer, type Scene, type StageState } from "./FlowPlayer";

/*
 * A retail inventory on the left, the matching data architecture on the right.
 * Each step is one stage of the evolution.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const VIOLET = "#a78bfa";
const AMBER = "#fbbf24";

type Props = StageState & { at: number };

export function Label({
  x,
  y,
  children,
  fill = "#e2e8f0",
  size = 11,
}: {
  x: number;
  y: number;
  children: ReactNode;
  fill?: string;
  size?: number;
}) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor="middle" className="font-mono">
      {children}
    </text>
  );
}

/** Slides its children from one point to another once, when the step appears. */
export function Move({
  from,
  to,
  delay = 0,
  still,
  live,
  children,
}: {
  from: [number, number];
  to: [number, number];
  delay?: number;
  still: boolean;
  live: boolean;
  children: ReactNode;
}) {
  const end = { x: to[0], y: to[1], opacity: 1 };
  const start = { x: from[0], y: from[1], opacity: 0 };
  return (
    <motion.g
      initial={still ? false : start}
      animate={still || live ? end : start}
      transition={{ duration: still ? 0 : 1, delay: still ? 0 : delay, ease: "easeInOut" }}
    >
      {children}
    </motion.g>
  );
}

function Box({ tone = AMBER }: { tone?: string }) {
  return (
    <g>
      <rect x="-13" y="-11" width="26" height="22" rx="3" fill="#2a2113" stroke={tone} />
      <path d="M-13 -4 H13 M0 -11 V-4" stroke={tone} />
    </g>
  );
}

function File({ kind, tone }: { kind: "table" | "text" | "media"; tone: string }) {
  return (
    <g>
      <rect x="-12" y="-14" width="24" height="28" rx="4" fill="#0f172a" stroke={tone} />
      <path
        d={
          kind === "table"
            ? "M-7 -6 H7 M-7 0 H7 M-7 6 H7 M0 -6 V6"
            : kind === "text"
              ? "M-6 -6 H6 M-6 -2 H3 M-6 2 H6 M-6 6 H1"
              : "M-7 7 L-2 -1 L2 4 L4 1 L7 7 Z"
        }
        stroke={tone}
        strokeWidth="1.5"
        fill="none"
      />
    </g>
  );
}

function Cylinder({ x, y, tone }: { x: number; y: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#0f2233" stroke={tone}>
      <path d="M-34 -28 V28 C-34 44 34 44 34 28 V-28" />
      <ellipse cx="0" cy="-28" rx="34" ry="11" />
      <path d="M-34 -9 C-34 6 34 6 34 -9 M-34 10 C-34 25 34 25 34 10" fill="none" />
    </g>
  );
}

function Shelves({ tone }: { tone: string }) {
  return (
    <path d="M40 130 H276 M40 185 H276 M40 80 V210 M276 80 V210" stroke={tone} strokeWidth="3" />
  );
}

/* ---------- the store (left) ---------- */

function Store({ at, still, live }: Props) {
  const move = { still, live };
  if (at === 0) {
    return (
      <>
        {/* Checkout counter */}
        <rect x="30" y="160" width="256" height="50" rx="6" fill="#1e293b" stroke="#475569" />
        <rect x="190" y="112" width="70" height="48" rx="5" fill="#0f172a" stroke={MINT} />
        <Label x={225} y={132} fill={MINT}>
          SALE
        </Label>
        <Label x={225} y={149}>
          $1,200
        </Label>
        <Move from={[50, 148]} to={[158, 148]} delay={0.3} {...move}>
          <Box />
        </Move>
        <rect x="62" y="68" width="100" height="44" rx="8" fill="#111c33" stroke="#334155" />
        <Label x={112} y={85} fill="#94a3b8" size={10}>
          laptops in stock
        </Label>
        <Label x={112} y={104} size={15}>
          {"10 → 9"}
        </Label>
        <Label x={158} y={232} fill="#94a3b8">
          one sale, stock updated at once
        </Label>
      </>
    );
  }
  if (at === 1) {
    return (
      <>
        <Shelves tone="#475569" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Move
            key={i}
            from={[20, 225]}
            to={[78 + (i % 3) * 80, 115 + Math.floor(i / 3) * 55]}
            delay={0.2 + i * 0.18}
            {...move}
          >
            <Box tone={i % 3 === 0 ? MINT : i % 3 === 1 ? SKY : VIOLET} />
          </Move>
        ))}
        <Label x={158} y={232} fill="#94a3b8">
          every product has its own labelled shelf
        </Label>
      </>
    );
  }
  if (at === 2) {
    const goods = [
      [70, 180, -14],
      [118, 150, 20],
      [150, 188, 8],
      [196, 160, -24],
      [238, 186, 16],
      [172, 122, 32],
      [96, 112, -8],
    ];
    return (
      <>
        <path d="M30 80 V210 H286 V80" fill="none" stroke="#475569" strokeWidth="3" />
        {goods.map(([x, y, r], i) => (
          <Move key={i} from={[x, 40]} to={[x, y]} delay={0.2 + i * 0.18} {...move}>
            <g transform={`rotate(${r})`}>
              {i % 3 === 0 ? (
                <Box />
              ) : i % 3 === 1 ? (
                <circle r="13" fill="#10263a" stroke={SKY} />
              ) : (
                <path d="M0 -15 L15 12 H-15 Z" fill="#221a3a" stroke={VIOLET} />
              )}
            </g>
          </Move>
        ))}
        <Label x={158} y={232} fill="#94a3b8">
          anything goes in, in any shape
        </Label>
      </>
    );
  }
  return (
    <>
      <path d="M28 78 L158 48 L288 78 V212 H28 Z" fill="#101b30" stroke={VIOLET} />
      <Label x={158} y={72} fill="#ddd6fe">
        access list
      </Label>
      {/* Tidy shelves above */}
      <path d="M44 130 H272" stroke="#475569" strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => (
        <Move
          key={i}
          from={[70 + i * 58, 184]}
          to={[70 + i * 58, 115]}
          delay={0.5 + i * 0.15}
          {...move}
        >
          <Box tone={MINT} />
        </Move>
      ))}
      {/* Flexible floor below */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${64 + i * 47} 186) rotate(${((i * 37) % 40) - 20})`}>
          {i % 2 ? <circle r="12" fill="#10263a" stroke={SKY} /> : <Box />}
        </g>
      ))}
      <Label x={158} y={154} fill="#94a3b8" size={10}>
        tracked and checked
      </Label>
      <Label x={158} y={232} fill="#94a3b8">
        flexible floor, organised shelves
      </Label>
    </>
  );
}

/* ---------- the data system (right) ---------- */

function Data({ at, still, live }: Props) {
  const move = { still, live };
  if (at === 0) {
    return (
      <>
        <rect x="24" y="112" width="70" height="44" rx="8" fill="#111c33" stroke="#475569" />
        <Label x={59} y={138}>
          app
        </Label>
        <Cylinder x={232} y={134} tone={MINT} />
        <Move from={[94, 134]} to={[152, 134]} delay={0.4} {...move}>
          <rect x="-38" y="-11" width="76" height="22" rx="6" fill="#10291f" stroke={MINT} />
          <Label x={0} y={4} fill={MINT} size={10}>
            INSERT order
          </Label>
        </Move>
        <Label x={232} y={196}>
          orders table
        </Label>
        <Label x={158} y={232} fill="#94a3b8">
          OLTP: many small transactions
        </Label>
      </>
    );
  }
  if (at === 1) {
    return (
      <>
        {["sales", "stock", "stores"].map((name, i) => (
          <g key={name}>
            <rect
              x="18"
              y={72 + i * 50}
              width="62"
              height="32"
              rx="7"
              fill="#111c33"
              stroke="#475569"
            />
            <Label x={49} y={92 + i * 50} size={10}>
              {name}
            </Label>
            <Move
              from={[80, 88 + i * 50]}
              to={[140, 118 + i * 16]}
              delay={0.3 + i * 0.25}
              {...move}
            >
              <File kind="table" tone={MINT} />
            </Move>
          </g>
        ))}
        {/* Report */}
        <rect x="186" y="78" width="112" height="112" rx="8" fill="#0f172a" stroke={SKY} />
        {[34, 56, 44, 78].map((h, i) => (
          <motion.rect
            key={h}
            x={200 + i * 23}
            width="15"
            rx="2"
            fill={SKY}
            initial={still ? false : { height: 0, attrY: 176 }}
            animate={{ height: h, attrY: 176 - h }}
            transition={{ duration: 0.6, delay: still ? 0 : 1.1 + i * 0.15 }}
          />
        ))}
        <Label x={158} y={232} fill="#94a3b8">
          OLAP: schema checked on write
        </Label>
      </>
    );
  }
  if (at === 2) {
    const files = [
      ["table", MINT, 70, 150],
      ["text", SKY, 112, 178],
      ["media", VIOLET, 154, 142],
      ["text", SKY, 196, 180],
      ["table", MINT, 238, 154],
      ["media", VIOLET, 96, 118],
      ["text", SKY, 210, 118],
    ] as const;
    return (
      <>
        <rect x="30" y="92" width="256" height="118" rx="14" fill="#0b1f3a" stroke={SKY} />
        <path
          d="M44 104 q14 -9 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0"
          fill="none"
          stroke={SKY}
          strokeOpacity="0.45"
        />
        {files.map(([kind, tone, x, y], i) => (
          <Move key={i} from={[x, 40]} to={[x, y]} delay={0.2 + i * 0.18} {...move}>
            <File kind={kind} tone={tone} />
          </Move>
        ))}
        <Label x={158} y={232} fill="#94a3b8">
          schema applied when you read
        </Label>
      </>
    );
  }
  return (
    <>
      <rect x="30" y="56" width="256" height="30" rx="8" fill="#1e1b3a" stroke={VIOLET} />
      <Label x={158} y={75} fill="#ddd6fe">
        Unity Catalog
      </Label>
      <rect x="30" y="94" width="256" height="54" rx="8" fill="#0d1a2b" stroke={MINT} />
      <Label x={158} y={110} fill={MINT}>
        Delta tables
      </Label>
      {[0, 1, 2].map((i) => (
        <Move
          key={i}
          from={[96 + i * 62, 182]}
          to={[96 + i * 62, 130]}
          delay={0.5 + i * 0.2}
          {...move}
        >
          <rect x="-22" y="-10" width="44" height="20" rx="4" fill="#10291f" stroke={MINT} />
          <path d="M-15 -3 H15 M-15 3 H15" stroke={MINT} />
        </Move>
      ))}
      <rect x="30" y="156" width="256" height="56" rx="8" fill="#0b1f3a" stroke={SKY} />
      {(["table", "text", "media", "text", "table"] as const).map((kind, i) => (
        <g key={i} transform={`translate(${68 + i * 45} 184)`}>
          <File kind={kind} tone={SKY} />
        </g>
      ))}
      <Label x={158} y={232} fill="#94a3b8">
        one copy for BI, engineering and AI
      </Label>
    </>
  );
}

const PAIRS = [
  ["Store inventory system", "Relational database"],
  ["Distribution center", "Data warehouse"],
  ["Large storage facility", "Data lake"],
  ["Intelligent storage facility", "Data lakehouse"],
];

export function Panel({
  title,
  tone,
  children,
}: {
  title: string;
  tone: string;
  children: ReactNode;
}) {
  return (
    <>
      <rect x="4" y="4" width="308" height="246" rx="12" fill="#0a1120" stroke="#1e293b" />
      <Label x={158} y={28} fill={tone} size={12}>
        {title}
      </Label>
      {children}
    </>
  );
}

function Picture(props: Props) {
  const { at, wide } = props;
  return (
    <svg viewBox={wide ? "0 0 636 254" : "0 0 316 510"} className="block h-auto w-full" role="img">
      <title>{`${PAIRS[at][0]} compared with a ${PAIRS[at][1].toLowerCase()}`}</title>
      <Panel title={PAIRS[at][0]} tone={AMBER}>
        <Store key={at} {...props} />
      </Panel>
      <g transform={wide ? "translate(320 0)" : "translate(0 256)"}>
        <Panel title={PAIRS[at][1]} tone={MINT}>
          <Data key={at} {...props} />
        </Panel>
      </g>
    </svg>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const scene: Scene = {
  eyebrow: "The mental model",
  title: "One retail inventory, four kinds of storage",
  render: (at, state) => (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
      <Picture at={at} {...state} />
    </div>
  ),
  steps: [
    step(
      "Database",
      "A store inventory system records each purchase and updates the stock at once. A relational database does the same for business transactions.",
    ),
    step(
      "Warehouse",
      "A distribution center keeps products organised for retrieval and reporting. A data warehouse keeps structured data ready for analysis.",
    ),
    step(
      "Data lake",
      "A large storage facility accepts different goods without a fixed arrangement. A data lake accepts structured, semi-structured and unstructured data.",
    ),
    step(
      "Lakehouse",
      "An intelligent storage facility adds organised access, inventory tracking and quality control. A lakehouse adds reliable tables and governance to the lake.",
    ),
  ],
};

export const InventoryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);

/** The same story without the relational database, for the lesson that compares the other three. */
const threeScene: Scene = {
  ...scene,
  title: "One retail inventory, three kinds of storage",
  render: (at, state) => scene.render?.(at + 1, state),
  steps: scene.steps.slice(1),
};

export const StorageFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={threeScene} caption={caption} />
);
