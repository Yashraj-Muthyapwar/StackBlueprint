import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

import { highlight, PLAIN_TAG, TAGS } from "./highlight";

/* Code snippet with a coloured name tag, syntax colours and a copy button. */

export function CodeBlock({
  code,
  caption = "Code",
  language = "",
}: {
  code: string;
  caption?: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  // A caption such as "Redis: Retrieve a user session" splits into a tag and a title.
  const [tag, ...rest] = caption.split(": ");
  const title = rest.join(": ");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-hairline bg-surface-2/60 px-4 py-2">
        <span
          className={`rounded-md border px-2.5 py-1 text-sm font-semibold ${TAGS[tag] ?? PLAIN_TAG}`}
        >
          {tag}
        </span>
        <span className="text-sm font-medium text-foreground">{title}</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="ml-auto"
          aria-label="Copy code"
          onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true))}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </figcaption>
      <pre className="lesson-code overflow-x-auto px-4 py-4 font-mono">
        <code>{highlight(code, language)}</code>
      </pre>
    </figure>
  );
}
