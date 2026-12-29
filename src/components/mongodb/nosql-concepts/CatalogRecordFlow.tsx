import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/* A shop's product information on the left, the database that holds it on the right. */

const SKY = "#38bdf8";
const MINT = "#34d399";
const AMBER = "#fbbf24";

type Card = { title: string; lines: string[]; tone: string; x: number; y: number; w: number };

function Panel({
  heading,
  cards,
  footer,
  still,
  live,
}: {
  heading: string;
  cards: Card[];
  footer: string;
  still: boolean;
  live: boolean;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 200" className="block w-full" role="img" aria-label={heading}>
        <text x="158" y="22" fill="#e2e8f0" fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {cards.map((card, i) => (
          <motion.g
            key={card.title}
            initial={still ? false : { opacity: 0, y: 14 }}
            animate={still || live ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: still ? 0 : 0.5, delay: still ? 0 : 0.2 + i * 0.3 }}
          >
            <rect
              x={card.x}
              y={card.y}
              width={card.w}
              height={28 + card.lines.length * 16}
              rx="7"
              fill="#0f172a"
              stroke={card.tone}
            />
            <text
              x={card.x + 9}
              y={card.y + 17}
              fill={card.tone}
              fontSize="11"
              className="font-mono"
            >
              {card.title}
            </text>
            {card.lines.map((line, n) => (
              <text
                key={line}
                x={card.x + 9}
                y={card.y + 35 + n * 16}
                fill="#cbd5e1"
                fontSize="10"
                className="font-mono"
              >
                {line}
              </text>
            ))}
          </motion.g>
        ))}
        <text
          x="158"
          y="190"
          fill="#94a3b8"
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

const SPLIT: Card[] = [
  { title: "names", lines: ["Laptop"], tone: SKY, x: 24, y: 40, w: 120 },
  { title: "prices", lines: ["899"], tone: AMBER, x: 172, y: 40, w: 120 },
  { title: "specs", lines: ["16 GB RAM", "512 GB"], tone: MINT, x: 98, y: 108, w: 120 },
];
const WHOLE: Card[] = [
  {
    title: "Laptop",
    lines: ["price: 899", "stock: 25", "ram: 16 GB", "storage: 512 GB"],
    tone: MINT,
    x: 78,
    y: 46,
    w: 160,
  },
];

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const move = { still, live };
  return (
    <div className={`grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
      {at === 0 ? (
        <>
          <Panel
            heading="three price lists"
            cards={SPLIT}
            footer="look in three places"
            {...move}
          />
          <Panel
            heading="multiple tables"
            cards={SPLIT.map((card) => ({ ...card, title: `${card.title} table` }))}
            footer="join them to build the product"
            {...move}
          />
        </>
      ) : (
        <>
          <Panel heading="one product card" cards={WHOLE} footer="pick up one card" {...move} />
          <Panel
            heading="one document"
            cards={WHOLE.map((card) => ({ ...card, title: "products document" }))}
            footer="one read returns it all"
            {...move}
          />
        </>
      )}
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5000 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "One product in a retail catalog",
  steps: [
    step(
      "Scattered",
      "To describe one laptop, you collect its name, price and specifications from separate places.",
    ),
    step("Together", "One card holds everything about the laptop. A document does the same."),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const CatalogRecordFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
