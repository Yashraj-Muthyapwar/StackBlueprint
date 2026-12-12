import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const DATA = [
  { name: "CommonCrawl (filtered)", tokens: 410, share: 60 },
  { name: "WebText2", tokens: 19, share: 22 },
  { name: "Books1", tokens: 12, share: 8 },
  { name: "Books2", tokens: 55, share: 8 },
  { name: "Wikipedia", tokens: 3, share: 3 },
];

const STEPS: readonly VisualStep[] = [
  {
    label: "Tokens available",
    note: "The number of tokens in each dataset. CommonCrawl is by far the largest.",
  },
  {
    label: "Share of training data",
    note: "The proportion used in training is not the same as the size. WebText2 is small but makes up 22%. Percentages are rounded.",
  },
];

export function Gpt3DatasetVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="space-y-2">
          {DATA.map((d, i) => {
            const width = step === 0 ? (d.tokens / 410) * 100 : (d.share / 60) * 100;
            return (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-28 shrink-0 text-xs sm:w-44">{d.name}</span>
                <div className="h-4 flex-1 rounded-full bg-hairline/40">
                  <motion.div
                    className={`h-4 rounded-full ${step === 0 ? "bg-sky-500" : "bg-violet"}`}
                    initial={false}
                    animate={{ width: `${Math.max(width, 1)}%` }}
                    transition={{ duration: 0.7, delay: i * 0.06 }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right font-mono text-xs">
                  {step === 0 ? `${d.tokens} B` : `${d.share}%`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    />
  );
}
