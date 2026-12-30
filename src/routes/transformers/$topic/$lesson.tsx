import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useProgress } from "@/hooks/use-progress";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { TRANSFORMER_TOPICS } from "@/lessons/transformers/foundations-content";
import { TRANSFORMER_TOPICS as TRANSFORMER_TOPICS_OUTLINE } from "@/lessons/outline/transformers/foundations-content";
import { SectionRenderer } from "@/components/transformers/SectionRenderer";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";

export const Route = createFileRoute("/transformers/$topic/$lesson")({
  head: ({ params }) => {
    const content = TRANSFORMER_TOPICS_OUTLINE[
      params.topic as keyof typeof TRANSFORMER_TOPICS_OUTLINE
    ]?.lessons.find((item) => item.slug === params.lesson);
    return {
      meta: content
        ? [
            { title: `${content.title} · Transformers` },
            { name: "description", content: content.subtitle },
          ]
        : [],
    };
  },
  component: TransformersLessonPage,
});

function TransformersLessonPage() {
  const { topic, lesson } = Route.useParams();
  const { isCompleted, markComplete, markIncomplete } = useProgress();

  const cat = CATEGORY_BY_SLUG["transformers"];
  const t =
    cat?.patterns.find((p) => p.slug === topic) ||
    cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === topic);
  const idx = t?.lessons?.findIndex((x) => x.slug === lesson) ?? -1;
  const l = idx >= 0 ? t!.lessons![idx] : undefined;
  const content = TRANSFORMER_TOPICS[topic as keyof typeof TRANSFORMER_TOPICS]?.lessons.find(
    (item) => item.slug === lesson,
  );

  useEffect(() => {
    if (!l) return;
    const handleQuizPassed = () => markComplete(l.slug);
    window.addEventListener("quiz-passed", handleQuizPassed);
    return () => window.removeEventListener("quiz-passed", handleQuizPassed);
  }, [l, markComplete]);

  if (!t || !l) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Lesson not found.{" "}
        <Link to="/transformers" className="text-violet-500 underline-offset-4 hover:underline">
          Back to Transformers
        </Link>
      </div>
    );
  }

  const hasQuiz =
    content?.sections.some((section) => section.kind === "quiz" || section.kind === "assessment") ??
    false;

  return (
    <LessonLayout
      trackTitle="Transformers"
      trackPath="/transformers"
      basePath="/transformers"
      topic={t}
      lesson={{ ...l, subtitle: content?.subtitle }}
      hasQuiz={hasQuiz}
      isCompleted={isCompleted(l.slug)}
      onToggleComplete={() => (isCompleted(l.slug) ? markIncomplete(l.slug) : markComplete(l.slug))}
      isPlaceholder={!content}
      sections={content?.sections}
      renderSection={(section, onQuizActiveChange, index) => (
        <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} index={index} />
      )}
    />
  );
}
