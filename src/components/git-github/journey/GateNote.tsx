import { Link } from "@tanstack/react-router";
import { ArrowRight, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PASS_MARK } from "@/components/journey/rules";
import type { JourneyLevel } from "@/components/journey/types";

const failedScore = ({ quiz }: JourneyLevel) => (quiz && !quiz.passed ? quiz.lastScore : undefined);

/** True when the train has reached a gate, so there is something to say about it. */
export const hasGateNote = (level: JourneyLevel, lessonsLeft: number) =>
  failedScore(level) !== undefined || (level.readyCount > 0 && lessonsLeft === 0);

/** What stands between the train and the next level. */
export function GateNote({ level, opens }: { level: JourneyLevel; opens: string }) {
  const score = failedScore(level);
  const failed = score !== undefined;
  const { quiz } = level;
  return (
    <>
      <h2 className="text-base font-bold text-foreground">
        {failed ? "Changes requested" : quiz ? "Ready for the Merge Gate" : "You are up to date"}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {failed
          ? `You scored ${score}%. Reach ${PASS_MARK}% to merge this level and open the way to ${opens}. Nothing is lost.`
          : quiz
            ? `Score ${PASS_MARK}% or more in the final quiz to open the gate to ${opens}.`
            : `You have finished every published lesson in level ${level.number}. Its final quiz is still being written, so this gate stays closed for now.`}
      </p>
      {quiz && (
        <Button asChild className="mt-3 w-full">
          <Link to={quiz.path}>
            {failed && <RefreshCcw />}
            {failed ? "Review and retry" : "Take the final quiz"} {!failed && <ArrowRight />}
          </Link>
        </Button>
      )}
    </>
  );
}
