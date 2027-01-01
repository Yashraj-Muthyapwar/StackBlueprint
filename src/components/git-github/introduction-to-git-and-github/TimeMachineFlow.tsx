import type { ReactNode } from "react";
import {
  FlowPlayer,
  type Scene,
  type StageState,
} from "@/components/databricks/fundamentals/FlowPlayer";
import { Move } from "@/components/databricks/fundamentals/InventoryStory";

/* The version history of a document on the left, the commits of a project on the right. */

const INK = "#e2e8f0";
const MUTED = "#94a3b8";
const TONES = ["#38bdf8", "#a78bfa", "#fbbf24"];
const SLOT = (i: number): [number, number] => [170, 54 + i * 46];
const PAGE: [number, number] = [14, 54];

type Side = {
  title: string;
  page: string;
  version: string;
  lines: string[];
  /** What each step says under the picture. */
  says: string[];
};

const DOCS: Side = {
  title: "Google Docs",
  page: "Trip notes",
  version: "Version",
  lines: ["Book the hotel", "Rent a car", "Pack a tent"],
  says: [
    "Ben adds a line",
    "Saved automatically",
    "Version 3: Ben added 1 line",
    "Version 2 is restored",
  ],
};
const GIT: Side = {
  title: "Git",
  page: "pipeline.py",
  version: "Commit",
  lines: ["extract()", "transform()", "load()"],
  says: [
    "Ben adds a line",
    "Ben records a commit",
    "Commit 3: Ben added 1 line",
    "Content of commit 2 is back",
  ],
};

const Words = ({
  x,
  y,
  fill = INK,
  size = 10.5,
  children,
}: {
  x: number;
  y: number;
  fill?: string;
  size?: number;
  children: ReactNode;
}) => (
  <text x={x} y={y} fill={fill} fontSize={size} className="font-mono">
    {children}
  </text>
);

function Card({ side, index, lit }: { side: Side; index: number; lit: boolean }) {
  const tone = TONES[index];
  return (
    <g>
      <rect
        width="132"
        height="36"
        rx="6"
        fill={lit ? "#1e293b" : "#0f172a"}
        stroke={tone}
        strokeWidth={lit ? 2 : 1}
      />
      <circle cx="16" cy="18" r="6" fill={tone} />
      <Words x={30} y={15}>{`${side.version} ${index + 1}`}</Words>
      <Words x={30} y={28} size={9} fill={MUTED}>
        {index === 2 ? "Ben" : "Asha"}
      </Words>
    </g>
  );
}

function History({ side, at, still, live }: { side: Side; at: number } & StageState) {
  const shown = at === 3 ? 2 : 3;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg
        viewBox="0 0 316 226"
        className="block w-full"
        role="img"
        aria-label={`${side.title}: ${side.says[at]}`}
      >
        <Words x={14} y={24} size={12}>
          {side.title}
        </Words>
        <Words x={14} y={44} size={9} fill={MUTED}>
          current content
        </Words>
        <Words x={170} y={44} size={9} fill={MUTED}>
          history
        </Words>

        <rect x="14" y="54" width="132" height="128" rx="7" fill="#0f172a" stroke="#475569" />
        <path d="M14 78 H146" stroke="#334155" />
        <Words x={24} y={70} fill={MUTED}>
          {side.page}
        </Words>
        {side.lines.slice(0, shown).map((line, i) => {
          const added = i === 2;
          const text = (
            <>
              {added ? (
                <rect x="18" y="132" width="124" height="20" rx="4" fill="#fbbf24" opacity=".16" />
              ) : null}
              <Words x={24} y={100 + i * 23} fill={added ? TONES[2] : INK}>
                {line}
              </Words>
            </>
          );
          return added && at === 0 ? (
            <Move key={line} from={[0, 14]} to={[0, 0]} delay={0.4} still={still} live={live}>
              {text}
            </Move>
          ) : (
            <g key={line}>{text}</g>
          );
        })}

        {[0, 1, 2].map((i) => {
          const lit = (at === 2 && i > 0) || (at === 3 && i === 1);
          const card = <Card side={side} index={i} lit={lit} />;
          if (i === 2 && at === 0)
            return (
              <rect
                key={i}
                x={SLOT(2)[0]}
                y={SLOT(2)[1]}
                width="132"
                height="36"
                rx="6"
                fill="none"
                stroke="#334155"
                strokeDasharray="4 4"
              />
            );
          if (i === 2 && at === 1)
            return (
              <Move
                key={`${i}-new`}
                from={[PAGE[0], PAGE[1] + 76]}
                to={SLOT(2)}
                delay={0.4}
                still={still}
                live={live}
              >
                {card}
              </Move>
            );
          return (
            <g key={i} transform={`translate(${SLOT(i).join(" ")})`}>
              {card}
            </g>
          );
        })}
        {at === 3 ? (
          <Move from={SLOT(1)} to={[PAGE[0], 142]} delay={0.4} still={still} live={live}>
            <Card side={side} index={1} lit />
          </Move>
        ) : null}

        <Words x={14} y={208} fill="#34d399">
          {side.says[at]}
        </Words>
      </svg>
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "A time machine for your project",
  steps: [
    step("Change", "Ben changes the content. The history does not hold this change yet."),
    step(
      "Record",
      "Google Docs saves versions for you. In Git, Ben must record the version as a commit.",
    ),
    step("Compare", "Both histories show what changed between two versions, and who changed it."),
    step("Restore", "An earlier version comes back. The later version stays in the history."),
  ],
  render: (at, state) => (
    <div className={`grid gap-3 ${state.wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <History side={DOCS} at={at} {...state} />
      <History side={GIT} at={at} {...state} />
    </div>
  ),
};

export const TimeMachineFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
