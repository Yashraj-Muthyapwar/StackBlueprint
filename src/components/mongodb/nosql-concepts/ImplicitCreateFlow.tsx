import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const SYSTEM = [
  item("admin", "admin", "plain"),
  item("config", "config", "plain"),
  item("local", "local", "plain"),
];
const WITH_RETAIL = [...SYSTEM, item("retail", "retail", "amber")];
const PRODUCTS = item("products", "products", "sky");
const DOC = [
  item("id", "_id: 101", "violet"),
  item("name", 'name: "Laptop"', "mint"),
  item("price", "price: 899", "mint"),
];

const databases = (items: Item[]) => ({ id: "dbs", title: "databases", items, row: true });
const collections = (items: Item[]) => ({
  id: "colls",
  title: "collections in retail",
  items,
  empty: "none yet",
});
const documents = (items: Item[]) => ({
  id: "docs",
  title: "documents in products",
  items,
  empty: "none yet",
  row: true,
});

const shell = (...code: string[]) => ({
  tag: "MongoDB",
  title: "mongosh",
  language: "javascript",
  code,
});

const INSERT = [
  "db.products.insertOne({",
  "    _id: 101,",
  '    name: "Laptop",',
  "    price: 899",
  "})",
];

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "When the database really appears",
  board: "server",
  steps: [
    {
      label: "Select",
      note: "use retail only selects the name. No retail database exists yet.",
      editor: shell("use retail"),
      panels: [databases(SYSTEM), collections([]), documents([])],
      out: ["switched to db retail"],
      ms: 4500,
    },
    {
      label: "Insert",
      note: "The first write creates the retail database, the products collection and the document.",
      editor: shell(...INSERT),
      panels: [databases(WITH_RETAIL), collections([PRODUCTS]), documents(DOC)],
      out: ["{ acknowledged: true, insertedId: 101 }"],
      ms: 5500,
    },
    {
      label: "Find",
      note: "find returns the documents in the collection.",
      editor: shell("db.products.find()"),
      panels: [databases(WITH_RETAIL), collections([PRODUCTS]), documents(DOC)],
      out: ["[ { _id: 101, name: 'Laptop', price: 899 } ]"],
      ms: 5000,
    },
    {
      label: "Show",
      note: "Now retail appears in the database list, and products in its collections.",
      editor: shell("show dbs", "show collections"),
      panels: [databases(WITH_RETAIL), collections([PRODUCTS]), documents(DOC)],
      out: ["admin", "config", "local", "retail", "products"],
      ms: 5500,
    },
  ],
};

export const ImplicitCreateFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
