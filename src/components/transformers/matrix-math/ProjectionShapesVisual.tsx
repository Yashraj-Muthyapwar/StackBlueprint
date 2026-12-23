import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STEPS: readonly VisualStep[] = [
  { label: "X (3, 4)", note: "Three tokens, each with four embedding features." },
  {
    label: "W (4, 6)",
    note: "The weight matrix has 4 rows, matching the 4 features, and 6 columns.",
  },
  {
    label: "Inner dimensions",
    note: "Both inner dimensions are 4, so the multiplication is valid.",
  },
  { label: "Y (3, 6)", note: "The result keeps 3 tokens. Each token now has six features." },
];

function Grid({ rows, cols, tone }: { rows: number; cols: number; tone: string }) {
  return (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <span key={i} className={`size-3 rounded-[3px] sm:size-5 ${tone}`} />
      ))}
    </div>
  );
}

export function ProjectionShapesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const inner = step === 2 ? "rounded bg-amber/25 px-1 font-bold text-amber" : "px-1";
        const matrices = [
          {
            name: "X",
            shape: (
              <>
                (3, <span className={inner}>4</span>)
              </>
            ),
            rows: 3,
            cols: 4,
            tone: "bg-sky-500/60",
            show: true,
          },
          {
            name: "W",
            shape: (
              <>
                (<span className={inner}>4</span>, 6)
              </>
            ),
            rows: 4,
            cols: 6,
            tone: "bg-violet/60",
            show: step >= 1,
          },
          { name: "Y", shape: <>(3, 6)</>, rows: 3, cols: 6, tone: "bg-mint/60", show: step === 3 },
        ];
        return (
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            {matrices.map((m, i) => (
              <div key={m.name} className="contents">
                {i > 0 ? <span className="font-semibold">{i === 1 ? "×" : "="}</span> : null}
                <motion.div
                  initial={false}
                  animate={{ opacity: m.show ? 1 : 0.15 }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="text-sm font-semibold">{m.name}</span>
                  <div className="flex h-[92px] items-center">
                    <Grid rows={m.rows} cols={m.cols} tone={m.tone} />
                  </div>
                  <span className="font-mono text-xs">{m.shape}</span>
                </motion.div>
              </div>
            ))}
          </div>
        );
      }}
    />
  );
}
