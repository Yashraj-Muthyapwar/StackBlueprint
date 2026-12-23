import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const PROBS = [
  { token: "AI", p: 45 },
  { token: "Python", p: 30 },
  { token: "Math", p: 15 },
  { token: "Science", p: 8 },
  { token: "Cooking", p: 2 },
];

const STEPS: readonly VisualStep[] = [
  { label: "Input", note: "The LLM receives the input: I love learning." },
  {
    label: "Probabilities",
    note: "The model calculates a probability for each possible next token. This distribution is hypothetical.",
  },
  {
    label: "Greedy decoding",
    note: "The program selects the token with the highest probability. This method is called greedy decoding.",
  },
  { label: "Updated sequence", note: "The updated sequence becomes: I love learning AI." },
  {
    label: "Repeat",
    note: "The model can then predict the next token. A real Transformer calculates these probabilities through trained neural network layers.",
  },
];

export function NextTokenVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const words = ["I", "love", "learning"];
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm sm:text-base">
              {words.map((w) => (
                <span key={w} className="rounded-lg border border-hairline bg-surface px-3 py-1.5">
                  {w}
                </span>
              ))}
              {step >= 3 ? (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-lg border border-mint/60 bg-mint/15 px-3 py-1.5 text-mint"
                >
                  AI
                </motion.span>
              ) : null}
              {step === 0 || step === 4 ? (
                <motion.span
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                  className="rounded-lg border border-dashed border-amber/60 px-3 py-1.5 text-amber"
                >
                  ?
                </motion.span>
              ) : null}
            </div>
            {step >= 1 && step <= 2 ? (
              <div className="space-y-1.5">
                {PROBS.map((c, i) => {
                  const chosen = step === 2 && i === 0;
                  return (
                    <div
                      key={c.token}
                      className={`flex items-center gap-2 rounded-md px-1 ${chosen ? "bg-mint/10" : ""}`}
                    >
                      <span
                        className={`w-16 font-mono text-xs ${chosen ? "font-bold text-mint" : ""}`}
                      >
                        {c.token}
                      </span>
                      <div className="h-3 flex-1 rounded-full bg-hairline/50">
                        <motion.div
                          className={`h-3 rounded-full ${chosen ? "bg-mint" : "bg-sky-500/60"}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${c.p}%` }}
                          transition={{ duration: 0.6, delay: i * 0.08 }}
                        />
                      </div>
                      <span className="w-10 text-right font-mono text-xs">{c.p}%</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      }}
    />
  );
}
