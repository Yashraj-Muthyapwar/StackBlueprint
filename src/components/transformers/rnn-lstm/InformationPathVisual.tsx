import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const TOKENS = ["A", "B", "C", "D", "E"];
const X = (i: number) => 100 * i + 50;

const STEPS: readonly VisualStep[] = [
  {
    label: "RNN: indirect path",
    note: "Information from A passes through B, C and D before it reaches E.",
  },
  {
    label: "Transformer: direct path",
    note: "Through causal attention, token E can access information from preceding tokens directly.",
  },
];

export function InformationPathVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div>
          <svg
            viewBox="0 0 500 100"
            preserveAspectRatio="none"
            className="h-24 w-full"
            aria-hidden="true"
          >
            {[0, 1, 2, 3].map((i) => (
              <motion.path
                key={`${step}-${i}`}
                d={
                  step === 0
                    ? `M ${X(i)} 96 Q ${X(i) + 50} 40 ${X(i + 1)} 96`
                    : `M ${X(i)} 96 Q ${(X(i) + X(4)) / 2} ${-40 + i * 25} ${X(4)} 96`
                }
                fill="none"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                className={step === 0 ? "stroke-amber" : "stroke-violet"}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: step === 0 ? i * 0.5 : 0.1 }}
              />
            ))}
          </svg>
          <div className="grid grid-cols-5">
            {TOKENS.map((t, i) => (
              <div key={t} className="px-2">
                <div
                  className={`rounded-lg border-2 py-2 text-center font-mono font-semibold ${i === 4 ? (step === 0 ? "border-amber/70 bg-amber/10" : "border-violet/70 bg-violet/10") : "border-hairline bg-surface"}`}
                >
                  {t}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center font-mono text-xs text-muted-foreground">
            {step === 0 ? "4 recurrent hops" : "direct access to every earlier token"}
          </p>
        </div>
      )}
    />
  );
}
