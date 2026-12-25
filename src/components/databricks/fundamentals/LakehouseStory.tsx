import { motion } from "motion/react";
import type { ReactNode } from "react";

import { FlowPlayer, type Scene, type StageState } from "./FlowPlayer";

/*
 * The birth of the lakehouse as one moving picture. The same file tiles travel
 * from the sources into a warehouse and a lake, then into one house on the water.
 */

type Kind = "table" | "text" | "media";

const TONE: Record<Kind, string> = { table: "#34d399", text: "#38bdf8", media: "#a78bfa" };
const KINDS: Kind[] = ["table", "text", "media"];
const SOURCES: Record<Kind, string> = { table: "Tables", text: "Text", media: "Images, audio" };
const USERS = [
  ["BI and", "SQL"],
  ["Real-time", "apps"],
  ["Data", "science"],
  ["Machine", "learning"],
];

function Label({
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

function Fade({ on, delay = 0, children }: { on: boolean; delay?: number; children: ReactNode }) {
  return (
    <motion.g
      initial={false}
      animate={{ opacity: on ? 1 : 0 }}
      transition={{ duration: 0.45, delay: on ? delay : 0 }}
    >
      {children}
    </motion.g>
  );
}

function Glyph({ kind }: { kind: Kind }) {
  const stroke = TONE[kind];
  return (
    <g>
      <rect x="-12" y="-13" width="24" height="26" rx="5" fill="#0f172a" stroke={stroke} />
      <g stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round">
        {kind === "table" ? <path d="M-7 -6 H7 M-7 0 H7 M-7 6 H7 M-1 -6 V6" /> : null}
        {kind === "text" ? <path d="M-6 -6 H6 M-6 -2 H4 M-6 2 H6 M-6 6 H1" /> : null}
        {kind === "media" ? <path d="M-7 6 L-2 -1 L2 4 L4 1 L7 6 Z M3 -5 h0.5" /> : null}
      </g>
    </g>
  );
}

type Spot = { x: number; y: number; r?: number; hidden?: boolean };

function Tile({
  kind,
  home,
  spot,
  delay,
  still,
  live,
  stale,
}: {
  kind: Kind;
  home: Spot;
  spot: Spot;
  delay: number;
  still: boolean;
  live: boolean;
  stale?: boolean;
}) {
  // Off screen, tiles wait at their source so the first drop is seen.
  const at = still || live ? spot : { ...home, hidden: true };
  const target = { x: at.x, y: at.y, rotate: at.r ?? 0, opacity: at.hidden ? 0 : 1 };
  return (
    <motion.g
      initial={still ? false : { x: home.x, y: home.y, rotate: 0, opacity: 0 }}
      animate={target}
      transition={{ duration: still ? 0 : 1.1, delay: still ? 0 : delay, ease: "easeInOut" }}
    >
      <Glyph kind={kind} />
      {stale ? (
        <g>
          <circle cx="11" cy="-12" r="7" fill="#fb7185" />
          <Label x={11} y={-9} size={10} fill="#1f0a10">
            !
          </Label>
        </g>
      ) : null}
    </motion.g>
  );
}

/** Dots that keep moving along a straight path while the step is shown. */
function Stream({
  from,
  to,
  tone,
  on,
  delay = 0,
}: {
  from: [number, number];
  to: [number, number];
  tone: string;
  on: boolean;
  delay?: number;
}) {
  if (!on) return null;
  return (
    <>
      {[0, 0.45, 0.9].map((gap) => (
        <motion.circle
          key={gap}
          r="3.5"
          fill={tone}
          initial={{ x: from[0], y: from[1], opacity: 0 }}
          animate={{ x: [from[0], to[0]], y: [from[1], to[1]], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.35, delay: delay + gap, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const W = wide ? 640 : 360;
  const mid = W / 2;
  const warehouse = W / 4 + 2;
  const lake = (W * 3) / 4 - 2;
  const half = mid - 16;
  const merged = at >= 3;
  const moving = live && !still;
  const spread = wide ? 1.5 : 1;
  const source = (i: number): Spot => ({ x: (W * (2 * i + 1)) / 6, y: 28 });
  const userX = (i: number) => (W * (2 * i + 1)) / 8;

  /** Where the lake's copy of each file sits. */
  const rawSpot = (kind: number, n: number): Spot => {
    const i = kind * 3 + n;
    if (merged) return { x: mid + (i - 4) * 36 * spread, y: 262 };
    if (at === 0) {
      return kind === 0
        ? { ...source(0), hidden: true }
        : { x: lake + (n - 1) * 42, y: 42 + kind * 30, r: (n - 1) * 10 };
    }
    return {
      x: lake + (n - 1) * 46 * spread + (kind - 1) * 9,
      y: 184 + kind * 34 + ((n * 7 + kind * 5) % 11),
      r: ((i * 47) % 50) - 25,
    };
  };

  const box = (x: number, width: number) => ({ attrX: x, width });

  return (
    <svg viewBox={`0 0 ${W} 420`} className="block h-auto w-full" role="img">
      <title>How a data warehouse and a data lake became the lakehouse</title>

      {/* Sources */}
      {KINDS.map((kind, i) => (
        <g key={kind}>
          <rect
            x={source(i).x - (W / 6 - 8)}
            y="8"
            width={W / 3 - 16}
            height="42"
            rx="21"
            fill="#111c33"
            stroke={TONE[kind]}
            strokeOpacity="0.5"
          />
          <Label x={source(i).x} y={33} fill={TONE[kind]}>
            {SOURCES[kind]}
          </Label>
        </g>
      ))}

      {/* Warehouse, which grows into the upper floor of the house */}
      <motion.rect
        initial={false}
        animate={merged ? box(10, W - 20) : box(10, half)}
        transition={{ duration: 0.9 }}
        y="112"
        height={merged ? 88 : 188}
        rx="10"
        fill="#0d1a2b"
        stroke={TONE.table}
        strokeOpacity="0.7"
      />
      <Fade on={!merged}>
        <Label x={warehouse} y={132} fill={TONE.table} size={12}>
          Data warehouse
        </Label>
        <path
          d={`M${warehouse - 60} 222 H${warehouse + 60} M${warehouse - 60} 262 H${warehouse + 60}`}
          stroke="#1f3b4d"
          strokeWidth="3"
        />
      </Fade>
      <Fade on={merged} delay={0.6}>
        <Label x={mid} y={132} fill={TONE.table} size={12}>
          Delta tables: reliable and fast
        </Label>
      </Fade>

      {/* Lake, which becomes the water the house stands on */}
      <motion.g
        initial={false}
        animate={{ opacity: at === 0 ? 0.18 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <motion.rect
          initial={false}
          animate={merged ? box(10, W - 20) : box(mid + 6, half)}
          transition={{ duration: 0.9 }}
          y={merged ? 208 : 112}
          height={merged ? 92 : 188}
          rx="10"
          fill="#0b1f3a"
          stroke={TONE.text}
          strokeOpacity="0.7"
        />
        <Fade on={!merged && at > 0}>
          <Label x={lake} y={132} fill={TONE.text} size={12}>
            Data lake
          </Label>
          <path
            d={`M${mid + 16} 156 q14 -9 28 0 t28 0 t28 0 t28 0 t28 0`}
            fill="none"
            stroke={TONE.text}
            strokeOpacity="0.45"
          />
        </Fade>
        <Fade on={merged} delay={0.6}>
          <Label x={mid} y={228} fill={TONE.text} size={12}>
            Raw files in open formats
          </Label>
          <Label x={mid} y={291} fill="#64748b" size={10}>
            cloud storage
          </Label>
        </Fade>
      </motion.g>

      {/* The roof: one set of rules over everything */}
      <Fade on={merged} delay={1}>
        <path
          d={`M10 108 L${mid} 62 L${W - 10} 108 Z`}
          fill="#1e1b3a"
          stroke={TONE.media}
          strokeLinejoin="round"
        />
        <Label x={mid} y={99} fill="#ddd6fe" size={11}>
          Unity Catalog
        </Label>
      </Fade>

      {/* Tidy tables: warehouse shelves, then the upper floor */}
      {[0, 1, 2].map((n) => (
        <Tile
          key={`t${n}`}
          kind="table"
          home={source(0)}
          spot={
            merged
              ? { x: mid + (n - 1) * 56 * spread, y: 168 }
              : { x: warehouse + (n - 1) * 40 * spread, y: 205 }
          }
          delay={0.2 + n * 0.15}
          still={still}
          live={live}
          stale={at === 2 && n > 0}
        />
      ))}

      {/* Every kind of file: the lake, then the ground floor */}
      {KINDS.map((kind, k) =>
        [0, 1, 2].map((n) => (
          <Tile
            key={`${kind}${n}`}
            kind={kind}
            home={source(k)}
            spot={rawSpot(k, n)}
            delay={0.15 + n * 0.18 + k * 0.08}
            still={still}
            live={live}
          />
        )),
      )}

      <Fade on={at === 0} delay={1.4}>
        <Label x={lake} y={136} fill="#fb7185">
          no place for these
        </Label>
      </Fade>
      <Fade on={at === 1} delay={1.6}>
        <Label x={lake} y={294} fill="#fb7185">
          which file is right?
        </Label>
      </Fade>

      {/* The copy job between the two systems */}
      <Fade on={at === 2}>
        <rect x={mid - 40} y="232" width="80" height="24" rx="12" fill="#3b2f14" stroke="#fbbf24" />
        <Label x={mid} y={248} fill="#fbbf24">
          copy job
        </Label>
        <Label x={warehouse} y={294} fill="#fb7185">
          old copy
        </Label>
      </Fade>
      <Stream from={[mid + 46, 268]} to={[mid - 46, 268]} tone="#fbbf24" on={moving && at === 2} />

      {/* Who uses the data */}
      {USERS.map((words, i) => {
        const on = merged ? true : i === 0 || (i === 3 && at >= 1);
        const x = merged ? userX(i) : i === 0 ? warehouse : lake;
        const lit = at === 4;
        return (
          <motion.g
            key={words[0]}
            initial={false}
            animate={{ x, opacity: on ? 1 : 0 }}
            transition={{ duration: 0.8 }}
          >
            <rect
              x={-(W / 8 - 6)}
              y="352"
              width={W / 4 - 12}
              height="48"
              rx="10"
              fill={lit ? "#10291f" : "#111c33"}
              stroke={lit ? TONE.table : "#334155"}
            />
            <Label x={0} y={373}>
              {words[0]}
            </Label>
            <Label x={0} y={388}>
              {words[1]}
            </Label>
          </motion.g>
        );
      })}
      <Stream
        from={[warehouse, 304]}
        to={[warehouse, 350]}
        tone={TONE.table}
        on={moving && at < 3}
      />
      <Stream
        from={[lake, 304]}
        to={[lake, 350]}
        tone={TONE.text}
        on={moving && at >= 1 && at < 3}
      />
      {USERS.map((words, i) => (
        <Stream
          key={words[0]}
          from={[userX(i), 304]}
          to={[userX(i), 350]}
          tone={TONE.table}
          on={moving && at === 4}
          delay={i * 0.15}
        />
      ))}
    </svg>
  );
}

/** The kitchen line keeps the lesson's analogy next to each step. */
const KITCHEN = [
  "a tidy store room that accepts only labelled jars.",
  "a huge cold room where anything can be dropped anywhere.",
  "staff carry stock between the two rooms all day.",
  "one pantry: deliveries below, ready shelves above, one list at the door.",
  "every team cooks from the same pantry.",
];

function Story({ at, ...state }: StageState & { at: number }) {
  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
        <Picture at={at} {...state} />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
          In the kitchen:
        </span>
        {KITCHEN[at]}
      </p>
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const scene: Scene = {
  eyebrow: "The mental model",
  title: "Birth of the lakehouse",
  render: (at, state) => <Story at={at} {...state} />,
  steps: [
    step(
      "Warehouse",
      "A data warehouse keeps tidy, governed tables for BI and SQL. Free text, images and audio are a poor fit.",
    ),
    step(
      "Lake",
      "A data lake takes every kind of file at low cost. It suits machine learning, but without transactions and rules the data is hard to trust.",
    ),
    step(
      "Two systems",
      "Many companies run both and copy data between them. The copies cost money and fall behind.",
    ),
    step(
      "Lakehouse",
      "A lakehouse keeps files in cloud storage in open formats. Delta Lake adds reliable tables on top, and Unity Catalog controls access.",
    ),
    step(
      "One copy, many users",
      "BI, real-time apps, data science and machine learning all work from the same data.",
    ),
  ],
};

export const LakehouseFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
