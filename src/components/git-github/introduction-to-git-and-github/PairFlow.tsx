import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  FlowPlayer,
  type Scene,
  type StageState,
} from "@/components/databricks/fundamentals/FlowPlayer";

/*
 * An analogy on the left and the same step in Git on the right. Each step lists where its things
 * are, and a thing that keeps its id between two steps moves to its new place.
 */

const TONE = {
  sky: "#38bdf8",
  violet: "#a78bfa",
  amber: "#fbbf24",
  mint: "#34d399",
  rose: "#fb7185",
  plain: "#94a3b8",
};
type Tone = keyof typeof TONE;
type IconName =
  | "library"
  | "person"
  | "laptop"
  | "server"
  | "cloud"
  | "desk"
  | "tray"
  | "cabinet"
  | "camera"
  | "album"
  | "notebook"
  | "team"
  | "folder";

/** A fixed thing in the picture. `off` draws it faded, for a place that is missing or offline. */
export type Place = { icon: IconName; x: number; y: number; label: string; off?: boolean };
/** A thing that can move: a sheet of paper, or a card with words on it. */
export type Token = {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: Tone;
  kind?: "sheet" | "card";
  /** Where it comes from, when it first appears as a copy of something else. */
  from?: [number, number];
};
export type Frame = { places: Place[]; tokens: Token[]; says: string };
export type PairScene = {
  title: string;
  left: string;
  right: string;
  steps: { label: string; note: string; left: Frame; right: Frame }[];
};

const LINE = "#64748b";
const FILL = "#1e293b";

const ICONS: Record<IconName, ReactNode> = {
  library: (
    <>
      <path d="M-34 -8 L0 -26 L34 -8 Z" fill={FILL} stroke="#fbbf24" />
      <path d="M-30 -8 V18 M-15 -8 V18 M0 -8 V18 M15 -8 V18 M30 -8 V18" stroke="#fbbf24" />
      <path d="M-36 18 H36 V24 H-36 Z" fill={FILL} stroke="#fbbf24" />
    </>
  ),
  person: (
    <>
      <circle cy="-10" r="9" fill={FILL} stroke="#cbd5e1" />
      <path d="M-18 22 C-18 4 18 4 18 22 Z" fill={FILL} stroke="#cbd5e1" />
    </>
  ),
  laptop: (
    <>
      <rect x="-28" y="-22" width="56" height="36" rx="4" fill={FILL} stroke="#38bdf8" />
      <path d="M-36 20 H36 L30 14 H-30 Z" fill={FILL} stroke="#38bdf8" />
    </>
  ),
  server: (
    <>
      {[-24, -7, 10].map((y) => (
        <g key={y}>
          <rect x="-30" y={y} width="60" height="14" rx="3" fill={FILL} stroke="#fbbf24" />
          <circle cx="21" cy={y + 7} r="2" fill="#34d399" />
        </g>
      ))}
    </>
  ),
  cloud: (
    <path
      d="M-28 20 C-46 20 -46 -4 -27 -5 C-24 -27 7 -31 13 -13 C34 -19 44 20 24 20 Z"
      fill={FILL}
      stroke="#a78bfa"
    />
  ),
  desk: (
    <>
      <path d="M-42 6 H42 V13 H-42 Z" fill="#4a3420" stroke="#b9824a" />
      <path d="M-35 13 V26 M35 13 V26" stroke="#b9824a" strokeWidth="3" />
    </>
  ),
  tray: (
    <path
      d="M-36 -2 L-29 20 H29 L36 -2 M-36 -2 H-26 L-22 8 H22 L26 -2 H36"
      fill={FILL}
      stroke="#34d399"
    />
  ),
  cabinet: (
    <>
      <rect x="-27" y="-27" width="54" height="53" rx="3" fill={FILL} stroke="#fb923c" />
      {[-18, 0, 17].map((y) => (
        <path key={y} d={`M-22 ${y + 7} H22 M-6 ${y} H6`} stroke="#fb923c" />
      ))}
    </>
  ),
  camera: (
    <>
      <path d="M-14 -15 L-9 -24 H9 L14 -15" fill={FILL} stroke="#38bdf8" />
      <rect x="-32" y="-15" width="64" height="37" rx="6" fill={FILL} stroke="#38bdf8" />
      <circle cy="4" r="12" fill="#0f172a" stroke="#38bdf8" />
      <circle cy="4" r="5" fill="#38bdf8" opacity=".5" />
    </>
  ),
  album: (
    <>
      <path
        d="M0 -20 C-14 -27 -30 -25 -36 -22 V20 C-28 17 -12 16 0 23 Z"
        fill={FILL}
        stroke="#fb923c"
      />
      <path d="M0 -20 C14 -27 30 -25 36 -22 V20 C28 17 12 16 0 23 Z" fill={FILL} stroke="#fb923c" />
    </>
  ),
  notebook: (
    <>
      <rect x="-22" y="-26" width="46" height="52" rx="4" fill={FILL} stroke="#38bdf8" />
      <path d="M-13 -26 V26" stroke="#38bdf8" />
      <path d="M-26 -16 H-18 M-26 -4 H-18 M-26 8 H-18 M-26 20 H-18" stroke="#cbd5e1" />
    </>
  ),
  team: (
    <>
      {[-22, 0, 22].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-16" r="6" fill={FILL} stroke="#cbd5e1" />
          <path d={`M${x - 10} 4 C${x - 10} -9 ${x + 10} -9 ${x + 10} 4`} stroke="#cbd5e1" />
        </g>
      ))}
      <path d="M-42 6 H42 V13 H-42 Z" fill="#4a3420" stroke="#b9824a" />
      <path d="M-34 13 V25 M34 13 V25" stroke="#b9824a" strokeWidth="3" />
    </>
  ),
  folder: (
    <path
      d="M-34 -20 H-8 L-2 -13 H34 V22 H-34 Z"
      fill={FILL}
      stroke="#fbbf24"
      strokeLinejoin="round"
    />
  ),
};

