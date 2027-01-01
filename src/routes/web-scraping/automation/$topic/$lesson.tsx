import { createFileRoute } from "@tanstack/react-router";
import { TopicLessonPage } from "@/components/web-scraping/TopicLessonPage";
import { AUTOMATION_TOPICS } from "@/lessons/web-scraping/automation-content";
import { AUTOMATION_TOPICS as AUTOMATION_TOPICS_OUTLINE } from "@/lessons/outline/web-scraping/automation-content";

export const Route = createFileRoute("/web-scraping/automation/$topic/$lesson")({
  head: ({ params }) => {
    const topic = AUTOMATION_TOPICS_OUTLINE[params.topic];
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) return { meta: [{ title: "Lesson — Web Scraping" }] };
    const title = `${lesson.title} — ${topic.title}`;
    return {
      meta: [
        { title },
        { name: "description", content: lesson.subtitle },
        { property: "og:title", content: title },
        { property: "og:description", content: lesson.subtitle },
      ],
    };
  },
  component: LessonPage,
});

function LessonPage() {
  const { topic, lesson } = Route.useParams();
  return (
    <TopicLessonPage
      topic={AUTOMATION_TOPICS[topic]}
      lessonSlug={lesson}
      basePath="/web-scraping/automation"
    />
  );
}
