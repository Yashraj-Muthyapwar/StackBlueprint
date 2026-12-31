import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const ADDRESSES = [
  item("home", '{ type: "Home", city: "BluePort" }', "sky"),
  item("work", '{ type: "Work", city: "DataPort" }', "violet"),
];

const shell = (...code: string[]) => ({
  tag: "MongoDB",
  title: "mongosh",
  language: "javascript",
  code,
});

const stored = { id: "doc", title: "addresses of one customer", items: ADDRESSES };

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Same element, or any element?",
  board: "server",
  steps: [
    {
      label: "Dot notation",
      note: "Is there a Home address? Is there a DataPort address? Two different elements answer, so the customer matches.",
      editor: shell(
        "db.customers.find({",
        '    "addresses.type": "Home",',
        '    "addresses.city": "DataPort"',
        "})",
      ),
      panels: [
        stored,
        {
          id: "res",
          title: "matched by",
          items: [
            item("a", 'type "Home" from element 1', "sky"),
            item("b", 'city "DataPort" from element 2', "violet"),
          ],
        },
      ],
      flights: [
        { from: "home", to: "a", text: "Home", kind: "sky", at: 0.4 },
        { from: "work", to: "b", text: "DataPort", kind: "violet", at: 0.9 },
      ],
      out: ["1 customer returned"],
      ms: 6500,
    },
    {
      label: "$elemMatch",
      note: "One element must satisfy both conditions. No address is both Home and in DataPort.",
      editor: shell(
        "db.customers.find({",
        "    addresses: { $elemMatch: {",
        '        type: "Home",',
        '        city: "DataPort"',
        "    } }",
        "})",
      ),
      panels: [stored, { id: "res", title: "matched by", items: [], empty: "no single element" }],
      out: ["0 customers returned"],
      ms: 6500,
    },
  ],
};

export const ElemMatchFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
