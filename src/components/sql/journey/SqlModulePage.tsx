import { Link } from "@tanstack/react-router";
import { DoorClosed, DoorOpen } from "lucide-react";
import { LevelPage } from "@/components/journey/LevelPage";
import { cn } from "@/lib/utils";
import { DatabaseBackdrop } from "./DatabaseBackdrop";
import { isSqlFinalQuiz } from "./theme";
import { outlineOf, sqlGuide, useSqlJourney } from "./useSqlJourney";

/** Module page for every SQL level. */
export function SqlModulePage({ topicSlug, basePath }: { topicSlug: string; basePath: string }) {
  const { levels, regions } = useSqlJourney();
  const level = levels.find(
    (item) => item.slug === topicSlug && item.href === `${basePath}/${topicSlug}`,
  );

  if (!level) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Topic not found.{" "}
        <Link to="/sql" className="text-primary underline-offset-4 hover:underline">
          Back to SQL Mastery
        </Link>
      </div>
    );
  }

  const guide = sqlGuide(level, levels.length);
  const open = level.status === "completed";
  const Icon = open ? DoorOpen : DoorClosed;
  return (
    <DatabaseBackdrop topic={topicSlug}>
      <LevelPage
        level={level}
        levels={levels}
        region={regions[level.region]!}
        trackTitle="SQL Mastery"
        mapPath="/sql"
        isQuiz={isSqlFinalQuiz}
        guide={guide}
        describe={(slug) => outlineOf(topicSlug, slug)?.subtitle?.replaceAll("`", "")}
        gateNote={
          <section className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border-2 border-transparent bg-card p-5 shadow-sm sm:p-6">
            <span
              className={cn(
                "grid size-14 shrink-0 place-items-center rounded-2xl",
                open ? "bg-[#0b7d57] text-white" : "bg-[#ffb020] text-[#3b2500]",
              )}
            >
              <Icon className="size-7" />
            </span>
            <div className="min-w-0 flex-1 basis-56">
              <h3 className="text-lg font-bold tracking-tight text-foreground">Commit Gate</h3>
              <p className="mt-0.5 text-[15px] leading-relaxed text-muted-foreground">
                {guide.goal}
              </p>
            </div>
          </section>
        }
      />
      {level.references.map((l) => (
        <Link
          key={l.slug}
          to={l.path}
          className="mx-auto mb-8 block max-w-6xl rounded-xl bg-card p-5 text-primary underline"
        >
          {l.title}
        </Link>
      ))}
    </DatabaseBackdrop>
  );
}
