import { useMemo } from "react";
import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

const SIZES = [10, 20, 40, 80];

const STEPS: readonly VisualStep[] = [
  {
    label: "10 tokens",
    note: "Every token scores every token, so 10 tokens give a 10 by 10 grid: 100 scores.",
  },
  { label: "20 tokens", note: "Twice the tokens, four times the scores: 400." },
  { label: "40 tokens", note: "Doubling again quadruples again: 1,600 scores." },
  {
    label: "80 tokens",
    note: "At 80 tokens the grid holds 6,400 scores. The cost grows with the square of the length.",
  },
];

function Grid({ n }: { n: number }) {
  const cells = useMemo(() => {
    const out: { x: number; y: number; o: number }[] = [];
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const s = Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + n) * 43758.5453;
        out.push({ x, y, o: 0.25 + 0.65 * (s - Math.floor(s)) });
      }
    return out;
  }, [n]);
  return (
    <motion.svg
      key={n}
      viewBox={`0 0 ${n} ${n}`}
      shapeRendering="crispEdges"
      className="size-52 rounded-md border border-hairline sm:size-60"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      aria-label={`${n} by ${n} grid of attention scores`}
    >
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={0.92}
          height={0.92}
          className="fill-mint"
          opacity={c.o}
        />
      ))}
    </motion.svg>
  );
}

export function QuadraticGrowthVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={420}
      renderStep={(step) => {
        const n = SIZES[step];
        return (
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <Grid n={n} />
            <div className="w-full max-w-xs space-y-2.5">
              {SIZES.map((size, i) => (
                <div key={size}>
                  <div className="mb-1 flex justify-between font-mono text-[11px]">
                    <span className={i === step ? "text-mint" : "text-muted-foreground"}>
                      {size} tokens
                    </span>
                    <span className={i === step ? "text-mint" : "text-muted-foreground"}>
                      {(size * size).toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-hairline/60">
                    <motion.div
                      className={`h-full rounded-full ${i === step ? "bg-mint" : "bg-mint/35"}`}
                      initial={false}
                      animate={{ width: `${((size * size) / 6400) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-1 font-mono text-xs text-foreground/85">
                {n} x {n} = {(n * n).toLocaleString("en-US")} scores
              </div>
            </div>
          </div>
        );
      }}
    />
  );
}
