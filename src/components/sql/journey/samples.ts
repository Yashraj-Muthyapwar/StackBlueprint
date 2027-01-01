/**
 * The small tables behind every mission. One shop, a few rows, and the same names everywhere.
 * `scripts/sql/check-missions.mjs` loads exactly these rows into PostgreSQL to check the results.
 */
export type Cell = string | null;
export type SampleTable = {
  /** Column name and PostgreSQL type. */
  columns: readonly (readonly [name: string, type: string])[];
  rows: readonly (readonly Cell[])[];
};

export const SAMPLES = {
  customers: {
    columns: [
      ["id", "integer"],
      ["name", "text"],
      ["city", "text"],
    ],
    rows: [
      ["1", "Ada", "Pune"],
      ["2", "Ben", "Oslo"],
      ["3", "Cleo", null],
      ["4", "Dev", "Pune"],
    ],
  },
  orders: {
    columns: [
      ["id", "integer"],
      ["customer_id", "integer"],
      ["item", "text"],
      ["amount", "integer"],
      ["ordered_on", "date"],
    ],
    rows: [
      ["101", "1", "Helmet", "40", "2026-03-01"],
      ["102", "2", "Lamp", "25", "2026-03-01"],
      ["103", "1", "Wheel", "90", "2026-03-03"],
      ["104", "3", "Bell", "15", "2026-03-03"],
      ["105", "2", "Lock", null, "2026-03-06"],
      ["106", null, "Pump", "25", "2026-03-06"],
    ],
  },
  incoming: {
    columns: [["price", "text"]],
    rows: [["19.90"], ["40"], [null]],
  },
  labels: {
    columns: [["label", "text"]],
    rows: [["  helmet-red"], ["lamp-blue "], [" wheel-black"]],
  },
  parcels: {
    columns: [
      ["item", "text"],
      ["amount", "numeric"],
      ["units", "integer"],
    ],
    rows: [
      ["Helmet", "40", "3"],
      ["Lamp", "25", "4"],
      ["Bell", "15", "0"],
    ],
  },
  uploads: {
    columns: [["qty", "text"]],
    rows: [["12"], ["7"], ["bike-7"]],
  },
  sales: {
    columns: [
      ["city", "text"],
      ["kind", "text"],
      ["amount", "integer"],
    ],
    rows: [
      ["Oslo", "Gear", "25"],
      ["Oslo", "Parts", "15"],
      ["Pune", "Gear", "40"],
      ["Pune", "Parts", "90"],
    ],
  },
} as const satisfies Record<string, SampleTable>;

export type SampleName = keyof typeof SAMPLES;

const literal = (value: Cell, type: string) =>
  value === null ? `NULL::${type}` : `'${value.replaceAll("'", "''")}'::${type}`;

/** The sample rows as common table expressions, so a read-only sandbox can run a mission's query. */
export function withSamples(names: readonly SampleName[], sql: string) {
  const parts = names.map((name) => {
    const { columns, rows } = SAMPLES[name] as SampleTable;
    const values = rows.map(
      (row) => `(${row.map((cell, i) => literal(cell, columns[i]![1])).join(", ")})`,
    );
    return `${name} (${columns.map(([column]) => column).join(", ")}) AS (VALUES ${values.join(", ")})`;
  });
  const own = /^\s*WITH\s+/i.exec(sql);
  return own
    ? `WITH ${parts.join(",\n")},\n${sql.slice(own[0].length)}`
    : `WITH ${parts.join(",\n")}\n${sql}`;
}
