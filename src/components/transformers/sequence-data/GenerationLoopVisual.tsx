import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const SEQUENCE = ["I", "love", "learning", "about", "AI"];

const STEPS: readonly VisualStep[] = [
  { label: "Step 0", note: "The model receives I and generates love." },
  {
    label: "Step 1",
    note: "The output of the previous step becomes the input: I love. The model generates learning.",
  },
  { label: "Step 2", note: "The input is now I love learning. The model generates about." },
  { label: "Step 3", note: "The input is I love learning about. The model generates AI." },
  {
    label: "Autoregressive",
    note: "Each generated token becomes part of the input for the next prediction. This is called autoregressive generation.",
  },
];

const BOX = "rounded-lg border px-3 py-2 text-center text-xs sm:text-sm";

export function GenerationLoopVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const current = Math.min(step, 3);
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className={`${BOX} border-hairline bg-surface font-mono`}>
                {SEQUENCE.slice(0, current + 1).join(" ")}
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
              <div className={`${BOX} border-violet/60 bg-violet/10 font-semibold`}>Decoder</div>
              <ArrowRight className="size-4 text-muted-foreground" />
              <div className={`${BOX} border-hairline bg-surface-2`}>Output layers</div>
              <ArrowRight className="size-4 text-muted-foreground" />
              <motion.div
                key={current}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.35 }}
                className={`${BOX} border-mint/60 bg-mint/15 font-mono font-semibold text-mint`}
              >
                {SEQUENCE[current + 1]}
              </motion.div>
            </div>
            <div className="space-y-1.5">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className={`flex flex-wrap items-center gap-1.5 transition-opacity ${row <= current ? "opacity-100" : "opacity-0"}`}
                >
                  <span className="w-12 font-mono text-[10px] uppercase text-muted-foreground">
                    Step {row}
                  </span>
                  {SEQUENCE.slice(0, row + 2).map((t, i) => (
                    <span
                      key={t}
                      className={`rounded-md border px-2 py-1 font-mono text-xs ${i === row + 1 ? "border-mint/60 bg-mint/15 text-mint" : "border-hairline bg-surface"}`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      }}
    />
  );
}
