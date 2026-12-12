import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const GERMAN = ["Ich", "kann", "dir", "morgen", "helfen"];
const WORD_BY_WORD = ["I", "can", "you", "tomorrow", "help"];
const CORRECT = ["I", "can", "help", "you", "tomorrow"];
// For each German word, the position of its translation in the correct sentence.
const TARGET = [0, 1, 3, 4, 2];

const STEPS: readonly VisualStep[] = [
  { label: "German input", note: "A German sentence to translate into English." },
  {
    label: "Word by word",
    note: "Translating one word at a time in the same order gives a grammatically incorrect sentence.",
  },
  {
    label: "Correct translation",
    note: "Some output words need words that appear earlier or later in the input. Here help comes from the last German word.",
  },
];

const X = (i: number) => 100 * i + 50;

export function TranslationOrderVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const english = step === 2 ? CORRECT : WORD_BY_WORD;
        return (
          <div>
            <div className="grid grid-cols-5 gap-1.5">
              {GERMAN.map((w) => (
                <span
                  key={w}
                  className="rounded-lg border border-sky-500/60 bg-sky-500/10 py-1.5 text-center font-mono text-xs sm:text-sm"
                >
                  {w}
                </span>
              ))}
            </div>
            <svg
              viewBox="0 0 500 70"
              preserveAspectRatio="none"
              className="h-16 w-full"
              aria-hidden="true"
            >
              {step > 0
                ? GERMAN.map((w, i) => (
                    <motion.path
                      key={w}
                      fill="none"
                      vectorEffect="non-scaling-stroke"
                      strokeWidth="2"
                      className={step === 2 && TARGET[i] !== i ? "stroke-violet" : "stroke-mint"}
                      initial={false}
                      animate={{
                        d: `M ${X(i)} 2 C ${X(i)} 35, ${X(step === 2 ? TARGET[i] : i)} 35, ${X(step === 2 ? TARGET[i] : i)} 68`,
                      }}
                      transition={{ duration: 0.7 }}
                    />
                  ))
                : null}
            </svg>
            <div
              className={`grid grid-cols-5 gap-1.5 transition-opacity ${step === 0 ? "opacity-0" : "opacity-100"}`}
            >
              {english.map((w) => (
                <motion.span
                  layout
                  key={w}
                  className={`rounded-lg border py-1.5 text-center font-mono text-xs sm:text-sm ${step === 1 ? "border-amber/60 bg-amber/10" : "border-mint/60 bg-mint/10"}`}
                >
                  {w}
                </motion.span>
              ))}
            </div>
            <p
              className={`mt-2 h-4 text-xs font-semibold ${step === 1 ? "text-amber" : "text-mint"}`}
            >
              {step === 1 ? "✗ grammatically incorrect" : step === 2 ? "✓ correct order" : ""}
            </p>
          </div>
        );
      }}
    />
  );
}
