import { createFileRoute } from "@tanstack/react-router";
import { MainLine } from "@/components/git-github/journey/MainLine";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";

const category = CATEGORY_BY_SLUG["git-github"]!;

export const Route = createFileRoute("/git-github/")({
  head: () => ({
    meta: [
      { title: "Git & GitHub | StackBlueprint" },
      { name: "description", content: category.blurb },
      { property: "og:title", content: "Git & GitHub | StackBlueprint" },
      { property: "og:description", content: category.blurb },
    ],
  }),
  component: () => <MainLine category={category} />,
});
