import { motion } from "motion/react";
import { RotateCw } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STAGES = [
  { name: "Forward pass", detail: "Calculate predictions." },
  { name: "Loss calculation", detail: "Measure prediction error." },
  { name: "Backward pass", detail: "Calculate parameter gradients." },
  { name: "Parameter update", detail: "Adjust weights and biases." },
];

const STEPS: readonly VisualStep[] = [
  ...STAGES.map((s) => ({ label: s.name, note: s.detail })),
  { label: "Repeat", note: "Repeat with more training data." },
];

export function TrainingCycleVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto max-w-lg">
          {/* Two by two, read clockwise: 1 and 2 on top, 3 and 4 underneath from the right. */}
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 3, 2].map((i) => {
              const on = step === i || step === 4;
              return (
                <motion.div
                  key={STAGES[i].name}
                  initial={false}
                  animate={{ scale: step === i ? 1.03 : 1 }}
                  className={`rounded-xl border-2 px-2 py-3 text-center transition-colors ${on ? "border-violet bg-violet/10" : "border-hairline"}`}
                >
                  <p className="text-sm font-semibold">
                    {i + 1}. {STAGES[i].name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{STAGES[i].detail}</p>
                </motion.div>
              );
            })}
          </div>
          <p
            className={`mt-3 flex items-center justify-center gap-1.5 text-xs font-medium ${step === 4 ? "text-mint" : "text-muted-foreground"}`}
          >
            <RotateCw className="size-3.5" />
            Repeat with more training data
          </p>
        </div>
      )}
    />
  );
}
