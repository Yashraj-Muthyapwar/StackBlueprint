import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

const ROWS = 4;
const COLS = 8;

const STEPS: readonly VisualStep[] = [
  {
    label: "Input x",
    note: "One sequence, four tokens, eight features per token. In PyTorch this tensor has shape (1, 4, 8).",
  },
  {
    label: "Inside the layer",
    note: "The encoder layer mixes information between tokens with attention, then transforms each token with a feed-forward network.",
  },
  {
    label: "Output",
    note: "The numbers changed, but the shape is still (1, 4, 8). Every token keeps one vector of the same size.",
  },
];

const value = (r: number, c: number, seed: number) => {
  const x = Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233 + seed * 37.719) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

const colour = (v: number) =>
  v >= 0 ? `rgba(16, 185, 129, ${0.12 + 0.75 * v})` : `rgba(139, 92, 246, ${0.12 + 0.75 * -v})`;

export function TensorShapeVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={360}
      renderStep={(step) => {
        const seed = step === 2 ? 1 : 0;
        return (
          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
              <span className="rounded-full border border-hairline px-2.5 py-0.5 text-muted-foreground">
                batch = 1
              </span>
              <span className="rounded-full border border-hairline px-2.5 py-0.5 text-muted-foreground">
                tokens = 4
              </span>
              <span className="rounded-full border border-hairline px-2.5 py-0.5 text-muted-foreground">
                features = 8
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="-rotate-90 whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                4 tokens
              </div>
              <div>
                <div className="mb-1 text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  8 features
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {Array.from({ length: ROWS * COLS }, (_, k) => {
                    const r = Math.floor(k / COLS);
                    const c = k % COLS;
                    return (
                      <motion.div
                        key={k}
                        className="size-6 rounded-[5px] border border-hairline/60 sm:size-8"
                        initial={false}
                        animate={{
                          backgroundColor: colour(value(r, c, seed)),
                          opacity: step === 1 ? [1, 0.3, 1] : 1,
                        }}
                        transition={{
                          backgroundColor: { duration: 0.6, delay: k * 0.008 },
                          opacity:
                            step === 1
                              ? { repeat: Infinity, duration: 1.3, delay: c * 0.09 }
                              : { duration: 0.2 },
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-mint/40 bg-mint/10 px-3 py-1.5 font-mono text-xs text-mint">
              {step === 1 ? "TransformerEncoderLayer" : "torch.Size([1, 4, 8])"}
            </div>
          </div>
        );
      }}
    />
  );
}
