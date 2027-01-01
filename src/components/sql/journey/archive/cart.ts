import { PointLight } from "three";
import { finale, chapters } from "./chapters";
import { type Group } from "three";
import { Model, pine, copper, brass, beam, wood, oak, cream, group, pi } from "./model";
import { cards } from "./records";

export function record(m: Model, parent: Group, i: number) {
  const card = group(parent);
  const row = cards[i]!;
  const color = row.order ? 0xc85b31 : pine;
  m.box(card, cream, 0, 0, 0, 1, 0.76, 0.052);
  m.box(card, color, row.order ? 0.29 : -0.29, 0.4, 0, 0.38, 0.09, 0.05);
  m.print(card, 0, 0, 0.028, 1, 0.76, (ctx) => {
    ctx.fillStyle = "#fff4da";
    ctx.fillRect(0, 0, 512, 390);
    ctx.fillStyle = row.order ? "#ae4927" : "#126054";
    ctx.fillRect(0, 0, 512, 91);
    ctx.font = "bold 54px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff7df";
    ctx.fillText(row.title, 256, 66);
    ctx.fillStyle = "#382413";
    ctx.font = "bold 46px Arial";
    ctx.fillText(row.key, 256, 163);
    ctx.fillRect(32, 190, 448, 3);
    ctx.font = "42px Georgia";
    ctx.fillText(row.detail, 256, 252);
    ctx.fillStyle = "#b69969";
    for (let j = 0; j < 2; j++) ctx.fillRect(34, 293 + j * 41, 440 - j * 80, 5);
  });
  return card;
}

export function cart(m: Model, parent: Group) {
  const body = group(parent);
  const box = m.box;
  const wheels = [];
  for (const x of [-0.69, 0.69])
    for (const z of [-0.55, 0.55]) {
      const w = group(body, x, 0.35, z);
      wheels.push(w);
      m.put(w, "ring", beam, 0, 0, 0, 0.72, 0.72, 1.65);
      m.put(w, "ring", brass, 0, 0, 0, 0.595, 0.595, 1.25);
      for (let i = 0; i < 6; i++) box(w, oak, 0, 0, 0, 0.04, 0.54, 0.05, (i * pi) / 6);
      m.put(w, "round", pine, 0, 0, 0, 0.22, 0.18, 0.22, 0, 0, pi / 2);
      m.put(w, "round", brass, 0, 0, 0, 0.13, 0.23, 0.13, 0, 0, pi / 2);
    }
  box(body, beam, 0, 0.5, 0, 1.99, 0.15, 1.03);
  for (let j = 0; j < 3; j++)
    box(body, [pine, 0x19796a, pine][j]!, 0, 0.64 + 0.15 * j, 0, 1.91, 0.14, 0.98);
  for (const y of [0.57, 1.05]) box(body, brass, 0, y, 0, 2, 0.06, 1.05);
  for (const s of [-1, 1]) {
    for (const x of [-0.93, 0.93]) {
      box(body, wood, x, 0.84, 0.49 * s, 0.14, 0.66, 0.11);
      box(body, brass, x, 1.14, 0.49 * s, 0.16, 0.1, 0.13);
      for (const y of [0.78, 1]) m.put(body, "ball", brass, x, y, 0.55 * s, 0.065, 0.065, 0.065);
    }
    box(body, wood, -1.16, 0.91, s * 0.36, 0.09, 1.11, 0.09, 0.55);
  }
  m.put(body, "round", beam, -1.45, 1.37, 0, 0.11, 0.97, 0.11, 0, 0, pi / 2);
  for (const s of [-1, 1])
    m.put(body, "round", brass, -1.45, 1.37, 0.48 * s, 0.14, 0.09, 0.14, 0, 0, pi / 2);
  // The cart's brass key mirrors the emblem above the Storehouse doors.
  m.put(body, "ring", brass, -0.21, 0.815, 0.513, 0.29, 0.29, 0.68);
  box(body, brass, 0.106, 0.815, 0.52, 0.4, 0.053, 0.055);
  for (const x of [0.18, 0.28]) box(body, brass, x, 0.765, 0.52, 0.046, 0.122, 0.05);
  box(body, beam, 1, 0.99, 0.36, 0.055, 1.03, 0.055);
  m.lamp(body, 1, 1.51, 0.36, 0.76);
  const pile = cards.map((row, i) => {
    const item = record(m, body, i);
    item.scale.setScalar(0.83);
    return item;
  });
  const tabs = chapters.slice(0, 16).map((chapter, i) => {
    const tab = group(body, 0, 1.4, 0.39);
    m.box(tab, cream, 0, 0, 0, 1.58, 0.7, 0.04);
    m.print(tab, 0, 0, 0.023, 1.58, 0.7, (ctx) => {
      ctx.fillStyle = "#ffefcd";
      ctx.fillRect(0, 0, 512, 235);
      ctx.fillStyle = "#175954";
      ctx.fillRect(0, 0, 512, 89);
      ctx.textAlign = "center";
      ctx.font = "bold 52px Georgia";
      ctx.fillStyle = "#fff7d2";
      ctx.fillText(chapter.name.replace(/^The /, ""), 256, 65, 486);
      ctx.font = "bold 65px Arial";
      ctx.fillStyle = "#573822";
      ctx.fillText(chapter.rows[0]!.join(" · "), 256, 185, 475);
    });
    const divider = group(body, -0.8 + i * 0.105, 1.1, -0.45);
    box(divider, i % 2 ? brass : copper, 0, 0.32, 0, 0.1, 0.85, 0.1);
    return { tab, divider };
  });
  const setProgress = (p: number, cleared: number) => {
    tabs.forEach(({ tab, divider }, i) => {
      tab.visible = cleared < 16 && i === cleared - 1;
      divider.visible = cleared < 16 && i < cleared;
    });

    pile.forEach((item, i) => {
      item.visible = cleared < 16;
      const filed = Math.min(1, Math.max(0, p * pile.length - i));
      const loose = cleared ? 0 : 1 - filed;
      item.scale.setScalar(0.83 - (cleared ? 0.11 * filed : 0));
      const side = i % 2 ? 1 : -1;
      item.position.set(
        (cards[i]!.order ? 0.43 : -0.43) * (1 - loose) + side * (0.38 + 0.13 * Math.sin(i)) * loose,
        1.23 + (cleared ? 0.24 * filed : 0) + Math.floor(i / 2) * 0.12 + 0.08 * Math.sin(i) * loose,
        0.3 - i * 0.095,
      );
      item.rotation.set(
        -0.11 - loose * 0.06,
        loose * 0.07 * Math.sin(i),
        -side * (0.29 + 0.09 * Math.sin(i)) * loose,
      );
    });
  };
  for (let i = 0; i < 8; i++) box(body, copper, -0.68 + i * 0.19, 0.94, -0.49, 0.09, 0.13, 0.055);
  return { body, wheels, pile, setProgress };
}

