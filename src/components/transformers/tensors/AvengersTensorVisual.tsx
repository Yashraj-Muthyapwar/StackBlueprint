import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const FEATURES = ["Strength", "Speed", "Intel.", "Durab."];
const ROWS = [
  { name: "Thor", values: [95, 80, 70, 95] },
  { name: "Iron Man", values: [80, 85, 98, 75] },
  { name: "Hulk", values: [99, 60, 65, 99] },
];

const STEPS: readonly VisualStep[] = [
  { label: "Vector (4,)", note: "One character's features form a vector of shape (4,)." },
  { label: "Matrix (3, 4)", note: "Three characters form a matrix of shape (3, 4)." },
  {
    label: "3D tensor (2, 3, 4)",
    note: "Two groups of three characters form a 3D tensor of shape (2, 3, 4). The values of the second group are left out.",
  },
];

function Group({ index, step }: { index: number; step: number }) {
  return (
    <div className="rounded-lg border border-hairline p-2">
      <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        Group {index + 1}
      </p>
      <div className="grid grid-cols-[4.5rem_repeat(4,minmax(0,1fr))] gap-1 text-center text-xs">
        <span />
        {FEATURES.map((f) => (
          <span key={f} className="truncate text-[10px] text-muted-foreground">
            {f}
          </span>
        ))}
        {ROWS.map((row, r) => {
          const shown = step > 0 || r === 0;
          return (
            <motion.div
              key={row.name}
              initial={false}
              animate={{ opacity: shown ? 1 : 0.15 }}
              transition={{ delay: shown ? r * 0.15 : 0 }}
              className="col-span-5 grid grid-cols-subgrid"
            >
              <span className="self-center text-left font-semibold">{row.name}</span>
              {row.values.map((v, i) => (
                <span
                  key={i}
                  className="rounded-md border border-violet/50 bg-violet/10 py-1 font-mono"
                >
                  {index === 0 ? v : "·"}
                </span>
              ))}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function AvengersTensorVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="grid gap-2 md:grid-cols-2">
          <Group index={0} step={step} />
          <motion.div initial={false} animate={{ opacity: step === 2 ? 1 : 0.12 }}>
            <Group index={1} step={step} />
          </motion.div>
        </div>
      )}
    />
  );
}
