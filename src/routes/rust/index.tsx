import { createFileRoute } from "@tanstack/react-router";
import { TrackIndexLayout } from "@/components/learning-paths/TrackIndexLayout";
import rustLogo from "@/images/logos/rust-logo.svg";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";

const category = CATEGORY_BY_SLUG.rust;

export const Route = createFileRoute("/rust/")({
  head: () => ({
    meta: [
      { title: "Rust · StackBlueprint" },
      { name: "description", content: category.blurb },
      { property: "og:title", content: "Rust · StackBlueprint" },
      { property: "og:description", content: category.blurb },
    ],
  }),
  component: RustTrackPage,
});

function RustTrackPage() {
  return (
    <TrackIndexLayout
      title={category.title}
      blurb={category.blurb}
      logoSrc={rustLogo}
      logoAlt="Rust logo"
      sections={category.sections}
      basePath="/rust"
    />
  );
}
