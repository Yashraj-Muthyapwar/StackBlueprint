import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

// Building blocks shared by the cheatsheets of every track (SQL, Transformers, ...).

type Tone = "violet" | "amber" | "mint" | "rose";

const TONE: Record<Tone, string> = {
  violet: "border-violet/40 bg-violet/10 text-violet",
  amber: "border-amber/40 bg-amber/10 text-amber",
  mint: "border-mint/40 bg-mint/10 text-mint",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-400",
};

export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-4 break-inside-avoid rounded-xl border border-hairline bg-surface/60 p-4 shadow-sm">
      <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-mint">
        {title}
      </h3>
      {children}
    </section>
  );
}

export const ROW =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-x-3 gap-y-1 border-t border-hairline/60 py-2 first:border-t-0 first:pt-0 last:pb-0";
export const TEXT = "text-[13px] leading-snug text-foreground/90";
export const MONO = "font-mono text-[12px] leading-snug text-foreground";

export function Snippet({
  title,
  code,
  highlight = (line: string) => line,
}: {
  title: string;
  code: string;
  /** Colours one line of code. Defaults to plain text. */
  highlight?: (line: string) => ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    let done = false;
    try {
      await navigator.clipboard.writeText(code);
      done = true;
    } catch {
      // Some browsers block the clipboard API. Use the older copy command instead.
      const area = document.createElement("textarea");
      area.value = code;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        done = document.execCommand("copy");
      } catch {
        done = false;
      }
      document.body.removeChild(area);
    }
    if (done) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-foreground/90">{title}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground transition-colors hover:border-mint/40 hover:text-foreground"
          aria-label={`Copy ${title}`}
        >
          {copied ? <Check className="size-3 text-mint" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg border border-hairline bg-surface-2/50 px-3 py-2 font-mono text-[12px] leading-relaxed text-foreground/90">
        <code>
          {code.split("\n").map((line, i) => (
            <div key={i}>{highlight(line)}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}
