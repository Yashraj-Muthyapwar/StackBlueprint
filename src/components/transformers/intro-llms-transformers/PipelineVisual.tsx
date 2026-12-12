import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STAGES = [
  "Tokenizer",
  "Embedding layer",
  "Positional information",
  "Attention",
  "Feed-forward network",
  "Output layer",
  "Softmax",
] as const;

const STEPS: readonly VisualStep[] = [
  {
    label: "Tokenizer",
    note: "The tokenizer divides text into tokens and assigns numerical IDs. These IDs are illustrative.",
  },
  {
    label: "Embedding layer",
    note: "The embedding layer converts each token ID into a numerical vector.",
  },
  {
    label: "Positional information",
    note: "Positional information gives the model the order of the tokens.",
  },
  { label: "Attention", note: "Attention learns contextual relationships between tokens." },
  {
    label: "Feed-forward network",
    note: "The feed-forward network transforms each token representation.",
  },
  {
    label: "Output layer",
    note: "The output layer calculates a score for every possible next token. These scores are hypothetical.",
  },
  { label: "Softmax", note: "Softmax converts the scores into probabilities that add up to 1." },
  {
    label: "Autoregressive",
    note: "After the model selects a token, it adds that token to the input sequence and repeats the process. This is autoregressive generation.",
  },
];

const WORDS = ["I", "love", "learning"];
const IDS = [40, 1842, 4673];
const VECS = ["[0.21, -0.43, 0.88]", "[0.67, 0.12, -0.35]", "[-0.19, 0.74, 0.40]"];
const CANDIDATES = [
  { token: "AI", score: 4.2, p: 45 },
  { token: "Python", score: 3.8, p: 30 },
  { token: "Math", score: 3.1, p: 15 },
  { token: "Science", score: 2.5, p: 8 },
  { token: "Cooking", score: 1.1, p: 2 },
];

function Chip({
  children,
  tone = "idle",
}: {
  children: React.ReactNode;
  tone?: "idle" | "mint" | "violet" | "amber";
}) {
  const cls = {
    idle: "border-hairline bg-surface text-foreground",
    mint: "border-mint/50 bg-mint/10 text-mint",
    violet: "border-violet/50 bg-violet/10 text-violet",
    amber: "border-amber/60 bg-amber/15 text-amber",
  }[tone];
  return (
    <span className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs sm:text-sm ${cls}`}>
      {children}
    </span>
  );
}

function Detail({ step }: { step: number }) {
  const columns = (render: (i: number) => React.ReactNode) => (
    <div className="grid grid-cols-3 gap-2">
      {WORDS.map((w, i) => (
        <div key={w} className="flex flex-col items-center gap-2">
          <Chip>{w}</Chip>
          {render(i)}
        </div>
      ))}
    </div>
  );
  switch (step) {
    case 0:
      return (
        <div className="space-y-3 text-center">
          <Chip>"I love learning"</Chip>
          <p className="text-muted-foreground">↓</p>
          {columns((i) => (
            <Chip tone="mint">{IDS[i]}</Chip>
          ))}
        </div>
      );
    case 1:
      return columns((i) => (
        <>
          <Chip tone="mint">{IDS[i]}</Chip>
          <Chip tone="violet">{VECS[i]}</Chip>
        </>
      ));
    case 2:
      return columns((i) => (
        <>
          <Chip tone="violet">vector</Chip>
          <Chip tone="amber">+ position {i}</Chip>
        </>
      ));
    case 3:
      return (
        <div className="space-y-2">
          <svg viewBox="0 0 300 80" className="w-full" aria-hidden="true">
            {[
              [50, 150],
              [150, 250],
              [50, 250],
            ].map(([a, b], k) => (
              <motion.path
                key={k}
                d={`M ${a} 60 Q ${(a + b) / 2} ${60 - (b - a) * 0.4} ${b} 60`}
                fill="none"
                strokeWidth="2.5"
                className="stroke-violet"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: k * 0.2 }}
              />
            ))}
          </svg>
          <div className="grid grid-cols-3 gap-2 text-center">
            {WORDS.map((w) => (
              <Chip key={w} tone="violet">
                {w}
              </Chip>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            each token gathers context from the others
          </p>
        </div>
      );
    case 4:
      return columns(() => <Chip tone="mint">transformed</Chip>);
    case 5:
      return (
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-x-6">
          {CANDIDATES.map((c) => (
            <div key={c.token} className="flex items-center justify-between gap-3">
              <Chip>{c.token}</Chip>
              <Chip tone="mint">score {c.score.toFixed(1)}</Chip>
            </div>
          ))}
        </div>
      );
    case 6:
      return (
        <div className="space-y-1.5">
          {CANDIDATES.map((c) => (
            <div key={c.token} className="flex items-center gap-2">
              <span className="w-16 font-mono text-xs">{c.token}</span>
              <div className="h-3 flex-1 rounded-full bg-hairline/50">
                <motion.div
                  className="h-3 rounded-full bg-mint"
                  initial={{ width: 0 }}
                  animate={{ width: `${c.p}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <span className="w-10 text-right font-mono text-xs">{c.p}%</span>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className="space-y-3 text-center">
          <Chip tone="amber">select: AI</Chip>
          <p className="text-muted-foreground">↓ append</p>
          <Chip>"I love learning AI"</Chip>
          <p className="text-muted-foreground">↻ back to the tokenizer</p>
        </div>
      );
  }
}

export function PipelineVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const current = step < STAGES.length ? step : -1;
        return (
          <div className="space-y-3">
            <ol className="flex flex-wrap gap-1.5">
              {STAGES.map((s, i) => (
                <li
                  key={s}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    i === current
                      ? "border-violet/60 bg-violet/10 font-semibold text-foreground"
                      : step === 7
                        ? "border-amber/40 bg-amber/5 text-foreground/80"
                        : i < current
                          ? "border-mint/40 bg-mint/5 text-foreground/80"
                          : "border-hairline text-muted-foreground"
                  }`}
                >
                  <span className="font-mono text-[10px] text-muted-foreground">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="rounded-xl border border-hairline bg-surface/50 p-3">
              <Detail step={step} />
            </div>
          </div>
        );
      }}
    />
  );
}
