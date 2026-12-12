import { motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const INPUT = ["Ich", "kann", "dir", "morgen", "helfen"];
const OUTPUT = ["I", "can", "help", "you", "tomorrow"];

const STEPS: readonly VisualStep[] = [
  {
    label: "Encoder reads",
    note: "The encoder reads the source sentence one token at a time, updating its hidden state.",
  },
  {
    label: "Compressed",
    note: "The final hidden state has to hold a compressed representation of the entire input.",
  },
  {
    label: "Decoder starts",
    note: "The decoder starts from that state and generates the first English token.",
  },
  {
    label: "Token by token",
    note: "It continues one token at a time. Details from early input words must survive inside that single state.",
  },
];

function Row({ items, lit, tone }: { items: string[]; lit: number; tone: string }) {
  return (
    <div className="flex items-center gap-1">
      {items.map((t, i) => (
        <div key={i} className="flex flex-1 items-center gap-1">
          <motion.span
            initial={false}
            animate={{ opacity: i < lit ? 1 : 0.25 }}
            transition={{ duration: 0.35, delay: i * 0.12 }}
            className={`h-8 flex-1 rounded-md border text-center font-mono text-[11px] leading-8 sm:text-xs ${tone}`}
          >
            {t}
          </motion.span>
          {i < items.length - 1 ? (
            <ArrowRight className="size-3 shrink-0 text-muted-foreground" />
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function EncoderDecoderRnnVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const outputs = step < 2 ? 0 : step === 2 ? 1 : 5;
        return (
          <div className="space-y-1.5">
            <div className="space-y-1.5 rounded-xl border border-hairline bg-surface/50 p-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Encoder: inputs and hidden states
              </p>
              <Row items={INPUT} lit={5} tone="border-sky-500/60 bg-sky-500/10" />
              <Row
                items={["h₁", "h₂", "h₃", "h₄", "h₅"]}
                lit={5}
                tone="border-violet/60 bg-violet/10"
              />
            </div>
            <div
              className={`flex items-center justify-center gap-1.5 text-xs ${step >= 1 ? "text-amber" : "text-muted-foreground"}`}
            >
              <ArrowDown className="size-4" />
              {step >= 1 ? "only h₅ is passed on" : "reading"}
            </div>
            <div className="space-y-1.5 rounded-xl border border-hairline bg-surface/50 p-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Decoder: translated tokens
              </p>
              <Row items={OUTPUT} lit={outputs} tone="border-mint/60 bg-mint/10" />
            </div>
          </div>
        );
      }}
    />
  );
}
