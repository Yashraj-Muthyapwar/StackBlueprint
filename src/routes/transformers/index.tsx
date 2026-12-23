import { createFileRoute } from "@tanstack/react-router";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";
import { TrackIndexLayout } from "@/components/learning-paths/TrackIndexLayout";
import transformersLogo from "@/images/logos/transformers-logo.svg";


export const Route = createFileRoute("/transformers/")({
  head: () => ({
    meta: [
      { title: "Transformers — StackBlueprint" },
      {
        name: "description",
        content:
          "Learn the fundamentals of Large Language Models and build your own AI applications.",
      },
      { property: "og:title", content: "Transformers — StackBlueprint" },
    ],
  }),
  component: TransformersIndex,
});

function TransformersIndex() {
  const category = CATEGORY_BY_SLUG["transformers"]!;

  return (
    <TrackIndexLayout
      title={category.title}
      blurb={category.blurb}
      logoSrc={transformersLogo}
      logoAlt="Transformers logo"
      sections={category.sections}
      patterns={category.patterns}
      basePath="/transformers"
    />
  );
}
