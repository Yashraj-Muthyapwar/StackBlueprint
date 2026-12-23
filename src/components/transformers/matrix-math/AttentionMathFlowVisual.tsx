import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STAGES = [
  { operation: "Token representations", result: "Input embeddings" },
  { operation: "Matrix multiplication", result: "Create Query, Key and Value vectors" },
  { operation: "Dot products and scaling", result: "Calculate attention scores" },
  { operation: "Softmax", result: "Calculate attention weights" },
  { operation: "Matrix multiplication", result: "Combine Value vectors using attention weights" },
];

const STEPS: readonly VisualStep[] = STAGES.map((s, i) => ({
  label: `Step ${i + 1} of ${STAGES.length}`,
  note: `${s.operation}: ${s.result}.`,
}));

export function AttentionMathFlowVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto flex max-w-md flex-col items-stretch">
          {STAGES.map((s, i) => (
            <div key={i}>
              {i > 0 ? (
                <ArrowDown
                  className={`mx-auto my-0.5 size-3.5 ${i <= step ? "text-mint" : "text-hairline"}`}
                />
              ) : null}
              <motion.div
                initial={false}
                animate={{ opacity: i <= step ? 1 : 0.4 }}
                className={`rounded-lg border-2 px-3 py-1 text-center ${i === step ? "border-violet bg-violet/10" : "border-hairline"}`}
              >
                <p className="text-xs font-semibold">{s.operation}</p>
                <p className="text-[11px] text-muted-foreground">{s.result}</p>
              </motion.div>
            </div>
          ))}
        </div>
      )}
    />
  );
}
