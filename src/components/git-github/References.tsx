import { ExternalLink } from "lucide-react";

/** The official pages behind a lesson. */
export function References({ items }: { items: { title: string; href: string }[] }) {
  return (
    <section className="rounded-xl border border-hairline bg-surface/60 p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        Official references
      </p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.title}>
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="lesson-supporting inline-flex items-center gap-2 text-foreground underline decoration-hairline underline-offset-4 hover:decoration-mint"
            >
              {item.title}
              <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
