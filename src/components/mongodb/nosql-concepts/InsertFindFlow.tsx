import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const FIELDS = [
  item("name", 'name: "Laptop"', "mint"),
  item("price", "price: 899", "mint"),
  item("stock", "stock: 25", "mint"),
  item("ram", 'specifications.ram: "16 GB"', "sky"),
  item("storage", 'specifications.storage: "512 GB"', "sky"),
];
const STORED = [item("id", "_id: ObjectId(...)", "violet"), ...FIELDS];
const RESULT = STORED.map((field) => ({ ...field, id: `r-${field.id}` }));

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Insert a product, then read it",
  board: "database",
  steps: [
    {
      label: "Insert",
      note: "insertOne sends one document. MongoDB adds an _id because the document has none.",
      editor: {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: [
          "db.products.insertOne({",
          '    name: "Laptop",',
          "    price: 899,",
          "    stock: 25,",
          "    specifications: {",
          '        ram: "16 GB",',
          '        storage: "512 GB"',
          "    }",
          "})",
        ],
      },
      panels: [{ id: "coll", title: "products collection", items: STORED }],
      ms: 5000,
    },
    {
      label: "Find",
      note: "findOne matches the name and returns the whole document, with the specifications inside it.",
      editor: {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: ["db.products.findOne({", '    name: "Laptop"', "})"],
      },
      panels: [
        { id: "coll", title: "products collection", items: STORED },
        { id: "res", title: "result document", items: RESULT },
      ],
      flights: STORED.map((field, i) => ({
        from: field.id,
        to: `r-${field.id}`,
        text: field.text,
        kind: field.kind,
        at: 0.3 + i * 0.2,
      })),
      ms: 6000,
    },
  ],
};

export const InsertFindFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
