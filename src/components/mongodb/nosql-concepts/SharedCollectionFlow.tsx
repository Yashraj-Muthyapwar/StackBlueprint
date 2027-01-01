import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "../FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const PHONE = [
  item("p1", 'name: "Smartphone"', "mint"),
  item("p2", "price: 699", "mint"),
  item("p3", 'ram: "8 GB"', "sky"),
];
const SHIRT = [
  item("s1", 'name: "T-shirt"', "mint"),
  item("s2", "price: 25", "mint"),
  item("s3", 'size: "L"', "amber"),
  item("s4", 'color: "Black"', "amber"),
];

const collection = (phone: Item[], shirt: Item[]): Panel[] => [
  { id: "phone", title: "products: document 1", items: phone, row: true },
  { id: "shirt", title: "products: document 2", items: shirt, row: true },
];

const scene: Scene = {
  eyebrow: "Watch it happen",
  title: "Two products, one collection",
  file: "documents.json",
  board: "products collection",
  code: [
    "{",
    '    ⟦c1:"name": "Smartphone"⟧,',
    '    ⟦c2:"price": 699⟧,',
    '    ⟦c3:"ram": "8 GB"⟧',
    "}",
    "{",
    '    ⟦c4:"name": "T-shirt"⟧,',
    '    ⟦c5:"price": 25⟧,',
    '    ⟦c6:"size": "L"⟧,',
    '    ⟦c7:"color": "Black"⟧',
    "}",
  ],
  steps: [
    {
      label: "Electronics",
      active: [1, 2, 3],
      note: "The first document describes a smartphone. It carries a RAM field.",
      panels: collection(PHONE, []),
      flights: PHONE.map((field, i) => ({
        from: `c${i + 1}`,
        to: field.id,
        text: field.text,
        kind: field.kind,
      })),
    },
    {
      label: "Clothing",
      active: [6, 7, 8, 9],
      note: "The second document joins the same collection with size and color fields instead of RAM.",
      panels: collection(PHONE, SHIRT),
      flights: SHIRT.map((field, i) => ({
        from: `c${i + 4}`,
        to: field.id,
        text: field.text,
        kind: field.kind,
      })),
    },
    {
      label: "Compare",
      active: [1, 2, 6, 7],
      note: "Both documents share name and price. The other fields belong to one kind of product.",
      panels: collection(PHONE, SHIRT),
    },
  ],
};

export const SharedCollectionFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
