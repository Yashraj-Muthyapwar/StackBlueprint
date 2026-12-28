import type { ReactNode } from "react";

const KEYWORDS = new Set([
  "import",
  "from",
  "as",
  "def",
  "class",
  "return",
  "for",
  "in",
  "if",
  "elif",
  "else",
  "with",
  "not",
  "and",
  "or",
  "lambda",
  "True",
  "False",
  "None",
]);

type Options = {
  /** Colour for method and function names. */
  callClass?: string;
  /** Library names to colour, such as torch or nn. */
  modules?: ReadonlySet<string>;
};

/** Shared line-based highlighter for Python lesson code. */
export function highlightPython(
  line: string,
  { callClass = "font-semibold text-pink-700 dark:text-pink-400", modules }: Options = {},
): ReactNode {
  if (!line) return " ";
  const nodes: ReactNode[] = [];
  const re =
    /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*=(?!=))|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)/g;
  let last = 0;
  let k = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const [text, comment, str, num, kwarg, call, word] = m;
    let cls = "";
    if (comment) cls = "italic text-muted-foreground/70";
    else if (str) cls = "text-mint";
    else if (num) cls = "text-amber";
    else if (kwarg) cls = "text-sky-500 dark:text-sky-400";
    else if (call)
      cls =
        KEYWORDS.has(call) && line[m.index - 1] !== "." ? "font-semibold text-violet" : callClass;
    else if (word && KEYWORDS.has(word)) cls = "font-semibold text-violet";
    else if (word && modules?.has(word)) cls = "text-violet";
    nodes.push(
      cls ? (
        <span key={k++} className={cls}>
          {text}
        </span>
      ) : (
        text
      ),
    );
    last = m.index + text.length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return nodes;
}
