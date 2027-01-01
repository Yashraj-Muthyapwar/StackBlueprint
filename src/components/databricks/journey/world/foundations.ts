import { MeshBasicMaterial, PlaneGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clamp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { RAW_FILES, drawFile, type FileSheet } from "./files";
import { Pool, TONE, along } from "./kit";
import { cube, lamp, sign, solid, type Build } from "./parts";
import { INK, card, createScreen, mark, text, type Mark } from "./screen";

/** The rows in the three raw files. Two of them must not reach the table. */
const ROWS = [
  { file: 0, id: "101", item: "Laptop", amount: "1200" },
  { file: 0, id: "104", item: "Mouse", amount: "null", bad: "empty" },
  { file: 1, id: "102", item: "Phone", amount: "800" },
  { file: 1, id: "102", item: "Phone", amount: "800", bad: "duplicate" },
  { file: 2, id: "103", item: "Tablet", amount: "400" },
];
const GOOD = ROWS.filter((row) => !row.bad);
/** One colour for each column, so the change from rows to columns can be seen. */
const COLUMNS = [
  { name: "id", color: TONE.white },
  { name: "item", color: TONE.blue },
  { name: "amount", color: TONE.amber },
] as const;

/** Moments of the story, shared by the screen and the machine. */
const LAND = [0.02, 0.05, 0.08];
const START = [0.12, 0.2] as const;
const READ = [0.22, 0.36] as const;
/** When each bad row is found: first the empty value, then the duplicate. */
const FOUND = [0.4, 0.47];
const SAVE = [0.56, 0.65] as const;
const LOG = 0.68;
const QUERY = 0.75;
const STOP = 0.88;

const removedAt = (i: number) => (i === 1 ? FOUND[0]! : i === 3 ? FOUND[1]! : 2);

function drawWorkspace(ctx: CanvasRenderingContext2D, p: number, time: number) {
  // Left: a notebook and its compute.
  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, 0, 1312, 70);
  text(ctx, "Notebook", 26, 36, 36, INK.text, { weight: 700 });
  const [state, compute]: [Mark, string] =
    p < START[0] || p >= STOP
      ? ["wait", p >= STOP ? "Compute stopped" : "Compute off"]
      : p < START[1]
        ? ["run", "Compute starting"]
        : ["ok", "Compute running"];
  mark(ctx, state, 404, 36, 15, time);
  text(ctx, compute, 430, 37, 31, state === "ok" ? INK.green : INK.soft);
  const cells: [string[], number, number][] = [
    [["raw = json.unionByName(csv)", "          .unionByName(parquet)"], READ[0], READ[1]],
    [["clean = raw.dropna().dropDuplicates()"], 0.38, 0.54],
    [['clean.write.saveAsTable("sales")'], 0.55, 0.72],
    [["%sql  SELECT * FROM sales"], 0.74, 0.78],
  ];
  let y = 84;
  for (const [lines, from, to] of cells) {
    const height = lines.length > 1 ? 112 : 76;
    const cell: Mark = p >= to ? "ok" : p >= from ? "run" : "wait";
    card(ctx, 18, y, 742, height, INK.panel, cell === "run" ? INK.blue : INK.line, 10);
    mark(ctx, cell, 46, y + height / 2, 14, time);
    lines.forEach((line, i) =>
      text(ctx, line, 76, y + 39 + i * 38, 30, INK.text, { mono: true, weight: 600 }),
    );
    y += height + 12;
  }

  // Right: what the data looks like at this moment.
  const x = 796;
  const right = 1286;
  const title = (value: string) => text(ctx, value, x, 37, 34, INK.text, { weight: 700 });
  const folder = (name: string, at: number, inset = 0) => {
    card(ctx, x + inset, at - 14, 34, 28, INK.yellow, undefined, 6);
    text(ctx, name, x + inset + 48, at, 32);
  };
  const file = (name: string, note: string, color: string, at: number, inset: number) => {
    card(ctx, x + inset, at - 17, 28, 34, color, undefined, 5);
    text(ctx, name, x + inset + 42, at, 31);
    text(ctx, note, x + inset + 42, at + 36, 27, INK.soft);
  };

  if (p < READ[0]) {
    title("Cloud storage");
    folder("raw/", 114);
    ["orders.json", "orders.csv", "orders.parquet"].forEach((name, i) => {
      if (p < LAND[i]! + 0.03) return;
      const at = 176 + i * 62;
      card(ctx, x + 44, at - 17, 28, 34, RAW_FILES[i]!.color, undefined, 5);
      text(ctx, name, x + 88, at, 32);
    });
    if (p > LAND[2]! + 0.03) text(ctx, "Same sales, three formats", x, 390, 30, INK.soft);
    return;
  }
  const columnX = [x + 10, x + 116, x + 260];
  const heads = (at: number) =>
    COLUMNS.forEach(({ name, color }, k) => text(ctx, name, columnX[k]!, at, 30, color));
  if (p < SAVE[0]) {
    const left = ROWS.filter((_, i) => p < removedAt(i) + 0.05).length;
    title("DataFrame");
    text(ctx, `${left} rows`, right, 37, 32, left === 3 ? INK.green : INK.soft, { align: "right" });
    heads(108);
    ROWS.forEach((row, i) => {
      const at = 162 + i * 54;
      if (p < READ[0] + 0.03 + i * 0.02) return;
      const found = p >= removedAt(i);
      ctx.globalAlpha = 1 - 0.65 * smooth(removedAt(i) + 0.04, removedAt(i) + 0.06, p);
      if (found) card(ctx, x - 6, at - 24, right - x + 6, 48, "#4a1f19", undefined, 8);
      [row.id, row.item, row.amount].forEach((value, k) =>
        text(ctx, value, columnX[k]!, at, 31, found ? "#ffb3a3" : INK.text),
      );
      text(
        ctx,
        found ? row.bad! : RAW_FILES[row.file]!.name.toLowerCase(),
        right - 8,
        at,
        27,
        found ? "#ffb3a3" : INK.soft,
        { align: "right" },
      );
      ctx.globalAlpha = 1;
    });
    return;
  }
  if (p >= QUERY + 0.02 && p < STOP) {
    title("SQL result");
    text(ctx, "3 rows", right, 37, 32, INK.green, { align: "right" });
    heads(116);
    GOOD.forEach((row, i) =>
      [row.id, row.item, row.amount].forEach((value, k) =>
        text(ctx, value, columnX[k]!, 178 + i * 62, 34),
      ),
    );
    return;
  }
  title("Cloud storage");
  folder("sales/", 108);
  if (p > SAVE[0] + 0.05)
    file("part-00000.parquet", "the rows, stored by column", RAW_FILES[2]!.color, 162, 44);
  if (p > LOG - 0.02) {
    folder("_delta_log/", 256, 44);
    file("00000.json", "version 0: files to read", LOG_SHEET.color, 312, 88);
  }
  if (p >= STOP) text(ctx, "No compute, but the table is safe", x, 416, 31, INK.green);
}

