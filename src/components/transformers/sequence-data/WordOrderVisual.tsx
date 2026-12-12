import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

type Word = { id: string; text: string; tone?: "violet" | "amber" };

const A: Word[] = [
  { id: "the1", text: "The" },
  { id: "dog", text: "dog", tone: "violet" },
  { id: "chased", text: "chased" },
  { id: "the2", text: "the" },
  { id: "cat", text: "cat", tone: "amber" },
];
const B: Word[] = [A[0], A[4], A[2], A[3], A[1]].map((w) => ({ ...w }));

const STEPS: readonly VisualStep[] = [
  { label: "Sentence A", note: "The dog chased the cat. The dog does the chasing." },
  { label: "Swap the order", note: "Move only dog and cat. No word is added or removed." },
  {
    label: "Compare",
    note: "Both sentences contain the same words. However, their meanings are different.",
  },
];

const TONES = {
  violet: "border-violet/60 bg-violet/15 text-violet",
  amber: "border-amber/60 bg-amber/15 text-amber",
};

function Row({ words, meaning, group }: { words: Word[]; meaning: string; group: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {words.map((w) => (
          <motion.span
            key={w.id}
            layoutId={`${group}-${w.id}`}
            transition={{ duration: 0.7 }}
            className={`rounded-lg border px-3 py-1.5 font-mono text-sm ${w.tone ? TONES[w.tone] : "border-hairline bg-surface"}`}
          >
            {w.text}
          </motion.span>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{meaning}</p>
    </div>
  );
}

export function WordOrderVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) =>
        step < 2 ? (
          <Row
            group="single"
            words={step === 0 ? A : B}
            meaning={step === 0 ? "Who chases: the dog" : "Who chases: the cat"}
          />
        ) : (
          <div className="space-y-3">
            <Row group="top" words={A} meaning="Who chases: the dog" />
            <Row group="bottom" words={B} meaning="Who chases: the cat" />
          </div>
        )
      }
    />
  );
}
