import { useEffect, useState } from "react";

const KEY = "stackblueprint-quiz-records";
const CHANGED = "quiz-records-updated";

export type QuizRecord = {
  /** Latest score, in percent. */
  last: number;
  /** True once any attempt has passed. A weaker retake does not take the pass away. */
  passed: boolean;
  /** Time of the latest attempt, in milliseconds. */
  at: number;
};

type Records = Record<string, QuizRecord>;

function read(): Records {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function update(slug: string, change: (record: QuizRecord | undefined) => QuizRecord) {
  try {
    const records = read();
    localStorage.setItem(KEY, JSON.stringify({ ...records, [slug]: change(records[slug]) }));
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Storage can be blocked. The quiz still works without a saved score.
  }
}

export const recordQuizScore = (slug: string, last: number) =>
  update(slug, (r) => ({ last, passed: r?.passed ?? false, at: Date.now() }));

export const recordQuizPass = (slug: string) =>
  update(slug, (r) => ({ last: r?.last ?? 100, passed: true, at: r?.at ?? Date.now() }));

/** Quiz scores by lesson slug. Empty until the page has mounted. */
export function useQuizRecords() {
  const [records, setRecords] = useState<Records>({});
  useEffect(() => {
    const load = () => setRecords(read());
    load();
    window.addEventListener(CHANGED, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(CHANGED, load);
      window.removeEventListener("storage", load);
    };
  }, []);
  return records;
}
