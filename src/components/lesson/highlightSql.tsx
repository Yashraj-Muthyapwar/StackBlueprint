export function highlightSql(line: string, extraKeywords?: ReadonlySet<string>) {
  const KEYWORDS = new Set([
    "SELECT",
    "FROM",
    "WHERE",
    "AND",
    "OR",
    "NOT",
    "NULL",
    "IS",
    "IN",
    "BETWEEN",
    "LIKE",
    "ILIKE",
    "GROUP",
    "BY",
    "HAVING",
    "ORDER",
    "LIMIT",
    "OFFSET",
    "AS",
    "ON",
    "JOIN",
    "INNER",
    "NATURAL",
    "LEFT",
    "RIGHT",
    "FULL",
    "OUTER",
    "CROSS",
    "UNION",
    "ALL",
    "DISTINCT",
    "INSERT",
    "INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE",
    "CREATE",
    "TABLE",
    "ALTER",
    "ADD",
    "DROP",
    "COLUMN",
    "CONSTRAINT",
    "PRIMARY",
    "KEY",
    "FOREIGN",
    "REFERENCES",
    "UNIQUE",
    "CHECK",
    "DEFAULT",
    "INDEX",
    "USING",
    "GIN",
    "BTREE",
    "WITH",
    "RECURSIVE",
    "CASE",
    "WHEN",
    "THEN",
    "ELSE",
    "END",
    "BEGIN",
    "COMMIT",
    "ROLLBACK",
    "SAVEPOINT",
    "TRUNCATE",
    "RENAME",
    "MERGE",
    "MATCHED",
    "GRANT",
    "REVOKE",
    "TO",
    "INTERVAL",
    "EXTRACT",
    "AT",
    "TIME",
    "ZONE",
    "CASCADE",
    "RESTRICT",
    "NULLS",
    "FIRST",
    "LAST",
    "DESC",
    "ASC",
    "COALESCE",
    "NULLIF",
    "ROUND",
    "TRUNC",
    "CEIL",
    "FLOOR",
    "ABS",
    "SIGN",
    "LEAST",
    "GREATEST",
    "MOD",
    "POWER",
    "SQRT",
    "EXP",
    "LOG",
    "RANDOM",
    "RAND",
    "CAST",
    "TO_CHAR",
    "CONVERT",
    "CONCAT",
    "CONCAT_WS",
    "SUBSTRING",
    "LEFT",
    "RIGHT",
    "LENGTH",
    "CHAR_LENGTH",
    "UPPER",
    "LOWER",
    "INITCAP",
    "TRIM",
    "LTRIM",
    "RTRIM",
    "BTRIM",
    "REPLACE",
    "POSITION",
    "SPLIT_PART",
    "REGEXP_LIKE",
    "REGEXP_SUBSTR",
    "REGEXP_MATCH",
    "REGEXP_REPLACE",
    "EXISTS",
    "ARRAY",
    "RETURNING",
    "IF",
    "TRUE",
    "FALSE",
    "BIGSERIAL",
    "SERIAL",
    "BIGINT",
    "INT",
    "INTEGER",
    "SMALLINT",
    "TEXT",
    "VARCHAR",
    "CHAR",
    "NUMERIC",
    "REAL",
    "DOUBLE",
    "PRECISION",
    "TIMESTAMP",
    "TIMESTAMPTZ",
    "DATE",
    "JSON",
    "JSONB",
    "BOOLEAN",
    "SCHEMA",
    "PRIVILEGES",
    "PUBLIC",
    "ROLE",
    "OVER",
    "PARTITION",
    "WINDOW",
    "ROWS",
    "RANGE",
    "GROUPS",
    "UNBOUNDED",
    "PRECEDING",
    "FOLLOWING",
    "CURRENT",
    "ROW",
    "SUM",
    "COUNT",
    "AVG",
    "MIN",
    "MAX",
    "ROW_NUMBER",
    "RANK",
    "DENSE_RANK",
    "LAG",
    "LEAD",
  ]);
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === "-" && line[i + 1] === "-") {
      nodes.push(
        <span key={key++} className="text-muted-foreground/70">
          {line.slice(i)}
        </span>,
      );
      break;
    }
    if (ch === "'") {
      const end = line.indexOf("'", i + 1);
      const stop = end === -1 ? line.length : end + 1;
      nodes.push(
        <span key={key++} className="text-amber">
          {line.slice(i, stop)}
        </span>,
      );
      i = stop;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const upper = word.toUpperCase();
      if (KEYWORDS.has(upper) || extraKeywords?.has(upper)) {
        nodes.push(
          <span key={key++} className="text-mint">
            {word}
          </span>,
        );
      } else {
        nodes.push(<span key={key++}>{word}</span>);
      }
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      nodes.push(
        <span key={key++} className="text-violet">
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }
    nodes.push(<span key={key++}>{ch}</span>);
    i++;
  }
  return nodes;
}
