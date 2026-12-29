import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Play,
  RefreshCcw,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import { ChapterProgressBar } from "@/components/learning-paths/ChapterProgressBar";
import { TrackChip } from "@/components/learning-paths/TrackChip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { levelGuide } from "@/components/journey/guide";
import { isFinalQuiz } from "@/components/journey/rules";
import type { JourneyLevel, JourneyRegion } from "@/components/journey/types";
import { LevelMedal, SURFACE, levelState } from "@/components/journey/ui";
import { DATABRICKS_GATE, machineFor } from "./theme";
import { continueLabel } from "./useDatabricksJourney";

type Props = {
  level: JourneyLevel;
  region: JourneyRegion;
  levelCount: number;
  /** Tucked away while the machine's animation plays on a small screen. */
  hidden: boolean;
  onPlay: () => void;
  onStep: (direction: 1 | -1) => void;
  onClose: () => void;
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Details for one machine: a side card on wide screens, a bottom sheet on phones. */
export function MachinePanel(props: Props) {
  const { level, region, levelCount, hidden, onPlay, onStep, onClose } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    body.current?.scrollTo({ top: 0 });
  }, [level.slug]);

  const machine = machineFor(level.slug);
  const { action, goal, retry, unpublished } = levelGuide(level, levelCount, DATABRICKS_GATE);
  const label = level.refreshDue ? action.label : (continueLabel(level) ?? action.label);

  return (
    <section
      role="dialog"
      aria-labelledby="machine-title"
      className={cn(
        SURFACE,
        "absolute z-30 flex flex-col overflow-hidden bg-card/97 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300",
        "inset-x-2 bottom-2 max-h-[60%] rounded-2xl motion-safe:slide-in-from-bottom-8",
        "lg:inset-x-auto lg:bottom-5 lg:right-5 lg:top-5 lg:max-h-none lg:w-[380px] lg:motion-safe:slide-in-from-right-8 lg:motion-safe:slide-in-from-bottom-0",
        hidden && "max-lg:hidden",
      )}
    >
      <header className="flex items-center gap-3 border-b border-hairline px-4 py-3 lg:px-5">
        <LevelMedal level={level} className="size-10 text-base" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{machine.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            Level {level.number}, {region.place}
          </p>
        </div>
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous level"
            disabled={level.number === 1}
            onClick={() => onStep(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next level"
            disabled={level.number === levelCount}
            onClick={() => onStep(1)}
          >
            <ChevronRight />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Close level details" onClick={onClose}>
            <X />
          </Button>
        </div>
      </header>

      <div
        ref={body}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-5"
      >
        <TrackChip variant={level.status === "current" ? "default" : "muted"}>
          {levelState(level)}
        </TrackChip>
        <h2
          id="machine-title"
          ref={heading}
          tabIndex={-1}
          className="mt-3 text-balance text-xl font-bold leading-snug tracking-tight text-foreground outline-none"
        >
          {level.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{level.blurb}</p>
        <Button variant="outline" size="sm" className="mt-3.5" onClick={onPlay}>
          <Play /> See how it works
        </Button>
        <ChapterProgressBar
          completedCount={level.completedCount}
          totalCount={level.readyCount}
          className="mt-4 pr-0"
        />
        <p className="mt-4 rounded-lg bg-surface-2 px-3.5 py-3 text-sm leading-relaxed text-foreground">
          {goal}
        </p>

        <h3 className="mt-6 text-sm font-semibold text-foreground">What you will learn</h3>
        <ul className="mt-2.5 space-y-2">
          {level.objectives.map((objective) => (
            <li
              key={objective}
              className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
            >
              <Target className="mt-[3px] size-4 shrink-0 text-primary" />
              {objective}
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-sm font-semibold text-foreground">Lessons</h3>
        <ol className="-mx-2 mt-1.5">
          {level.lessons.map((lesson) => {
            const Icon = lesson.completed ? Check : isFinalQuiz(lesson.slug) ? ShieldCheck : Circle;
            return (
              <li key={lesson.slug}>
                <Link
                  to={lesson.path}
                  className={cn(
                    FOCUS,
                    "flex gap-2.5 rounded-md px-2 py-1.5 text-sm leading-snug transition-colors hover:bg-accent",
                    lesson.ready ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      lesson.completed ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                  <span className="min-w-0 flex-1">{lesson.title}</span>
                  {!lesson.ready && <span className="shrink-0 text-xs">Coming soon</span>}
                  {lesson.completed && <span className="sr-only">Completed</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      <footer className="border-t border-hairline px-4 py-3 lg:px-5 lg:py-4">
        <Button asChild size="lg" variant={unpublished ? "outline" : "default"} className="w-full">
          <Link to={action.to}>
            {retry && <RefreshCcw />}
            <span className="truncate">{label}</span> <ArrowRight />
          </Link>
        </Button>
        {action.to !== level.href && (
          <Link
            to={level.href}
            className={cn(
              FOCUS,
              "mt-2 block rounded-md py-1 text-center text-sm font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            See the module page
          </Link>
        )}
      </footer>
    </section>
  );
}
