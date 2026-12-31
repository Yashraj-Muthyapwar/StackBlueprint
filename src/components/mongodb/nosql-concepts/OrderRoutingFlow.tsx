import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const editor = (region: string) => ({
  tag: "MongoDB",
  title: "mongosh",
  language: "javascript",
  code: ["db.orders.insertOne({", `    region: "${region}"`, "})"],
});

const board = (request: Item[], us: Item[], europe: Item[], asia: Item[]): Panel[] => [
  { id: "mongos", title: "mongos", items: request, row: true },
  { id: "us", title: "shard A: US", span: 2, items: us },
  { id: "eu", title: "shard B: EU", span: 2, items: europe },
  { id: "as", title: "shard C: Asia", span: 2, items: asia },
];

const eu = item("eu1", "order", "mint");
const euCopies = [item("eu2", "copy", "sky"), item("eu3", "copy", "sky")];
const asia = item("as1", "order", "mint");

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Orders find their shard",
  board: "orders collection",
  steps: [
    {
      label: "Europe",
      note: "mongos reads the region and sends this order to the Europe shard.",
      editor: editor("Europe"),
      panels: board([item("q1", 'region: "Europe"', "amber")], [], [eu], []),
      flights: [{ from: "q1", to: "eu1", text: "order", kind: "mint" }],
    },
    {
      label: "Copies",
      note: "Inside that shard, the two secondaries copy the order.",
      editor: editor("Europe"),
      panels: board([item("q1", 'region: "Europe"', "amber")], [], [eu, ...euCopies], []),
      flights: [
        { from: "eu1", to: "eu2", text: "copy", kind: "sky" },
        { from: "eu1", to: "eu3", text: "copy", kind: "sky", at: 0.6 },
      ],
    },
    {
      label: "Asia",
      note: "An order for Asia goes to a different shard, so writes are spread out.",
      editor: editor("Asia"),
      panels: board([item("q2", 'region: "Asia"', "amber")], [], [eu, ...euCopies], [asia]),
      flights: [{ from: "q2", to: "as1", text: "order", kind: "mint" }],
    },
  ],
};

export const OrderRoutingFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
