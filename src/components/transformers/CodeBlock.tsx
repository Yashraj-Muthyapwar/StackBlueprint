import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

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

/** Library names that start the PyTorch examples (torch.tensor, nn.Linear). */
const MODULES = new Set(["torch", "nn", "F"]);

/** Small line-based highlighter for Python and PyTorch, in the same colours as the AWS HCL blocks. */
export function highlightPython(line: string): ReactNode {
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
    else if (call) cls = "font-medium text-foreground";
    else if (word && KEYWORDS.has(word)) cls = "font-semibold text-violet";
    else if (word && MODULES.has(word)) cls = "text-violet";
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

export function CodeBlock({
  code,
  caption,
  language = "python",
}: {
  code: string;
  caption?: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  const isPlain = language === "text" || language === "math";
  const badge =
    language === "text"
      ? "output"
      : language === "math"
        ? "formula"
        : language === "python"
          ? "pytorch"
          : language;
  return (
    <figure className="w-full max-w-full overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      <div className="flex min-w-0 items-center justify-between border-b border-hairline/60 bg-surface-2/40 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="size-2.5 shrink-0 rounded-full bg-rose-500/80" />
          <div className="size-2.5 shrink-0 rounded-full bg-amber-500/80" />
          <div className="size-2.5 shrink-0 rounded-full bg-emerald-500/80" />
          <span className="ml-2 truncate font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {caption ?? badge}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Copy code"
            onClick={() => {
              navigator.clipboard.writeText(code);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }}
            className="flex items-center gap-1.5 rounded-md border border-hairline/60 bg-surface/50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5" />}
            <span className={copied ? "text-mint" : ""}>{copied ? "Copied" : "Copy"}</span>
          </button>
          <span className="rounded-md border border-hairline/60 bg-surface/50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {badge}
          </span>
        </div>
      </div>
      <pre className="lesson-code overflow-x-auto px-4 py-4 font-mono shadow-inner">
        <code className="block min-w-max">
          {code.split("\n").map((line, i) => (
            <div key={i} className="flex">
              {isPlain ? null : (
                <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-muted-foreground/50">
                  {i + 1}
                </span>
              )}
              <span className="text-foreground/90">{isPlain ? line : highlightPython(line)}</span>
            </div>
          ))}
        </code>
      </pre>
    </figure>
  );
}
