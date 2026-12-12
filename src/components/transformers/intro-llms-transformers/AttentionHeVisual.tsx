import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const TOKENS = ["Thor", "dropped", "his", "hammer", "because", "he", "was", "tired"];
const QUERY = 5;
// Illustrative weights from "he" to every token. They sum to 1.
const WEIGHTS = [0.46, 0.06, 0.1, 0.12, 0.04, 0.08, 0.04, 0.1];
const EVEN = TOKENS.map(() => 1 / TOKENS.length);

const STEPS: readonly VisualStep[] = [
  {
    label: "The sentence",
    note: "To interpret the word he, the model must identify the relevant context.",
  },
  {
    label: "Look at every token",
    note: "Attention lets he look at the other tokens in the sentence. Before any learning, nothing tells it where to focus.",
  },
  {
    label: "Weights",
    note: "An attention mechanism can assign more importance to Thor than to hammer when processing he. The model learns these relationships during training.",
  },
  {
    label: "Result",
    note: "Mental model: attention helps a model determine which information is relevant to the token it processes.",
  },
];

const X = (i: number) => 50 + i * 100;

export function AttentionHeVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const w = step >= 2 ? WEIGHTS : EVEN;
        return (
          <div className="mx-auto max-w-3xl">
            <div className="flex justify-center">
              <div className="rounded-xl border-2 border-violet bg-violet/15 px-8 py-2 text-xl font-bold text-foreground">
                he
              </div>
            </div>
            <svg
              viewBox="0 0 800 90"
              preserveAspectRatio="none"
              className="h-20 w-full"
              aria-hidden="true"
            >
              {TOKENS.map((_, i) => {
                if (step === 0) return null;
                const focus = step >= 2 && i === 0;
                return (
                  <motion.path
                    key={i}
                    d={`M 400 0 C 400 50, ${X(i)} 40, ${X(i)} 90`}
                    fill="none"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className={focus ? "stroke-violet" : "stroke-sky-500"}
                    initial={false}
                    animate={{
                      strokeWidth: 1.5 + w[i] * 22,
                      opacity: step === 1 ? 0.35 : focus ? 0.95 : 0.4,
                    }}
                    transition={{ duration: 0.7 }}
                  />
                );
              })}
            </svg>
            <div className="grid grid-cols-8 gap-1 sm:gap-2">
              {TOKENS.map((t, i) => {
                const focus = step >= 2 && i === 0;
                return (
                  <div key={t + i} className="text-center">
                    <div
                      className={`truncate rounded-lg border-2 px-0.5 py-1.5 text-[11px] transition-colors sm:text-sm ${
                        focus
                          ? "border-violet bg-violet/20 font-semibold"
                          : "border-hairline bg-surface"
                      }`}
                    >
                      {t}
                    </div>
                    <div
                      className={`mt-1 h-4 text-[11px] font-semibold ${focus ? "text-violet" : "text-muted-foreground"}`}
                    >
                      {step >= 2 ? `${Math.round(WEIGHTS[i] * 100)}%` : ""}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-1 h-4 text-center text-xs font-semibold text-violet">
              {step === 3 ? "he now carries information from Thor" : ""}
            </p>
          </div>
        );
      }}
    />
  );
}
