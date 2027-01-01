import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* Two jars that both show 100 on the left, the two MongoDB values on the right. */

const INK = "#e2e8f0";
const MUTED = "#94a3b8";
const SKY = "#38bdf8";
const AMBER = "#fbbf24";
const MINT = "#34d399";
const ROSE = "#fb7185";

type Side = { x: number; inside: string; label: string; tone: string; passes: boolean };

const JARS: Side[] = [
  { x: 24, inside: "100", label: "number", tone: SKY, passes: true },
  { x: 176, inside: "100", label: "text", tone: AMBER, passes: false },
];
const VALUES: Side[] = [
  { x: 24, inside: "100", label: "Int32", tone: SKY, passes: true },
  { x: 176, inside: '"100"', label: "String", tone: AMBER, passes: false },
];

function Pair({
  heading,
  sides,
  footer,
  at,
  still,
  live,
}: {
  heading: string;
  sides: Side[];
  footer: string;
  at: number;
  still: boolean;
  live: boolean;
}) {
  const show = still || live;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 190" className="block w-full" role="img" aria-label={heading}>
        <text x="158" y="22" fill={INK} fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {sides.map((side) => {
          const tone = at === 2 ? (side.passes ? MINT : ROSE) : side.tone;
          return (
            <g key={side.label}>
              <rect x={side.x + 26} y={42} width={64} height={12} rx="4" fill="#334155" />
              <rect
                x={side.x}
                y={54}
                width={116}
                height={88}
                rx="14"
                fill="#0f172a"
                stroke={at === 0 ? MUTED : tone}
                strokeWidth="1.5"
              />
              <text
                x={side.x + 58}
                y={at === 0 ? 105 : 92}
                fill={INK}
                fontSize="20"
                textAnchor="middle"
                className="font-mono"
              >
                {side.inside}
              </text>
              {at > 0 ? (
                <motion.g
                  initial={still ? false : { opacity: 0, y: -10 }}
                  animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: still ? 0 : 0.5 }}
                >
                  <rect
                    x={side.x + 18}
                    y={108}
                    width={80}
                    height={22}
                    rx="5"
                    fill="#1e293b"
                    stroke={tone}
                  />
                  <text
                    x={side.x + 58}
                    y={123}
                    fill={tone}
                    fontSize="11"
                    textAnchor="middle"
                    className="font-mono"
                  >
                    {side.label}
                  </text>
                </motion.g>
              ) : null}
              {at === 2 ? (
                <text
                  x={side.x + 58}
                  y={160}
                  fill={tone}
                  fontSize="11"
                  textAnchor="middle"
                  className="font-mono"
                >
                  {side.passes ? "selected" : "left out"}
                </text>
              ) : null}
            </g>
          );
        })}
        <text
          x="158"
          y="182"
          fill={MUTED}
          fontSize="10.5"
          textAnchor="middle"
          className="font-mono"
        >
          {at === 2 ? footer : ""}
        </text>
      </svg>
    </div>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const shared = { at, still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <Pair heading="two containers" sides={JARS} footer="numbers above 50?" {...shared} />
      <Pair heading="two BSON values" sides={VALUES} footer="{ $gt: 50 }" {...shared} />
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4800 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "Two containers that both say 100",
  steps: [
    step("Look alike", "From the outside, both show 100."),
    step("Labelled", "A label tells you what is inside. BSON stores that label as the type."),
    step("Compare", "Ask for numbers above 50. Only the number qualifies; the text is skipped."),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const LabelledContainersFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
