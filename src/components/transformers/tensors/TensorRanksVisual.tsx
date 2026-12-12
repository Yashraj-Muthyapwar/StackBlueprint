import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STEPS: readonly VisualStep[] = [
  { label: "Scalar", note: "A scalar is a single number. It has no axes, so it is a 0D tensor." },
  {
    label: "Vector",
    note: "A vector is an ordered list of values along one axis. A vector with three entries is still a 1D tensor.",
  },
  { label: "Matrix", note: "A matrix arranges values in rows and columns. This is a 2D tensor." },
];

const ITEMS = [
  { name: "Scalar", dim: "0D tensor", hint: "one number", rows: [[5]] },
  { name: "Vector", dim: "1D tensor", hint: "3 entries", rows: [[1], [2], [3]] },
  {
    name: "Matrix",
    dim: "2D tensor",
    hint: "2 rows, 3 columns",
    rows: [
      [1, 2, 3],
      [4, 5, 6],
    ],
  },
];

export function TensorRanksVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="grid grid-cols-3 divide-x divide-hairline">
          {ITEMS.map((item, i) => {
            const on = i === step;
            const bracket = i > 0;
            return (
              <motion.div
                key={item.name}
                initial={false}
                animate={{ opacity: on ? 1 : 0.35 }}
                className="flex flex-col items-center px-1"
              >
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${on ? "bg-violet/15 text-violet" : "text-muted-foreground"}`}
                >
                  {item.hint}
                </span>
                <div className="flex h-32 items-center">
                  <div className="relative px-3 py-1">
                    {bracket ? (
                      <>
                        <span className="absolute inset-y-0 left-0 w-2 border-y-2 border-l-2 border-foreground/70" />
                        <span className="absolute inset-y-0 right-0 w-2 border-y-2 border-r-2 border-foreground/70" />
                      </>
                    ) : null}
                    <div
                      className="grid gap-x-4 gap-y-1 font-mono text-lg"
                      style={{ gridTemplateColumns: `repeat(${item.rows[0].length}, auto)` }}
                    >
                      {item.rows.flat().map((v, j) => (
                        <motion.span
                          key={j}
                          initial={false}
                          animate={{ scale: on ? [1, 1.25, 1] : 1 }}
                          transition={{ duration: 0.45, delay: on ? j * 0.12 : 0 }}
                          className="text-center"
                        >
                          {v}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm font-semibold">{item.name}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{item.dim}</p>
              </motion.div>
            );
          })}
        </div>
      )}
    />
  );
}
