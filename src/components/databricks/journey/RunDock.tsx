import { ChevronLeft, ChevronRight, Gem, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { JourneyLevel, JourneyRegion } from "@/components/journey/types";
import { LevelMedal, SURFACE, levelState } from "@/components/journey/ui";

type Props = {
  levels: JourneyLevel[];
  regions: JourneyRegion[];
  destination: string;
  /** Level in view: 0 is the opening, `levels.length + 1` is the core. */
  view: number;
  /** View that shows the learner's data. */
  home: number;
  onLevel: (index: number) => void;
  onTravel: (view: number) => void;
  onHover: (index: number | null) => void;
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** The lift: one stop per level from the lake to the core. On small screens it is a short bar. */
export function RunDock(props: Props) {
  const { levels, regions, destination, view, home, onLevel, onTravel, onHover } = props;
  const end = levels.length + 1;
  const away = view !== Math.round(home);
  const shown = levels[view - 1];
  const find = (
    <Button
      variant={away ? "default" : "ghost"}
      size="icon"
      className="size-9 shrink-0"
      aria-label="Go to my data"
      title="Go to my data"
      onClick={() => onTravel(home)}
    >
      <LocateFixed />
    </Button>
  );

  return (
    <>
      <nav
        aria-label="Refinery levels"
        className={cn(
          SURFACE,
          "absolute left-4 top-1/2 z-20 hidden max-h-[calc(100%-9rem)] -translate-y-1/2 flex-col items-center gap-0.5 overflow-y-auto rounded-2xl p-1.5 lg:flex",
        )}
      >
        {find}
        <button
          type="button"
          aria-label={`Go to the ${destination}`}
          title={destination}
          onClick={() => onTravel(end)}
          className={cn(
            FOCUS,
            "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-foreground hover:bg-accent",
            view === end && "ring-2 ring-foreground/70",
          )}
        >
          <Gem className="size-5" />
        </button>
        {regions
          .map((region, r) => ({ region, r }))
          .reverse()
          .map(({ region, r }) => (
            <div
              key={region.title}
              className="flex shrink-0 flex-col items-center gap-0.5 border-t border-hairline py-1"
            >
              {levels
                .map((level, i) => ({ level, i }))
                .filter(({ level }) => level.region === r)
                .reverse()
                .map(({ level, i }) => (
                  <button
                    key={level.slug}
                    type="button"
                    data-level={i}
                    aria-label={`Level ${level.number}: ${level.title}. ${levelState(level)}, ${level.completedCount} of ${level.lessons.length} lessons complete.`}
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
                    <LevelMedal
                      level={level}
                      className={cn("size-8 p-[2.5px] text-xs", !level.readyCount && "opacity-60")}
                    />
                    {level.refreshDue && (
                      <span className="absolute right-0 top-0 size-2.5 rounded-full border-2 border-card bg-[#ff7a1a]" />
                    )}
                  </button>
                ))}
            </div>
          ))}
      </nav>

      <nav
        aria-label="Move through the refinery"
        className={cn(
          SURFACE,
          "absolute inset-x-3 bottom-3 z-20 mx-auto flex max-w-md items-center gap-1 rounded-2xl p-1.5 lg:hidden",
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Go down one level"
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
          {shown ? `${shown.number}. ${shown.title}` : view === 0 ? "Go to my data" : destination}
        </button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Go up one level"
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
