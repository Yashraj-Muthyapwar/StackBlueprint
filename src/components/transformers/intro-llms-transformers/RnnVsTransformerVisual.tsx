import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/sql/window-functions/VisualPlayer";

const TOKENS = ["I", "love", "learning", "AI"];

const STEPS: readonly VisualStep[] = [
  {
    label: "RNN: step 1",
    note: "An RNN reads one token at a time. After I, it keeps a hidden state that summarises what it has seen.",
  },
  {
    label: "RNN: step 2",
    note: "love cannot be processed until I is finished, because it needs the hidden state from the step before.",
  },
  { label: "RNN: step 3", note: "learning has to wait for love in the same way." },
  {
    label: "RNN: step 4",
    note: "AI waits for learning. Four tokens cost four sequential steps, so training cannot spread one sequence across positions.",
  },
  {
    label: "Transformer",
    note: "Attention lets every token interact directly with the other permitted tokens, so a Transformer handles all token positions in parallel during training.",
  },
  {
    label: "Distant tokens",
    note: "For an RNN, information from I must pass through love and learning to reach AI. Attention gives I and AI a direct link.",
  },
];

// Pairs of token indexes joined by attention, with the arc height for each.
const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
];

const centre = (i: number) => i * 100 + 50;

function Lane({
  title,
  status,
  dim,
  children,
}: {
  title: string;
  status: string;
  dim: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border border-hairline bg-surface/50 p-4 transition-opacity duration-500 ${dim ? "opacity-45" : "opacity-100"}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </span>
        <span className="rounded-full border border-mint/40 bg-mint/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mint">
          {status}
        </span>
      </div>
      {children}
    </div>
  );
}

function Chip({ text, tone }: { text: string; tone: "idle" | "active" | "done" | "path" }) {
  const cls = {
    idle: "border-hairline text-muted-foreground",
    active: "border-amber/60 bg-amber/15 text-amber",
    done: "border-mint/40 bg-mint/10 text-mint",
    path: "border-violet/60 bg-violet/15 text-violet",
  }[tone];
  return (
    <motion.div
      layout
      animate={{ scale: tone === "active" ? 1.06 : 1 }}
      className={`rounded-lg border px-3 py-2 text-center font-mono text-xs sm:text-sm ${cls}`}
    >
      {text}
    </motion.div>
  );
}

function rnnTone(i: number, step: number): "idle" | "active" | "done" | "path" {
  if (step === 5) return "path";
  if (step === 4) return "done";
  return i < step ? "done" : i === step ? "active" : "idle";
}

export function RnnVsTransformerVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={400}
      renderStep={(step) => {
        const rnnStatus =
          step < 4 ? `Time step ${step + 1} of 4` : step === 4 ? "4 sequential steps" : "3 hops";
        const trStatus = step < 4 ? "Idle" : step === 4 ? "All positions at once" : "1 direct link";
        return (
          <div className="space-y-3">
            <Lane title="RNN / LSTM" status={rnnStatus} dim={step === 4}>
              <div className="flex items-center justify-between gap-1">
                {TOKENS.map((t, i) => (
                  <div key={t} className="flex flex-1 items-center gap-1">
                    <div className="flex-1">
                      <Chip text={t} tone={rnnTone(i, step)} />
                    </div>
                    {i < TOKENS.length - 1 ? (
                      <ArrowRight
                        className={`size-4 shrink-0 transition-colors ${
                          step === 5
                            ? "text-violet"
                            : i < step && step < 4
                              ? "text-mint"
                              : step >= 4
                                ? "text-mint/60"
                                : "text-hairline"
                        }`}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </Lane>
            <Lane title="Transformer" status={trStatus} dim={step < 4}>
              <svg viewBox="0 -10 400 80" className="w-full" aria-hidden="true">
                {LINKS.map(([a, b]) => {
                  const x1 = centre(a);
                  const x2 = centre(b);
                  const lift = (b - a) * 30;
                  const focus = step === 5 && a === 0 && b === 3;
                  return (
                    <motion.path
                      key={`${a}-${b}`}
                      d={`M ${x1} 66 Q ${(x1 + x2) / 2} ${66 - lift * 1.6} ${x2} 66`}
                      fill="none"
                      strokeLinecap="round"
                      className={focus ? "stroke-violet" : "stroke-mint"}
                      initial={false}
                      animate={{
                        pathLength: step >= 4 ? 1 : 0,
                        opacity: step < 4 ? 0 : step === 5 && !focus ? 0.25 : 0.85,
                        strokeWidth: focus ? 3.5 : 1.8,
                      }}
                      transition={{ duration: 0.6, delay: step === 4 ? (a + b) * 0.06 : 0 }}
                    />
                  );
                })}
              </svg>
              <div className="grid grid-cols-4 gap-1">
                {TOKENS.map((t, i) => (
                  <div key={t} className="px-1">
                    <Chip
                      text={t}
                      tone={
                        step === 4 ? "active" : step === 5 && (i === 0 || i === 3) ? "path" : "idle"
                      }
                    />
                  </div>
                ))}
              </div>
            </Lane>
          </div>
        );
      }}
    />
  );
}