const Words = ({
  y,
  x = 0,
  size = 9.5,
  fill = "#e2e8f0",
  anchor = "middle",
  children,
}: {
  y: number;
  x?: number;
  size?: number;
  fill?: string;
  anchor?: "start" | "middle";
  children: ReactNode;
}) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontSize={size}
    textAnchor={anchor}
    className="whitespace-pre font-mono"
  >
    {children}
  </text>
);

function Thing({ text, tone, kind = "card" }: Token) {
  const color = TONE[tone];
  if (kind === "sheet")
    return (
      <g>
        <path d="M-11 -14 H5 L11 -8 V14 H-11 Z" fill="#0f172a" stroke={color} strokeWidth="1.5" />
        <path d="M-6 -4 H6 M-6 1 H6" stroke={color} opacity=".6" />
        <Words y={11} size={8.5} fill={color}>
          {text}
        </Words>
      </g>
    );
  const width = text.length * 5.8 + 12;
  return (
    <g>
      <rect x={-width / 2} y="-9" width={width} height="18" rx="5" fill="#0f172a" stroke={color} />
      <Words y={3.5} fill={color}>
        {text}
      </Words>
    </g>
  );
}

function Picture({ title, frame, still }: { title: string; frame: Frame; still: boolean }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg
        viewBox="0 0 316 216"
        className="block w-full"
        role="img"
        aria-label={`${title}: ${frame.says}`}
      >
        <Words x={14} y={23} size={12} anchor="start">
          {title}
        </Words>
        {frame.places.map((place) => (
          <g
            key={`${place.icon}-${place.x}-${place.y}`}
            transform={`translate(${place.x} ${place.y})`}
            opacity={place.off ? 0.3 : 1}
            fill="none"
          >
            {ICONS[place.icon]}
            <Words y={41} fill={place.off ? LINE : "#cbd5e1"}>
              {place.label}
            </Words>
          </g>
        ))}
        {frame.tokens.map((token) => (
          <motion.g
            key={token.id}
            initial={
              still
                ? false
                : {
                    x: token.from?.[0] ?? token.x,
                    y: token.from?.[1] ?? token.y - 12,
                    opacity: 0,
                  }
            }
            animate={{ x: token.x, y: token.y, opacity: 1 }}
            transition={{ duration: still ? 0 : 0.9, delay: still ? 0 : 0.25, ease: "easeInOut" }}
          >
            <Thing {...token} />
          </motion.g>
        ))}
        <Words x={14} y={203} size={10.5} fill={TONE.mint} anchor="start">
          {frame.says}
        </Words>
      </svg>
    </div>
  );
}

const toScene = (pair: PairScene): Scene => ({
  eyebrow: "Picture it",
  title: pair.title,
  steps: pair.steps.map(({ label, note }) => ({ label, note, panels: [], ms: 5200 })),
  render: (at, { still, wide }: StageState) => (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <Picture title={pair.left} frame={pair.steps[at].left} still={still} />
      <Picture title={pair.right} frame={pair.steps[at].right} still={still} />
    </div>
  ),
});

const cache = new WeakMap<PairScene, Scene>();

export function PairFlow({ pair, caption }: { pair: PairScene; caption: string }) {
  let scene = cache.get(pair);
  if (!scene) cache.set(pair, (scene = toScene(pair)));
  return <FlowPlayer scene={scene} caption={caption} />;
}
