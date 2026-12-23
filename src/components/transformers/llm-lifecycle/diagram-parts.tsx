import { motion } from "motion/react";

/** Small SVG building blocks for the lifecycle flow diagrams. Colours come from `currentColor`. */

type Tone = "idle" | "sky" | "violet" | "mint" | "amber";

const TONE: Record<Tone, string> = {
  idle: "text-muted-foreground",
  sky: "text-sky-500",
  violet: "text-violet",
  mint: "text-mint",
  amber: "text-amber",
};

export function Box({
  x,
  y,
  w,
  h,
  tone = "idle",
  active = false,
  rx = 12,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  active?: boolean;
  rx?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      fill="currentColor"
      fillOpacity={active ? 0.18 : 0.06}
      stroke="currentColor"
      strokeWidth={active ? 2.2 : 1.4}
      className={`transition-colors ${TONE[tone]}`}
    />
  );
}

export function Label({
  x,
  y,
  lines,
  size = 13,
  bold = false,
  anchor = "middle",
  muted = false,
}: {
  x: number;
  y: number;
  lines: string[];
  size?: number;
  bold?: boolean;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
}) {
  return (
    <text
      textAnchor={anchor}
      fill="currentColor"
      fontSize={size}
      fontWeight={bold ? 700 : 400}
      className={muted ? "text-muted-foreground" : "text-foreground"}
    >
      {lines.map((line, i) => (
        <tspan key={line} x={x} y={y + i * (size + 3)}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** A path with an arrow head at its end. While `flowing`, a dot travels along the segment. */
export function Arrow({
  d,
  end,
  angle,
  on,
  tone,
  flow,
}: {
  d: string;
  end: [number, number];
  /** Direction of the head in degrees, 0 pointing right. */
  angle: number;
  on: boolean;
  tone: Tone;
  flow?: { x: number[]; y: number[] };
}) {
  return (
    <g className={`transition-colors ${on ? TONE[tone] : "text-hairline"}`}>
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={on ? 2 : 1.5}
        initial={false}
        animate={{ opacity: on ? 1 : 0.8 }}
      />
      <path
        d="M 0 0 L -9 -5 L -9 5 Z"
        fill="currentColor"
        transform={`translate(${end[0]} ${end[1]}) rotate(${angle})`}
      />
      {flow ? (
        <motion.circle
          r="4"
          cx={flow.x[0]}
          cy={flow.y[0]}
          fill="currentColor"
          initial={{ cx: flow.x[0], cy: flow.y[0] }}
          animate={{ cx: flow.x, cy: flow.y }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        />
      ) : null}
    </g>
  );
}

export function Group({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <motion.g initial={false} animate={{ opacity: show ? 1 : 0.25 }} transition={{ duration: 0.4 }}>
      {children}
    </motion.g>
  );
}
