import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, RefreshCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PASS_MARK } from "@/components/journey/rules";
import { useQuizGate } from "@/components/journey/useQuizGate";
import { cn } from "@/lib/utils";
import type { QuizQuestion } from "@/lessons/types";
import { saveReview } from "./useDatabricksJourney";

type Props = {
  quizSlug: string;
  questions: QuizQuestion[];
  lessons: { slug: string; title: string; path: string }[];
  levelNumber: number;
  /** What passing opens, e.g. "level 2". */
  opens: string;
  passedBefore: boolean;
  lastScore?: number;
  onRetry: () => void;
};

/** Sits above a final quiz. One check per question turns green, and enough of them open the gate. */
export function DataQualityGate({
  quizSlug,
  questions,
  lessons,
  levelNumber,
  opens,
  passedBefore,
  lastScore,
  onRetry,
}: Props) {
  const { result, needed, passed, short, revisit } = useQuizGate(questions, lessons, passedBefore);
  useEffect(() => {
    if (result)
      saveReview(
        quizSlug,
        revisit.map((lesson) => lesson.slug),
      );
    // The lessons to revisit only change with a new result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, quizSlug]);

  const held = !!result && !passed;
  const Icon = passed ? ShieldCheck : held ? TriangleAlert : ShieldCheck;
  return (
    <section
      aria-live="polite"
      className={cn(
        "rounded-2xl border p-5 sm:p-6",
        passed ? "border-mint/50 bg-mint/10" : "border-amber/50 bg-amber/10",
      )}
    >
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl text-white",
            passed ? "bg-[#0b7d57]" : "bg-[#a85a00]",
          )}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-muted-foreground">Data Quality Gate</p>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {result
              ? passed
                ? `Level ${levelNumber} clear. The gate to ${opens} is open.`
                : "Your data is in the quarantine bay. Clean it and try again."
              : passedBefore
                ? "You have passed this quiz. Use it to refresh your memory."
                : `Pass this quiz to open the gate to ${opens}`}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
            {result
              ? passed
                ? `You answered ${result.score} of ${result.total} correctly. Your data is cleaner and ready to flow on.`
                : `You scored ${result.percentage}%, with ${result.score} of ${result.total} correct. You need ${short} more correct ${short === 1 ? "answer" : "answers"} to pass. Nothing is lost, and you can retry as often as you like.`
              : `You need ${needed} of ${questions.length} correct answers (${PASS_MARK}%).${
                  !passedBefore && lastScore !== undefined
                    ? ` Your last score was ${lastScore}%.`
                    : ""
                }`}
          </p>

          {result && (
            <ul
              className="mt-3 flex flex-wrap gap-1.5"
              aria-label={`${result.score} of ${result.total} checks passed`}
            >
              {result.items.map((item, i) => (
                <li
                  key={i}
                  style={{ animationDelay: `${i * 90}ms` }}
                  className={cn(
                    "grid size-7 place-items-center rounded-md text-xs font-bold motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:fill-mode-both",
                    item.correct
                      ? "bg-[#0b7d57] text-white"
                      : "border border-[#a85a00] text-foreground dark:border-amber",
                  )}
                >
                  {item.correct ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                </li>
              ))}
            </ul>
          )}

          {result && revisit.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">
                {passed ? "Worth another look" : "Review these lessons first"}
              </p>
              <ul className="mt-1.5 space-y-1">
                {revisit.map((lesson) => (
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
            </div>
          )}

          {result && (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {held && (
                <Button onClick={onRetry}>
                  <RefreshCcw /> Clean and retry
                </Button>
              )}
              <Button asChild variant={passed ? "default" : "outline"}>
                <Link to="/databricks">
                  {passed ? "Watch your data flow on" : "Back to the map"} <ArrowRight />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
