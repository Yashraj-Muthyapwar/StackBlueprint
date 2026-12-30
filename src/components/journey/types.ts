/** Shared types for the gamified roadmap. Nothing here is specific to one track. */

export type BiomeId = "meadow" | "forest" | "canyon" | "summit";

export type LandmarkId =
  | "book"
  | "camp"
  | "workshop"
  | "lookout"
  | "blocks"
  | "windmill"
  | "signpost"
  | "observatory"
  | "serpents"
  | "scales"
  | "triplets"
  | "shards"
  | "airship";

export type LevelStatus = "completed" | "current" | "upcoming" | "locked";

export type JourneyLesson = {
  slug: string;
  title: string;
  path: string;
  completed: boolean;
  /** False when the lesson content has not been published yet. */
  ready: boolean;
};

export type JourneyLevel = {
  slug: string;
  number: number;
  /** Module title without its leading number. */
  title: string;
  blurb: string;
  href: string;
  region: number;
  status: LevelStatus;
  lessons: JourneyLesson[];
  completedCount: number;
  /** Published lessons. The rest are still being written. */
  readyCount: number;
  /** The final quiz that opens the gate to the next level, once it is published. */
  quiz?: JourneyLesson & { lastScore?: number; passed: boolean };
  /** Passed a while ago, so a quick retake would help it stick. */
  refreshDue: boolean;
  objectives: string[];
  landmark: LandmarkId;
};

export type JourneyRegion = {
  title: string;
  blurb?: string;
  /** Place name shown in the world, e.g. "Seedling Shore". */
  place: string;
  biome: BiomeId;
  completed: boolean;
};

/** Everything a track supplies to turn its roadmap into a journey. */
export type JourneyTheme<Place = { place: string; biome: BiomeId }> = {
  /** Key used to remember where the explorer was last seen. */
  id: string;
  regions: Place[];
  modules: Record<string, { landmark?: LandmarkId; objectives: string[] }>;
  destination: { name: string; blurb: string };
  /** Set by a track whose final quizzes do not use the usual slug ending. */
  isFinalQuiz?: (lessonSlug: string) => boolean;
};

/** A theme for a track with its own world, which needs no biomes. */
export type PlainTheme = JourneyTheme<{ place: string; biome?: BiomeId }>;

/** What a track calls the gate that a final quiz opens. */
export type GateWords = { gate: string; finalGate: string };

/** The minimum the 3D world needs to know about a level. */
export type WorldLevel = { status: LevelStatus; region: number; landmark: LandmarkId };
