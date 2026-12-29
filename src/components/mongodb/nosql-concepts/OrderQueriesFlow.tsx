import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const CUSTOMER = item("cust", "id 1 | Ana", "sky");
const ORDER = item("ord", "id 101 | customer_id 1 | total 80", "amber");
const DOC = [
  item("did", "_id: 101", "mint"),
  item("dcust", 'customer: { id: 1, name: "Ana" }', "sky"),
  item("dtot", "total: 80", "amber"),
];

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Join two tables or read one document",
  board: "database",
  steps: [
    {
      label: "PostgreSQL",
      note: "The join matches customer_id 1 in the order with id 1 in customers, and returns one row.",
      editor: {
        tag: "PostgreSQL",
        title: "psql (SQL)",
        language: "sql",
        code: [
          "SELECT o.id, c.name, o.total",
          "FROM orders o",
          "JOIN customers c",
          "    ON o.customer_id = c.id",
          "WHERE o.id = 101;",
        ],
      },
      panels: [
        { id: "c", title: "customers table", items: [CUSTOMER] },
        { id: "o", title: "orders table", items: [ORDER] },
        { id: "r", title: "result row", items: [item("row", "101 | Ana | 80", "mint")] },
      ],
      flights: [
        { from: "cust", to: "row", text: "Ana", kind: "sky", at: 0.4 },
        { from: "ord", to: "row", text: "101, 80", kind: "amber", at: 0.9 },
      ],
      ms: 6000,
    },
    {
      label: "MongoDB",
      note: "findOne reads one order document. The customer is already inside it, so no join is needed.",
      editor: {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: ["db.orders.findOne({_id: 101})"],
      },
      panels: [
        { id: "coll", title: "orders collection", items: DOC },
        {
          id: "res",
          title: "result document",
          items: DOC.map((field) => ({ ...field, id: `r-${field.id}` })),
        },
      ],
      flights: DOC.map((field, i) => ({
        from: field.id,
        to: `r-${field.id}`,
        text: field.text,
        kind: field.kind,
        at: 0.4 + i * 0.25,
      })),
      ms: 6000,
    },
  ],
};

export const OrderQueriesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
