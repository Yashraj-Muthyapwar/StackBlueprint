import { useState } from "react";
import { RotateCcw } from "lucide-react";

const X = 2;
const Y = 10;
const START = 3;

const lossAt = (w: number) => (w * X - Y) ** 2;
const gradientAt = (w: number) => 2 * (w * X - Y) * X;

const fmt = (v: number, digits: number) =>
  Math.abs(v) >= 100000 ? v.toExponential(2) : v.toFixed(digits);

// Plot window: weight 0 to 10 across, loss 0 to 100 up.
const px = (w: number) => 20 + Math.min(10, Math.max(0, w)) * 36;
const py = (loss: number) => 130 - (Math.min(100, loss) / 100) * 118;

const CURVE = Array.from({ length: 101 }, (_, i) => i / 10)
  .map((w, i) => `${i === 0 ? "M" : "L"} ${px(w)} ${py(lossAt(w))}`)
  .join(" ");

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-hairline p-2 text-center">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="truncate font-mono text-base font-semibold">{value}</p>
    </div>
  );
}

/** One weight, one example: press the button to take a gradient descent step. */
export function GradientDescentExplorer({ caption }: { caption?: string }) {
  const [history, setHistory] = useState([START]);
  const [rate, setRate] = useState(0.1);
  const w = history[history.length - 1];

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      {caption ? (
        <figcaption className="border-b border-hairline bg-surface/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
      <div className="p-3 sm:p-4">
        <p className="text-xs text-muted-foreground">
          Train a model to produce the expected output of 10.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2" aria-live="polite">
          <Stat label="Weight" value={fmt(w, 3)} />
          <Stat label="Prediction" value={fmt(w * X, 3)} />
          <Stat label="Loss" value={fmt(lossAt(w), 4)} />
        </div>
        <svg
          viewBox="0 0 400 150"
          className="mx-auto mt-2 w-full max-w-[440px]"
          role="img"
          aria-label="Loss curve with the current weight marked"
        >
          <path d="M 20 130 H 380" stroke="currentColor" className="text-hairline" />
          <path
            d={CURVE}
            fill="none"
            stroke="currentColor"
            className="text-violet"
            strokeWidth={2}
          />
          {history.slice(-8, -1).map((h, i) => (
            <circle
              key={i}
              cx={px(h)}
              cy={py(lossAt(h))}
              r={3}
              fill="currentColor"
              className="text-muted-foreground"
              opacity={0.5}
            />
          ))}
          <circle
            cx={px(w)}
            cy={py(lossAt(w))}
            r={6}
            fill="currentColor"
            className="text-mint transition-all"
          />
          <text x={px(5)} y={144} textAnchor="middle" fontSize={10} fill="currentColor">
            minimum at w = 5
          </text>
          <text x={380} y={144} textAnchor="end" fontSize={10} fill="currentColor">
            weight
          </text>
          <text x={20} y={10} fontSize={10} fill="currentColor">
            loss
          </text>
        </svg>
        <label className="mt-1 block">
          <span className="flex items-baseline justify-between text-xs">
            <span className="font-semibold">Learning rate</span>
            <span className="font-mono text-sm text-violet">{rate.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.01}
            max={0.3}
            step={0.01}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="mt-1 w-full cursor-pointer accent-violet"
          />
        </label>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs">
            Training step: {history.length - 1} · Gradient: {fmt(gradientAt(w), 4)}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => setHistory([START])}
              className="flex items-center gap-1.5 rounded-md border border-hairline px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
            <button
              type="button"
              disabled={history.length > 50}
              onClick={() => setHistory((h) => [...h, w - rate * gradientAt(w)])}
              className="rounded-md bg-foreground px-3 py-1 text-xs font-semibold text-background transition-opacity hover:opacity-85 disabled:opacity-40"
            >
              Perform training step
            </button>
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-foreground/85">
          The optimizer moves the weight toward the minimum of the loss function. Try a learning
          rate above 0.25 to see training become unstable.
        </p>
      </div>
    </figure>
  );
}
