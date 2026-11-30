import { createFileRoute } from "@tanstack/react-router";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { ChapterIndexLayout } from "@/components/learning-paths/ChapterIndexLayout";

export const Route = createFileRoute("/transformers/$topic/")({
  component: TransformersTopicPage,
});

function TransformersTopicPage() {
  const { topic } = Route.useParams();
  const cat = CATEGORY_BY_SLUG["transformers"];
  const t =
    cat?.patterns.find((p) => p.slug === topic) ||
    cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === topic);

  return (
    <ChapterIndexLayout trackTitle="Transformers" trackPath="/transformers" topic={t as any} />
  );
}
