import * as T from "three";
import { Model, group, beam, brass, wood, oak, cream, stone, copper, pine, pi } from "./model";

export const bays = [0.92, 3.28];
export const slots = [
  [0.92, 1.63],
  [3.28, 1.63],
  [3.28, 0.79],
] as const;

export function storehouse(m: Model, parent: T.Group) {
  const g = group(parent);
  const box = m.box;
  const center = 2.1;
  box(g, stone, center, 1.85, -2.3, 5.14, 3.7, 4.4);
  for (let j = 0; j < 2; j++)
    box(
      g,
      j ? cream : 0xb39273,
      center,
      0.065 + j * 0.13,
      0.17,
      5.74 - j * 0.27,
      0.13,
      1.22 - j * 0.3,
    );
  // A steep tiled gable with copper seams and a timber truss.
  const angle = 0.49;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const x = 0.125 + j * 0.24;
      box(
        g,
        j % 2 ? 0x318d80 : 0x349e8a,
        center + x * side,
        5.34 - x * Math.tan(angle),
        -2,
        0.31,
        0.16,
        5.42,
        -side * angle,
      );
      box(
        g,
        pine,
        center + x * side,
        5.23 - x * Math.tan(angle),
        0.7,
        0.31,
        0.19,
        0.08,
        -side * angle,
      );
    }
    for (let j = 0; j < 12; j++)
      box(
        g,
        0x5cb99c,
        center + side * 1.44,
        4.69,
        -4.65 + j * 0.48,
        3.28,
        0.066,
        0.053,
        -side * angle,
      );
    box(g, beam, center + side * 1.44, 4.45, 0.73, 3.35, 0.18, 0.17, -side * angle);
    box(g, brass, center + side * 1.44, 4.56, 0.83, 3.35, 0.048, 0.04, -side * angle);
    box(g, wood, center + side * 1.36, 4.02, 0.32, 1.06, 0.12, 0.16, -side * 0.8);
    box(g, beam, center + side * 2.77, 3.73, -2, 0.19, 0.19, 5.54);
  }
  box(g, pine, center, 5.42, -2, 0.21, 0.21, 5.62);
  for (let i = 0; i < 15; i++)
    box(g, i % 2 ? stone : 0xe5b97f, center, 3.71 + i * 0.1, -2.05, 5.19 - i * 0.346, 0.105, 4.31);
  box(g, wood, center, 3.64, 0.2, 5.52, 0.25, 0.56);
  box(g, brass, center, 3.78, 0.5, 5.44, 0.046, 0.055);
  box(g, beam, center, 4.38, 0.25, 0.2, 1.36, 0.25);
  // Gold key seal
  m.put(g, "round", pine, center, 4.3, 0.48, 1.1, 0.24, 1.1, 0, 0, pi / 2);
  m.put(g, "ring", brass, center, 4.3, 0.61, 1.11, 1.11, 1);
  m.put(g, "ring", brass, center, 4.49, 0.64, 0.37, 0.37, 1);
  box(g, brass, center, 4.12, 0.64, 0.079, 0.46, 0.07);
  for (const y of [3.96, 4.09]) box(g, brass, center + 0.083, y, 0.64, 0.19, 0.072, 0.07);
  m.put(g, "ball", brass, center, 5.6, 0.66, 0.21, 0.26, 0.21);
  // A small cupola above the ridge.
  box(g, beam, center, 5.59, -2.12, 0.94, 0.95, 0.94);
  for (let i = 0; i < 4; i++)
    box(g, m.night ? 0xffc051 : oak, center - 0.3 + i * 0.2, 5.74, -1.64, 0.11, 0.46, 0.03);
  m.put(g, "cone", copper, center, 6.36, -2.12, 2.03, 0.95, 2.03, 0, pi / 4);
  m.put(g, "round", brass, center, 7, -2.12, 0.046, 0.86, 0.046);
  m.put(g, "flag", 0xdd4a27, center + 0.31, 7.23, -2.12, 0.45, 0.81, 1, -pi / 2);
  for (const x of bays) {
    box(g, beam, x, 1.53, 0, 2.21, 2.62, 0.19);
    m.put(g, "round", wood, x, 2.39, 0.055, 2.11, 0.12, 2.11, 0, 0, pi / 2);
    m.put(g, "arch", cream, x, 2.34, 0.25, 2.35, 2.35, 3.75);
    for (let j = -4; j <= 4; j++) {
      box(g, oak, x, 2.34, 0.14, 0.048, 1.89, 0.05, j * 0.32);
    }
    box(g, 0x412623, x, 1.42, 0.17, 2.1, 2.28, 0.08);
    for (let row = 0; row < 3; row++) {
      const y = 0.36 + row * 0.84;
      box(g, oak, x, y, 0.35, 2.15, 0.11, 0.55);
      box(g, brass, x, y + 0.045, 0.637, 2.1, 0.025, 0.025);
      for (let j = 0; j < 18; j++) {
        const h = 0.42 + m.random() * 0.22;
        const xx = x - 0.98 + j * 0.114;
        const color = m.pick([0xb8422e, 0x276e68, 0xdda350, 0xb27149, 0x615978, 0xf9d492]);
        box(g, color, xx, y + h / 2 + 0.045, 0.34, 0.102, h, 0.22);
        box(g, cream, xx, y + h - 0.057, 0.455, 0.09, 0.044, 0.016);
      }
    }
    m.sign(g, x, 2.75, 0.55, 1.79, x === bays[0] ? "Customers" : "Orders");
  }
  for (const x of [-0.26, center, 4.46]) {
    box(g, wood, x, 1.48, 0.34, 0.23, 2.53, 0.38);
    for (let i = 0; i < 3; i++)
      box(g, i === 2 ? cream : stone, x, 0.36 + 0.22 * i, 0.37, 0.4 - i * 0.04, 0.205, 0.53);
    box(g, cream, x, 2.34, 0.35, 0.4, 0.18, 0.53);
    m.lamp(g, x, 2.13, 0.74, 0.8);
  }
  return g;
}

export function gate(m: Model, parent: T.Group) {
  const g = group(parent, 6, 0.06, -0.88);
  for (const s of [-1, 1]) {
    const x = 1.17 * s;
    for (let j = 0; j < 9; j++)
      m.box(g, j % 2 ? stone : cream, x, 0.17 + j * 0.32, 0, 0.47, 0.31, 0.51);
    m.box(g, pine, x, 2.95, 0, 0.6, 0.19, 0.66);
    m.lamp(g, x, 3.25, 0);
  }
  m.put(g, "arch", wood, 0, 2, 0, 2.68, 2.68, 2);
  m.sign(g, 0, 2.57, 0.22, 2.09, "Commit Gate");
  const doors = [-1, 1].map((s) => {
    const door = group(g, s * 0.975, 0.06, 0);
    for (let j = 0; j < 6; j++) {
      const x = -s * (0.08 + j * 0.16);
      m.box(door, wood, x, 0.86, 0, 0.126, 1.59, 0.13);
      m.put(door, "cone", brass, x, 1.76, 0, 0.185, 0.28, 0.185);
    }
    for (const y of [0.36, 1.38]) m.box(door, pine, -0.48 * s, y, 0.085, 0.95, 0.14, 0.072);
    m.put(door, "ball", brass, -s * 0.84, 0.935, 0.125, 0.2, 0.21, 0.16);
    return door;
  });
  return (open: number) =>
    doors.forEach((door, i) => (door.rotation.y = (i ? -0.5 : 0.5) * pi * open));
}
