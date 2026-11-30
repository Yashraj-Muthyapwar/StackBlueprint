import { Outlet, createFileRoute } from "@tanstack/react-router";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";

export const Route = createFileRoute("/transformers/$topic")({
  head: ({ params }) => {
    const cat = CATEGORY_BY_SLUG["transformers"];
    const t =
      cat?.patterns.find((p) => p.slug === params.topic) ||
      cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === params.topic);
    if (!t) return { meta: [{ title: "Topic — Transformers" }] };
    return {
      meta: [
        { title: `${t.title} — Transformers` },
        { name: "description", content: t.blurb },
        { property: "og:title", content: `${t.title} — Transformers` },
        { property: "og:description", content: t.blurb },
      ],
    };
  },
  component: () => <Outlet />,
});
