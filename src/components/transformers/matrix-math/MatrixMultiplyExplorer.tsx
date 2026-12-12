import { useState } from "react";

const A = [
  [1, 2],
  [3, 4],
];
const B = [
  [5, 6],
  [7, 8],
];
const CELLS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
] as const;

const result = (r: number, c: number) => A[r][0] * B[0][c] + A[r][1] * B[1][c];

function Matrix({
  name,
  values,
  tone,
  isOn,
  onSelect,
}: {
  name: string;
  values: number[][];
  tone: { border: string; on: string; off: string };
  isOn: (r: number, c: number) => boolean;
  onSelect?: (r: number, c: number) => void;
}) {
  return (
    <div className="text-center">
      <p className="mb-1.5 text-sm font-semibold">{name}</p>
      <div className="grid grid-cols-2 gap-1">
        {values.flatMap((row, r) =>
          row.map((v, c) => {
            const cls = `flex size-10 items-center justify-center rounded-lg border-2 font-mono text-base font-semibold transition-colors sm:size-14 sm:text-lg ${tone.border} ${isOn(r, c) ? tone.on : tone.off}`;
            return onSelect ? (
              <button
                key={`${r}${c}`}
                type="button"
                aria-label={`Result row ${r + 1}, column ${c + 1}`}
                onClick={() => onSelect(r, c)}
                className={`${cls} cursor-pointer`}
              >
                {v}
              </button>
            ) : (
              <div key={`${r}${c}`} className={cls}>
                {v}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}

/** Pick an output cell to see which row of A and column of B produce it. */
export function MatrixMultiplyExplorer({ caption }: { caption?: string }) {
  const [[row, col], setCell] = useState<readonly [number, number]>(CELLS[0]);

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      {caption ? (
        <figcaption className="border-b border-hairline bg-surface/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
      <div className="p-3 sm:p-4">
        <p className="text-xs text-muted-foreground">
          Select an output cell to see its calculation.
        </p>
        <div className="mt-3 flex items-end justify-center gap-2 sm:gap-5">
          <Matrix
            name="A"
            values={A}
            tone={{ border: "border-sky-500", on: "bg-sky-500/35", off: "bg-sky-500/5" }}
            isOn={(r) => r === row}
          />
          <span className="pb-9 text-lg font-semibold sm:pb-12">×</span>
          <Matrix
            name="B"
            values={B}
            tone={{ border: "border-violet", on: "bg-violet/35", off: "bg-violet/5" }}
            isOn={(_, c) => c === col}
          />
          <span className="pb-9 text-lg font-semibold sm:pb-12">=</span>
          <Matrix
            name="Result"
            values={[
              [result(0, 0), result(0, 1)],
              [result(1, 0), result(1, 1)],
            ]}
            tone={{ border: "border-mint", on: "bg-mint/35", off: "bg-mint/5" }}
            isOn={(r, c) => r === row && c === col}
            onSelect={(r, c) => setCell([r, c])}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-1.5">
          {CELLS.map(([r, c]) => {
            const on = r === row && c === col;
            return (
              <button
                key={`${r}${c}`}
                type="button"
                aria-pressed={on}
                onClick={() => setCell([r, c])}
                className={`rounded-full border px-2 py-1 text-xs font-medium transition-colors ${on ? "border-foreground bg-foreground text-background" : "border-hairline text-muted-foreground hover:text-foreground"}`}
              >
                Row {r + 1}, Column {c + 1}
              </button>
            );
          })}
        </div>
        <p
          aria-live="polite"
          className="mt-3 rounded-lg bg-surface-2/60 py-3 text-center font-mono text-base font-semibold"
        >
          {A[row][0]} × {B[0][col]} + {A[row][1]} × {B[1][col]} = {result(row, col)}
        </p>
      </div>
    </figure>
  );
}
