import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Activity } from "lucide-react";
import { ChapterProgressBar } from "./ChapterProgressBar";

export interface ChapterIndexLayoutProps {
  trackTitle: string;
  trackPath: string;
  completedCount?: number;
  getLessonStatus?: (slug: string) => string;
  topic: {
    slug: string;
    title: string;
    blurb?: string;
    lessons?: any[];
  };
}

export function ChapterIndexLayout({
  trackTitle,
  trackPath,
  topic,
  completedCount,
  getLessonStatus,
}: ChapterIndexLayoutProps) {
  if (!topic) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Topic not found.{" "}
        <Link to={trackPath} className="text-mint underline-offset-4 hover:underline">
          Back to {trackTitle}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 py-10 lg:px-12 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
        >
          <Link to={trackPath} className="hover:text-foreground">
            {trackTitle}
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-foreground">{topic.title}</span>
        </nav>

        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-md bg-mint/15 text-mint ring-1 ring-mint/30">
            <Activity className="size-6" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Chapter
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight lg:text-4xl">
              {topic.title}
            </h1>
          </div>
        </div>
        {topic.blurb && (
          <p className="mt-4 max-w-2xl text-balance text-muted-foreground lg:text-lg">
            {topic.blurb}
          </p>
        )}
        {completedCount !== undefined && (
          <ChapterProgressBar
            completedCount={completedCount}
            totalCount={topic.lessons?.length ?? 0}
          />
        )}

        <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {topic.lessons?.map((les: any, i: number) => (
            <Link
              key={les.slug}
              to={les.path as any}
              params={les.path ? undefined : ({ topic: topic.slug, lesson: les.slug } as any)}
              className="group relative overflow-hidden rounded-2xl border border-hairline/60 bg-surface/40 p-5 transition-colors hover:border-mint/40 hover:bg-surface/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(topic.lessons!.length).padStart(2, "0")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-mint/40 bg-mint/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mint">
                  {getLessonStatus?.(les.slug) ?? "Read"}
                </span>
              </div>
              <h2 className="mt-4 text-base font-medium">{les.title}</h2>
              {les.subtitle && (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{les.subtitle}</p>
              )}
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm text-mint">
                Open lesson
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
