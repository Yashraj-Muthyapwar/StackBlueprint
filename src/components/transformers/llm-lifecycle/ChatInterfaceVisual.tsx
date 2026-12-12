import { motion } from "motion/react";
import { Bot, SendHorizontal, User } from "lucide-react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

const POEM = [
  "The ocean hums beneath a silver sky,",
  "An AI counts the waves that wander by,",
  "My coffee cools beside the glowing screen,",
  "And writes the quiet places in between.",
];

const STEPS: readonly VisualStep[] = [
  { label: "User input", note: "The user writes an instruction in natural language." },
  { label: "Model reads", note: "The LLM processes the instruction as a sequence of tokens." },
  {
    label: "Model output",
    note: "The model generates a response that follows the instruction, one token at a time.",
  },
];

export function ChatInterfaceVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="flex items-center gap-1.5 border-b border-hairline bg-surface-2 px-3 py-2">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-green-400" />
            <span className="ml-2 font-mono text-[11px] text-muted-foreground">LLM chat</span>
          </div>
          <div className="flex gap-2.5 px-3 py-3">
            <User className="mt-0.5 size-5 shrink-0 text-sky-500" />
            <p className="text-sm">
              Write a 4-line poem containing the words ocean, AI and coffee.
            </p>
          </div>
          <div className="flex min-h-28 gap-2.5 border-t border-hairline bg-surface-2/50 px-3 py-3">
            <Bot className="mt-0.5 size-5 shrink-0 text-violet" />
            {step === 0 ? (
              <p className="text-sm text-muted-foreground">
                waiting for the instruction to be sent
              </p>
            ) : step === 1 ? (
              <motion.p
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.1 }}
                className="text-sm text-muted-foreground"
              >
                generating...
              </motion.p>
            ) : (
              <div className="space-y-0.5 text-sm">
                {POEM.map((line, i) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.4 }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-hairline px-3 py-2 text-xs text-muted-foreground">
            Send a message
            <SendHorizontal className="size-4" />
          </div>
        </div>
      )}
    />
  );
}
