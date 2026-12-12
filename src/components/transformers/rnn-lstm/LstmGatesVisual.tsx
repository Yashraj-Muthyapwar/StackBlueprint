import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const GATES = [
  { name: "Forget gate", text: "Retain or remove", symbol: "×" },
  { name: "Input gate", text: "Add information", symbol: "+" },
  { name: "Output gate", text: "Expose information", symbol: "↓" },
];

const STEPS: readonly VisualStep[] = [
  {
    label: "Cell state",
    note: "The cell state is a dedicated path that carries information across time steps.",
  },
  { label: "Forget gate", note: "The forget gate controls how much existing memory to retain." },
  { label: "Input gate", note: "The input gate controls how much new information to store." },
  {
    label: "Output gate",
    note: "The output gate controls how much memory information to expose in the hidden state. This is a simplified view.",
  },
];

export function LstmGatesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div>
          <p className="mb-2 text-center text-sm font-semibold text-mint">Cell state (memory)</p>
          <div className="relative">
            <div className="absolute inset-x-0 top-4 h-1 rounded-full bg-mint/70" />
            {step === 0 ? (
              <motion.div
                className="absolute top-3 size-3 rounded-full bg-amber"
                animate={{ left: ["0%", "97%"] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}
              />
            ) : null}
            <div className="grid grid-cols-3 gap-2">
              {GATES.map((g, i) => {
                const active = step === i + 1;
                return (
                  <div key={g.name} className="relative flex flex-col items-center">
                    <motion.div
                      initial={false}
                      animate={{ scale: active ? 1.2 : 1 }}
                      className={`z-10 flex size-9 items-center justify-center rounded-full text-lg font-bold text-white ${active ? "bg-amber" : "bg-mint"}`}
                    >
                      {g.symbol}
                    </motion.div>
                    <div className={`h-6 w-0.5 ${active ? "bg-amber" : "bg-hairline"}`} />
                    <div
                      className={`w-full rounded-xl border-2 px-2 py-2 text-center ${active ? "border-sky-500 bg-sky-500/15" : "border-hairline bg-surface/60"}`}
                    >
                      <p className="text-xs font-semibold sm:text-sm">{g.name}</p>
                      <p className="text-[11px] text-muted-foreground sm:text-xs">{g.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p
            className={`mt-3 text-right text-sm font-semibold text-mint transition-opacity ${step === 3 ? "opacity-100" : "opacity-0"}`}
          >
            → Hidden state
          </p>
        </div>
      )}
    />
  );
}
