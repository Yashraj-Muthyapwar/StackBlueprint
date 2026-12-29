import { SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { Pool, TONE, along, type Stop } from "./kit";
import { cube, lamp, sign, solid, type Build } from "./parts";
import { INK, card, createScreen, mark, text, type Mark } from "./screen";

const PRIVILEGES = ["USE CATALOG", "USE SCHEMA", "SELECT"];
const GATES = [-2, 0, 2];
/** When each person reaches each gate. The guest has no SELECT, so the last one stays shut. */
const ANALYST = [0.21, 0.28, 0.35];
const GUEST = [0.63, 0.69, 0.76];
const RESULT = 0.42;
const SWITCH = 0.57;

function drawExplorer(ctx: CanvasRenderingContext2D, p: number, time: number) {
  const guest = p >= SWITCH;
  const arrivals = guest ? GUEST : ANALYST;

  // Left: the three levels, as Catalog Explorer lists them.
  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, 0, 366, 480);
  text(ctx, "Catalog", 26, 38, 36, INK.text, { weight: 700 });
  const tree: [string, string, number, string][] = [
    ["main", "catalog", 0, "#eeb440"],
    ["sales", "schema", 1, INK.blue],
    ["customers", "table", 2, INK.green],
    ["orders", "table", 2, INK.green],
    ["receipts", "volume", 2, "#c79bff"],
  ];
  tree.forEach(([name, kind, depth, color], i) => {
    const shown = smooth(0.01 + i * 0.022, 0.03 + i * 0.022, p);
    if (!shown) return;
    ctx.globalAlpha = shown;
    const y = 96 + i * 62;
    const x = 24 + depth * 24;
    const wanted = i < 3 && p > arrivals[i]! && p < (guest ? 0.98 : SWITCH);
    if (wanted) card(ctx, 12, y - 28, 342, 56, "#2a3c4d", undefined, 10);
    card(ctx, x, y - 14, 28, 28, color, undefined, 6);
    text(ctx, name, x + 38, y, 31);
    text(ctx, kind, 350, y, 24, INK.soft, { align: "right" });
    ctx.globalAlpha = 1;
  });

  if (p < 0.14) return;
  // Middle: one query, and the privileges it needs.
  text(ctx, guest ? "Guest" : "Analyst", 396, 38, 36, guest ? "#ff9c86" : INK.green, {
    weight: 700,
  });
  text(ctx, "runs a query", guest ? 512 : 548, 39, 30, INK.soft);
  text(ctx, "SELECT * FROM", 396, 92, 31, INK.blue, { mono: true });
  text(ctx, "main.sales.customers", 396, 134, 31, INK.text, { mono: true });
  PRIVILEGES.forEach((name, i) => {
    const y = 206 + i * 62;
    const reached = p > arrivals[i]!;
    const state: Mark = !reached ? "wait" : guest && i === 2 ? "fail" : "ok";
    card(ctx, 392, y - 27, 384, 54, INK.panel, reached ? undefined : INK.line, 10);
    mark(ctx, state, 422, y, 17, time);
    text(ctx, name, 456, y + 1, 32, reached ? INK.text : INK.soft);
  });

  // Right: the same table gives a different answer to each person.
  const [x, w] = [804, 452];
  if (!guest && p > RESULT) {
    card(ctx, x, 16, w, 356, INK.panel, INK.green);
    text(ctx, "Result", x + 24, 52, 34, INK.text, { weight: 700 });
    const people: [string, string, string, boolean][] = [
      ["Ada", "ada@mail.com", "EU", true],
      ["Ben", "ben@mail.com", "US", false],
      ["Eva", "eva@mail.com", "EU", true],
      ["Tom", "tom@mail.com", "US", false],
    ];
    const filtered = smooth(0.45, 0.48, p);
    const masked = p > 0.49;
    people.forEach(([name, email, region, allowed], i) => {
      const row = allowed ? i / 2 : i;
      const y = 108 + (i + (row - i) * filtered) * 44;
      ctx.globalAlpha = allowed ? 1 : 1 - filtered;
      text(ctx, name, x + 24, y, 31);
      text(ctx, masked ? "*****" : email, x + 108, y, 31, masked ? INK.yellow : INK.text);
      text(ctx, region, x + w - 24, y, 31, INK.soft, { align: "right" });
      ctx.globalAlpha = 1;
    });
    if (filtered > 0.9) text(ctx, "Row filter: EU rows only", x + 24, 288, 29, INK.green);
    if (masked) text(ctx, "Column mask: email hidden", x + 24, 332, 29, INK.yellow);
  }
  if (guest && p > GUEST[2]!) {
    card(ctx, x, 16, w, 356, "#3a1a16", INK.red);
    mark(ctx, "fail", x + w / 2, 110, 46, time);
    text(ctx, "Permission denied", x + w / 2, 212, 42, INK.text, { align: "center", weight: 700 });
    text(ctx, "SELECT is missing", x + w / 2, 270, 32, "#ffb3a3", { align: "center" });
    text(ctx, "on customers", x + w / 2, 312, 32, "#ffb3a3", { align: "center" });
  }

  // Bottom: both requests are recorded, allowed or not.
  ctx.fillStyle = "#0b1219";
  ctx.fillRect(366, 392, 914, 88);
  text(ctx, "Audit log", 396, 436, 32, INK.soft, { weight: 700 });
  if (p > RESULT + 0.02) {
    mark(ctx, "ok", 590, 436, 15, time);
    text(ctx, "Analyst: allowed", 616, 437, 31);
  }
  if (p > 0.84) {
    mark(ctx, "fail", 910, 436, 15, time);
    text(ctx, "Guest: denied", 936, 437, 31);
  }
}

