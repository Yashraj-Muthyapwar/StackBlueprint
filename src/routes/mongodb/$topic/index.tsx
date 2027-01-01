import { Link, createFileRoute } from "@tanstack/react-router";
import { LevelPage } from "@/components/journey/LevelPage";
import { MongoBackdrop } from "@/components/mongodb/journey/MongoBackdrop";
import { useMongoJourney } from "@/components/mongodb/journey/useMongoJourney";
import { MONGODB_TOPICS } from "@/lessons/outline/mongodb/nosql-concepts-content";

export const Route = createFileRoute("/mongodb/$topic/")({
  component: MongoDbTopicPage,
});

function MongoDbTopicPage() {
  const { topic } = Route.useParams();
  const { levels, regions } = useMongoJourney();
  const level = levels.find((item) => item.slug === topic);

  if (!level) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Topic not found.{" "}
        <Link to="/mongodb" className="text-primary underline-offset-4 hover:underline">
          Back to MongoDB
        </Link>
      </div>
    );
  }

  return (
    <MongoBackdrop topic={topic}>
      <LevelPage
        level={level}
        levels={levels}
        region={regions[level.region]!}
        trackTitle="MongoDB"
        mapPath="/mongodb"
        describe={(slug) =>
          MONGODB_TOPICS[topic]?.lessons
            .find((lesson) => lesson.slug === slug)
            ?.subtitle?.replaceAll("`", "")
        }
      />
    </MongoBackdrop>
  );
}
