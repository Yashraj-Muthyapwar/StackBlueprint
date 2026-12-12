import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const MODES = [
  {
    label: "Text completion",
    input: ["Once upon a"],
    output: "time, there lived a baker.",
    note: "Text completion: the model creates plausible text from a partial input.",
  },
  {
    label: "Zero-shot",
    input: ["Translate English to French:", "cheese =>"],
    output: "fromage",
    note: "Zero-shot: the model completes a task without an explicit example.",
  },
  {
    label: "Few-shot",
    input: ["hapyp => happy", "wrnog => wrong", "tihs =>"],
    output: "this",
    note: "Few-shot: the input contains a few examples of the task, and the model continues the pattern.",
  },
] as const;

const STEPS: readonly VisualStep[] = MODES.map((m) => ({ label: m.label, note: m.note }));

export function PromptingModesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-2">
          {MODES.map((m, i) => (
            <motion.div
              key={m.label}
              initial={false}
              animate={{ opacity: i === step ? 1 : 0.4 }}
              className={`grid items-center gap-3 rounded-xl border p-3 sm:grid-cols-[110px_1fr_auto_1fr] ${i === step ? "border-mint/50 bg-mint/5" : "border-hairline"}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {m.label}
              </span>
              <div className="rounded-lg border border-hairline bg-surface px-3 py-2 font-mono text-xs sm:text-sm">
                {m.input.map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </div>
              <span className="hidden text-muted-foreground sm:block">→</span>
              <div
                className={`rounded-lg border px-3 py-2 font-mono text-xs sm:text-sm ${i === step ? "border-mint/60 bg-mint/15 text-mint" : "border-hairline bg-surface"}`}
              >
                {m.output}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    />
  );
}
