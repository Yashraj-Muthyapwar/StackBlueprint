import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STEPS: readonly VisualStep[] = [
  { label: "Scalar · 0D", note: "A single numerical value. Shape () and 1 element." },
  { label: "Vector · 1D", note: "An ordered list of values. Shape (3,) and 3 elements." },
  {
    label: "Matrix · 2D",
    note: "Values in rows and columns. Shape (2, 3) and 2 × 3 = 6 elements.",
  },
  {
    label: "Tensor · 3D",
    note: "A collection of matrices. Shape (3, 2, 3) means 3 matrices of 2 rows and 3 columns, so 3 × 2 × 3 = 18 elements.",
  },
];

function Cells({ values, cols, tone }: { values: number[]; cols: number; tone: string }) {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, 2rem)` }}>
      {values.map((v) => (
        <div
          key={v}
          className={`flex h-8 items-center justify-center rounded-md border-2 font-mono text-sm font-semibold ${tone}`}
        >
          {v}
        </div>
      ))}
    </div>
  );
}

function Stack({ spread }: { spread: boolean }) {
  return (
    <div className="relative h-[92px] w-[116px]">
      {[2, 1, 0].map((layer) => (
        <motion.div
          key={layer}
          initial={false}
          animate={{ x: layer * (spread ? 18 : 11), y: (2 - layer) * (spread ? 18 : 11) }}
          className="absolute left-0 top-0 rounded-sm bg-surface"
        >
          <div className="grid grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className={`size-[26px] border border-mint ${["bg-mint/15", "bg-mint/30", "bg-mint/50"][layer]}`}
              />
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

const CARDS = [
  { title: "Scalar · 0D", shape: "()", ndim: 0, numel: 1 },
  { title: "Vector · 1D", shape: "(3,)", ndim: 1, numel: 3 },
  { title: "Matrix · 2D", shape: "(2, 3)", ndim: 2, numel: 6 },
  { title: "Tensor · 3D", shape: "(3, 2, 3)", ndim: 3, numel: 18 },
];

export function TensorShapesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="grid grid-cols-2 gap-2">
          {CARDS.map((card, i) => {
            const on = i === step;
            return (
              <div
                key={card.title}
                className={`flex flex-col items-center min-w-0 rounded-lg border-2 px-1 py-2 text-center transition-colors ${on ? "border-violet bg-violet/5" : "border-hairline"}`}
              >
                <p className="text-xs font-semibold">{card.title}</p>
                <div className="flex h-[112px] items-center justify-center">
                  {i === 0 ? (
                    <Cells values={[5]} cols={1} tone="border-sky-500 bg-sky-500/15" />
                  ) : i === 1 ? (
                    <Cells values={[1, 2, 3]} cols={3} tone="border-mint bg-mint/15" />
                  ) : i === 2 ? (
                    <Cells values={[1, 2, 3, 4, 5, 6]} cols={3} tone="border-violet bg-violet/15" />
                  ) : (
                    <Stack spread={on} />
                  )}
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  ndim {card.ndim} · shape {card.shape} · numel {card.numel}
                </p>
              </div>
            );
          })}
        </div>
      )}
    />
  );
}
