import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  DoorClosed,
  DoorOpen,
  RefreshCcw,
  Target,
} from "lucide-react";
import { ChapterProgressBar } from "@/components/learning-paths/ChapterProgressBar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { levelGuide } from "./guide";
import { isFinalQuiz } from "./rules";
import type { GateWords, JourneyLesson, JourneyLevel, JourneyRegion } from "./types";
import { nextLesson } from "./useJourney";
import { LevelMedal } from "./ui";

type Props = {
  level: JourneyLevel;
  levels: JourneyLevel[];
  region: JourneyRegion;
  trackTitle: string;
  mapPath: string;
  /** One line about a lesson, when it has one. */
  describe: (lessonSlug: string) => string | undefined;
  /** The track's own name for its gates. */
  words?: GateWords;
  /** Finds the final quiz in a track that does not use the usual slug ending. */
  isQuiz?: (lessonSlug: string) => boolean;
  /** The track's own next step and gate text. */
  guide?: ReturnType<typeof levelGuide>;
  /** Shown in place of the final quiz card when a level has no final quiz. */
  gateNote?: ReactNode;
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const CARD = "rounded-2xl border-2 bg-card shadow-sm";
const LINK_CARD = cn(CARD, FOCUS, "group transition-[border-color,box-shadow] hover:shadow-md");

/** Module page for a journey track: what the level teaches, what to do next, and what opens the gate. */
export function LevelPage({
  level,
  levels,
  region,
  trackTitle,
  mapPath,
  describe,
  words,
  isQuiz = isFinalQuiz,
  guide = levelGuide(level, levels.length, words),
  gateNote,
}: Props) {
  const { action, goal, retry, failed, unpublished } = guide;
  const next = nextLesson(level);
  const lessons = level.lessons.filter((l) => !isQuiz(l.slug));
  const finalQuiz = level.lessons.find((l) => isQuiz(l.slug));
  const planned = level.lessons.length - level.readyCount;
  const previous = levels[level.number - 2];
  const following = levels[level.number];
  // A cleared level points onwards, once the next level has something to open.
  const onward = level.status === "completed" && !retry && !next && !!following?.readyCount;
  const target = onward ? following.href : action.to;
  const label = onward
    ? `Go to level ${following.number}`
    : next && !isQuiz(next.slug) && !retry
      ? `${level.completedCount ? "Continue" : "Start"}: ${next.title}`
      : action.label;

  return (
    <div className="px-5 py-8 sm:px-6 lg:px-12 lg:py-12">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground/85"
        >
          <Link to={mapPath} className={cn(FOCUS, "rounded underline-offset-4 hover:underline")}>
            {trackTitle}
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground">Level {level.number}</span>
        </nav>

        <header className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <div className="flex items-center gap-3.5">
              <LevelMedal level={level} className="size-14 text-xl shadow-md shadow-black/10" />
              <p className="leading-snug">
                <span className="block font-semibold text-foreground">
                  Level {level.number} of {levels.length}
                </span>
                <span className="text-sm text-foreground/85">{region.place}</span>
              </p>
            </div>
            <h1 className="mt-5 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground lg:text-[2.75rem]">
              {level.title}
            </h1>
            <p className="mt-3 max-w-xl text-foreground/85 lg:text-lg">{level.blurb}</p>
            {unpublished ? (
              <p className="mt-5 font-medium text-foreground">{goal}</p>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <ChapterProgressBar
                    completedCount={level.completedCount}
                    totalCount={level.readyCount}
                    className="mt-0 pr-0 [&>div]:h-2 [&>div]:w-40 [&>div]:bg-card [&>span]:text-sm [&>span]:text-foreground"
                  />
                  {planned > 0 && (
                    <span className="text-sm text-foreground/85">{planned} more coming soon</span>
                  )}
                </div>
                {target !== level.href && (
                  <Button asChild size="lg" className="mt-6 h-12 max-w-full px-6 text-base">
                    <Link to={target}>
                      {retry && <RefreshCcw />}
                      <span className="truncate">{label}</span>
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
              </>
            )}
          </div>

          {level.objectives.length > 0 && (
            <section className="rounded-2xl bg-card p-5 shadow-sm lg:mt-1">
              <h2 className="font-semibold text-foreground">What you will learn</h2>
              <ul className="mt-3 space-y-2.5">
                {level.objectives.map((objective) => (
                  <li
                    key={objective}
                    className="flex gap-2.5 text-[15px] leading-relaxed text-muted-foreground"
                  >
                    <Target className="mt-1 size-4 shrink-0 text-primary" />
                    {objective}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </header>

        <h2 className="sr-only">Lessons</h2>
        <ol className="mt-10 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson) => (
            <li key={lesson.slug} className="flex">
              <LessonCard
                lesson={lesson}
                description={describe(lesson.slug)}
                nextLabel={
                  lesson.slug === next?.slug
                    ? level.completedCount
                      ? "Up next"
                      : "Start here"
                    : undefined
                }
              />
            </li>
          ))}
        </ol>

        {!finalQuiz && gateNote}
        {finalQuiz && (
          <GateCard
            lesson={finalQuiz}
            goal={goal}
            isNext={finalQuiz.slug === next?.slug}
            open={level.status === "completed"}
            failed={failed}
          />
        )}

        <nav aria-label="Levels" className="mt-10 grid gap-3.5 sm:grid-cols-2">
          {previous ? <LevelLink level={previous} back /> : <span className="hidden sm:block" />}
          {following && <LevelLink level={following} />}
        </nav>
      </div>
    </div>
  );
}

function LessonCard({
  lesson,
  description,
  nextLabel,
}: {
  lesson: JourneyLesson;
  description?: string;
  nextLabel?: string;
}) {
  const title = lesson.title.replace(/^.*:\s*Cheatsheet$/, "Cheatsheet");

  if (!lesson.ready) {
    return (
      <div className="flex w-full flex-col rounded-2xl border-2 border-dashed border-hairline bg-surface-2 p-5">
        <h3 className="text-base font-medium leading-snug text-muted-foreground">{title}</h3>
        <p className="mt-auto pt-4 text-sm text-muted-foreground">Coming soon</p>
      </div>
    );
  }

  return (
    <Link
      to={lesson.path}
      className={cn(
        LINK_CARD,
        "flex w-full flex-col p-5",
        nextLabel ? "border-[#ffb020]" : "border-transparent hover:border-primary",
      )}
    >
      <h3 className="text-[17px] font-semibold leading-snug text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm font-semibold">
        {lesson.completed ? (
          <State className="bg-[#0b7d57] text-white">
            <Check className="size-3.5" strokeWidth={3.2} /> Completed
          </State>
        ) : nextLabel ? (
          <State className="bg-[#ffb020] text-[#3b2500]">{nextLabel}</State>
        ) : (
          <span className="text-primary">Open lesson</span>
        )}
        <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

/** The final quiz: the one lesson that opens the next level, so it gets its own row. */
function GateCard({
  lesson,
  goal,
  isNext,
  open,
  failed,
}: {
  lesson: JourneyLesson;
  goal: string;
  isNext: boolean;
  open: boolean;
  failed: boolean;
}) {
  const Icon = open ? DoorOpen : DoorClosed;
  const body = (
    <>
      <span
        className={cn(
          "grid size-14 shrink-0 place-items-center rounded-2xl",
          open
            ? "bg-[#0b7d57] text-white"
            : lesson.ready
              ? "bg-[#ffb020] text-[#3b2500]"
              : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-7" />
      </span>
      <div className="min-w-0 flex-1 basis-56">
        <h3
          className={cn(
            "text-lg font-bold tracking-tight",
            lesson.ready ? "text-foreground" : "text-muted-foreground",
          )}
        >
          Final quiz
        </h3>
        <span className="mt-0.5 block text-[15px] leading-relaxed text-muted-foreground">
          {lesson.ready ? goal : "Coming soon. You will need to pass it to clear this level."}
        </span>
      </div>
      {lesson.ready && (
        <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary">
          {open ? "Retake quiz" : failed ? "Try again" : "Open quiz"}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      )}
    </>
  );
  const layout = "mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-3 p-5 sm:p-6";

  return lesson.ready ? (
    <Link
      to={lesson.path}
      className={cn(
        LINK_CARD,
        layout,
        isNext ? "border-[#ffb020]" : "border-transparent hover:border-primary",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cn(layout, "rounded-2xl border-2 border-dashed border-hairline bg-surface-2")}>
      {body}
    </div>
  );
}

const State = ({ className, children }: { className: string; children: ReactNode }) => (
  <span
    className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs", className)}
  >
    {children}
  </span>
);

function LevelLink({ level, back }: { level: JourneyLevel; back?: boolean }) {
  const Arrow = back ? ArrowLeft : ArrowRight;
  return (
    <Link
      to={level.href}
      className={cn(
        LINK_CARD,
        "flex items-center gap-3.5 border-transparent p-4 hover:border-primary",
        !back && "flex-row-reverse text-right",
      )}
    >
      <Arrow className="size-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">
          {back ? "Previous level" : "Next level"}
          {level.readyCount === 0 && ", coming soon"}
        </span>
        <span className="block font-semibold leading-snug text-foreground">{level.title}</span>
      </span>
      <LevelMedal level={level} className="size-10 text-base" />
    </Link>
  );
}
