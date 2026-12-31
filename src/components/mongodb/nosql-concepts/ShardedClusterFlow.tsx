import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const router = (items: Item[]): Panel => ({ id: "mongos", title: "mongos", span: 3, items });
const config: Panel = {
  id: "config",
  title: "config servers",
  span: 3,
  items: [item("map", "data map", "violet")],
};
const shards = (a: Item[], b: Item[], c: Item[]): Panel[] =>
  [
    { id: "a", title: "shard A", items: a },
    { id: "b", title: "shard B", items: b },
    { id: "c", title: "shard C", items: c },
  ].map((panel) => ({ ...panel, span: 2 as const }));

const subset = (name: string) => [
  item(`d${name}`, `subset ${name}`, "sky"),
  item(`r${name}`, "3 copies", "plain"),
];
const parts = () => shards(subset("A"), subset("B"), subset("C"));

const scene: Scene = {
  eyebrow: "Watch it route",
  title: "How a sharded cluster finds data",
  board: "sharded cluster",
  steps: [
    {
      label: "Layout",
      note: "Each shard holds part of the data, and each shard is a replica set.",
      panels: [router([]), config, ...parts()],
    },
    {
      label: "Metadata",
      note: "mongos learns from the config servers where each range of data lives.",
      panels: [router([item("cache", "data map", "violet")]), config, ...parts()],
      flights: [{ from: "map", to: "cache", text: "data map", kind: "violet" }],
    },
    {
      label: "Route",
      note: "A query that includes the shard key can go to the one shard that holds the data.",
      panels: [
        router([item("cache", "data map", "violet"), item("q", "query", "amber")]),
        config,
        ...shards(subset("A"), [...subset("B"), item("hit", "query", "amber")], subset("C")),
      ],
      flights: [{ from: "q", to: "hit", text: "query", kind: "amber" }],
    },
  ],
};

export const ShardedClusterFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
