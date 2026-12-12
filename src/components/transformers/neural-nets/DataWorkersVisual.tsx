import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const STEPS: readonly VisualStep[] = [
  {
    label: "Load batch",
    note: "Without workers, the model waits while the data is loaded. With workers, a batch is already queued.",
  },
  {
    label: "Train",
    note: "While the model trains, the workers prepare the next batches in the background.",
  },
  {
    label: "Next batch",
    note: "Without workers, the wait starts again. With workers, the next batch is taken from the queue.",
  },
  {
    label: "Trade-off",
    note: "Workers help when loading is slow. For a tiny dataset like ours, starting them can cost more than they save.",
  },
];

function Side({ workers, step }: { workers: boolean; step: number }) {
  const training = step === 1 || (workers && step !== 3);
  const loading = !workers && (step === 0 || step === 2);
  return (
    <div className="rounded-xl border border-hairline p-2 text-center">
      <p className="text-xs font-semibold">{workers ? "num_workers > 0" : "num_workers = 0"}</p>
      <div className="mt-2 flex h-16 flex-col items-center justify-center gap-1">
        {workers ? (
          <>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Queue</p>
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  initial={false}
                  animate={{
                    opacity: step === 2 && i === 0 ? 0.15 : 1,
                    y: step === 1 ? [4, 0] : 0,
                  }}
                  transition={{ delay: i * 0.15 }}
                  className="rounded-md border border-amber bg-amber/20 px-1.5 py-0.5 whitespace-nowrap sm:px-2 font-mono text-[11px]"
                >
                  x, y
                </motion.span>
              ))}
            </div>
          </>
        ) : (
          <span
            className={`rounded-lg border-2 px-3 py-1.5 text-xs font-semibold ${loading ? "border-sky-500 bg-sky-500/20" : "border-hairline text-muted-foreground"}`}
          >
            Load data
          </span>
        )}
      </div>
      <div
        className={`mt-2 rounded-lg border-2 px-1 py-2 text-xs font-semibold transition-colors ${training ? "border-mint bg-mint/15" : "border-hairline text-muted-foreground"}`}
      >
        {training ? "Model is training" : loading ? "Model is waiting" : "Model training loop"}
      </div>
    </div>
  );
}

export function DataWorkersVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
          <Side workers={false} step={step} />
          <Side workers step={step} />
        </div>
      )}
    />
  );
}
