import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const PROBS = [
  { token: "hammer", p: 70 },
  { token: "shield", p: 15 },
  { token: "phone", p: 10 },
  { token: "book", p: 5 },
];

const STEPS: readonly VisualStep[] = [
  { label: "Incomplete sentence", note: "Thor lifted his ... Which token comes next?" },
  {
    label: "Probabilities",
    note: "The model uses the preceding tokens and its learned parameters to calculate these probabilities. They are illustrative, for a simplified vocabulary.",
  },
  {
    label: "Most likely token",
    note: "No manually programmed rule connects Thor to his hammer. The model learned it from text.",
  },
];

export function ThorProbabilityVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
            {["Thor", "lifted", "his"].map((w) => (
              <span key={w} className="rounded-lg border border-hairline bg-surface px-3 py-1.5">
                {w}
              </span>
            ))}
            <span
              className={`rounded-lg border px-3 py-1.5 ${step === 2 ? "border-mint/60 bg-mint/15 text-mint" : "border-dashed border-amber/60 text-amber"}`}
            >
              {step === 2 ? "hammer" : "?"}
            </span>
          </div>
          <div className="space-y-1.5">
            {PROBS.map((c, i) => (
              <div key={c.token} className="flex items-center gap-2">
                <span
                  className={`w-16 font-mono text-xs ${step === 2 && i === 0 ? "font-bold text-mint" : ""}`}
                >
                  {c.token}
                </span>
                <div className="h-3 flex-1 rounded-full bg-hairline/50">
                  <motion.div
                    className={`h-3 rounded-full ${step === 2 && i === 0 ? "bg-mint" : "bg-sky-500/60"}`}
                    initial={false}
                    animate={{ width: step === 0 ? "0%" : `${c.p}%` }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-xs">
                  {step === 0 ? "" : `${c.p}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    />
  );
}
