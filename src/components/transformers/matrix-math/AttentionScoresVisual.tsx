import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const TOKENS = [
  { token: "Thor", score: 3.0, weight: 63.1 },
  { token: "lifted", score: 1.0, weight: 8.5 },
  { token: "his", score: 0.5, weight: 5.2 },
  { token: "hammer", score: 2.0, weight: 23.2 },
];

const STEPS: readonly VisualStep[] = [
  { label: "Current token", note: "Suppose the model processes the token hammer." },
  {
    label: "Raw relevance scores",
    note: "Dot products give one relevance score for each token. These scores are illustrative.",
  },
  {
    label: "After softmax",
    note: "Softmax determines how much weight to assign to each token. The weights add up to 100%.",
  },
];

export function AttentionScoresVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div>
          <p className="mb-3 text-center text-sm font-medium">
            Thor lifted his{" "}
            <span className="rounded-md border border-amber/70 bg-amber/15 px-1.5">hammer</span>.
          </p>
          <div className="mx-auto max-w-lg space-y-2">
            {TOKENS.map((t) => {
              const width = step === 0 ? 0 : step === 1 ? (t.score / 3) * 100 : t.weight;
              return (
                <div key={t.token} className="grid grid-cols-[4rem_1fr_3.5rem] items-center gap-2">
                  <span className="text-sm font-semibold">{t.token}</span>
                  <span className="h-5 overflow-hidden rounded-md bg-surface-2">
                    <motion.span
                      initial={false}
                      animate={{ width: `${width}%` }}
                      transition={{ duration: 0.6 }}
                      className={`block h-full ${step === 2 ? "bg-mint" : "bg-violet"}`}
                    />
                  </span>
                  <span className="text-right font-mono text-sm">
                    {step === 0 ? "?" : step === 1 ? t.score.toFixed(1) : `${t.weight}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    />
  );
}
