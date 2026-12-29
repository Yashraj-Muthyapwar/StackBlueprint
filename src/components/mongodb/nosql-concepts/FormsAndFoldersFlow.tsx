import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/*
 * Paper records on the left, the matching database idea on the right.
 * Standard forms share one layout. Personal folders hold what each person needs.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const AMBER = "#fbbf24";
const MUTED = "#94a3b8";

type Sheet = { title: string; lines: string[]; tone: string };

const FORMS: Sheet[] = [
  { title: "Form 1", lines: ["name: Asha", "phone: 555-01", "licence: ____"], tone: SKY },
  { title: "Form 2", lines: ["name: Ben", "phone: ____", "licence: D-42"], tone: SKY },
];
const FOLDERS: Sheet[] = [
  { title: "Asha", lines: ["phone: 555-01"], tone: MINT },
  { title: "Ben", lines: ["licence: D-42", "allergy: nuts"], tone: AMBER },
];
const ROWS: Sheet[] = [
  { title: "row 1", lines: ["name: Asha", "phone: 555-01", "licence: NULL"], tone: SKY },
  { title: "row 2", lines: ["name: Ben", "phone: NULL", "licence: D-42"], tone: SKY },
];
const DOCS: Sheet[] = [
  { title: "document 1", lines: ['name: "Asha"', 'phone: "555-01"'], tone: MINT },
  {
    title: "document 2",
    lines: ['name: "Ben"', 'licence: "D-42"', 'allergy: "nuts"'],
    tone: AMBER,
  },
];

function Cards({
  heading,
  sheets,
  footer,
  folder,
  still,
  live,
}: {
  heading: string;
  sheets: Sheet[];
  footer: string;
  folder?: boolean;
  still: boolean;
  live: boolean;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 190" className="block w-full" role="img" aria-label={heading}>
        <text x="158" y="22" fill="#e2e8f0" fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {sheets.map((sheet, i) => {
          const x = 14 + i * 150;
          return (
            <motion.g
              key={sheet.title}
              initial={still ? false : { opacity: 0, y: 16 }}
              animate={still || live ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: still ? 0 : 0.6, delay: still ? 0 : 0.2 + i * 0.35 }}
            >
              {folder ? (
                <path d={`M${x} 46 h44 l10 10 h-54 Z`} fill="#0f172a" stroke={sheet.tone} />
              ) : null}
              <rect
                x={x}
                y="54"
                width="138"
                height="96"
                rx="7"
                fill="#0f172a"
                stroke={sheet.tone}
              />
              <text x={x + 10} y="73" fill={sheet.tone} fontSize="11" className="font-mono">
                {sheet.title}
              </text>
              {sheet.lines.map((line, n) => (
                <text
                  key={line}
                  x={x + 10}
                  y={95 + n * 18}
                  fill="#cbd5e1"
                  fontSize="10.5"
                  className="font-mono"
                >
                  {line}
                </text>
              ))}
            </motion.g>
          );
        })}
        <text
          x="158"
          y="174"
          fill={MUTED}
          fontSize="10.5"
          textAnchor="middle"
          className="font-mono"
        >
          {footer}
        </text>
      </svg>
    </div>
  );
}

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const move = { still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      {at === 0 ? (
        <>
          <Cards
            heading="standardized forms"
            sheets={FORMS}
            footer="every form has the same boxes"
            {...move}
          />
          <Cards
            heading="relational table"
            sheets={ROWS}
            footer="every row has the same columns"
            {...move}
          />
        </>
      ) : (
        <>
          <Cards
            heading="personal folders"
            sheets={FOLDERS}
            footer="each folder holds what applies"
            folder
            {...move}
          />
          <Cards
            heading="document collection"
            sheets={DOCS}
            footer="documents can differ in their fields"
            {...move}
          />
        </>
      )}
    </div>
  );
}

const scene: Scene = {
  eyebrow: "Picture it",
  title: "Forms and folders",
  steps: [
    {
      label: "Forms",
      note: "A printed form fixes the boxes in advance. A box that does not apply stays empty, like a NULL value in a table.",
      panels: [],
      ms: 5000,
    },
    {
      label: "Folders",
      note: "A personal folder holds the papers that matter for one person. A document holds the fields that matter for one record.",
      panels: [],
      ms: 5000,
    },
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const FormsAndFoldersFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
