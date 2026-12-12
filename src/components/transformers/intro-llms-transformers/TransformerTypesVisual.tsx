import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const TYPES = [
  {
    name: "Encoder-only",
    model: "BERT",
    blocks: ["Encoder"],
    out: "Representation",
    tone: "sky",
    use: "Classification and language understanding.",
  },
  {
    name: "Decoder-only",
    model: "GPT",
    blocks: ["Decoder"],
    out: "Next token",
    tone: "mint",
    use: "Text and code generation.",
  },
  {
    name: "Encoder-decoder",
    model: "T5",
    blocks: ["Encoder", "Decoder"],
    out: "Output text",
    tone: "violet",
    use: "Translation and text transformation.",
  },
] as const;

const TONES = {
  sky: { box: "border-sky-500/60 bg-sky-500/10", ring: "border-sky-500/60" },
  mint: { box: "border-mint/60 bg-mint/10", ring: "border-mint/60" },
  violet: { box: "border-violet/60 bg-violet/10", ring: "border-violet/60" },
} as const;

const STEPS: readonly VisualStep[] = [
  {
    label: "Encoder-only",
    note: "An encoder-only model such as BERT reads the whole input and produces a representation. It is trained by filling in masked words.",
  },
  {
    label: "Decoder-only",
    note: "A decoder-only model such as GPT receives incomplete text and learns to generate one token at a time.",
  },
  {
    label: "Encoder-decoder",
    note: "An encoder-decoder model such as T5 encodes the input, then the decoder writes the output text. The original Transformer was of this kind.",
  },
];

function Demo({ step }: { step: number }) {
  const word = (text: string, tone: "mint" | "idle" = "idle") => (
    <span
      className={`rounded-md border px-2 py-1 font-mono text-xs sm:text-sm ${tone === "mint" ? "border-mint/60 bg-mint/15 text-mint" : "border-hairline bg-surface"}`}
    >
      {text}
    </span>
  );
  const arrow = <span className="text-muted-foreground">→</span>;
  if (step === 0)
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {word("The")}
        {word("cat")}
        {word("sat")}
        {word("on")}
        {word("the")}
        <span className="rounded-md border border-dashed border-amber/60 px-2 py-1 font-mono text-sm text-amber">
          [MASK]
        </span>
        {arrow}
        {word("mat", "mint")}
      </div>
    );
  if (step === 1)
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {word("The")}
        {word("cat")}
        {word("sat")}
        {word("on")}
        {word("the")}
        {arrow}
        {word("mat", "mint")}
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {word("Good")}
      {word("morning")}
      {arrow}
      <span className="text-xs text-muted-foreground">encoder, decoder</span>
      {arrow}
      {word("Guten", "mint")}
      {word("Morgen", "mint")}
    </div>
  );
}

export function TransformerTypesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {TYPES.map((t, i) => {
              const tone = TONES[t.tone];
              const active = i === step;
              return (
                <motion.div
                  key={t.name}
                  initial={false}
                  animate={{ opacity: active ? 1 : 0.45, scale: active ? 1 : 0.97 }}
                  className={`rounded-xl border-2 p-3 ${active ? tone.ring : "border-hairline"} bg-surface/50`}
                >
                  <div className="flex flex-col items-center gap-1.5 text-sm">
                    <span className="text-muted-foreground">Input</span>
                    {t.blocks.map((b) => (
                      <span
                        key={b}
                        className={`w-full rounded-lg border-2 px-3 py-1.5 text-center font-semibold ${tone.box}`}
                      >
                        {b}
                      </span>
                    ))}
                    <span className="text-muted-foreground">{t.out}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{t.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{t.model}</p>
                  <p className="mt-1 text-xs text-foreground/80">{t.use}</p>
                </motion.div>
              );
            })}
          </div>
          <div className="rounded-xl border border-hairline bg-surface/50 p-3">
            <Demo step={step} />
          </div>
        </div>
      )}
    />
  );
}
