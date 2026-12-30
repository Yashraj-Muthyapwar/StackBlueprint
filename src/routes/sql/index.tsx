import { createFileRoute } from "@tanstack/react-router";
import { GreatArchive } from "@/components/sql/journey/archive/GreatArchive";
import { SQL_CATEGORY } from "@/components/sql/journey/useSqlJourney";

export const Route = createFileRoute("/sql/")({
  head: () => ({
    meta: [
      { title: "SQL Mastery | StackBlueprint" },
      { name: "description", content: SQL_CATEGORY.blurb },
      { property: "og:title", content: "SQL Mastery | StackBlueprint" },
      { property: "og:description", content: SQL_CATEGORY.blurb },
    ],
  }),
  component: SqlIndex,
});

function SqlIndex() {
  return <GreatArchive />;
}
