import { Fragment } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STAGES = [
  { name: "Input token IDs", last: null },
  { name: "Token embeddings", last: "4" },
  { name: "Transformer block output", last: "4" },
  { name: "Output logits", last: "1000" },
];

const STEPS: readonly VisualStep[] = [
  { label: "Token IDs", note: "2 sequences with 3 token IDs each. The shape is (2, 3)." },
  {
    label: "Embeddings",
    note: "Each token ID becomes a vector of 4 features, which adds a third dimension: (2, 3, 4).",
  },
  {
    label: "Transformer block",
    note: "The block updates the token vectors and keeps the shape (2, 3, 4).",
  },
  {
    label: "Logits",
    note: "Each token position now has 1,000 raw scores, one per vocabulary token: (2, 3, 1000).",
  },
];

export function LlmShapesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="flex flex-col items-stretch gap-1 md:flex-row md:items-center">
          {STAGES.map((stage, i) => {
            const on = i === step;
            return (
              <Fragment key={stage.name}>
                {i > 0 ? (
                  <span className={i <= step ? "text-mint" : "text-hairline"}>
                    <ArrowRight className="hidden size-4 md:block" />
                    <ArrowDown className="mx-auto size-4 md:hidden" />
                  </span>
                ) : null}
                <motion.div
                  initial={false}
                  animate={{ opacity: i <= step ? 1 : 0.35, scale: on ? 1.03 : 1 }}
                  className={`flex-1 rounded-lg border-2 px-2 py-3 text-center ${on ? "border-violet bg-violet/10" : "border-hairline"}`}
                >
                  <p className="text-xs font-semibold md:min-h-8">{stage.name}</p>
                  <p className="mt-1 font-mono text-sm">
                    (2, 3
                    {stage.last ? (
                      <>
                        ,{" "}
                        <span className={i === 3 ? "font-bold text-amber" : "text-mint"}>
                          {stage.last}
                        </span>
                      </>
                    ) : null}
                    )
                  </p>
                </motion.div>
              </Fragment>
            );
          })}
        </div>
      )}
    />
  );
}
