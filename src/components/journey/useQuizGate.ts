import { useEffect, useState } from "react";
import { QUIZ_RESULTS_EVENT, type QuizResults } from "@/lib/rivet/quiz";
import type { QuizQuestion } from "@/lessons/types";
import { PASS_MARK } from "./rules";

type Lesson = { slug: string; title: string; path: string };

/** The lessons behind the questions a learner missed, and how far the score is from a pass. */
export function useQuizGate(questions: QuizQuestion[], lessons: Lesson[], passedBefore: boolean) {
  const [result, setResult] = useState<QuizResults | null>(null);
  useEffect(() => {
    const onResult = (event: Event) => setResult((event as CustomEvent<QuizResults>).detail);
    window.addEventListener(QUIZ_RESULTS_EVENT, onResult);
    return () => window.removeEventListener(QUIZ_RESULTS_EVENT, onResult);
  }, []);

  const needed = Math.ceil((questions.length * PASS_MARK) / 100);
  return {
    result,
    needed,
    passed: result ? result.score >= needed : passedBefore,
    short: result ? needed - result.score : 0,
    revisit: result ? missedLessons(questions, lessons, result) : [],
  };
}

/** Question ids start with the slug of the lesson that teaches the answer. */
export function missedLessons(questions: QuizQuestion[], lessons: Lesson[], result: QuizResults) {
  const missed = new Set(result.items.filter((i) => !i.correct).map((i) => i.question));
  const slugs = new Set(
    questions.filter((q) => missed.has(q.question)).map((q) => q.id.split("--")[0]),
  );
  return lessons.filter((lesson) => slugs.has(lesson.slug));
}
