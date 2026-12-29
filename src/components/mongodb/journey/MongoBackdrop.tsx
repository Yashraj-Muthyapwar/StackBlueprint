import type { ReactNode } from "react";
import { RegionBackdrop } from "@/components/journey/flat/Scenery";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { MONGODB_JOURNEY } from "./theme";

/** The scenery of the map region that a module belongs to, behind its module and lesson pages. */
export function MongoBackdrop({ topic, children }: { topic: string; children: ReactNode }) {
  const section = CATEGORY_BY_SLUG["mongodb"]?.sections?.findIndex((s) =>
    sectionPatterns(s).some((module) => module.slug === topic),
  );
  const region = MONGODB_JOURNEY.regions[section ?? 0] ?? MONGODB_JOURNEY.regions[0]!;
  return <RegionBackdrop biome={region.biome}>{children}</RegionBackdrop>;
}
