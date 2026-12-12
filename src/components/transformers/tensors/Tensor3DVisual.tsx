import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";

/**
 * A 3D tensor x with shape (2, 3, 4): two sequences (slabs), three tokens (rows), four features (columns).
 * Every one of the 24 values is a cell that glides to its new place when the shape changes.
 */
const B = 2;
const T = 3;
const C = 4;
const PITCH = 30;
const CELL = 26;
const W = 300;
const H = 290;

type Spot = { x: number; y: number };
type Index = { b: number; t: number; c: number };

const CELLS: Index[] = Array.from({ length: B * T * C }, (_, v) => ({
  b: Math.floor(v / (T * C)),
  t: Math.floor(v / C) % T,
  c: v % C,
}));

type View = {
  code: string;
  shape: string;
  /** Where one value sits, before centering. */
  place: (cell: Index, v: number) => Spot;
  /** Which values stay fully visible. */
  show?: (cell: Index) => boolean;
  /** Draws the extra size 1 axis. */
  wrapped?: boolean;
};

/**
 * Two slabs, the second one lifted up and to the right so the stack reads as depth without hiding any values.
 * `rows` and `cols` are the slab's size, which decides how far the second slab sits from the first.
 */
const stacked =
  (rows: number, cols: number, row: (cell: Index) => number, col: (cell: Index) => number) =>
  (cell: Index): Spot => ({
    x: col(cell) * PITCH + cell.b * ((cols * PITCH) / 2),
    y: row(cell) * PITCH - cell.b * (rows * PITCH + 8),
  });

const ORIGINAL = stacked(
  T,
  C,
  (k) => k.t,
  (k) => k.c,
);

const VIEWS: View[] = [
  { code: "x = torch.randn(2, 3, 4)", shape: "(2, 3, 4)", place: ORIGINAL },
  { code: "x[0]", shape: "(3, 4)", place: ORIGINAL, show: (k) => k.b === 0 },
  { code: "x[0, 1]", shape: "(4,)", place: ORIGINAL, show: (k) => k.b === 0 && k.t === 1 },
  {
    code: "x.reshape(6, 4)",
    shape: "(6, 4)",
    place: (_, v) => ({ x: (v % 4) * PITCH, y: Math.floor(v / 4) * PITCH }),
  },
  {
    code: "x.transpose(1, 2)",
    shape: "(2, 4, 3)",
    place: stacked(
      C,
      T,
      (k) => k.c,
      (k) => k.t,
    ),
  },
  { code: "x.unsqueeze(0)", shape: "(1, 2, 3, 4)", place: ORIGINAL, wrapped: true },
  { code: "x.unsqueeze(0).squeeze(0)", shape: "(2, 3, 4)", place: ORIGINAL },
];

const STEPS: readonly VisualStep[] = [
  {
    label: "3D tensor",
    note: "Two sequences, each with 3 tokens and 4 features: shape (2, 3, 4) and 24 values. Values are numbered in reading order.",
  },
  { label: "Index", note: "x[0] selects the first sequence. Its shape is (3, 4)." },
  {
    label: "Index twice",
    note: "x[0, 1] selects the second token of the first sequence. Its shape is (4,).",
  },
  {
    label: "reshape",
    note: "The values keep their reading order, 0 to 23, and are regrouped into 6 rows of 4. The shape is (6, 4) and nothing is exchanged.",
  },
  {
    label: "transpose",
    note: "The last two axes are exchanged, so every token row becomes a column. The shape is (2, 4, 3).",
  },
  {
    label: "unsqueeze",
    note: "A new axis of size 1 is added in front: (1, 2, 3, 4). The values do not move.",
  },
  { label: "squeeze", note: "The axis of size 1 is removed again, which returns shape (2, 3, 4)." },
];

function layout(view: View) {
  const spots = CELLS.map((cell, v) => view.place(cell, v));
  const minX = Math.min(...spots.map((s) => s.x));
  const maxX = Math.max(...spots.map((s) => s.x + CELL));
  const minY = Math.min(...spots.map((s) => s.y));
  const maxY = Math.max(...spots.map((s) => s.y + CELL));
  const dx = (W - (maxX - minX)) / 2 - minX;
  const dy = (H - (maxY - minY)) / 2 - minY;
  const placed = spots.map((s) => ({ x: s.x + dx, y: s.y + dy }));
  const slabs = [0, 1].map((b) => {
    const own = placed.filter((_, v) => CELLS[v].b === b);
    const x0 = Math.min(...own.map((s) => s.x));
    const y0 = Math.min(...own.map((s) => s.y));
    const x1 = Math.max(...own.map((s) => s.x + CELL));
    const y1 = Math.max(...own.map((s) => s.y + CELL));
    return { x: x0 - 4, y: y0 - 4, width: x1 - x0 + 8, height: y1 - y0 + 8 };
  });
  return {
    spots: placed,
    slabs,
    frame: {
      x: minX + dx - 12,
      y: minY + dy - 12,
      width: maxX - minX + 24,
      height: maxY - minY + 24,
    },
  };
}

export function Tensor3DVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const view = VIEWS[step];
        const { spots, slabs, frame } = layout(view);
        return (
          <div className="flex flex-col items-center">
            <p className="font-mono text-sm">
              <span className="text-violet">{view.code}</span>
              <span className="text-muted-foreground"> → shape </span>
              <span className="text-mint">{view.shape}</span>
            </p>
            <div className="mt-2 w-full overflow-x-auto">
              <div className="relative mx-auto" style={{ width: W, height: H }}>
                {slabs.map((slab, b) => (
                  <motion.div
                    key={b}
                    initial={false}
                    animate={{ ...slab, opacity: view.show ? 0 : 0.9 }}
                    style={{ left: 0, top: 0 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className={`absolute rounded-lg border ${b === 0 ? "border-violet/50 bg-violet/5" : "border-sky-500/50 bg-sky-500/5"}`}
                  />
                ))}
                <motion.div
                  initial={false}
                  animate={{ opacity: view.wrapped ? 1 : 0, ...frame }}
                  style={{ left: 0, top: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute rounded-xl border-2 border-dashed border-amber"
                />
                {CELLS.map((cell, v) => {
                  const on = view.show ? view.show(cell) : true;
                  return (
                    <motion.div
                      key={v}
                      initial={false}
                      animate={{ x: spots[v].x, y: spots[v].y, opacity: on ? 1 : 0.12 }}
                      transition={{ duration: 0.6, ease: "easeInOut" }}
                      style={{ width: CELL, height: CELL, zIndex: cell.b === 0 ? 2 : 1 }}
                      className={`absolute left-0 top-0 flex items-center justify-center rounded-md border-2 font-mono text-[11px] font-semibold ${
                        cell.b === 0 ? "border-violet bg-violet/25" : "border-sky-500 bg-sky-500/25"
                      }`}
                    >
                      {v}
                    </motion.div>
                  );
                })}
              </div>
            </div>
            <p className="mt-1 flex gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="size-2.5 rounded-sm border border-violet bg-violet/30" /> sequence
                1
              </span>
              <span className="flex items-center gap-1">
                <span className="size-2.5 rounded-sm border border-sky-500 bg-sky-500/30" />{" "}
                sequence 2
              </span>
            </p>
          </div>
        );
      }}
    />
  );
}
