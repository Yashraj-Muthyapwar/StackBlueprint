import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* A filing cabinet on the left, the MongoDB name for each part on the right. */

const AMBER = "#fbbf24";
const SKY = "#38bdf8";
const MINT = "#34d399";
const VIOLET = "#a78bfa";
const INK = "#e2e8f0";

type Level = {
  label: string;
  tone: string;
  box: { x: number; y: number; w: number; h: number };
};

// Each level sits inside the one before it.
const BOXES: Level["box"][] = [
  { x: 14, y: 34, w: 288, h: 156 },
  { x: 30, y: 62, w: 256, h: 116 },
  { x: 46, y: 90, w: 224, h: 76 },
  { x: 62, y: 120, w: 192, h: 30 },
];
const TONES = [AMBER, SKY, MINT, VIOLET];
const CABINET = ["cabinet", "folder: products", "record", "name: Laptop"];
const MONGO = ["database: retail", "collection: products", "document", 'name: "Laptop"'];

function Nest({
  heading,
  labels,
  upTo,
  still,
  live,
}: {
  heading: string;
  labels: string[];
  upTo: number;
  still: boolean;
  live: boolean;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 204" className="block w-full" role="img" aria-label={heading}>
        <text x="158" y="22" fill={INK} fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {labels.slice(0, upTo + 1).map((label, i) => {
          const { x, y, w, h } = BOXES[i];
          const newest = i === upTo;
          return (
            <motion.g
              key={label}
              initial={still ? false : { opacity: 0, y: 10 }}
              animate={still || live ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: still ? 0 : 0.5, delay: still || !newest ? 0 : 0.2 }}
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="8"
                fill="#0f172a"
                stroke={TONES[i]}
                strokeWidth={newest ? 2.5 : 1}
              />
              <text x={x + 10} y={y + 19} fill={TONES[i]} fontSize="11" className="font-mono">
                {label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const shared = { upTo: at, still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      <Nest heading="filing cabinet" labels={CABINET} {...shared} />
      <Nest heading="MongoDB" labels={MONGO} {...shared} />
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 4200 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "A filing cabinet and MongoDB",
  steps: [
    step("Cabinet", "The cabinet holds everything for one business. That is the database."),
    step("Folder", "A folder inside the cabinet groups related records. That is a collection."),
    step("Record", "One sheet inside the folder is one record. That is a document."),
    step("Field", "One piece of information on the sheet is a field."),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const FilingCabinetFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
