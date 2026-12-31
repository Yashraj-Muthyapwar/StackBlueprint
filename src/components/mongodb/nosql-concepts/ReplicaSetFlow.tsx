import { FlowPlayer, type Item, type Kind, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const editor = {
  tag: "MongoDB",
  title: "mongosh",
  language: "javascript",
  code: ["db.orders.insertOne({", '    orderId: "ORD101"', "})"],
};

const app = (items: Item[]) => ({ id: "app", title: "application / driver", items });
const node = (id: string, title: string, items: Item[]) => ({
  id,
  title,
  span: 2 as const,
  items,
});

const sent = item("req", "write ORD101", "amber");
const log = item("log", "oplog", "violet");
const p = item("p", "ORD101", "mint");
const s1 = item("s1", "ORD101", "sky");
const s2 = item("s2", "ORD101", "sky");

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Replication and failover",
  board: "replica set",
  steps: [
    {
      label: "Write",
      note: "The driver sends the write to the primary.",
      editor,
      panels: [
        app([sent]),
        node("n1", "primary", [p, log]),
        node("n2", "secondary 1", []),
        node("n3", "secondary 2", []),
      ],
      flights: [{ from: "req", to: "p", text: "ORD101", kind: "mint" }],
    },
    {
      label: "Replicate",
      note: "Secondaries copy the oplog and apply the change. This happens asynchronously.",
      editor,
      panels: [
        app([sent]),
        node("n1", "primary", [p, log]),
        node("n2", "secondary 1", [s1]),
        node("n3", "secondary 2", [s2]),
      ],
      flights: [
        { from: "log", to: "s1", text: "oplog", kind: "violet" },
        { from: "log", to: "s2", text: "oplog", kind: "violet", at: 0.7 },
      ],
    },
    {
      label: "Failure",
      note: "The primary becomes unavailable. Writes wait, because there is no primary.",
      editor,
      panels: [
        app([item("req2", "write waits", "rose")]),
        node("n1", "old primary", [item("down", "down", "rose")]),
        node("n2", "secondary 1", [s1]),
        node("n3", "secondary 2", [s2]),
      ],
    },
    {
      label: "Election",
      note: "Two of three members are a voting majority, so they elect a new primary.",
      editor,
      panels: [
        app([item("req3", "writes go on", "amber")]),
        node("n1", "old primary", [item("down", "down", "rose")]),
        node("n2", "new primary", [item("s1p", "ORD101", "mint")]),
        node("n3", "secondary 2", [s2]),
      ],
      flights: [{ from: "req3", to: "s1p", text: "write", kind: "amber" }],
    },
  ],
};

export const ReplicaSetFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
