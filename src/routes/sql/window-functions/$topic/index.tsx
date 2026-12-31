import { createFileRoute } from "@tanstack/react-router";
import { SqlModulePage } from "@/components/sql/journey/SqlModulePage";

export const Route = createFileRoute("/sql/window-functions/$topic/")({
  component: WindowFunctionTopicPage,
});

function WindowFunctionTopicPage() {
  const { topic } = Route.useParams();
  return <SqlModulePage topicSlug={topic} basePath="/sql/window-functions" />;
}
