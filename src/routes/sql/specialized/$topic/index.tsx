import { createFileRoute } from "@tanstack/react-router";
import { SqlModulePage } from "@/components/sql/journey/SqlModulePage";

export const Route = createFileRoute("/sql/specialized/$topic/")({
  component: SpecializedTopicPage,
});

function SpecializedTopicPage() {
  const { topic } = Route.useParams();
  return <SqlModulePage topicSlug={topic} basePath="/sql/specialized" />;
}
