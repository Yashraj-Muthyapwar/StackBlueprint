import { useState } from "react";
import { RotateCcw } from "lucide-react";

const INITIAL = [1, 2, 3];
const NAMES = ["Token A", "Token B", "Token C"];
const BARS = ["bg-sky-500", "bg-violet", "bg-mint"];

function softmax(scores: number[]) {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / total);
}

/** Move the raw scores and watch the probabilities follow. */
export function SoftmaxCalculator({ caption }: { caption?: string }) {
  const [scores, setScores] = useState(INITIAL);
  const probs = softmax(scores);

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      {caption ? (
        <figcaption className="border-b border-hairline bg-surface/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
      <div className="p-3 sm:p-4">
        <p className="text-xs text-muted-foreground">
          Change the raw scores to see how the probabilities change.
        </p>
        <div className="mt-3 space-y-3">
          {NAMES.map((name, i) => (
            <div key={name} className="rounded-lg border border-hairline p-2.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold">{name}</span>
                <span className="font-mono">
                  score {scores[i].toFixed(1)} →{" "}
                  <span className="font-bold">{(probs[i] * 100).toFixed(2)}%</span>
                </span>
              </div>
              <input
                type="range"
                aria-label={`${name} raw score`}
                min={-5}
                max={5}
                step={0.1}
                value={scores[i]}
                onChange={(e) =>
                  setScores((s) => s.map((v, j) => (j === i ? Number(e.target.value) : v)))
                }
                className="mt-1 w-full cursor-pointer accent-violet"
              />
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div
                  className={`h-full transition-all ${BARS[i]}`}
                  style={{ width: `${probs[i] * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-mint/40 bg-mint/10 px-2.5 py-0.5 font-mono text-xs text-mint">
            Total probability 100%
          </span>
          <button
            type="button"
            onClick={() => setScores(INITIAL)}
            className="flex items-center gap-1.5 rounded-md border border-hairline px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset scores
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-foreground/85">
          Softmax emphasizes higher scores while retaining a distribution across all tokens.
        </p>
      </div>
    </figure>
  );
}
