import { motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const WORDS = ["Thor", "lifted", "his", "hammer"];
const EQUATIONS = [
  "h₁ = tanh(Wₓx₁ + Wₕh₀ + b)",
  "h₂ = tanh(Wₓx₂ + Wₕh₁ + b)",
  "h₃ = tanh(Wₓx₃ + Wₕh₂ + b)",
  "h₄ = tanh(Wₓx₄ + Wₕh₃ + b)",
  "same Wₓ, Wₕ and b at every step",
];
const SUB = ["h₁", "h₂", "h₃", "h₄"];

const STEPS: readonly VisualStep[] = [
  {
    label: "Time step 1",
    note: "The RNN takes the current input Thor and the starting hidden state, and calculates h₁.",
  },
  {
    label: "Time step 2",
    note: "lifted is combined with the previous hidden state h₁ to calculate h₂.",
  },
  { label: "Time step 3", note: "his needs h₂ first." },
  {
    label: "Time step 4",
    note: "hammer needs h₃ first. Each time step depends on the one before it.",
  },
  {
    label: "Shared weights",
    note: "The RNN uses the same learned weights at every step, and the steps must run in order.",
  },
];

export function RnnUnrolledVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-3">
          <div className="flex items-stretch gap-1">
            {WORDS.map((w, i) => {
              const done = step >= i;
              const active = step === i || step === 4;
              return (
                <div key={w} className="flex flex-1 items-center gap-1">
                  <div className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className={`w-full rounded-lg border py-1.5 text-center font-mono text-xs sm:text-sm ${active ? "border-sky-500/70 bg-sky-500/15" : "border-hairline bg-surface"}`}
                    >
                      {w}
                    </span>
                    <ArrowDown className={`size-4 ${done ? "text-violet" : "text-hairline"}`} />
                    <motion.span
                      initial={false}
                      animate={{ scale: step === i ? 1.07 : 1 }}
                      className={`w-full rounded-lg border-2 py-2.5 text-center text-sm font-semibold ${done ? "border-violet/60 bg-violet/10" : "border-hairline text-muted-foreground"}`}
                    >
                      RNN
                    </motion.span>
                    <span className={`font-mono text-sm ${done ? "text-violet" : "text-hairline"}`}>
                      {done ? SUB[i] : "·"}
                    </span>
                  </div>
                  {i < WORDS.length - 1 ? (
                    <ArrowRight
                      className={`size-4 shrink-0 ${step > i ? "text-violet" : "text-hairline"}`}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="rounded-lg border border-hairline bg-surface/50 px-3 py-2 text-center font-mono text-xs sm:text-sm">
            {EQUATIONS[step]}
          </p>
        </div>
      )}
    />
  );
}
