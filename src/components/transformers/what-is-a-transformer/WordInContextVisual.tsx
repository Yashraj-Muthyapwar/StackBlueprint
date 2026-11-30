import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

type Sentence = {
  label: string;
  tokens: string[];
  bank: number;
  /** Illustrative attention weights from "bank" to every token. */
  weights: number[];
  vector: number[];
  meaning: string;
  revealAt: number;
};

const BASE = [0.7, 0.3, 0.5, 0.6];

const SENTENCES: Sentence[] = [
  {
    label: "Sentence A",
    tokens: ["Tony", "deposited", "money", "in", "the", "bank"],
    bank: 5,
    weights: [0.08, 0.3, 0.38, 0.06, 0.08, 0.1],
    vector: [0.92, 0.18, 0.74, 0.3],
    meaning: "a place that holds money",
    revealAt: 1,
  },
  {
    label: "Sentence B",
    tokens: ["Tony", "sat", "near", "the", "river", "bank"],
    bank: 5,
    weights: [0.06, 0.14, 0.18, 0.06, 0.44, 0.12],
    vector: [0.28, 0.82, 0.4, 0.92],
    meaning: "the edge of a river",
    revealAt: 2,
  },
];

const STEPS: readonly VisualStep[] = [
  {
    label: "Same word",
    note: "Both sentences contain bank. On its own, the token starts with the same vector in each sentence.",
  },
  {
    label: "Sentence A",
    note: "Attention lets bank look at the other tokens. deposited and money carry the most weight, so bank takes on a financial meaning.",
  },
  {
    label: "Sentence B",
    note: "Here the weight goes to river, so the same word takes on a different meaning.",
  },
  {
    label: "Two representations",
    note: "One token, two contextual representations. The surrounding tokens decided the difference. The weights shown are illustrative.",
  },
];

const W = 100;

function Vector({ values, tone }: { values: number[]; tone: "base" | "mint" | "violet" }) {
  const bar =
    tone === "mint" ? "bg-mint" : tone === "violet" ? "bg-violet" : "bg-muted-foreground/40";
  return (
    <div className="flex h-10 items-end gap-1">
      {values.map((v, i) => (
        <motion.div
          key={i}
          className={`w-3 rounded-t-sm ${bar}`}
          initial={false}
          animate={{ height: `${v * 100}%` }}
          transition={{ duration: 0.6 }}
        />
      ))}
    </div>
  );
}

function SentenceRow({ s, index, step }: { s: Sentence; index: number; step: number }) {
  const n = s.tokens.length;
  const active = step === s.revealAt || step === 3;
  const resolved = step >= s.revealAt;
  const dimmed = step >= 1 && step < 3 && step !== s.revealAt;
  const tone = index === 0 ? "mint" : "violet";
  return (
    <div
      className={`rounded-xl border border-hairline bg-surface/50 p-4 transition-opacity duration-500 ${dimmed ? "opacity-40" : ""}`}
    >
      <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {s.label}
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[440px]">
          <svg viewBox={`0 -10 ${n * W} 80`} className="w-full" aria-hidden="true">
            {s.weights.map((w, i) => {
              if (i === s.bank || w < 0.12) return null;
              const x1 = s.bank * W + W / 2;
              const x2 = i * W + W / 2;
              const lift = Math.abs(x1 - x2) * 0.35;
              return (
                <motion.path
                  key={i}
                  d={`M ${x1} 66 Q ${(x1 + x2) / 2} ${66 - lift} ${x2} 66`}
                  fill="none"
                  strokeLinecap="round"
                  className={index === 0 ? "stroke-mint" : "stroke-violet"}
                  initial={false}
                  animate={{
                    pathLength: active ? 1 : 0,
                    opacity: active ? 0.9 : 0,
                    strokeWidth: 1 + w * 9,
                  }}
                  transition={{ duration: 0.7 }}
                />
              );
            })}
          </svg>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {s.tokens.map((t, i) => {
              const isBank = i === s.bank;
              const hot = active && !isBank && s.weights[i] >= 0.12;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-lg border px-1 py-2 text-center font-mono text-xs transition-colors sm:text-sm ${
                      isBank
                        ? "border-amber/60 bg-amber/15 text-amber"
                        : hot
                          ? index === 0
                            ? "border-mint/50 bg-mint/10 text-mint"
                            : "border-violet/50 bg-violet/10 text-violet"
                          : "border-hairline text-muted-foreground"
                    }`}
                  >
                    {t}
                  </div>
                  <div className="h-4 font-mono text-[10px] text-muted-foreground">
                    {active && !isBank ? `${Math.round(s.weights[i] * 100)}%` : ""}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="font-mono text-[11px] text-muted-foreground">vector for bank</span>
        <Vector values={resolved ? s.vector : BASE} tone={resolved ? tone : "base"} />
        <motion.span
          initial={false}
          animate={{ opacity: resolved ? 1 : 0 }}
          className={`font-mono text-[11px] ${index === 0 ? "text-mint" : "text-violet"}`}
        >
          means {s.meaning}
        </motion.span>
      </div>
    </div>
  );
}

export function WordInContextVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={520}
      renderStep={(step) => (
        <div className="space-y-3">
          {SENTENCES.map((s, i) => (
            <SentenceRow key={s.label} s={s} index={i} step={step} />
          ))}
        </div>
      )}
    />
  );
}
