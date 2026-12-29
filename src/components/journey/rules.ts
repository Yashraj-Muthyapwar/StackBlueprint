/** Progress rules for every journey. */

/** Matches the pass rule in `lesson/Quiz.tsx` for quizzes with more than four questions. */
export const PASS_MARK = 80;

/** Module quizzes use this ending in every track. */
export const isFinalQuiz = (slug: string) => slug.endsWith("-final-quiz");

/** How far towards the next level the explorer gets from lessons alone. The gate stands beyond it. */
export const LESSON_REACH = 0.47;

const DAY = 24 * 60 * 60 * 1000;

/** A pass under 90% is worth a refresh after a week, and a strong pass after a month. */
export const refreshDue = (score: number, at: number, now = Date.now()) =>
  now - at > (score < 90 ? 7 : 30) * DAY;
