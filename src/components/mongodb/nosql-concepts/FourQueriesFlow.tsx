import { FlowPlayer, type Item, type Kind, type Scene, type Step } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

/** One step: the store on top, the returned data below. Values fly from store to result. */
function query(
  label: string,
  note: string,
  editor: NonNullable<Step["editor"]>,
  source: string,
  store: Item[],
  hits: string[],
) {
  const result = store
    .filter((entry) => hits.includes(entry.id))
    .map((entry) => item(`r-${entry.id}`, entry.text.split("-> ").pop()!, "mint"));
  return {
    label,
    note,
    editor,
    panels: [
      { id: "store", title: source, items: store },
      { id: "result", title: "result", items: result, empty: "nothing yet" },
    ],
    flights: result.map((entry, i) => ({
      from: hits[i],
      to: entry.id,
      text: entry.text,
      kind: entry.kind,
      at: 0.5 + i * 0.3,
    })),
    ms: 4500,
  };
}

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Four queries, four stores",
  board: "database",
  steps: [
    query(
      "Redis",
      "Redis looks up one key and returns its value.",
      { tag: "Redis", title: "redis-cli", language: "bash", code: ["GET session:101"] },
      "Redis keys",
      [item("k1", "session:101 = active", "amber"), item("k2", "user:12:name = Carol", "plain")],
      ["k1"],
    ),
    query(
      "MongoDB",
      "MongoDB matches the category field and returns the matching documents.",
      {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: ["db.products.find({", '  category: "electronics"', "})"],
      },
      "products collection",
      [
        item("d1", "Smartphone, electronics", "sky"),
        item("d2", "T-shirt, clothing", "plain"),
        item("d3", "Laptop, electronics", "sky"),
      ],
      ["d1", "d3"],
    ),
    query(
      "Cassandra",
      "The partition key D001 leads to one partition. Its rows come back in clustering order.",
      {
        tag: "Cassandra",
        title: "cqlsh (CQL)",
        language: "sql",
        code: ["SELECT *", "FROM sensor_readings", "WHERE device_id = 'D001';"],
      },
      "sensor_readings partitions",
      [
        item("c1", "D001  10:00  25", "violet"),
        item("c2", "D001  10:05  26", "violet"),
        item("c3", "D002  10:00  23", "plain"),
      ],
      ["c1", "c2"],
    ),
    query(
      "Neo4j",
      "Neo4j starts at Carol and follows each PURCHASED edge to a product.",
      {
        tag: "Neo4j",
        title: "Neo4j Browser (Cypher)",
        language: "cypher",
        code: ["MATCH (:User {name: 'Carol'})", "      -[:PURCHASED]->(p:Product)", "RETURN p;"],
      },
      "graph",
      [
        item("g1", "Carol -PURCHASED-> Laptop", "violet"),
        item("g2", "Ben -PURCHASED-> Phone", "plain"),
      ],
      ["g1"],
    ),
  ],
};

export const FourQueriesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
