import { blobId, sortedNames, type Files } from "./objects.ts";

/* The text that `git diff` prints, for the small files of the lab. */

type Edit = { op: " " | "-" | "+"; line: string };

const splitLines = (text: string) => text.match(/[^\n]*\n|[^\n]+$/g) ?? [];

function edits(before: string, after: string): Edit[] {
  const a = splitLines(before);
  const b = splitLines(after);
  // common[i][j]: the length of the longest common subsequence of a[i..] and b[j..].
  const common = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
  const out: Edit[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      out.push({ op: " ", line: a[i] });
      i++;
      j++;
    } else if (i < a.length && (j === b.length || common[i + 1][j] >= common[i][j + 1])) {
      out.push({ op: "-", line: a[i++] });
    } else {
      out.push({ op: "+", line: b[j++] });
    }
  }
  return out;
}

export function countChanges(before: string, after: string) {
  const list = edits(before, after);
  return {
    added: list.filter((e) => e.op === "+").length,
    removed: list.filter((e) => e.op === "-").length,
  };
}

const range = (start: number, count: number) =>
  count === 1 ? `${start}` : `${count === 0 ? start - 1 : start},${count}`;

function hunks(before: string, after: string): string[] {
  const list = edits(before, after);
  const changed = list.flatMap((e, i) => (e.op === " " ? [] : [i]));
  const groups: [number, number][] = [];
  for (const i of changed) {
    const last = groups.at(-1);
    if (last && i - last[1] <= 7) last[1] = i;
    else groups.push([i, i]);
  }
  return groups.flatMap(([first, last]) => {
    const from = Math.max(0, first - 3);
    const part = list.slice(from, last + 4);
    const earlier = list.slice(0, from);
    const oldStart = earlier.filter((e) => e.op !== "+").length + 1;
    const newStart = earlier.filter((e) => e.op !== "-").length + 1;
    // Git repeats the nearest earlier line that starts with a letter, such as a function name.
    const heading = earlier.filter((e) => e.op !== "+" && /^[A-Za-z_$]/.test(e.line)).at(-1);
    const oldRange = range(oldStart, part.filter((e) => e.op !== "+").length);
    const newRange = range(newStart, part.filter((e) => e.op !== "-").length);
    return [
      `@@ -${oldRange} +${newRange} @@${heading ? ` ${heading.line.trimEnd()}` : ""}`,
      ...part.flatMap((e) =>
        e.line.endsWith("\n")
          ? [e.op + e.line.slice(0, -1)]
          : [e.op + e.line, "\\ No newline at end of file"],
      ),
    ];
  });
}

/** The differences from one set of files to another, for the named files only. */
export function diffFiles(before: Files, after: Files, names?: string[]): string[] {
  const all = sortedNames({ ...before, ...after }).filter((n) => !names || names.includes(n));
  return all.flatMap((name) => {
    const a = before[name];
    const b = after[name];
    if (a === b) return [];
    const idA = a === undefined ? "0000000" : blobId(a).slice(0, 7);
    const idB = b === undefined ? "0000000" : blobId(b).slice(0, 7);
    const head = [`diff --git a/${name} b/${name}`];
    if (a === undefined) head.push("new file mode 100644");
    if (b === undefined) head.push("deleted file mode 100644");
    head.push(`index ${idA}..${idB}${a !== undefined && b !== undefined ? " 100644" : ""}`);
    const body = hunks(a ?? "", b ?? "");
    if (body.length)
      head.push(
        a === undefined ? "--- /dev/null" : `--- a/${name}`,
        b === undefined ? "+++ /dev/null" : `+++ b/${name}`,
      );
    return [...head, ...body];
  });
}