/**
 * 7. Two people run the same query. Each needs USE CATALOG, USE SCHEMA and SELECT. The first one
 * passes and sees filtered, masked rows. The second one is stopped, and both are in the audit log.
 */
export const catalogCitadel: Build = (parent, metal, m) => {
  const s = new Sculpt();
  for (const x of [-4.2, 4.2]) {
    s.tube(0.42, 0.52, 5.6, metal.main, { at: [x, 2.8, -2] }, 8).cone(
      0.62,
      1,
      metal.dark,
      { at: [x, 6.1, -2] },
      8,
    );
  }
  s.box(8.3, 3.3, 0.2, metal.dark, { at: [0, 4.2, -1.86] })
    .box(8.4, 0.16, 0.36, metal.main, { at: [0, 5.86, -1.8] })
    .box(8.4, 0.16, 0.36, metal.main, { at: [0, 2.54, -1.8] });
  // The walk to the table, with one gate for each privilege.
  s.box(8.2, 0.12, 1.5, metal.dark, { at: [0, 0.08, 1.2] });
  for (const x of GATES) {
    for (const z of [0.45, 1.95]) s.box(0.3, 1.9, 0.24, metal.main, { at: [x, 0.98, z] });
    s.box(0.36, 0.24, 1.8, metal.dark, { at: [x, 2, 1.2] });
  }
  s.box(1.3, 0.34, 1.4, metal.main, { at: [3.7, 0.25, 1.2] });
  solid(parent, s, m);
  PRIVILEGES.forEach((name, i) => sign(parent, name, GATES[i]!, 2.3, 1.95, 1.72, 400));
  sign(parent, "customers", 3.75, 1.95, 1.5, 1.45, 340);
  const screen = createScreen(parent, [8, 3], [0, 4.2, -1.74], drawExplorer);
  const doors = new Pool(parent, cube(), m.glow, 6);
  const table = new Pool(parent, new RoundedBoxGeometry(1, 1, 1, 2, 0.12), m.data, 12);
  const bodies = new Pool(parent, new SphereGeometry(0.34, 18, 12), m.data, 2);
  const heads = new Pool(parent, new SphereGeometry(0.23, 18, 12), m.data, 2);

  // Each person stops for a moment in front of a gate, then walks on.
  const walk = (start: number, arrivals: number[], last: Stop[]): Stop[] => [
    [start, -4.1, 0.55, 1.2],
    ...arrivals.map((at, i): Stop => [at - 0.02, GATES[i]! - 0.62, 0.55, 1.2]),
    ...last,
  ];
  const analystWalk = walk(0.13, ANALYST, [
    [0.37, GATES[2]! - 0.62, 0.55, 1.2],
    [0.42, 2.75, 0.55, 1.2],
    [0.54, 2.75, 0.55, 1.2],
    [0.6, 3, 0.55, 3],
  ]);
  const guestWalk = walk(0.57, GUEST, [
    [0.86, GATES[2]! - 0.62, 0.55, 1.2],
    [0.96, 0.6, 0.55, 3],
  ]);
  return {
    rest: 0.5,
    seconds: 16,
    pose(p, time, power) {
      screen.update(p, time, power);
      const analyst = along(p, analystWalk);
      const hop = Math.abs(Math.sin(p * 190)) * 0.1 * analyst.moving;
      const seenA = p > 0.12 ? smooth(0.12, 0.14, p) * smooth(0.64, 0.6, p) : 0;
      bodies.set(0, analyst.x, analyst.y + hop, analyst.z, [seenA, seenA * 1.3, seenA], TONE.green);
      heads.set(0, analyst.x, analyst.y + hop + 0.64, analyst.z, seenA, TONE.white);
      const guest = along(p, guestWalk);
      const step = Math.abs(Math.sin(p * 190)) * 0.1 * guest.moving;
      const denied = p > GUEST[2]! && p < 0.86;
      const shake = denied ? Math.sin(time * 18) * 0.04 : 0;
      const seenG = smooth(0.56, 0.58, p);
      bodies.set(
        1,
        guest.x + shake,
        guest.y + step,
        guest.z,
        [seenG, seenG * 1.3, seenG],
        TONE.red,
      );
      heads.set(1, guest.x + shake, guest.y + step + 0.64, guest.z, seenG, TONE.white);

      GATES.forEach((x, i) => {
        const pass = (at: number) => smooth(at - 0.02, at, p) * smooth(at + 0.06, at + 0.045, p);
        const blocked = i === 2 && denied;
        const open = Math.max(pass(ANALYST[i]!), i === 2 ? 0 : pass(GUEST[i]!));
        const color = blocked ? TONE.red : open > 0.05 ? TONE.green : TONE.amber;
        doors.set(
          i,
          x,
          0.95 + open * 0.8,
          1.2,
          [0.08, 1.6 * (1 - open * 0.94), 1.24],
          lamp(0.85, power, color),
        );
        doors.set(3 + i, x, 2, 2.12, [0.4, 0.16, 0.04], lamp(1, power, color));
      });
      for (let i = 0; i < 12; i++) {
        const shown = smooth(0.03 + i * 0.006, 0.06 + i * 0.006, p);
        const read = p > RESULT && p < SWITCH;
        const row = Math.floor(i / 3);
        // Row filter and column mask, on the same rows as the screen.
        const hidden = read && p > 0.46 && row % 2 === 1;
        const masked = read && p > 0.49 && i % 3 === 1;
        table.set(
          i,
          3.7 + ((i % 3) - 1) * 0.36,
          0.62 + (3 - row) * 0.33,
          1.2,
          shown * 0.29,
          hidden ? TONE.dim : masked ? TONE.amber : i % 3 ? TONE.blue : TONE.white,
        );
      }
      [doors, table, bodies, heads].forEach((pool) => pool.commit());
    },
  };
};
