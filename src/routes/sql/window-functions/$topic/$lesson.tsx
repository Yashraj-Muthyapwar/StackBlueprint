import { createFileRoute } from "@tanstack/react-router";
import { WINDOW_FUNCTION_TOPICS } from "@/lessons/sql/window-functions-content";
import { WINDOW_FUNCTION_TOPICS as WINDOW_FUNCTION_TOPICS_OUTLINE } from "@/lessons/outline/sql/window-functions-content";
import { SqlLessonPage } from "@/components/sql/journey/SqlLessonPage";

export const Route = createFileRoute("/sql/window-functions/$topic/$lesson")({
  head: ({ params }) => {
    const t = WINDOW_FUNCTION_TOPICS_OUTLINE[params.topic];
    const l = t?.lessons.find((x) => x.slug === params.lesson);
    if (!t || !l) return { meta: [{ title: "Lesson — SQL Mastery" }] };
    return {
      meta: [
        { title: `${l.title} — ${t.title}` },
        { name: "description", content: l.subtitle },
        { property: "og:title", content: `${l.title} — ${t.title}` },
        { property: "og:description", content: l.subtitle },
      ],
    };
  },
  component: LessonPage,
});

function LessonPage() {
  const { topic, lesson } = Route.useParams();
  return (
    <SqlLessonPage
      topics={WINDOW_FUNCTION_TOPICS}
      topicSlug={topic}
      lessonSlug={lesson}
      basePath="/sql/window-functions"
    />
  );
}
