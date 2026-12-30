import * as T from "three";
import { Model, group, brass, cream, pine } from "./model";
import { chapters } from "./chapters";
import { SAMPLES } from "../samples";
import { cards as records } from "./records";

export function ease(x: number) {
  const p = Math.min(1, Math.max(0, x));
  return p * p * (3 - 2 * p);
}
const mix = T.MathUtils.lerp;
const orders = SAMPLES.orders.rows;
/** Where a customer or an order sits in the cart's pile, or -1 if the cart does not carry it. */
const inCart = (title: string) => records.findIndex((record) => record.title === title);
const order = (id: string | null) => inCart("#" + id);
// A reusable set of physical cards. Reprint only on a change of value.
function slip(m: Model, g: T.Group) {
  const obj = group(g);
  m.box(obj, cream, 0, 0, 0, 1, 0.69, 0.042);
  const { ctx, map } = m.print(obj, 0, 0, 0.022, 1, 0.69, (c) => c.clearRect(0, 0, 512, 354));
  let previous = "";
  return {
    obj,
    write(a: string, b: string, c: string) {
      const key = a + "|" + b + "|" + c;
      if (key === previous) return;
      previous = key;
      ctx.fillStyle = "#fff6df";
      ctx.fillRect(0, 0, 512, 354);
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 512, 145);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff9ee";
      ctx.font = "bold 99px Arial";
      ctx.fillText(a, 256, 109, 473);
      ctx.fillStyle = "#35251d";
      ctx.font = "bold 108px Arial";
      ctx.fillText(b, 256, 293, 476);
      map.needsUpdate = true;
    },
  };
}
// Each stop in `steps.ts` falls where these motions are at rest. Change both together.
export function motions(m: Model, parent: T.Group) {
  const g = group(parent, 2, 0, 0),
    cards = Array.from({ length: 14 }, () => slip(m, g));
  // Keep the highest card below the lintel even in the close-up view.
  g.scale.y = 0.88;
  g.position.y = 0.12;
  const lens = group(g, 0, 1.85, 1.76);
  for (const s of [-1, 1]) {
    m.box(lens, brass, s, 0.01, 0, 0.07, 0.92, 0.05);
    m.box(lens, brass, 0, 0.48 * s, 0, 2.08, 0.07, 0.05);
  }
  const seal = group(g, 1.38, 2.67, 1.62);
  m.put(seal, "ring", brass, 0, 0, 0, 0.64, 0.64, 2);
  m.box(seal, pine, 0, -0.06, 0, 0.15, 0.37, 0.08, 0.74);
  m.box(seal, pine, 0.12, 0.05, 0, 0.13, 0.49, 0.08, -0.59);
  const levels = Array.from({ length: 5 }, (_, i) => {
    const bar = group(g, (i - 2) * 0.81, 1, 1.44);
    m.box(bar, 0x249dbf, 0, 0.5, 0, 0.78, 1, 0.12);
    m.box(bar, 0x9ffaff, 0, 1, 0.01, 0.78, 0.05, 0.15);
    return bar;
  });
  const from = new T.Vector3();
  /**
   * `pick` gives the place of a record in the cart, in world space. Returns the records that have
   * left it, so that the cart can hide them.
   */
  return (n: number, t: number, commit: boolean, pick: (i: number, to: T.Vector3) => void) => {
    const taken = new Set<number>();
    g.visible = n > 0 && t > 0;
    if (!g.visible) return taken;
    g.updateWorldMatrix(true, false);
    cards.forEach((c) => (c.obj.visible = false));
    let index = 0;
    const at = (start: number, d = 0.13) => ease((t - start) / d);
    const red = "#aa3e22",
      green = "#096659",
      gold = "#915400";
    const lift = at(0.035, 0.16);
    // Records fly out of the cart as `out` goes from 0 to 1. Anything the query makes itself, such
    // as a count, was never in the cart, so it has no `out` and grows in its place.
    const card = (
      x: number,
      y: number,
      a: string,
      b: string,
      size = 1,
      color = green,
      { z = 1.5, out = 1, record = -1 } = {},
    ) => {
      if (out > 0 && record >= 0) taken.add(record);
      if (size < 0.01 || out === 0) return;
      const { obj, write } = cards[index++]!;
      obj.visible = true;
      obj.position.set(x, y, z + index * 0.009);
      if (out < 1) {
        pick(record, from);
        obj.position.lerpVectors(g.worldToLocal(from), obj.position, out);
        obj.position.y += Math.sin(Math.PI * out) * 0.62;
      }
      obj.rotation.z = (out - 1) * 0.36;
      obj.scale.setScalar(mix(0.5, size, out));
      write(a, b, color);
    };
    const grow = at(0.055, 0.21);
    const rows = chapters[n]!.rows;
    lens.visible = n === 12;
    seal.visible = n === 11 && commit && t > 0.75;
    levels.forEach((bar) => (bar.visible = n === 14));
    switch (n) {
      case 1:
        ["integer", "text", "text"].forEach((type, i) => {
          const x = (i - 1) * 1.43,
            p = at(0.12 + i * 0.21, 0.23);
          card(x, 2.5, ["id", "name", "city"][i]!, type, 1.27 * grow, gold);
          card(x, 1.48, ["3", "Cleo", "NULL"][i]!, i === 2 ? "missing" : type, 1.26, green, {
            out: p,
            record: inCart("Cleo"),
          });
        });
        break;
      case 2: {
        card(0, 2.74, "FROM", "orders", grow * (1 - at(0.28)), gold);
        const sorted = [1, 2, 0, 4, 5, 3];
        orders.forEach(([id, , item, price], i) => {
          const keep = price !== null,
            rank = sorted[i]!,
            p = at(0.49, 0.23),
            win = rank < 2;
          const x = mix((i - 2.5) * 0.77, (rank - 2.5) * 0.77, p);
          const end = at(0.75, 0.2);
          const scale = keep ? (win ? 1 : 1 - end) : 1 - at(0.25);
          card(
            mix(x, rank * 1.74 - 0.87, end),
            1.57 + Math.sin(p * Math.PI) * i * 0.19,
            t < 0.44 ? "#" + id : item,
            price ?? "NULL",
            scale * (0.74 + (win ? 0.86 * end : 0)),
            keep ? green : red,
            { out: lift, record: order(id) },
          );
        });
        break;
      }
      case 3:
        orders.forEach(([id, , item, price], i) => {
          const pass = Number(price) > 30,
            p = at(0.08 + i * 0.148, 0.148);
          const k = i === 0 ? 0 : 1;
          card(
            pass ? 0.89 + k * 1.12 : [-1.64, -0.48][i === 1 || i === 4 ? 0 : 1]!,
            pass ? 1.85 : i < 4 ? 2.29 : 1.43,
            item + " " + (price ?? "NULL"),
            price === null ? "UNKNOWN" : pass ? "TRUE" : "FALSE",
            1.06,
            pass ? green : red,
            { out: p, record: order(id) },
          );
        });
        break;
      case 4:
        orders.slice(0, 5).forEach(([id, c], i) => {
          const p = at(0.18 + i * 0.056, 0.23),
            r = at(0.65),
            k = Number(c) - 2;
          card(
            mix((i - 2) * 0.91, k * 1.52, p),
            mix(2.72, 1.43 + (i === 2 || i === 4 ? 0.56 : 0), p),
            "#" + id,
            "ID " + c,
            0.89 * (1 - r),
            green,
            { out: lift, record: order(id) },
          );
        });
        [2, 2, 1].forEach((count, i) =>
          card(
            (i - 1) * 1.53,
            1.74 - at(0.81) * (i === 2 ? 1 : 0),
            "ID " + (i + 1),
            count + " " + (count > 1 ? "orders" : "order"),
            1.38 * at(0.65) * (i === 2 ? 1 - at(0.83) : 1),
            i === 2 ? red : green,
          ),
        );
        break;
      case 5:
        rows.forEach(([name, item], i) => {
          const x = ((i % 3) - 1) * 1.45,
            y = i < 3 ? 2.45 : 1.4,
            start = 0.08 + i * 0.148,
            p = at(start, 0.148);
          const id = [1, 1, 2, 2, 3, 4][i]!;
          // The customer lands first, then the matching order flies in to join it.
          card(
            x,
            y,
            name! + " · " + id,
            p === 1 ? item! : "?",
            1.31,
            item === "NULL" ? gold : green,
            { out: at(start, 0.07), record: inCart(name!) },
          );
          if (item !== "NULL")
            card(x, y, item!, "ID " + id, p < 1 ? 1.15 : 0, red, {
              z: 1.7,
              out: at(start + 0.056, 0.092),
              record: order(orders.find((row) => row[2] === item)![0]),
            });
        });
        break;
      case 6:
        card(0, 2.64, "AVG", t < 0.36 ? "195 / 5" : "39", 1.32 * grow, gold);
        orders.forEach(([id, , item, price], i) => {
          const p = at(0.46 + i * 0.043, 0.2),
            pass = Number(price) > 39;
          card(
            mix((i - 2.5) * 0.77, i === 0 ? -0.86 : 0.86, p),
            1.49,
            item,
            price ?? "NULL",
            0.74 + (pass ? 0.7 * p : -0.74 * p),
            pass ? green : red,
            { out: at(0.32), record: order(id) },
          );
        });
        break;
      case 7: {
        const i = [0.3, 0.52, 0.74].filter((v) => t > v).length;
        card(
          0,
          1.6 + 0.19 * Math.abs(Math.sin(t * 14)),
          ["label", "TRIM", "SPLIT", "INITCAP"][i]!,
          ["· · ada/vip · ·", "ada/vip", "ada", "Ada"][i]!,
          1.94,
          green,
          { out: lift, record: inCart("Ada") },
        );
        break;
      }
      case 8:
        [3, 0].forEach((divisor, i) => {
          const p = at(0.28 + i * 0.21, 0.21);
          card(
            (i ? 1 : -1) * 1.2,
            2.04 - 0.16 * p,
            "40 ÷ " + divisor,
            p === 1 ? (i ? "NULL" : "13.3") : "Helmet",
            1.46,
            i ? gold : green,
            { out: lift, record: order("101") },
          );
          card((i ? 1 : -1) * 1.2, 1.08, "> 10", i ? "NULL" : "TRUE", 1.08 * at(0.74));
        });
        break;
      case 9:
        rows.forEach(([day, count], i) => {
          card(
            1.52 * (i - 1),
            1.5,
            day!,
            i === 1 && t < 0.74 ? "?" : count! + " orders",
            1.38 * grow,
            i === 1 ? gold : green,
          );
          if (i !== 1)
            for (let j = 0; j < 2; j++) {
              const p = at(0.21 + i * 0.13 + j * 0.09, 0.17);
              card(1.52 * (i - 1), 2.27 + j * 0.37, "March", "#" + (101 + i + j), 0.83, red, {
                out: p,
                record: order(String(101 + i + j)),
              });
            }
        });
        break;
      case 10:
        rows.forEach(([label, value], i) => {
          const p = at(0.25 + i * 0.28, 0.26);
          card(
            (i ? 1 : -1) * 1.14 * p,
            2.45 - 0.86 * p,
            p < 1 ? "text" : i ? "invalid" : "integer",
            p < 1 ? "‘" + label + "’" : value!,
            1.53,
            i ? red : green,
            { out: lift },
          );
        });
        break;
      case 11:
        [40, 25].forEach((v, i) => {
          const p = at(0.21),
            reverse = commit ? 0 : at(0.66, 0.2);
          card(
            (i ? 1 : -1) * (0.93 - 0.21 * p + 0.21 * reverse),
            1.68,
            "#" + (101 + i),
            String(Math.round(v + 5 * (p - reverse))),
            1.39,
            t > 0.64 && !commit ? red : green,
            { out: lift, record: order(String(101 + i)) },
          );
        });
        card(
          0,
          2.79,
          t < 0.63 ? "BEGIN" : commit ? "COMMIT" : "ROLLBACK",
          t < 0.63 ? "+5" : "Both rows",
          1.26 * grow,
          gold,
        );
        break;
      case 12: {
        const frame = at(0.33, 0.1) + at(0.53, 0.1) + at(0.73, 0.1);
        lens.scale.x = 0.51 + 0.49 * Math.min(1, frame);
        lens.position.x = -1.59 + 1.06 * frame - 0.53 * Math.min(1, frame);
        rows.forEach(([id, sum], i) => {
          const x = (i - 1.5) * 1.06;
          card(x, 1.85, "#" + id, orders[i]![3]!, 1, green, { out: lift, record: order(id!) });
          card(x, 2.71, "Sum", sum!, at(0.2 + i * 0.2), gold);
        });
        break;
      }
      case 13:
        rows.forEach(([item, rn, r, d], i) => {
          const p = at(0.16 + i * 0.094, 0.21);
          const start = [2, 0, 3, 4, 1][i]!;
          card(
            mix((start - 2) * 0.91, (i - 2) * 0.91, p),
            mix(2.87, 1.52 + 0.29 * (5 - Number(r)), p),
            item!,
            t < 0.751 ? ["90", "40", "25", "25", "15"][i]! : rn + " " + r + " " + d,
            0.89,
            r === "3" ? gold : green,
            { out: lift, record: order(orders.find((row) => row[2] === item)![0]) },
          );
        });
        break;
      case 14:
        rows.forEach(([id, sum], i) => {
          const p = at(0.12 + i * 0.145, 0.145),
            h = (1.56 * Number(sum)) / 195;
          levels[i]!.scale.y = Math.max(0.001, h * p);
          card((i - 2) * 0.81, 1.39 + h * p, "#" + id, sum!, 0.89, green, {
            z: 1.64,
            out: p,
            record: order(id!),
          });
        });
        break;
      case 15: {
        let detail = 0;
        rows.forEach(([id, item, sum]) => {
          const grand = id === "NULL",
            sub = item === "NULL",
            k = detail;
          if (!sub) detail++;
          const x = grand ? 0 : sub ? (id === "1" ? -0.77 : 1.54) : (k - 1) * 1.54;
          const p = at(grand ? 0.74 : sub ? 0.47 : 0.1 + k * 0.07, 0.2);
          card(
            x,
            1.37 + (grand ? 1.62 : sub ? 0.81 : 0) * p,
            grand ? "All" : sub ? "ID " + id : item!,
            sum!,
            sub ? p * 1.12 : 1.12,
            sub ? gold : green,
            sub ? {} : { out: p, record: order(orders.find((row) => row[2] === item)![0]) },
          );
        });
        break;
      }
      case 16:
        // The whole cart goes into the hall before the camera rises.
        records.forEach((row, i) =>
          card(
            ((i % 4) - 1.5) * 1.05,
            i < 4 ? 2.3 : 1.5,
            row.title,
            row.detail!,
            1 - at(0.2, 0.05),
            row.order ? red : green,
            { out: at(0.005 + i * 0.008, 0.1), record: i },
          ),
        );
        break;
    }
    return taken;
  };
}
