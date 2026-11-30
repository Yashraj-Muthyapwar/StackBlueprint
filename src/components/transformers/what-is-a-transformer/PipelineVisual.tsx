import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

const TOKENS = ["The", "dog", "is", "hungry"];
const IDS = [12, 87, 9, 154];

// Illustrative attention weights: row = token receiving, column = token being read.
const ATTENTION = [
  [0.55, 0.2, 0.1, 0.15],
  [0.15, 0.45, 0.1, 0.3],
  [0.1, 0.35, 0.2, 0.35],
  [0.1, 0.4, 0.15, 0.35],
];

const STAGES = [
  { title: "Input text", desc: "The dog is hungry" },
  { title: "Tokenization", desc: "Divide text into tokens and assign IDs" },
  {
    title: "Embeddings + positional information",
    desc: "Represent tokens as numerical vectors with order information",
  },
  { title: "Attention", desc: "Exchange relevant information between tokens" },
  { title: "Feed-forward network", desc: "Transform information at each token position" },
  { title: "Contextual representations", desc: "One context-aware vector per token" },
];

const STEPS: readonly VisualStep[] = [
  { label: "Input text", note: "Everything starts as plain text." },
  {
    label: "Tokenization",
    note: "The text becomes tokens, and each token gets an ID. These IDs are examples.",
  },
  {
    label: "Embeddings + positions",
    note: "Each ID becomes a vector, and position information records the order.",
  },
  {
    label: "Attention",
    note: "Tokens exchange information. Each row shows how one token spreads its attention. Weights are illustrative.",
  },
  {
    label: "Feed-forward",
    note: "The same small network transforms each token position on its own.",
  },
  {
    label: "Contextual output",
    note: "The result is one vector per token, now shaped by its context.",
  },
];

const vec = (token: number, stage: number) =>
  [0, 1, 2, 3].map((d) => {
    const x = Math.sin((token + 1) * 12.9898 + (d + 1) * 78.233 + stage * 37.719) * 43758.5453;
    return 0.2 + 0.8 * (x - Math.floor(x));
  });

function Bars({ values, className }: { values: number[]; className: string }) {
  return (
    <div className="flex h-12 items-end gap-1">
      {values.map((v, i) => (
        <motion.div
          key={i}
          className={`w-3 rounded-t-sm ${className}`}
          initial={{ height: 0 }}
          animate={{ height: `${v * 100}%` }}
          transition={{ duration: 0.5, delay: i * 0.05 }}
        />
      ))}
    </div>
  );
}

function VectorRow({
  stage,
  bar,
  showPosition,
}: {
  stage: number;
  bar: string;
  showPosition?: boolean;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {TOKENS.map((t, i) => (
        <div
          key={t}
          className="flex flex-col items-center gap-1.5 rounded-lg border border-hairline p-2"
        >
          <span className="font-mono text-[11px] text-muted-foreground">{t}</span>
          <Bars values={vec(i, stage)} className={bar} />
          {showPosition ? (
            <span className="rounded-full border border-amber/40 bg-amber/10 px-2 font-mono text-[10px] text-amber">
              pos {i}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Panel({ step }: { step: number }) {
  if (step === 0)
    return (
      <div className="grid h-full place-items-center">
        <div className="rounded-lg border border-hairline px-5 py-3 font-mono text-base text-foreground">
          The dog is hungry
        </div>
      </div>
    );
  if (step === 1)
    return (
      <div className="grid grid-cols-4 gap-2">
        {TOKENS.map((t, i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-lg border border-mint/40 bg-mint/10 p-2 text-center"
          >
            <div className="font-mono text-sm text-mint">{t}</div>
            <div className="mt-1 font-mono text-[11px] text-muted-foreground">id {IDS[i]}</div>
          </motion.div>
        ))}
      </div>
    );
  if (step === 2) return <VectorRow stage={0} bar="bg-mint/80" showPosition />;
  if (step === 3)
    return (
      <div className="mx-auto w-fit">
        <div className="ml-14 grid grid-cols-4 gap-1">
          {TOKENS.map((t) => (
            <div
              key={t}
              className="w-12 text-center font-mono text-[10px] text-muted-foreground sm:w-14"
            >
              {t}
            </div>
          ))}
        </div>
        {ATTENTION.map((row, r) => (
          <div key={r} className="mt-1 flex items-center gap-1">
            <div className="w-13 w-[52px] text-right font-mono text-[10px] text-muted-foreground">
              {TOKENS[r]}
            </div>
            <div className="grid grid-cols-4 gap-1">
              {row.map((w, c) => (
                <motion.div
                  key={c}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: (r + c) * 0.06 }}
                  className="grid h-9 w-12 place-items-center rounded-md font-mono text-[10px] text-foreground sm:w-14"
                  style={{ backgroundColor: `rgba(139, 92, 246, ${0.1 + w * 1.1})` }}
                >
                  {w.toFixed(2)}
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  if (step === 4) return <VectorRow stage={1} bar="bg-amber/80" />;
  return <VectorRow stage={2} bar="bg-violet/80" />;
}

export function PipelineVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={420}
      renderStep={(step) => (
        <div className="grid gap-4 md:grid-cols-[minmax(0,13rem)_1fr]">
          <ol className="space-y-1.5">
            {STAGES.map((s, i) => (
              <li
                key={s.title}
                className={`flex gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                  i === step
                    ? "border-mint/50 bg-mint/10"
                    : i < step
                      ? "border-hairline bg-surface/60"
                      : "border-hairline/60 opacity-50"
                }`}
              >
                <span
                  className={`mt-0.5 font-mono text-[10px] ${i === step ? "text-mint" : "text-muted-foreground"}`}
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-xs font-medium text-foreground">{s.title}</span>
                  {i === step ? (
                    <span className="block text-[11px] leading-snug text-muted-foreground">
                      {s.desc}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
          <div className="min-h-[200px] rounded-xl border border-hairline bg-surface/40 p-4">
            <Panel step={step} />
          </div>
        </div>
      )}
    />
  );
}
