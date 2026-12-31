/** A query with the fragments that are at work right now marked in amber. */
export function StepSql({ sql, active }: { sql: string; active: readonly string[] }) {
  const ranges = active
    .map((part) => [sql.indexOf(part), part.length] as const)
    .filter(([from]) => from >= 0)
    .sort(([a], [b]) => a - b);
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const [from, length] of ranges) {
    if (from < end) continue;
    parts.push(sql.slice(end, from), <mark key={from}>{sql.slice(from, from + length)}</mark>);
    end = from + length;
  }
  return (
    <code>
      {parts}
      {sql.slice(end)}
    </code>
  );
}
