import { createFileRoute } from "@tanstack/react-router";
import { TopicLessonPage } from "@/components/web-scraping/TopicLessonPage";
import { SCALE_TOPICS } from "@/lessons/web-scraping/scale-content";
import { SCALE_TOPICS as SCALE_TOPICS_OUTLINE } from "@/lessons/outline/web-scraping/scale-content";

export const Route = createFileRoute("/web-scraping/scale/$topic/$lesson")({
  head: ({ params }) => {
    const topic = SCALE_TOPICS_OUTLINE[params.topic];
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
      topic={SCALE_TOPICS[topic]}
      lessonSlug={lesson}
      basePath="/web-scraping/scale"
    />
  );
}
