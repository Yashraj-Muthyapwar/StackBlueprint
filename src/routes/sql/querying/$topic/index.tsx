import { createFileRoute } from "@tanstack/react-router";
import { SqlModulePage } from "@/components/sql/journey/SqlModulePage";

export const Route = createFileRoute("/sql/querying/$topic/")({
  component: QueryingTopicPage,
});

function QueryingTopicPage() {
  const { topic } = Route.useParams();
  return <SqlModulePage topicSlug={topic} basePath="/sql/querying" />;
}
