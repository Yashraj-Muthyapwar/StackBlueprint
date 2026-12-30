import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { useProgress } from "@/hooks/use-progress";
import type { WebScrapingFoundationTopicMeta } from "@/lessons/web-scraping/foundations-content";
import { SectionRenderer } from "./SectionRenderer";

type Props = { topic?: WebScrapingFoundationTopicMeta; lessonSlug: string; basePath: string };

/** The lesson page of the web scraping sections. */
export function TopicLessonPage({ topic, lessonSlug, basePath }: Props) {
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const lesson = topic?.lessons.find((item) => item.slug === lessonSlug);
  const slug = lesson?.slug;

  useEffect(() => {
    if (!slug) return;
    const handleQuizPassed = () => markComplete(slug);
    window.addEventListener("quiz-passed", handleQuizPassed);
    return () => window.removeEventListener("quiz-passed", handleQuizPassed);
  }, [slug, markComplete]);

  if (!topic || !lesson) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Lesson not found.{" "}
        <Link to="/web-scraping" className="text-mint underline-offset-4 hover:underline">
          Back to Web Scraping
        </Link>
      </div>
    );
  }

  const completed = isCompleted(lesson.slug);
  return (
    <LessonLayout
      trackTitle="Web Scraping"
      trackPath="/web-scraping"
      basePath={basePath}
      topic={topic}
      lesson={lesson}
      sections={lesson.sections}
      hasQuiz={lesson.sections.some((section) => section.kind === "quiz")}
      isCompleted={completed}
      onToggleComplete={() => (completed ? markIncomplete(lesson.slug) : markComplete(lesson.slug))}
      renderSection={(section, onQuizActiveChange) => (
        <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
      )}
    />
  );
}
