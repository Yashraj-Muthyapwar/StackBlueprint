import { createFileRoute } from "@tanstack/react-router";
import { SqlModulePage } from "@/components/sql/journey/SqlModulePage";

export const Route = createFileRoute("/sql/foundations/$topic/")({
  component: FoundationTopicPage,
});

function FoundationTopicPage() {
  const { topic } = Route.useParams();
  return <SqlModulePage topicSlug={topic} basePath="/sql/foundations" />;
}
