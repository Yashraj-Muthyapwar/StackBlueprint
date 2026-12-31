import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const FIELDS: [string, string, string, Kind][] = [
  ["name", 'name: "Laptop"', "String", "amber"],
  ["price", "price: 899.99", "Decimal128", "mint"],
  ["stock", "stock: 25", "Int32", "sky"],
  ["views", "totalViews: 5000000000", "Int64", "sky"],
  ["when", "createdAt: now", "Date", "violet"],
  ["gone", "discontinuedAt: null", "Null", "plain"],
];
const STORED = FIELDS.map(([id, text, , kind]) => item(id, text, kind));
const TYPES = FIELDS.map(([id, text, type, kind]) =>
  item(`t-${id}`, `${text.split(":")[0]}: ${type}`, kind),
);

const shell = (...code: string[]) => ({
  tag: "MongoDB",
  title: "mongosh",
  language: "javascript",
  code,
});

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Values go in, types are kept",
  board: "server",
  steps: [
    {
      label: "Insert",
      note: "The driver turns the object into BSON. Each value is written with its type.",
      editor: shell(
        "db.products.insertOne({",
        '    name: "Laptop",',
        '    price: Decimal128("899.99"),',
        "    stock: Int32(25),",
        '    totalViews: Long("5000000000"),',
        "    createdAt: new Date(),",
        "    discontinuedAt: null",
        "})",
      ),
      panels: [{ id: "doc", title: "stored document", items: STORED }],
      ms: 5500,
    },
    {
      label: "Types",
      note: "The server knows the type of every field, so it can compare and calculate correctly.",
      editor: shell(
        "db.products.aggregate([{ $project: {",
        '    price: { $type: "$price" },',
        '    stock: { $type: "$stock" }',
        "} }])",
      ),
      panels: [
        { id: "doc", title: "stored document", items: STORED },
        { id: "types", title: "BSON types", items: TYPES },
      ],
      flights: FIELDS.map(([id, , type, kind], i) => ({
        from: id,
        to: `t-${id}`,
        text: type,
        kind,
        at: 0.3 + i * 0.25,
      })),
      ms: 6500,
    },
  ],
};

export const TypedDocumentFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
