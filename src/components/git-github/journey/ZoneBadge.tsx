import { Building2, GitBranch, Leaf, RadioTower, TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";

const ZONES = [
  { icon: Leaf, earned: "bg-[#c8401f] text-white" },
  { icon: GitBranch, earned: "bg-[#0f7c6d] text-white" },
  { icon: Building2, earned: "bg-[#2468b4] text-white" },
  { icon: RadioTower, earned: "bg-[#6a49cf] text-white" },
  { icon: TrainFront, earned: "bg-[#0b7d57] text-white" },
];

/** Mark of a phase, or of the terminal. It takes its colour once every level there is clear. */
export function ZoneBadge({
  zone,
  place,
  earned,
}: {
  zone: number;
  place: string;
  earned: boolean;
}) {
  const { icon: Icon, earned: tone } = ZONES[zone % ZONES.length]!;
  const state = earned ? "complete" : "not complete yet";
  return (
    <span
      role="img"
      aria-label={`${place}, ${state}`}
      title={`${place}: ${state}`}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl border",
        earned
          ? cn("border-transparent", tone)
          : "border-hairline bg-surface-2 text-muted-foreground",
      )}
    >
      <Icon className="size-[55%]" />
    </span>
  );
}
