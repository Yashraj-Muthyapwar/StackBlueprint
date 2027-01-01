import { motion } from "motion/react";

import { FlowPlayer, type Scene, type StageState } from "../FlowPlayer";

/*
 * Paper records on the left, the matching database idea on the right.
 * The last step shows what a name change does to each.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const AMBER = "#fbbf24";
const ROSE = "#fb7185";

type Card = { x: number; y: number; w: number; title: string; lines: string[]; tone: string };

function Panel({
  heading,
  cards,
  footer,
  linked,
  still,
  live,
}: {
  heading: string;
  cards: Card[];
  footer: string;
  linked?: boolean;
  still: boolean;
  live: boolean;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
      <svg viewBox="0 0 316 190" className="block w-full" role="img" aria-label={heading}>
        <text x="158" y="22" fill="#e2e8f0" fontSize="12" textAnchor="middle" className="font-mono">
          {heading}
        </text>
        {linked ? <path d="M146 90 H170" stroke="#94a3b8" strokeWidth="2" /> : null}
        {cards.map((card, i) => (
          <motion.g
            key={card.title}
            initial={still ? false : { opacity: 0, y: 14 }}
            animate={still || live ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: still ? 0 : 0.6, delay: still ? 0 : 0.2 + i * 0.35 }}
          >
            <rect
              x={card.x}
              y={card.y}
              width={card.w}
              height={36 + card.lines.length * 18}
              rx="7"
              fill="#0f172a"
              stroke={card.tone}
            />
            <text
              x={card.x + 10}
              y={card.y + 19}
              fill={card.tone}
              fontSize="11"
              className="font-mono"
            >
              {card.title}
            </text>
            {card.lines.map((line, n) => (
              <text
                key={line}
                x={card.x + 10}
                y={card.y + 41 + n * 18}
                fill="#cbd5e1"
                fontSize="10.5"
                className="font-mono"
              >
                {line}
              </text>
            ))}
          </motion.g>
        ))}
        <text
          x="158"
          y="176"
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

const two = (left: Omit<Card, "x" | "y" | "w">, right: Omit<Card, "x" | "y" | "w">): Card[] => [
  { ...left, x: 14, y: 54, w: 132 },
  { ...right, x: 170, y: 54, w: 132 },
];
const one = (card: Omit<Card, "x" | "y" | "w">): Card[] => [{ ...card, x: 73, y: 44, w: 170 }];

function Picture({ at, still, live, wide }: StageState & { at: number }) {
  const move = { still, live };
  const grid = `grid gap-3 ${wide ? "grid-cols-2" : "grid-cols-1"}`;
  if (at === 1) {
    return (
      <div className={grid}>
        <Panel
          heading="one receipt"
          cards={one({ title: "receipt 101", lines: ["customer: Ana", "total: 80"], tone: MINT })}
          footer="everything is printed on one slip"
          {...move}
        />
        <Panel
          heading="order document"
          cards={one({
            title: "orders",
            lines: ["_id: 101", 'customer.name: "Ana"', "total: 80"],
            tone: MINT,
          })}
          footer="one read, no join"
          {...move}
        />
      </div>
    );
  }
  const changed = at === 2;
  const name = changed ? "Ana Cruz" : "Ana";
  return (
    <div className={grid}>
      <Panel
        heading={changed ? "after a name change" : "two filing drawers"}
        cards={two(
          {
            title: "customer 1",
            lines: [`name: ${name}`],
            tone: changed ? AMBER : SKY,
          },
          changed
            ? { title: "receipt 101", lines: ["customer: Ana", "total: 80"], tone: ROSE }
            : { title: "order slip", lines: ["customer: #1", "total: 80"], tone: SKY },
        )}
        linked={!changed}
        footer={changed ? "the printed receipt still says Ana" : "the number links the two"}
        {...move}
      />
      <Panel
        heading={changed ? "database" : "relational tables"}
        cards={two(
          { title: "customers", lines: ["id: 1", `name: ${name}`], tone: changed ? AMBER : SKY },
          changed
            ? { title: "document", lines: ["_id: 101", 'name: "Ana"'], tone: ROSE }
            : { title: "orders", lines: ["id: 101", "customer_id: 1"], tone: SKY },
        )}
        linked={!changed}
        footer={changed ? "the embedded copy is unchanged" : "a foreign key links the rows"}
        {...move}
      />
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5000 });

const scene: Scene = {
  eyebrow: "Picture it",
  title: "A customer places an order",
  steps: [
    step(
      "Separate",
      "The order slip holds only a customer number. To see the name, you look up the customer record.",
    ),
    step("Together", "The receipt carries the name itself. One record answers the question."),
    step(
      "Change",
      "The customer changes their name. The customer record updates, but the printed copy does not.",
    ),
  ],
  render: (at, state) => <Picture at={at} {...state} />,
};

export const OrderRecordsFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
