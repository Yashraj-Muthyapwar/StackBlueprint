import { useState } from "react";
import { Check, X } from "lucide-react";

import type { ChoiceTask } from "@/lessons/mongodb/types";

/* The learner reads a requirement and picks one of several options, shown as code or a name. */

export function ChoicePractice({ tasks, summary }: { tasks: ChoiceTask[]; summary: string }) {
  const [picks, setPicks] = useState<(number | undefined)[]>([]);
  const correct = tasks.filter(
    (task, i) => picks[i] !== undefined && task.options[picks[i]].correct,
  );

  return (
    <section className="space-y-4">
      {tasks.map((task, i) => {
        const pick = picks[i];
        const picked = pick === undefined ? undefined : task.options[pick];
        return (
          <div
            key={task.title}
            className="space-y-3 rounded-xl border border-hairline bg-surface p-5"
          >
            <div>
              <h3 className="font-semibold text-foreground">
                {i + 1}. {task.title}
              </h3>
              <p className="lesson-supporting text-muted-foreground">{task.requirement}</p>
            </div>
            <div
              // Long names, such as namespaces, need a full row each.
              className={`grid gap-3 ${task.options.some((option) => (option.label?.length ?? 0) > 40) ? "grid-cols-1" : task.options.length === 3 ? "lg:grid-cols-3" : task.options.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2"}`}
            >
              {task.options.map((option, n) => {
                const selected = pick === n;
                const tone = !selected
                  ? "border-hairline hover:border-mint/50"
                  : option.correct
                    ? "border-mint bg-mint/10"
                    : "border-rose-500 bg-rose-500/10";
                return (
                  <button
                    key={option.code ?? option.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setPicks((current) => {
                        const next = [...current];
                        next[i] = n;
                        return next;
                      })
                    }
                    className={`min-w-0 rounded-lg border p-3 text-left transition-colors ${tone}`}
                  >
                    <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      {option.code ? `Document ${"ABC"[n]}` : `Option ${"ABCD"[n]}`}
                      {selected ? (
                        option.correct ? (
                          <Check aria-label="Correct" className="size-4 text-mint" />
                        ) : (
                          <X aria-label="Not correct" className="size-4 text-rose-500" />
                        )
                      ) : null}
                    </span>
                    {option.code ? (
                      <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[12px] leading-5 text-foreground">
                        <code>{option.code}</code>
                      </pre>
                    ) : (
                      <span className="mt-2 block font-semibold text-foreground">
                        {option.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className="lesson-supporting text-foreground">
              {picked ? `${picked.correct ? "Correct." : "Not quite."} ${picked.feedback}` : ""}
            </p>
          </div>
        );
      })}
      {correct.length === tasks.length ? (
        <div className="rounded-xl border border-mint/30 bg-mint/5 p-5" role="status">
          <p className="font-semibold text-foreground">All correct</p>
          <p className="lesson-supporting mt-2 text-muted-foreground">{summary}</p>
        </div>
      ) : null}
    </section>
  );
}
