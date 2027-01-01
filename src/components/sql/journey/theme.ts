import type { GateWords, PlainTheme } from "@/components/journey/types";

/** Final quizzes in this track do not share one ending, so they are listed here by module. */
export const SQL_FINAL_QUIZ: Record<string, string> = {
  "database-fundamentals": "fundamentals-quiz",
  "sql-querying-fundamentals": "querying-fundamentals-quiz",
  filtering: "filtering-predicates-quiz",
  aggregations: "aggregations-quiz",
  joins: "joins-final-quiz",
  subqueries: "subqueries-quiz",
  "string-functions": "string-functions-quiz",
  "numeric-functions": "numeric-functions-quiz",
  "datetime-functions": "datetime-quiz",
  conversions: "conversions-quiz",
  "error-handling": "error-handling-quiz",
  "window-function-foundations": "window-foundations-quiz",
  "ranking-distribution": "ranking-distribution-quiz",
  "aggregate-window-functions": "aggregate-windows-quiz",
};
const QUIZZES = new Set(Object.values(SQL_FINAL_QUIZ));
export const isSqlFinalQuiz = (slug: string) => QUIZZES.has(slug);

/** Regions match the curriculum sections in order; modules are keyed by slug. */
export const SQL_JOURNEY: PlainTheme = {
  id: "sql",
  isFinalQuiz: isSqlFinalQuiz,
  regions: [
    { place: "Harbor Storehouses" },
    { place: "Search Quarter" },
    { place: "Craft Workshops" },
    { place: "Observatory Heights" },
  ],
  destination: {
    name: "Grand Reading Room",
    blurb: "Open the gates to bring your query here. It then runs one complete statement.",
  },
  modules: {
    "database-fundamentals": {
      objectives: [
        "Explain what a database and a DBMS do that plain files cannot",
        "Connect tables with primary and foreign keys",
        "Follow a request through the parser, planner, memory and disk",
      ],
    },
    "data-types": {
      objectives: [
        "Choose exact types for numbers, text, dates and JSON",
        "Store moments in time without losing the time zone",
        "Tell NULL apart from zero and from empty text",
      ],
    },
    "sql-querying-fundamentals": {
      objectives: [
        "Read rows with SELECT, FROM and WHERE",
        "Label, sort and limit a result",
        "Explain the logical order in which clauses run",
      ],
    },
    filtering: {
      objectives: [
        "Combine conditions with AND, OR and NOT",
        "Match sets, ranges and text patterns",
        "Predict what NULL does to a condition",
      ],
    },
    aggregations: {
      objectives: [
        "Summarize rows with COUNT, SUM, AVG, MIN and MAX",
        "Group rows and name the grain of the result",
        "Choose between WHERE and HAVING",
      ],
    },
    joins: {
      objectives: [
        "Combine tables on matching keys",
        "Predict which unmatched rows a join keeps",
        "Find rows with or without a partner",
      ],
    },
    subqueries: {
      objectives: [
        "Use the result of one query inside another",
        "Tell a correlated subquery from an independent one",
        "Stack, overlap and subtract result sets",
      ],
    },
    "string-functions": {
      objectives: [
        "Cut, join and clean text",
        "Find the position of a character and split on it",
        "Match patterns with regular expressions",
      ],
    },
    "numeric-functions": {
      objectives: [
        "Round numbers up, down and to the nearest",
        "Protect a division from zero",
        "Compare values and use remainders",
      ],
    },
    "datetime-functions": {
      objectives: [
        "Convert a moment between time zones",
        "Group dates by day, week and month",
        "Fill the days that have no data",
      ],
    },
    conversions: {
      objectives: [
        "Change the type of a value with CAST",
        "Know when the database converts for you",
        "Handle values that cannot be converted",
      ],
    },
    "error-handling": {
      objectives: [
        "Group changes in one transaction",
        "Undo all of the work, or only part of it",
        "Catch errors in PostgreSQL code",
      ],
    },
    "window-function-foundations": {
      objectives: [
        "Calculate over a set of rows without merging them",
        "Divide and order a window",
        "Explain the default frame and its peers",
      ],
    },
    "ranking-distribution": {
      objectives: [
        "Choose between ROW_NUMBER, RANK and DENSE_RANK",
        "Divide rows into buckets with NTILE",
        "Return the top rows of each group",
      ],
    },
    "aggregate-window-functions": {
      objectives: [
        "Compare each row with its group",
        "Build running totals and rolling averages",
        "Show a row as a share of the total",
      ],
    },
    "multi-dimensional-aggregations": {
      objectives: [
        "Return several levels of totals in one query",
        "Choose between GROUPING SETS, ROLLUP and CUBE",
        "Tell a subtotal row from a missing value",
      ],
    },
  },
};

export const SQL_GATE: GateWords = { gate: "Commit Gate", finalGate: "Commit Gate to the Core" };

/** The yard at each level, and the wagon with the ability a query gains there. */
export const MACHINES: Record<
  string,
  { name: string; ability: string; /** What the query can say from now on. */ says: string }
> = {
  "database-fundamentals": { name: "Storage Depot", ability: "Storage wagon", says: "FROM" },
  "data-types": { name: "Casting Yard", ability: "Typed wagon", says: "typed values" },
  "sql-querying-fundamentals": {
    name: "Clause Line",
    ability: "Sorted wagon",
    says: "ORDER BY, LIMIT",
  },
  filtering: { name: "Signal Gates", ability: "Signal wagon", says: "WHERE" },
  aggregations: { name: "Sorting Yard", ability: "Group wagon", says: "GROUP BY, HAVING" },
  joins: { name: "Bridge Yard", ability: "Link wagon", says: "JOIN" },
  subqueries: { name: "Tunnel Office", ability: "Inner wagon", says: "( SELECT ... )" },
  "string-functions": { name: "Letter Works", ability: "Letter wagon", says: "TRIM, SPLIT_PART" },
  "numeric-functions": { name: "Weigh House", ability: "Scale wagon", says: "ROUND, NULLIF" },
  "datetime-functions": { name: "Clock Station", ability: "Clock wagon", says: "DATE_TRUNC" },
  conversions: { name: "Type Foundry", ability: "Casting wagon", says: "CAST" },
  "error-handling": { name: "Goods Shed", ability: "Commit wagon", says: "COMMIT" },
  "window-function-foundations": {
    name: "Sliding Frame",
    ability: "Frame wagon",
    says: "OVER ( ... )",
  },
  "ranking-distribution": { name: "Ranking Platforms", ability: "Podium wagon", says: "RANK" },
  "aggregate-window-functions": {
    name: "Water Towers",
    ability: "Meter wagon",
    says: "SUM OVER",
  },
  "multi-dimensional-aggregations": {
    name: "Container Yard",
    ability: "Cube wagon",
    says: "ROLLUP",
  },
};
export const machineFor = (slug: string) => MACHINES[slug]!;

/** The state colours of the game. Amber is being read, green is matched, red is rejected. */
export const STATE = {
  read: "#ffb020",
  match: "#12b886",
  reject: "#f0476b",
  idle: "#3b8cff",
} as const;