/** The answer to a demonstration, printed on one slip that goes back into the cart. */
export function resultSlip(m: Model, parent: Group) {
  const g = group(parent);
  m.box(g, brass, 0, 0, 0, 1.8, 1.26, 0.06);
  const { ctx, map } = m.print(g, 0, 0, 0.036, 1.74, 1.2, (c) => c.clearRect(0, 0, 512, 354));
  let printed: string[][] | undefined;
  const write = (rows: string[][]) => {
    if (rows === printed) return;
    printed = rows;
    ctx.fillStyle = "#fff2c0";
    ctx.fillRect(0, 0, 512, 354);
    ctx.fillStyle = "#156050";
    ctx.fillRect(0, 0, 512, 84);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff2c0";
    ctx.font = "bold 58px Georgia";
    ctx.fillText("Result", 256, 62);
    const line = Math.min(74, 262 / rows.length);
    ctx.fillStyle = "#284433";
    ctx.font = "bold " + Math.round(line * 0.82) + "px Arial";
    const top = 84 + (270 - line * rows.length) / 2;
    rows.forEach((row, i) => ctx.fillText(row.join("  ·  "), 256, top + line * (i + 0.8), 480));
    map.needsUpdate = true;
  };
  return { g, write };
}

export function resultTable(m: Model, parent: Group) {
  const g = group(parent);
  m.box(g, brass, 0, 0, 0, 2.1, 1.38, 0.08);
  m.print(g, 0, 0, 0.046, 2.04, 1.32, (ctx) => {
    ctx.fillStyle = "#fff2c0";
    ctx.fillRect(0, 0, 512, 340);
    ctx.fillStyle = "#156050";
    ctx.fillRect(0, 0, 512, 89);
    ctx.font = "bold 56px Georgia";
    [["Name", "Total"], ...finale.rows].forEach(([name, total], i) => {
      ctx.fillStyle = i ? "#284433" : "#fff2c0";
      ctx.fillText(name!, 32, 65 + 78 * i);
      ctx.fillText(total!, 320, 65 + 78 * i);
    });
  });
  const glow = new PointLight(0xffc33b, 3.6, 3);
  glow.position.z = 0.25;
  g.add(glow);
  return g;
}
