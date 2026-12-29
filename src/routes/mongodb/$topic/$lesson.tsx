import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { MONGODB_TOPICS } from "@/lessons/mongodb/nosql-concepts-content";
import { useProgress } from "@/hooks/use-progress";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";

export const Route = createFileRoute("/mongodb/$topic/$lesson")({
  beforeLoad: ({ params }) => {
    if (params.topic === "nosql-concepts" && params.lesson === "the-cap-theorem") {
      throw redirect({
        to: "/mongodb/$topic/$lesson",
        params: { topic: "sharding-and-distributed-architecture", lesson: params.lesson },
        replace: true,
      });
    }
    if (params.topic === "nosql-concepts" && params.lesson === "atlas-and-data-explorer") {
      throw redirect({
        to: "/mongodb/$topic/$lesson",
        params: { topic: "getting-started-atlas", lesson: params.lesson },
        replace: true,
      });
    }
  },
  head: ({ params }) => {
    const content = MONGODB_TOPICS[params.topic]?.lessons.find(
      (item) => item.slug === params.lesson,
    );
    return {
      meta: content ? [{ title: `${content.title} · MongoDB` }] : [],
    };
  },
  component: MongoDbLessonPage,
});

function MongoDbLessonPage() {
  const { topic, lesson } = Route.useParams();
  const { isCompleted, markComplete, markIncomplete } = useProgress();

  const cat = CATEGORY_BY_SLUG["mongodb"];
  const t =
    cat?.patterns.find((p) => p.slug === topic) ||
    cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === topic);
  const idx = t?.lessons?.findIndex((x) => x.slug === lesson) ?? -1;
  const l = idx >= 0 ? t!.lessons![idx] : undefined;

  const content = MONGODB_TOPICS[topic]?.lessons.find((item) => item.slug === lesson);

  if (!t || !l) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Lesson not found.{" "}
        <Link to="/mongodb" className="text-green-600 underline-offset-4 hover:underline">
          Back to MongoDB
        </Link>
      </div>
    );
  }

  return (
    <LessonLayout
      trackTitle="MongoDB"
      trackPath="/mongodb"
      basePath="/mongodb"
      key={`${topic}/${lesson}`}
      topic={t}
      lesson={l}
      isCompleted={isCompleted(l.slug)}
      onToggleComplete={() => (isCompleted(l.slug) ? markIncomplete(l.slug) : markComplete(l.slug))}
      isPlaceholder={!content?.sections.length}
      sections={content?.sections}
    />
  );
}
