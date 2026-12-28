import { motion } from "motion/react";
import { VisualPlayer } from "@/components/lesson/VisualPlayer";
import { MotionFrame, TONE, ZoneLabel } from "./visual-shared";

const PRODUCT_TONE = { Laptop: "violet", Phone: "amber", Tablet: "mint" } as const;
type Product = keyof typeof PRODUCT_TONE;

type Card = { id: string; label: string; product: Product; dropped?: boolean };

const ORDERS: Card[][] = [
  [
    { id: "o101", label: "101 Laptop 1200", product: "Laptop" },
    { id: "o102", label: "102 Phone 800", product: "Phone" },
    { id: "o103", label: "103 Tablet 400", product: "Tablet" },
  ],
  [
    { id: "o104", label: "104 Laptop 1500", product: "Laptop" },
    { id: "o105", label: "105 Phone 900 cancelled", product: "Phone", dropped: true },
    { id: "o106", label: "106 Tablet 450", product: "Tablet" },
  ],
];

const PARTIAL: Card[][] = [
  [
    { id: "laptop-a", label: "Laptop 1200", product: "Laptop" },
    { id: "phone-a", label: "Phone 800", product: "Phone" },
    { id: "tablet-a", label: "Tablet 400", product: "Tablet" },
  ],
  [
    { id: "laptop-b", label: "Laptop 1500", product: "Laptop" },
    { id: "tablet-b", label: "Tablet 450", product: "Tablet" },
  ],
];

const SHUFFLED: Card[][] = [
  [PARTIAL[0][0], PARTIAL[1][0], PARTIAL[0][1]],
  [PARTIAL[0][2], PARTIAL[1][1]],
];

const FINAL: Card[][] = [
  [
    { id: "laptop-a", label: "Laptop 2700", product: "Laptop" },
    { id: "phone-a", label: "Phone 800", product: "Phone" },
  ],
  [{ id: "tablet-a", label: "Tablet 850", product: "Tablet" }],
];

const FRAMES = [ORDERS, ORDERS, PARTIAL, SHUFFLED, FINAL];

const STEPS = [
  {
    label: "1. Partitions",
    note: "Spark splits the six orders into two partitions. Each executor works on its own partition at the same time.",
  },
  {
    label: "2. Filter",
    note: "Each executor removes cancelled orders from its own rows. No data moves between executors.",
  },
  {
    label: "3. Partial sum",
    note: "Each executor adds the amounts per product for the rows it has. This makes less data to move.",
  },
  {
    label: "4. Shuffle",
    note: "Rows for the same product must meet. Spark sends them across the network to the same executor. This movement is the shuffle.",
  },
  {
    label: "5. Final sum",
    note: "Each executor adds the partial sums. The result has three rows, one per product.",
  },
] as const;

function Frame({ step }: { step: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-4">
      {FRAMES[step].map((cards, executor) => (
        <div
          key={executor}
          className={`min-h-[170px] rounded-xl border p-2.5 transition-colors duration-500 sm:p-3 ${step === 3 ? "border-amber/50 bg-amber/5" : "border-hairline bg-surface"}`}
        >
          <ZoneLabel>Executor {executor + 1}</ZoneLabel>
          <div className="mt-2 flex flex-col gap-2">
            {cards.map((card) => {
              const dropped = card.dropped && step === 1;
              return (
                <motion.div
                  key={card.id}
                  layoutId={card.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: dropped ? 0.4 : 1 }}
                  className={`rounded-md border px-2 py-1.5 font-mono text-[11px] sm:text-[12px] ${dropped ? `${TONE.rose} line-through` : TONE[PRODUCT_TONE[card.product]]}`}
                >
                  {card.label}
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShuffleVisual({ caption }: { caption: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={330}
      renderStep={(step) => (
        <MotionFrame>
          <Frame step={step} />
        </MotionFrame>
      )}
    />
  );
}
