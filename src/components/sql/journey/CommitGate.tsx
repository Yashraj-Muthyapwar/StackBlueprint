import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, LockKeyhole, RotateCcw, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Outcome = {
  passed: boolean;
  /** For example "9 of 12 correct, 75%". */
  score: string;
  /** What is still missing for a pass. */
  need: string;
  /** Pass rules other than the score that are not met. */
  open: string[];
  review: { slug: string; title: string; path: string }[];
};

type Props = {
  outcome: Outcome | null;
  /** The pass rule, e.g. "You need 8 of 10 correct answers (80%)." */
  rule: string;
  /** What passing opens, e.g. "level 2". */
  opens: string;
  ability: string;
  passedBefore: boolean;
  lastScore?: number;
  onRetry: () => void;
};

/** Sits above a final quiz. A pass commits the learner's work, and a fail rolls back safely. */
export function CommitGate(props: Props) {
  const { outcome, rule, opens, ability, passedBefore, lastScore, onRetry } = props;
  const gate = useRef<HTMLElement>(null);
  // The result is long, so the page brings the gate back into view once.
  useEffect(() => {
    if (!outcome) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => gate.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [outcome]);

  const failed = outcome?.passed === false;
  const open = outcome ? outcome.passed : passedBefore;
  const Icon = failed ? Undo2 : open ? Check : LockKeyhole;
  const word = failed ? "ROLLBACK" : open ? "COMMIT" : "BEGIN";

  return (
    <section
      ref={gate}
      aria-live="polite"
      className={cn(
        "overflow-hidden rounded-2xl border-2 bg-card",
        failed ? "border-[#ffb020]" : open ? "border-[#0ca678]" : "border-[#3b8cff]",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2.5 px-5 py-2.5 font-mono text-sm font-bold sm:px-6",
          failed
            ? "bg-[#ffb020] text-[#2b1a00]"
            : open
              ? "bg-[#087f5b] text-white"
              : "bg-[#1b4fa8] text-white",
        )}
      >
        <Icon className="size-4" strokeWidth={2.8} /> {word};
        <span className="ml-auto font-sans text-xs font-semibold">Commit Gate</span>
      </p>
      <div className="p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          {outcome
            ? outcome.passed
              ? `Your work is committed. The gate to ${opens} is open.`
              : "Not this time. Your lesson progress is safe."
            : passedBefore
              ? "You have passed this quiz. Use it to refresh your memory."
              : `Pass this quiz to open the gate to ${opens}`}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
          {outcome ? (
            <>
              {outcome.score}.{" "}
              {outcome.passed
                ? `Your cart carries the ${ability}.`
                : `${outcome.need} All your lesson progress is kept.`}
            </>
          ) : (
            <>
              {rule}
              {!passedBefore && lastScore !== undefined && ` Your last score was ${lastScore}%.`}
            </>
          )}
        </p>

        {failed && outcome.open.length > 0 && (
          <>
            <p className="mt-4 text-sm font-semibold text-foreground">Still needed to pass</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-muted-foreground">
              {outcome.open.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {outcome && outcome.review.length > 0 && (
          <>
            <p className="mt-4 text-sm font-semibold text-foreground">
              {failed ? "Review these lessons first" : "Worth another look"}
            </p>
            <ul className="mt-1.5 space-y-1">
              {outcome.review.map((lesson) => (
                <li key={lesson.slug}>
                  <Link
                    to={lesson.path}
                    className="text-[15px] font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {outcome && (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {failed && (
              <Button onClick={onRetry}>
                <RotateCcw /> Try again
              </Button>
            )}
            <Button asChild variant={failed ? "outline" : "default"}>
              <Link to="/sql">
                {failed ? "Back to the map" : "Return to the map"} <ArrowRight />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
