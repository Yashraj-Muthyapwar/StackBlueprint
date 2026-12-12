import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const CARDS = [
  {
    title: "Pretraining",
    sub: "General language capabilities",
    label: "Training text",
    sample: ["The capital of France is Paris."],
    model: "Base model",
    learns: "Learns general language patterns.",
    tone: "border-violet bg-violet/10",
  },
  {
    title: "Fine-tuning",
    sub: "Specialized capabilities",
    label: "Training instruction",
    sample: ["Q: What is France's capital?", "A: Paris."],
    model: "Fine-tuned model",
    learns: "Learns the intended response behavior.",
    tone: "border-mint bg-mint/10",
  },
];

const STEPS: readonly VisualStep[] = [
  {
    label: "Pretraining",
    note: "The base model learns from plain text. Each next token in the text is a target.",
  },
  {
    label: "Fine-tuning",
    note: "The fine-tuned model learns from examples of the behaviour you want. It starts from pretrained weights, not from scratch.",
  },
];

export function TrainingExampleVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="grid gap-3 sm:grid-cols-2">
          {CARDS.map((c, i) => (
            <motion.div
              key={c.title}
              initial={false}
              animate={{ opacity: i === step ? 1 : 0.45 }}
              className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-center ${i === step ? c.tone : "border-hairline bg-surface/60"}`}
            >
              <p className="text-sm font-semibold">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.sub}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {c.label}
              </p>
              <div className="w-full rounded-lg border border-hairline bg-surface px-2 py-2 font-mono text-xs">
                {c.sample.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <ArrowDown className="size-4 text-muted-foreground" />
              <p className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-sm font-semibold">
                {c.model}
              </p>
              <p className="text-xs">{c.learns}</p>
            </motion.div>
          ))}
        </div>
      )}
    />
  );
}
