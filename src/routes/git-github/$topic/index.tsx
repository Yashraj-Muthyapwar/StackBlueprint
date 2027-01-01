import { createFileRoute, notFound } from "@tanstack/react-router";
import { LevelPage } from "@/components/journey/LevelPage";
import { LineBackdrop } from "@/components/git-github/journey/LineBackdrop";
import { GIT_GATE } from "@/components/git-github/journey/theme";
import { useGitJourney } from "@/components/git-github/journey/useGitJourney";
import { GIT_MODULES } from "@/lessons/outline/git-github/curriculum";

export const Route = createFileRoute("/git-github/$topic/")({
  loader: ({ params }) => {
    const topic = GIT_MODULES.find((module) => module.slug === params.topic);
    if (!topic) throw notFound();
    return topic;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} · Git & GitHub` },
          { name: "description", content: loaderData.blurb },
        ]
      : [],
  }),
  component: GitModulePage,
});

function GitModulePage() {
  const topic = Route.useLoaderData();
  const { levels, regions } = useGitJourney();
  const level = levels.find((item) => item.slug === topic.slug);
  if (!level) return null;

  return (
    <LineBackdrop topic={topic.slug}>
      <LevelPage
        level={level}
        levels={levels}
        region={regions[level.region]!}
        trackTitle="Git & GitHub"
        mapPath="/git-github"
        words={GIT_GATE}
        describe={(slug) =>
          topic.lessons.find((lesson) => lesson.slug === slug)?.subtitle?.replaceAll("`", "")
        }
      />
    </LineBackdrop>
  );
}
