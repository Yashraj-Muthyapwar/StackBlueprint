import { Link } from "@tanstack/react-router";
import { ArrowRight, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PASS_MARK } from "@/components/journey/rules";
import type { JourneyLevel } from "@/components/journey/types";
import type { Quarantine } from "./useDatabricksJourney";

type Props = {
  level: JourneyLevel;
  quarantine: Quarantine | null;
  lessonsLeft: number;
  /** What the gate leads to, e.g. "level 2". */
  opens: string;
};

/** True when the learner's data has reached a gate, so there is something to say about it. */
export const hasGateNote = ({ level, quarantine, lessonsLeft }: Omit<Props, "opens">) =>
  !!quarantine || (level.readyCount > 0 && lessonsLeft === 0);

/** What stands between the learner's data and the next level. */
export function GateNote({ level, quarantine, opens }: Props) {
  if (quarantine) {
    const { score, short, review, quizPath } = quarantine;
    return (
      <>
        <h2 className="text-base font-bold text-foreground">Your data is in the quarantine bay</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          You scored {score}%. You need {short} more correct {short === 1 ? "answer" : "answers"} to
          reach {PASS_MARK}% and open the gate to {opens}. Nothing is lost.
        </p>
        {review.length > 0 && (
          <>
            <p className="mt-3 text-sm font-semibold text-foreground">Review first</p>
            <ul className="mt-1 max-h-36 space-y-1 overflow-y-auto">
              {review.map((lesson) => (
                <li key={lesson.slug}>
                  <Link
                    to={lesson.path}
                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <Button asChild className="mt-3 w-full">
          <Link to={quizPath}>
            <RefreshCcw /> Clean and retry
          </Link>
        </Button>
      </>
    );
  }
  if (level.quiz) {
    return (
      <>
        <h2 className="text-base font-bold text-foreground">Ready for the Data Quality Gate</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Score {PASS_MARK}% or more in the final quiz to open the gate to {opens}.
        </p>
        <Button asChild className="mt-3 w-full">
          <Link to={level.quiz.path}>
            Take the final quiz <ArrowRight />
          </Link>
        </Button>
      </>
    );
  }
  return (
    <>
      <h2 className="text-base font-bold text-foreground">You are up to date</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        You have finished every published lesson in level {level.number}. Its final quiz is still
        being written, so this gate stays closed for now.
      </p>
    </>
  );
}
