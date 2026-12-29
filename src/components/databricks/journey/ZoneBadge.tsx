import { Cog, Gem, Waves } from "lucide-react";
import { cn } from "@/lib/utils";

const ZONES = [
  { icon: Waves, earned: "bg-[#a55a2a] text-white" },
  { icon: Cog, earned: "bg-[#5d7184] text-white" },
  { icon: Gem, earned: "bg-[#c98a12] text-white" },
];

/** Zone mark. It takes the colour of its metal once every level in the zone is clear. */
export function ZoneBadge({
  zone,
  place,
  earned,
  className,
}: {
  zone: number;
  place: string;
  earned: boolean;
  className?: string;
}) {
  const { icon: Icon, earned: tone } = ZONES[zone % ZONES.length]!;
  return (
    <span
      role="img"
      aria-label={`${place}, ${earned ? "complete" : "not complete yet"}`}
      title={`${place}: ${earned ? "complete" : "not complete yet"}`}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl border",
        earned
          ? cn("border-transparent", tone)
          : "border-hairline bg-surface-2 text-muted-foreground",
        className,
      )}
    >
      <Icon className="size-[55%]" />
    </span>
  );
}
