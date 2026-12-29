import { MONGODB_CURRICULUM } from "./curriculum";

export const MONGODB_TOPICS = Object.fromEntries(
  MONGODB_CURRICULUM.flatMap(({ modules }) => modules.map((module) => [module.slug, module])),
);
