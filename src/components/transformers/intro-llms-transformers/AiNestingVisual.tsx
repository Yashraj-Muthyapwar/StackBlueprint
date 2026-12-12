import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const LEVELS = [
  { name: "Artificial Intelligence", cls: "border-hairline bg-surface/60" },
  { name: "Machine Learning", cls: "border-sky-500/50 bg-sky-500/10" },
  { name: "Deep Learning", cls: "border-mint/50 bg-mint/10" },
  { name: "Transformers", cls: "border-violet/50 bg-violet/10" },
  {
    name: "Transformer-based LLMs",
    sub: "GPT · Llama · Qwen",
    cls: "border-amber/60 bg-amber/10",
  },
] as const;

const STEPS: readonly VisualStep[] = [
  {
    label: "AI",
    note: "Artificial Intelligence is the broad field of building systems that perform intelligent tasks.",
  },
  {
    label: "Machine learning",
    note: "Machine learning is the part of AI where systems learn patterns from data instead of following hand-written rules.",
  },
  {
    label: "Deep learning",
    note: "Deep learning is machine learning with neural networks made of many layers.",
  },
  {
    label: "Transformers",
    note: "A Transformer is one deep learning architecture. It uses attention to learn relationships inside a sequence.",
  },
  {
    label: "LLMs",
    note: "Many modern LLMs, such as GPT, Llama and Qwen, are Transformer-based. Not every LLM uses a Transformer.",
  },
];

function Box({ i, step }: { i: number; step: number }) {
  if (i > step) return null;
  const level = LEVELS[i];
  const active = i === step;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
      className={`rounded-2xl border-2 p-3 sm:p-4 ${level.cls} ${active ? "shadow-md" : ""}`}
    >
      <p
        className={`text-center text-sm font-semibold sm:text-base ${active ? "text-foreground" : "text-foreground/60"}`}
      >
        {level.name}
      </p>
      {"sub" in level ? (
        <p className="mt-1 text-center font-mono text-xs text-muted-foreground">{level.sub}</p>
      ) : null}
      {i < step ? (
        <div className="mt-3">
          <Box i={i + 1} step={step} />
        </div>
      ) : null}
    </motion.div>
  );
}

export function AiNestingVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto max-w-xl">
          <Box i={0} step={step} />
        </div>
      )}
    />
  );
}
