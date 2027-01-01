import { Link } from "@tanstack/react-router";
import { ArrowRight, DoorClosed, DoorOpen, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lessons/types";
import { PASS_MARK } from "./rules";
import { useQuizGate } from "./useQuizGate";

type Props = {
  questions: QuizQuestion[];
  lessons: { slug: string; title: string; path: string }[];
  levelNumber: number;
  /** What passing opens, e.g. "level 2". */
  opens: string;
  mapPath: string;
  passedBefore: boolean;
  lastScore?: number;
  /** What carries the learner's progress on this track's map. */
  traveler?: string;
};

/** Sits above a final quiz: states what passing opens, then responds to the result. */
export function QuizGate({
  questions,
  lessons,
  levelNumber,
  opens,
  mapPath,
  passedBefore,
  lastScore,
  traveler = "explorer",
}: Props) {
  const { result, needed, passed, short, revisit } = useQuizGate(questions, lessons, passedBefore);

  const Icon = passed ? DoorOpen : DoorClosed;
  return (
    <section
      aria-live="polite"
      className={`rounded-2xl border p-5 sm:p-6 ${
        passed ? "border-mint/50 bg-mint/10" : "border-amber/50 bg-amber/10"
      }`}
    >
      <div className="flex items-start gap-4">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${passed ? "bg-[#0e9f6e]" : "bg-[#a85a00]"}`}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {result
              ? passed
                ? `Level ${levelNumber} clear. The gate to ${opens} is open.`
                : `So close to ${opens}. Have another go.`
              : passedBefore
                ? `You have passed this quiz. Use it to refresh your memory.`
                : `Pass this quiz to open the gate to ${opens}`}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
            {result
              ? passed
                ? `You answered ${result.score} of ${result.total} correctly. Your ${traveler} is ready to move on.`
                : `You answered ${result.score} of ${result.total} correctly. ${short} more correct ${short === 1 ? "answer opens" : "answers open"} the gate, and you can retake the quiz as often as you like.`
              : `You need ${needed} of ${questions.length} correct answers (${PASS_MARK}%).${
                  !passedBefore && lastScore !== undefined
                    ? ` Your last score was ${lastScore}%.`
                    : ""
                }`}
          </p>

          {result && revisit.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">
                {passed ? "Worth another look" : "Revisit these lessons first"}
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
              {!passed && (
                <Button onClick={() => window.location.reload()}>
                  <RefreshCcw /> Try again
                </Button>
              )}
              <Button asChild variant={passed ? "default" : "outline"}>
                <Link to={mapPath}>
                  {passed ? "Continue on the map" : "Back to the map"} <ArrowRight />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
