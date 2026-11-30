import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

const VALUES = [2, 10, 4];
const WEIGHTS = [0.1, 0.7, 0.2];
const CONTRIB = VALUES.map((v, i) => v * WEIGHTS[i]);
const TOTAL = CONTRIB.reduce((a, b) => a + b, 0);
const PX = 12;

const STEPS: readonly VisualStep[] = [
  { label: "Three values", note: "We start with three numbers, one for each token." },
  {
    label: "Manual weights",
    note: "Each value gets a weight. For now we choose the weights by hand, and they add up to 1.",
  },
  {
    label: "Weight times value",
    note: "Multiply each value by its weight. The filled part of each bar is what that value contributes.",
  },
  {
    label: "Add them up",
    note: "The contributions add up to 8.0. The value with the higher weight has a greater influence on the result.",
  },
];

export function WeightedSumVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={380}
      renderStep={(step) => (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {VALUES.map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="h-5 font-mono text-xs text-mint">
                  {step >= 2 ? `${v.toFixed(1)} x ${WEIGHTS[i]} = ${CONTRIB[i].toFixed(1)}` : ""}
                </div>
                <div className="relative flex w-14 items-end" style={{ height: 10 * PX }}>
                  <motion.div
                    className="absolute bottom-0 w-full rounded-t-md border border-dashed border-amber/60 bg-amber/10"
                    initial={false}
                    animate={{ height: v * PX }}
                  />
                  <motion.div
                    className="absolute bottom-0 w-full rounded-t-md bg-mint/70"
                    initial={false}
                    animate={{ height: step >= 2 ? CONTRIB[i] * PX : 0 }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                <div className="font-mono text-xs text-foreground/85">value {v.toFixed(1)}</div>
                <motion.div
                  initial={false}
                  animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 6 }}
                  className="rounded-full border border-violet/40 bg-violet/10 px-2.5 py-0.5 font-mono text-[11px] text-violet"
                >
                  weight {WEIGHTS[i]}
                </motion.div>
              </div>
            ))}
          </div>
          <div className="h-16">
            <motion.div
              initial={false}
              animate={{ opacity: step === 3 ? 1 : 0, y: step === 3 ? 0 : 8 }}
              className="space-y-2"
            >
              <div className="flex h-5 overflow-hidden rounded-md border border-hairline">
                {CONTRIB.map((c, i) => (
                  <div
                    key={i}
                    className={i === 1 ? "bg-mint/80" : i === 0 ? "bg-amber/70" : "bg-violet/70"}
                    style={{ width: `${(c / TOTAL) * 100}%` }}
                  />
                ))}
              </div>
              <div className="text-center font-mono text-sm text-foreground">
                context = {CONTRIB.map((c) => c.toFixed(1)).join(" + ")} ={" "}
                <span className="text-mint">{TOTAL.toFixed(1)}</span>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    />
  );
}
