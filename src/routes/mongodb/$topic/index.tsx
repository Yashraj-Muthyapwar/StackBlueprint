import { createFileRoute } from "@tanstack/react-router";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { ChapterIndexLayout } from "@/components/learning-paths/ChapterIndexLayout";
import { useProgress } from "@/hooks/use-progress";
import { MONGODB_TOPICS } from "@/lessons/mongodb/nosql-concepts-content";

export const Route = createFileRoute("/mongodb/$topic/")({
  component: MongoDbTopicPage,
});

function MongoDbTopicPage() {
  const { topic } = Route.useParams();
  const { isCompleted } = useProgress();
  const cat = CATEGORY_BY_SLUG["mongodb"];
  const t =
    cat?.patterns.find((p) => p.slug === topic) ||
    cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === topic);
  const content = MONGODB_TOPICS[topic];

  return (
    <ChapterIndexLayout
      trackTitle="MongoDB"
      trackPath="/mongodb"
      topic={t!}
      completedCount={t?.lessons?.filter((lesson) => isCompleted(lesson.slug)).length ?? 0}
      getLessonStatus={(slug) =>
        content?.lessons.find((lesson) => lesson.slug === slug)?.sections.length
          ? "Read"
          : "Coming Soon"
      }
    />
  );
}
