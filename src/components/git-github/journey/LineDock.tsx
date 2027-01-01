import { ChevronLeft, ChevronRight, LocateFixed, TrainFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { JourneyLevel, JourneyRegion } from "@/components/journey/types";
import { LevelMedal, SURFACE, levelState } from "@/components/journey/ui";

type Props = {
  levels: JourneyLevel[];
  regions: JourneyRegion[];
  destination: string;
  /** Level in view: 0 is the opening, `levels.length + 1` is the terminal. */
  view: number;
  /** View that shows the learner's train. */
  home: number;
  onLevel: (index: number) => void;
  onTravel: (view: number) => void;
  onHover: (index: number | null) => void;
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
/** The track colour of each phase, as on a transit map. */
const TRACK = ["bg-[#f05033]", "bg-[#19b7a0]", "bg-[#3b8fe8]", "bg-[#8c6cf0]"];

/** The line map: one stop per level, from the first depot to the terminal. */
export function LineDock(props: Props) {
  const { levels, regions, destination, view, home, onLevel, onTravel, onHover } = props;
  const end = levels.length + 1;
  const away = view !== Math.round(home);
  const shown = levels[view - 1];
  const find = (
    <Button
      variant={away ? "default" : "ghost"}
      size="icon"
      className="size-9 shrink-0"
      aria-label="Go to my train"
      title="Go to my train"
      onClick={() => onTravel(home)}
    >
      <LocateFixed />
    </Button>
  );

  return (
    <>
      <nav
        aria-label="Line map"
        className={cn(
          SURFACE,
          "absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center rounded-2xl p-1.5 lg:flex",
        )}
      >
        {find}
        <ol className="ml-2 flex items-center">
          {levels.map((level, i) => (
            <li key={level.slug} className="flex items-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "h-1 w-3 xl:w-5",
                    TRACK[level.region % TRACK.length],
                    levels[i - 1]!.status !== "completed" && "opacity-35",
                  )}
                />
              )}
              <button
                type="button"
                data-level={i}
                aria-label={`Level ${level.number}: ${level.title}. ${regions[level.region]!.place}. ${levelState(level)}, ${level.completedCount} of ${level.lessons.length} lessons complete.`}
                aria-current={level.status === "current" ? "step" : undefined}
                title={`${level.number}. ${level.title} (${levelState(level)})`}
                onClick={() => onLevel(i)}
                onPointerEnter={() => onHover(i)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(i)}
                onBlur={() => onHover(null)}
                className={cn(
                  FOCUS,
                  "relative cursor-pointer rounded-full p-0.5",
                  view === i + 1 && "ring-2 ring-foreground/70",
                )}
              >
                <LevelMedal level={level} className="size-8 p-[2.5px] text-xs" />
                {level.refreshDue && (
                  <span className="absolute right-0 top-0 size-2.5 rounded-full border-2 border-card bg-[#ff7a1a]" />
                )}
              </button>
            </li>
          ))}
        </ol>
        <span aria-hidden className={cn("h-1 w-3 opacity-35 xl:w-5", TRACK[3])} />
        <button
          type="button"
          aria-label={`Go to ${destination}`}
          title={destination}
          onClick={() => onTravel(end)}
          className={cn(
            FOCUS,
            "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-foreground hover:bg-accent",
            view === end && "ring-2 ring-foreground/70",
          )}
        >
          <TrainFront className="size-5" />
        </button>
      </nav>

      <nav
        aria-label="Move along the line"
        className={cn(
          SURFACE,
          "absolute inset-x-3 bottom-3 z-20 mx-auto flex max-w-md items-center gap-1 rounded-2xl p-1.5 lg:hidden",
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Go back one level"
          disabled={view === 0}
          onClick={() => onTravel(view - 1)}
        >
          <ChevronLeft />
        </Button>
        <button
          type="button"
          onClick={() => (shown ? onLevel(view - 1) : onTravel(view === 0 ? home : view))}
          className={cn(
            FOCUS,
            "min-w-0 flex-1 cursor-pointer truncate rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-foreground hover:bg-accent",
          )}
        >
          {shown ? `${shown.number}. ${shown.title}` : view === 0 ? "Go to my train" : destination}
        </button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Go forward one level"
          disabled={view === end}
          onClick={() => onTravel(view + 1)}
        >
          <ChevronRight />
        </Button>
        {find}
      </nav>
    </>
  );
}
