import { Castle, ChevronLeft, ChevronRight, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { JourneyLevel, JourneyRegion } from "./types";
import { LevelMedal, RegionCrest, SURFACE, levelState } from "./ui";

type Props = {
  levels: JourneyLevel[];
  regions: JourneyRegion[];
  destination: string;
  /** Level in view: 0 is the opening, `levels.length + 1` is the destination. */
  view: number;
  /** View that shows the explorer. */
  home: number;
  onLevel: (index: number) => void;
  onTravel: (view: number) => void;
  onHover: (index: number | null) => void;
};

/** Level switcher. It lists every level, so the whole journey works from the keyboard. */
export function JourneyDock({
  levels,
  regions,
  destination,
  view,
  home,
  onLevel,
  onTravel,
  onHover,
}: Props) {
  const end = levels.length + 1;
  const away = view !== Math.round(home);
  const shown = levels[view - 1];

  return (
    <nav
      aria-label="Journey levels"
      className={cn(
        SURFACE,
        "pointer-events-auto flex max-w-full items-center gap-1 rounded-2xl p-1.5",
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 xl:hidden"
        aria-label="Travel back"
        disabled={view === 0}
        onClick={() => onTravel(view - 1)}
      >
        <ChevronLeft />
      </Button>
      <button
        type="button"
        onClick={() => (shown ? onLevel(view - 1) : onTravel(view === 0 ? home : view))}
        className="min-w-0 max-w-[13rem] flex-1 cursor-pointer truncate rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:max-w-xs xl:hidden"
      >
        {shown ? `${shown.number}. ${shown.title}` : view === 0 ? "Begin the journey" : destination}
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 xl:hidden"
        aria-label="Travel forward"
        disabled={view === end}
        onClick={() => onTravel(view + 1)}
      >
        <ChevronRight />
      </Button>

      <div className="hidden items-center xl:flex">
        {regions.map((region, r) => (
          <div
            key={region.title}
            className="flex items-center gap-0.5 border-r border-hairline pl-1 pr-1.5 first:pl-0"
          >
            <RegionCrest
              biome={region.biome}
              place={region.place}
              earned={region.completed}
              className="mr-1 size-8"
            />
            {levels.map((level, i) =>
              level.region !== r ? null : (
                <button
                  key={level.slug}
                  type="button"
                  aria-label={`Level ${level.number}: ${level.title}. ${levelState(level)}, ${level.completedCount} of ${level.lessons.length} lessons complete.`}
                  aria-current={level.status === "current" ? "step" : undefined}
                  title={`${level.number}. ${level.title} (${levelState(level)})`}
                  onClick={() => onLevel(i)}
                  onPointerEnter={() => onHover(i)}
                  onPointerLeave={() => onHover(null)}
                  onFocus={() => onHover(i)}
                  onBlur={() => onHover(null)}
                  className={cn(
                    "relative cursor-pointer rounded-full p-0.5 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring",
                    view === i + 1 && "scale-110 ring-2 ring-foreground/70",
                  )}
                >
                  <LevelMedal
                    level={level}
                    className={cn(
                      "size-7 p-[2.5px] text-xs",
                      level.readyCount === 0 && "opacity-55",
                    )}
                  />
                  {level.refreshDue && (
                    <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-card bg-[#ff7a1a]" />
                  )}
                </button>
              ),
            )}
          </div>
        ))}
        <button
          type="button"
          aria-label={`Travel to ${destination}`}
          title={destination}
          onClick={() => onTravel(end)}
          className={cn(
            "ml-1.5 grid size-8 cursor-pointer place-items-center rounded-full text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
            view === end && "ring-2 ring-foreground/70",
          )}
        >
          <Castle className="size-5" />
        </button>
      </div>

      <Button
        variant={away ? "default" : "ghost"}
        size="icon"
        className="ml-0.5 shrink-0"
        aria-label="Go to my explorer"
        title="Go to my explorer"
        onClick={() => onTravel(home)}
      >
        <LocateFixed />
      </Button>
    </nav>
  );
}
