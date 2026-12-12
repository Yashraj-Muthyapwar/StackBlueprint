import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const WORDS = ["Meet", "me", "at", "the", "lab", "at", "nine"];
const KEPT = [0, 4, 6];

const STEPS: readonly VisualStep[] = [
  {
    label: "RNN",
    note: "Tony updates a mental summary after each word. Some earlier information can disappear as he processes more words.",
  },
  {
    label: "LSTM",
    note: "Tony uses a notebook to retain important information and remove unnecessary information.",
  },
  {
    label: "Transformer",
    note: "Tony can examine the relevant words within the available context directly.",
  },
];

const BOX = "rounded-lg border px-2.5 py-1.5 font-mono text-xs sm:text-sm";

export function TonyMemoryVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {WORDS.map((w, i) => {
              const relevant = KEPT.includes(i);
              const opacity =
                step === 0
                  ? 0.2 + (0.8 * i) / (WORDS.length - 1)
                  : step === 1 && !relevant
                    ? 0.35
                    : 1;
              return (
                <motion.span
                  key={i}
                  initial={false}
                  animate={{ opacity }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className={`${BOX} ${step === 2 && relevant ? "border-violet/60 bg-violet/15 text-violet" : "border-hairline bg-surface"}`}
                >
                  {w}
                </motion.span>
              );
            })}
          </div>
          <div className="rounded-xl border border-hairline bg-surface/50 p-3 text-sm">
            {step === 0 ? (
              <p>
                Mental summary:{" "}
                <span className="text-muted-foreground">
                  one blurry note, clearest about the latest words
                </span>
              </p>
            ) : step === 1 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span>Notebook:</span>
                {KEPT.map((i) => (
                  <span key={i} className={`${BOX} border-mint/60 bg-mint/15 text-mint`}>
                    {WORDS[i]}
                  </span>
                ))}
              </div>
            ) : (
              <p>
                Direct lookup:{" "}
                <span className="text-violet">
                  the relevant words are examined in the available context
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    />
  );
}
