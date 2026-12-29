import type { ReactNode } from "react";

/* Database tag colours and syntax colours, shared by code blocks and animations. */

export const TAGS: Record<string, string> = {
  PostgreSQL: "border-blue-500/40 bg-blue-500/15 text-blue-800 dark:text-blue-300",
  Redis: "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
  MongoDB: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  Cassandra: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300",
  Neo4j: "border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300",
};
export const PLAIN_TAG = "border-sky-500/40 bg-sky-500/15 text-sky-800 dark:text-sky-300";

const KEYWORDS: Record<string, Set<string>> = {
  bash: new Set(["GET", "SET", "DEL"]),
  sql: new Set(["SELECT", "FROM", "JOIN", "ON", "WHERE", "AND", "OR", "ORDER", "BY", "LIMIT"]),
  cypher: new Set(["MATCH", "WHERE", "RETURN", "AND", "OR", "ORDER", "BY", "LIMIT"]),
  javascript: new Set(["const", "let", "true", "false", "null"]),
  json: new Set(["true", "false", "null"]),
};

const COLOR = {
  keyword: "font-semibold text-fuchsia-700 dark:text-fuchsia-300",
  string: "text-emerald-700 dark:text-emerald-300",
  number: "text-orange-700 dark:text-orange-300",
  key: "text-amber-700 dark:text-amber-200",
  func: "text-blue-700 dark:text-sky-300",
  label: "text-violet-700 dark:text-violet-300",
  punct: "text-slate-500 dark:text-slate-400",
  plain: "text-foreground",
};

export function highlight(code: string, language: string): ReactNode[] {
  const tokens = code.match(/"[^"\n]*"|'[^'\n]*'|\s+|[A-Za-z_]\w*|\d+(?:\.\d+)?|./g) ?? [];
  // The nearest token that is not a space, before or after position i.
  const near = (i: number, step: 1 | -1) => {
    let j = i + step;
    while (j >= 0 && j < tokens.length && !tokens[j].trim()) j += step;
    return tokens[j];
  };

  return tokens.map((token, i) => {
    let color = COLOR.plain;
    const isKey = near(i, 1) === ":";
    if (/^["']/.test(token)) color = isKey ? COLOR.key : COLOR.string;
    else if (/^\d/.test(token)) color = COLOR.number;
    else if (KEYWORDS[language]?.has(token)) color = COLOR.keyword;
    else if (/^[A-Za-z_]/.test(token)) {
      if (language === "cypher" && near(i, -1) === ":") color = COLOR.label;
      else if (near(i, 1) === "(") color = COLOR.func;
      else if (isKey) color = COLOR.key;
    } else if (token.trim()) color = COLOR.punct;
    return (
      <span key={i} className={color}>
        {token}
      </span>
    );
  });
}
