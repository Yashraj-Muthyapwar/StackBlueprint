import { Check, Crown, LockKeyhole, Mountain, Snowflake, Sprout, TreePine } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BiomeId, JourneyLevel, LevelStatus } from "./types";

export const CREST: Record<BiomeId, typeof Sprout> = {
  meadow: Sprout,
  forest: TreePine,
  canyon: Mountain,
  summit: Snowflake,
};

export const STATUS_LABEL: Record<LevelStatus, string> = {
  completed: "Completed",
  current: "Current level",
  upcoming: "Upcoming",
  locked: "Locked",
};

const MEDAL: Record<LevelStatus, string> = {
  completed: "bg-[#0e9f6e] text-white",
  current: "bg-[#ffb020] text-[#3b2500]",
  upcoming: "bg-card text-foreground",
  locked: "bg-muted text-muted-foreground",
};

/** Round level badge with a progress ring. Used on the map, in the dock and in the panel. */
export function LevelMedal({ level, className }: { level: JourneyLevel; className?: string }) {
  const share = level.readyCount
    ? Math.min(100, (level.completedCount / level.readyCount) * 100)
    : 0;
  const ring = level.status === "current" ? "#ffb020" : "#0e9f6e";
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full p-[3px]", className)}
      style={{ background: `conic-gradient(${ring} ${share}%, var(--hairline) 0)` }}
    >
      <span
        className={cn(
          "grid size-full place-items-center rounded-full font-bold tabular-nums",
          MEDAL[level.status],
        )}
      >
        {level.status === "completed" ? (
          <Check className="size-[55%]" strokeWidth={3.2} />
        ) : level.status === "locked" ? (
          <LockKeyhole className="size-[48%]" strokeWidth={2.4} />
        ) : (
          level.number
        )}
      </span>
    </span>
  );
}

/** Region achievement: earned when every level in the region is complete. */
export function RegionCrest({
  biome,
  place,
  earned,
  className,
}: {
  biome: BiomeId | "citadel";
  place: string;
  earned: boolean;
  className?: string;
}) {
  const Icon = biome === "citadel" ? Crown : CREST[biome];
  return (
    <span
      role="img"
      aria-label={`${place} crest, ${earned ? "earned" : "not earned yet"}`}
      title={`${place} crest: ${earned ? "earned" : "clear every level here to earn it"}`}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl border transition-colors",
        earned
          ? "border-[#0e9f6e] bg-[#0e9f6e] text-white"
          : "border-hairline bg-surface-2 text-muted-foreground",
        className,
      )}
    >
      <Icon className="size-[55%]" strokeWidth={2} />
    </span>
  );
}

/** What a level is right now, in words. */
export const levelState = (level: JourneyLevel) =>
  level.refreshDue
    ? "Ready for a refresh"
    : level.readyCount === 0 && level.status !== "locked"
      ? "Coming soon"
      : STATUS_LABEL[level.status];

export const SURFACE =
  "border border-hairline bg-card/92 shadow-lg shadow-black/10 backdrop-blur-md";
