import { Fragment } from "react";
import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const A = [1, 2, 3];
const B = [4, 5, 6];

const STEPS: readonly VisualStep[] = [
  { label: "Two vectors", note: "Both vectors have shape (3,)." },
  { label: "Multiply 1", note: "Multiply the first pair of elements: 1 × 4 = 4." },
  { label: "Multiply 2", note: "Multiply the second pair: 2 × 5 = 10." },
  { label: "Multiply 3", note: "Multiply the third pair: 3 × 6 = 18." },
  { label: "Add", note: "Add the results: 4 + 10 + 18 = 32. The output is a single scalar." },
];

const COLS = "grid grid-cols-[1.5rem_1fr_1.25rem_1fr_1.25rem_1fr] items-center gap-x-1";

function Cell({ value, tone, on }: { value: number; tone: string; on: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={{ scale: on ? 1.06 : 1 }}
      className={`rounded-lg border-2 py-1.5 text-center font-mono text-base font-semibold ${tone}`}
    >
      {value}
    </motion.div>
  );
}

function Row({ name, values, tone, step }: Record<"name" | "tone", string> & RowProps) {
  return (
    <div className={COLS}>
      <span className="font-mono font-semibold">{name}</span>
      {values.map((v, i) => (
        <Fragment key={i}>
          {i > 0 ? <span /> : null}
          <Cell value={v} tone={tone} on={step === i + 1} />
        </Fragment>
      ))}
    </div>
  );
}

type RowProps = { values: number[]; step: number };

export function DotProductVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto max-w-md">
          <Row name="a" values={A} tone="border-sky-500 bg-sky-500/15" step={step} />
          <div className={`${COLS} py-1 text-center text-muted-foreground`}>
            <span />
            <span>×</span>
            <span />
            <span>×</span>
            <span />
            <span>×</span>
          </div>
          <Row name="b" values={B} tone="border-violet bg-violet/15" step={step} />
          <div className={`${COLS} py-1 text-muted-foreground`}>
            <span />
            <ArrowDown className="mx-auto size-4" />
            <span />
            <ArrowDown className="mx-auto size-4" />
            <span />
            <ArrowDown className="mx-auto size-4" />
          </div>
          <div className={COLS}>
            <span />
            {A.map((v, i) => (
              <Fragment key={i}>
                {i > 0 ? <span className="text-center font-semibold">+</span> : null}
                <motion.div initial={false} animate={{ opacity: step > i ? 1 : 0.12 }}>
                  <Cell value={v * B[i]} tone="border-mint bg-mint/15" on={step === i + 1} />
                </motion.div>
              </Fragment>
            ))}
          </div>
          <motion.p
            initial={false}
            animate={{ opacity: step === 4 ? 1 : 0, y: step === 4 ? 0 : -6 }}
            className="mt-3 text-center font-mono text-lg font-semibold text-mint"
          >
            4 + 10 + 18 = 32
          </motion.p>
        </div>
      )}
    />
  );
}
