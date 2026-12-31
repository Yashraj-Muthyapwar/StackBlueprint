import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* Two profiles from one folder on the left, two documents from one collection on the right. */

const INK = "#e2e8f0";
const BODY = "#cbd5e1";
const AMBER = "#fbbf24";
const SKY = "#38bdf8";
const MINT = "#34d399";

type Profile = { x: number; common: string[]; own: string };

const PEOPLE: Profile[] = [
  { x: 18, common: ["Name: Asha", "ID: E1"], own: "Skills: SQL" },
  { x: 164, common: ["Name: Ben", "ID: E2"], own: "Target: 50k" },
];
const DOCS: Profile[] = [
  { x: 18, common: ['name: "Asha"', 'empId: "E1"'], own: 'skills: ["SQL"]' },
  { x: 164, common: ['name: "Ben"', 'empId: "E2"'], own: "target: 50000" },
];

function Folder({
  heading,
  profiles,
  at,
  still,
  live,
}: {
  heading: string;
  profiles: Profile[];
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
        <path d="M8 48 h90 l12 -12 h198 v146 h-300 z" fill="#1e293b" stroke={AMBER} />
        {profiles.map((profile) => (
          <g key={profile.x}>
            <rect
              x={profile.x}
              y={58}
              width={134}
              height={112}
              rx="7"
              fill="#0f172a"
              stroke="#475569"
            />
            {profile.common.map((line, i) => (
              <text
                key={line}
                x={profile.x + 10}
                y={82 + i * 20}
                fill={at > 0 ? SKY : BODY}
                fontSize="11"
                className="font-mono"
              >
                {line}
              </text>
            ))}
            {at > 0 ? (
              <motion.text
                x={profile.x + 10}
                y={146}
                fill={MINT}
                fontSize="11"
                className="font-mono"
                initial={still ? false : { opacity: 0 }}
                animate={{ opacity: show ? 1 : 0 }}
                transition={{ duration: still ? 0 : 0.6 }}
              >
                {profile.own}
              </motion.text>
            ) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const shared = { at, still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <Folder heading="employee folder" profiles={PEOPLE} {...shared} />
      <Folder heading="employees collection" profiles={DOCS} {...shared} />
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4800 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "One folder, different profiles",
  steps: [
    step("Shared", "Every profile has a name and an employee ID."),
    step("Different", "Each role adds its own details. The folder accepts both."),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const EmployeeFolderFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
