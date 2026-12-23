import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const MODES = [
  {
    label: "Vanishing",
    factor: 0.5,
    bar: "bg-sky-500",
    note: "Multiplying by a factor below 1 again and again makes the gradient extremely small. Distant time steps become difficult to learn from.",
  },
  {
    label: "Stable",
    factor: 1,
    bar: "bg-mint",
    note: "A factor near 1 keeps the gradient at a usable size.",
  },
  {
    label: "Exploding",
    factor: 1.5,
    bar: "bg-amber",
    note: "A factor above 1 makes the gradient grow extremely large. This is a simplified demonstration of repeated gradient multiplication.",
  },
];

const STEPS: readonly VisualStep[] = MODES.map((m) => ({ label: m.label, note: m.note }));

// Logarithmic height so that very small and very large values stay visible.
const height = (v: number) => Math.min(100, Math.max(4, ((Math.log10(v) + 2.5) / 4) * 100));

export function GradientFlowVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const mode = MODES[step];
        return (
          <div>
            <p className="mb-2 font-mono text-xs text-muted-foreground">
              gradient × {mode.factor} at each step back (bar height is logarithmic)
            </p>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: 8 }, (_, i) => {
                const v = mode.factor ** (i + 1);
                return (
                  <div key={i} className="text-center">
                    <div className="flex h-28 items-end rounded-md bg-hairline/30">
                      <motion.div
                        className={`w-full rounded-md ${mode.bar}`}
                        initial={false}
                        animate={{ height: `${height(v)}%` }}
                        transition={{ duration: 0.5, delay: i * 0.07 }}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[10px]">
                      {v < 0.1 ? v.toFixed(3) : v.toFixed(v < 10 ? 2 : 1)}
                    </p>
                    <p className="font-mono text-[10px] text-muted-foreground">t−{i + 1}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    />
  );
}
