import { PASS_MARK } from "./rules";
import type { GateWords, JourneyLevel } from "./types";
import { nextLesson } from "./useJourney";

const WORDS: GateWords = { gate: "gate", finalGate: "citadel gate" };

/** What the learner should do in a level, in the same words on the map and on the module page. */
export function levelGuide(level: JourneyLevel, levelCount: number, words = WORDS) {
  const next = nextLesson(level);
  const { quiz } = level;
  const unpublished = level.readyCount === 0;
  const quizNext = !!next && next.slug === quiz?.slug;
  const failed = !!quiz && !quiz.passed && quiz.lastScore !== undefined;
  const nextLabel = quizNext
    ? failed
      ? "Try the final quiz again"
      : "Take the final quiz"
    : level.completedCount
      ? "Continue learning"
      : "Start this level";
  const action =
    level.refreshDue && quiz
      ? { label: "Refresh with the final quiz", to: quiz.path }
      : level.status === "completed"
        ? { label: "Review this level", to: level.href }
        : next
          ? { label: nextLabel, to: next.path }
          : { label: "See the planned lessons", to: level.href };
  const gate =
    level.number < levelCount ? `${words.gate} to level ${level.number + 1}` : words.finalGate;
  const goal =
    level.refreshDue && quiz
      ? `You passed this level, last scoring ${quiz.lastScore}%. A quick retake will help you remember it.`
      : quiz?.passed
        ? `Final quiz passed. The ${gate} is open.`
        : failed
          ? `Your last quiz score was ${quiz.lastScore}%. Reach ${PASS_MARK}% to open the ${gate}.`
          : quiz
            ? `Score ${PASS_MARK}% or more in the final quiz to open the ${gate}.`
            : unpublished
              ? "The lessons for this level are still being written."
              : `The final quiz that opens the ${gate} is still being written.`;

  return { action, goal, failed, unpublished, retry: level.refreshDue || (quizNext && failed) };
}
