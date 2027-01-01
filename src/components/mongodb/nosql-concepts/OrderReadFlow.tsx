import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const STORED = [
  item("order", 'orderId: "ORD101"', "plain"),
  item("customer", 'customer: { name: "StackBlueprint" }', "sky"),
  item("laptop", 'items[0]: "Laptop" x 1', "mint"),
  item("mouse", 'items[1]: "Mouse" x 2', "mint"),
  item("status", 'status: "Delivered"', "amber"),
];
const RESULT = STORED.map((field) => ({ ...field, id: `r-${field.id}` }));

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "One read returns the whole order",
  board: "server",
  steps: [
    {
      label: "Stored",
      note: "The customer and the items live inside the order document.",
      editor: {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: ["db.orders.findOne({", '    orderId: "ORD101"', "})"],
      },
      panels: [{ id: "coll", title: "orders collection", items: STORED }],
      ms: 4500,
    },
    {
      label: "Read",
      note: "One document comes back with everything. No second query is needed.",
      editor: {
        tag: "MongoDB",
        title: "mongosh",
        language: "javascript",
        code: ["db.orders.findOne({", '    orderId: "ORD101"', "})"],
      },
      panels: [
        { id: "coll", title: "orders collection", items: STORED },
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

export const OrderReadFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
