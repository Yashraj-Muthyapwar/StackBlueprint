import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const INPUTS = ["I", "love", "learning", "about"];
const TARGETS = ["love", "learning", "about", "AI"];

const STEPS: readonly VisualStep[] = [
  {
    label: "Input tokens",
    note: "The training sequence is I love learning about AI. The inputs are every token except the last.",
  },
  {
    label: "Shift by one",
    note: "The training process shifts the target sequence by one position. Each target token is the next token for its input position.",
  },
  {
    label: "1. Predict",
    note: "The causal language model calculates next-token predictions. Each position sees only itself and earlier tokens, and all positions are processed in parallel.",
  },
  { label: "2. Compare", note: "The model compares its predictions with the target tokens." },
  {
    label: "3. Loss",
    note: "It calculates the prediction error, called the loss. The loss value shown is illustrative.",
  },
  {
    label: "4. Update",
    note: "It updates the model parameters to reduce the loss. The targets come from the text itself, so no manual labeling is needed. This is self-supervised learning.",
  },
];

function Tokens({
  items,
  tone,
  hidden,
}: {
  items: string[];
  tone: "sky" | "mint";
  hidden?: boolean;
}) {
  const cls = tone === "sky" ? "border-sky-500/60 bg-sky-500/10" : "border-mint/60 bg-mint/10";
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {items.map((t, i) => (
        <motion.div
          key={t}
          initial={false}
          animate={{ opacity: hidden ? 0 : 1, y: hidden ? -8 : 0 }}
          transition={{ duration: 0.35, delay: i * 0.12 }}
          className={`rounded-lg border-2 py-1.5 text-center font-mono text-xs sm:text-sm ${cls}`}
        >
          {t}
        </motion.div>
      ))}
    </div>
  );
}

function Arrows({ show }: { show: boolean }) {
  return (
    <div className={`grid grid-cols-4 py-1 ${show ? "text-mint" : "text-hairline"}`}>
      {INPUTS.map((t) => (
        <ArrowDown key={t} className="mx-auto size-4" />
      ))}
    </div>
  );
}

export function ShiftedTargetsVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const status =
          step === 3
            ? "predictions vs targets"
            : step === 4
              ? "loss = 2.31"
              : step === 5
                ? "parameters updated, loss ↓"
                : "";
        return (
          <div>
            <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Input tokens
            </p>
            <Tokens items={INPUTS} tone="sky" />
            <Arrows show={step >= 2} />
            <motion.div
              initial={false}
              animate={{ scale: step === 5 ? [1, 1.03, 1] : 1 }}
              className={`rounded-xl border-2 py-2 text-center text-sm font-semibold ${step === 5 ? "border-amber/70 bg-amber/10" : "border-violet/60 bg-violet/10"}`}
            >
              Causal language model
              <span className="block h-4 font-mono text-[11px] font-normal text-muted-foreground">
                {status}
              </span>
            </motion.div>
            <Arrows show={step >= 2} />
            <Tokens items={TARGETS} tone="mint" hidden={step === 0} />
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Target tokens
            </p>
          </div>
        );
      }}
    />
  );
}
