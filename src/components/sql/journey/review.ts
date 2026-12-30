import { useEffect, useState } from "react";

const KEY = "stackblueprint-sql-review";
const CHANGED = "sql-review-updated";

/** What the last failed attempt at a final quiz asked for, so the map can repeat it. */
export type Review = { lessons: string[]; need: string };

function read(): Record<string, Review> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

export function saveReview(quizSlug: string, review: Review) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [quizSlug]: review }));
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Storage can be blocked. The quiz page still shows the lessons.
  }
}

export function useReviews() {
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  useEffect(() => {
    const load = () => setReviews(read());
    load();
    window.addEventListener(CHANGED, load);
    return () => window.removeEventListener(CHANGED, load);
  }, []);
  return reviews;
}

/** The lesson that teaches the answer to each final quiz question. */
const LESSON_OF: Record<string, string> = {
  fq1: "what-is-database",
  fq2: "what-is-a-dbms",
  fq3: "relational-model-basics",
  fq4: "keys-in-relational-databases",
  fq5: "keys-in-relational-databases",
  fq6: "keys-in-relational-databases",
  fq7: "levels-of-abstraction",
  fq8: "levels-of-abstraction",
  fq9: "sql-commands",
  fq10: "sql-commands",
  fq11: "sql-commands",
  fq12: "database-landscape",
  fq13: "database-landscape",
  fq14: "db-under-the-hood",
  fq15: "db-under-the-hood",

  "qf-select-projection": "your-first-query",
  "qf-comments": "sql-basics-comments-operators",
  "qf-calculation-alias": "sql-basics-comments-operators",
  "qf-arithmetic": "sql-operators",
  "qf-boolean": "sql-operators",
  "qf-where-null": "where",
  "qf-distinct": "order-limit",
  "qf-order-limit": "order-limit",
  "qf-case-first-match": "case-when",
  "qf-logical-order": "logical-order",

  "filtering-final-boolean-parentheses": "boolean-logic",
  "filtering-final-between": "in-between",
  "filtering-final-array": "in-between",
  "filtering-final-not-in-null": "null-pitfalls",
  "filtering-final-like-percent": "like-ilike",
  "filtering-final-ilike-escape": "like-ilike",
  "filtering-final-null-test": "null-pitfalls",
  "filtering-final-not": "boolean-logic",
  "filtering-final-date-range": "writing-efficient-where-predicates",
  "filtering-final-sargability": "writing-efficient-where-predicates",

  "aggregations-final-count-rows": "aggregate-functions",
  "aggregations-final-count-column": "aggregate-functions",
  "aggregations-final-count-distinct": "aggregate-functions",
  "aggregations-final-aggregate-choice": "aggregate-functions",
  "aggregations-final-grain": "group-by",
  "aggregations-final-group-rule": "group-by",
  "aggregations-final-multiple-columns": "group-by",
  "aggregations-final-expression": "group-by",
  "aggregations-final-ordinal": "group-by",
  "aggregations-final-having": "having",

  "strings-final-concat": "concat-substring",
  "strings-final-substring": "concat-substring",
  "strings-final-length": "left-right-length",
  "strings-final-case": "upper-lower",
  "strings-final-trim": "trim-replace",
  "strings-final-replace": "trim-replace",
  "strings-final-position": "position-split-part",
  "strings-final-split-part": "position-split-part",
  "strings-final-regex-digits": "regex",
  "strings-final-regex-anchor": "regex",

  "numeric-final-round": "round-trunc-ceil-floor",
  "numeric-final-floor-negative": "round-trunc-ceil-floor",
  "numeric-final-safe-denominator": "nullif-coalesce",
  "numeric-final-coalesce-order": "nullif-coalesce",
  "numeric-final-direction": "abs-sign-least-greatest",
  "numeric-final-row-comparison": "abs-sign-least-greatest",
  "numeric-final-parity": "mod",
  "numeric-final-root": "power-sqrt-log",
  "numeric-final-log": "power-sqrt-log",
  "numeric-final-random-range": "random-range",

  "datetime-final-zone": "time-zones-precision",
  "datetime-final-now": "intervals-lookbacks",
  "datetime-final-extract": "extraction-formatting",
  "datetime-final-format": "extraction-formatting",
  "datetime-final-trunc": "date-truncation",
  "datetime-final-elapsed": "date-arithmetic",
  "datetime-final-half-open": "date-truncation",
  "datetime-final-sargable": "intervals-lookbacks",
  "datetime-final-isoyear": "calendar-period-analysis",
  "datetime-final-isodow": "calendar-period-analysis",
  "datetime-final-range": "overlapping-ranges",
  "datetime-final-spine": "date-spines-gap-filling",

  "conversions-final-cast-purpose": "cast-to-char",
  "conversions-final-postgres-shorthand": "cast-to-char",
  "conversions-final-to-char": "cast-to-char",
  "conversions-final-format-last": "cast-to-char",
  "conversions-final-convert-dialect": "convert",
  "conversions-final-postgres-convert": "convert",
  "conversions-final-implicit-context": "implicit-coercion",
  "conversions-final-explicit-input": "implicit-coercion",
  "conversions-final-direct-cast-risk": "safe-casts",
  "conversions-final-safe-case": "safe-casts",

  "window:a1": "group-by-vs-window",
  "window:a2": "default-frames-peers",
  "window:a3": "sql-logical-execution-order",
  "window:a4": "over-window-concept",
  "window:a5": "order-by-in-over",
  "window:b1": "default-frames-peers",
  "window:b1x": "default-frames-peers",
  "window:b2": "sql-logical-execution-order",
  "window:b2x": "sql-logical-execution-order",
  "window:c": "partition-by",
  "window:d1a": "group-by-vs-window",
  "window:d1b": "default-frames-peers",
  "window:d2a": "sql-logical-execution-order",
  "window:d2b": "sql-logical-execution-order",

  "ranking:a1": "rank-vs-dense-rank",
  "ranking:a2": "ntile",
  "ranking:a3": "percent-rank-cume-dist",
  "ranking:a4": "rank-vs-dense-rank",
  "ranking:a5": "top-n-per-group",
  "ranking:b1": "rank-vs-dense-rank",
  "ranking:b2": "row-number",
  "ranking:b3": "rank-vs-dense-rank",
  "ranking:c": "top-n-per-group",
  "ranking:d": "top-n-per-group",
};

export const lessonOfQuestion = (questionId: string) => LESSON_OF[questionId];