const DATA_SHEET: FileSheet = {
  name: "PARQUET",
  color: RAW_FILES[2]!.color,
  lines: [["id    101 .."], ["item  Laptop.."], ["amt   1200 .."]],
};
const LOG_SHEET: FileSheet = {
  name: "LOG",
  color: "#7a5cd6",
  lines: [["version 0"], ["add file:"], ["part-00000"]],
};

const RAW_X = [-3.75, -2.6, -1.45];
const COMPUTE_X = 0.7;
const TABLE_X = 3.2;

/**
 * 1. The lakehouse idea in one run. Three file formats land in cloud storage. Compute starts, reads
 * them as rows and removes the bad ones. Delta Lake saves the rest as a Parquet data file plus a
 * log. Compute then stops, and both the raw files and the table are still in storage.
 */
export const lakehouseDeck: Build = (parent, metal, m) => {
  const s = new Sculpt();
  s.box(8.56, 3.26, 0.2, metal.dark, { at: [0, 4.55, -1.76] })
    .box(8.7, 0.16, 0.36, metal.main, { at: [0, 6.2, -1.7] })
    .box(8.7, 0.16, 0.36, metal.main, { at: [0, 2.9, -1.7] });
  for (const x of [-3.2, 3.2]) s.box(0.34, 2.9, 0.4, metal.main, { at: [x, 1.45, -1.9] });
  // Storage on both sides, and compute as a separate block between them.
  s.box(3.6, 0.34, 1.5, TONE.silverDark, { at: [-2.6, 0.18, 1.6] })
    .box(3.6, 0.06, 1.5, TONE.blue, { at: [-2.6, 0.38, 1.6] })
    .box(2.5, 0.34, 1.5, TONE.silverDark, { at: [TABLE_X, 0.18, 1.6] })
    .box(2.5, 0.06, 1.5, TONE.blue, { at: [TABLE_X, 0.38, 1.6] })
    .box(1.9, 0.5, 1.6, metal.dark, { at: [COMPUTE_X, 0.26, 1.2] })
    .box(2, 0.1, 1.7, metal.main, { at: [COMPUTE_X, 0.55, 1.2] });
  const racks = [COMPUTE_X - 0.78, COMPUTE_X + 0.78];
  for (const x of racks)
    s.box(0.42, 2, 0.7, metal.dark, { at: [x, 1.6, 0.9] }).box(0.5, 0.1, 0.8, metal.main, {
      at: [x, 2.64, 0.9],
    });
  solid(parent, s, m);
  sign(parent, "Storage: raw files", -2.5, 0.24, 2.95, 2, 500);
  sign(parent, "Compute", COMPUTE_X, 0.24, 2.6, 1.15, 300);
  sign(parent, "Storage: table", TABLE_X - 0.45, 0.48, 2.75, 1.65, 420);
  const screen = createScreen(parent, [8.2, 2.9], [0, 4.55, -1.64], drawWorkspace);

  const sheet = (file: FileSheet) => {
    const pool = new Pool(
      parent,
      new PlaneGeometry(1.6, 2),
      new MeshBasicMaterial({
        map: drawFile(file),
        transparent: true,
        alphaTest: 0.5,
        toneMapped: false,
      }),
      1,
    );
    pool.mesh.userData.clears = true;
    return pool;
  };
  const raw = RAW_FILES.map(sheet);
  const saved = [DATA_SHEET, LOG_SHEET].map(sheet);
  const lights = new Pool(parent, cube(), m.glow, 12);
  const data = new Pool(
    parent,
    new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
    m.data,
    ROWS.length * COLUMNS.length,
  );
  return {
    rest: 0.34,
    seconds: 20,
    pose(p, time, power) {
      screen.update(p, time, power);
      raw.forEach((pool, i) => {
        const x = RAW_X[i]!;
        const spot = along(p, [
          [LAND[i]! - 0.02, x - 2.4, 4.4, 4.4],
          [LAND[i]! + 0.03, x, 1.1, 1.7, 0.5],
        ]);
        // The file stays where it is. Reading only copies its rows.
        const reading = smooth(READ[0], READ[0] + 0.02, p) * smooth(READ[1], READ[1] - 0.04, p);
        const size = 0.68 * smooth(LAND[i]! - 0.02, LAND[i]!, p) * (1 + reading * 0.06);
        pool.set(0, spot.x, spot.y, spot.z, size, "#ffffff");
        pool.commit();
      });
      saved.forEach((pool, i) => {
        const at = i ? LOG : SAVE[1] - 0.02;
        const shown = smooth(at, at + 0.03, p);
        const y = 1.1 + (1 - shown) * 0.5;
        pool.set(0, TABLE_X + (i ? 0.58 : -0.58), y, 1.95, 0.66 * shown, "#ffffff");
        pool.commit();
      });

      const on = smooth(START[0], START[1], p) * smooth(STOP + 0.03, STOP, p);
      racks.forEach((x, side) => {
        for (let i = 0; i < 6; i++) {
          const lit = clamp(on * 6 - i);
          const busy =
            p > READ[0] && p < STOP ? 0.75 + 0.25 * Math.sin(time * 9 + i * 2 + side) : 1;
          lights.set(
            side * 6 + i,
            x,
            0.86 + i * 0.3,
            1.27,
            [0.28, 0.14, 0.05],
            lamp(lit * busy, power, TONE.green),
          );
        }
      });

      let kept = 0;
      ROWS.forEach((row, i) => {
        const place = row.bad ? 0 : kept++;
        const found = removedAt(i);
        const gone = smooth(found + 0.04, found + 0.08, p);
        const late = i * 0.02;
        COLUMNS.forEach(({ color }, k) => {
          const rowX = COMPUTE_X + (k - 1) * 0.29;
          const rowY = 2.42 - i * 0.38;
          // In a Parquet file the values of one column sit together, not the values of one row.
          const spot = along(p, [
            [READ[0] + late, RAW_X[row.file]! + (k - 1) * 0.29, 1.3, 1.8],
            [READ[0] + 0.05 + late, rowX, rowY, 1.5, 0.7],
            [SAVE[0] + place * 0.01, rowX, rowY, 1.5],
            [SAVE[1], TABLE_X + (k - 1) * 0.5, 2.64 - place * 0.29, 1.5, 0.7],
          ]);
          const shown = smooth(READ[0] + late, READ[0] + 0.01 + late, p) * (1 - gone);
          const shake = p >= found && gone < 1 ? Math.sin(time * 24) * 0.03 : 0;
          data.set(
            i * 3 + k,
            spot.x + shake + gone * 0.2,
            spot.y - gone * 0.9,
            spot.z + gone * 0.9,
            0.27 * shown,
            p >= found ? TONE.red : color,
          );
        });
      });
      lights.commit();
      data.commit();
    },
  };
};
