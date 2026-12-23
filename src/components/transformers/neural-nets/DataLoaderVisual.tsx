import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const EXAMPLES = ["[0, 0] → 0", "[0, 1] → 1", "[1, 0] → 1", "[1, 1] → 1"];
/** One possible shuffled order. */
const SHUFFLED = [2, 0, 3, 1];

const STEPS: readonly VisualStep[] = [
  { label: "Dataset", note: "TensorDataset pairs each input with its label: 4 training examples." },
  { label: "Shuffle", note: "With shuffle=True, the DataLoader mixes the order in every epoch." },
  { label: "Batch 1", note: "batch_size=2 groups two examples. The model trains on them." },
  { label: "Batch 2", note: "The second batch completes one epoch: every example was used once." },
  {
    label: "Training and test",
    note: "In a real project, test data gets its own dataset and data loader.",
  },
];

function Lane({ name, tone }: { name: string; tone: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-xs font-semibold">
      <span className={`rounded-lg border-2 px-3 py-2 ${tone}`}>{name} dataset</span>
      <span className="text-muted-foreground">→</span>
      <span className={`rounded-lg border-2 px-3 py-2 ${tone}`}>{name} data loader</span>
    </div>
  );
}

export function DataLoaderVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        if (step === 4) {
          return (
            <div className="flex h-44 flex-col justify-center gap-3">
              <Lane name="Training" tone="border-sky-500/60 bg-sky-500/10" />
              <Lane name="Test" tone="border-violet/60 bg-violet/10" />
            </div>
          );
        }
        const order = step === 0 ? [0, 1, 2, 3] : SHUFFLED;
        const batch = step - 2;
        return (
          <div className="flex h-44 flex-col items-center justify-center">
            <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {step === 0 ? "Dataset" : "DataLoader"}
            </p>
            <div className="grid w-full max-w-md grid-cols-2 gap-1.5 sm:grid-cols-4">
              {order.map((example, slot) => {
                const on = step >= 2 && Math.floor(slot / 2) === batch;
                return (
                  <motion.div
                    key={example}
                    layout
                    className={`rounded-lg border-2 py-1.5 text-center font-mono text-xs ${on ? "border-amber bg-amber/20" : "border-sky-500/50 bg-sky-500/10"}`}
                  >
                    {EXAMPLES[example]}
                  </motion.div>
                );
              })}
            </div>
            <ArrowDown className={`my-2 size-4 ${step >= 2 ? "text-mint" : "text-hairline"}`} />
            <div
              className={`rounded-lg border-2 px-4 py-2 text-sm font-semibold ${step >= 2 ? "border-violet bg-violet/10" : "border-hairline text-muted-foreground"}`}
            >
              Model
            </div>
          </div>
        );
      }}
    />
  );
}
