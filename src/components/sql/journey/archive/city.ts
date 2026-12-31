import * as T from "three";
import { Model, group, pine, copper, brass, wood, oak, beam, cream, stone, pi } from "./model";
import { chapters } from "./chapters";

export const step = new T.Vector3(16, 2, -4.5);
const clay = 0xc84f2c,
  jade = 0x166c68,
  water = 0x35bac3;
const roofs = [
  pine,
  copper,
  clay,
  jade,
  copper,
  clay,
  jade,
  clay,
  pine,
  copper,
  clay,
  jade,
  copper,
  jade,
  copper,
  pine,
  jade,
];

export function approach(m: Model, g: T.Group) {
  // Stone ramp from the arch to the next plaza.
  for (let j = 0; j < 32; j++) {
    const f = j / 32,
      x = 6 + 6 * f,
      y = f * 2,
      z = -1.55;
    m.box(g, j % 2 ? stone : 0xe7b477, x, y - 0.12, z, 0.22, 0.24, 2.68);
    for (const s of [-1, 1]) m.box(g, cream, x, y + 0.05, z + s * 1.39, 0.22, 0.2, 0.24);
  }
  for (let i = 0; i < 3; i++) {
    const x = 7 + 2 * i;
    m.put(g, "arch", cream, x, 0.57 * i - 1.1, -0.3, 2.24, 2.24, 3);
    m.box(g, stone, x - 1, -2.35 + 0.29 * i, -1.53, 0.4, 2.8 + 0.6 * i, 2.55);
    m.box(g, wood, x, 0.93 + 0.66 * i, -0.2, 2.14, 0.09, 0.12, 0.32);
    m.box(g, wood, x - 1, 0.48 + 0.66 * i, -0.2, 0.12, 1, 0.12);
  }
}

export function terrace(m: Model, g: T.Group, n: number) {
  const { box, random, pick } = m;
  const high = n >= 12,
    craft = n >= 7 && !high;
  const tree = (x: number, z: number, h: number, y = 0) => {
    box(g, wood, x, y + 0.19 * h, z, 0.17, h * 0.38, 0.17);
    for (let i = 0; i < 3; i++)
      m.put(
        g,
        "ball",
        [0x316a42, 0x54883f, 0x8ca638][i]!,
        x + 0.04 * i,
        y + h * (0.43 + 0.17 * i),
        z,
        1.11 - 0.19 * i,
        h * 0.55,
        1.13 - 0.2 * i,
      );
  };
  box(g, 0xb28866, 3.94, -3.03, -0.2, 15.78, 6, 15);
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 22; j++) {
      const x = -3.46 + 1.1 * i + 0.21 * (j % 2),
        z = 6.96 - 0.66 * j;
      const road = Math.abs(z - 3 + Math.max(0, x - 1) * 0.43) < 1.64;
      box(
        g,
        road ? pick([0xf1c07d, 0xffd592, 0xf6c789]) : pick([stone, 0xe7c39e, 0xd5ac83, 0xe8bd95]),
        x,
        -0.065,
        z,
        1.09,
        0.14,
        0.65,
      );
    }
  for (let i = 0; i < 17; i++) {
    const x = -3 + random() * 15,
      z = -10 - random() * 17,
      y = high ? -2 + random() * 1.7 : random() * 4;
    m.put(g, "ball", pick([0x7e963f, 0x668e46, 0x779743]), x, y - 4, z, 8, 8, 8);
    tree(x - 1.67, z, 2 + random() * 3, y - 0.6);
    if (high && i % 2) continue;
    box(g, pick([cream, stone, 0xe29c61]), x, y + 0.3, z, 2.7, 3.5, 2.8);
    if (high) m.put(g, "ball", copper, x, y + 2, z, 3.2, 3, 3.2);
    else
      for (const s of [-1, 1])
        box(g, i % 3 ? clay : pine, x + s * 0.77, y + 2.23, z, 1.85, 0.22, 3.4, -s * 0.5);
    for (const a of [-0.86, 0, 0.86])
      box(g, m.night ? brass : wood, x + a, y + 1.24, z + 1.42, 0.39, 0.77, 0.1);
  }
  for (let i = 0; i < 8; i++)
    m.put(
      g,
      "cone",
      high ? 0x71939b : 0x649679,
      -8 + i * 4,
      -5,
      -33 - random() * 10,
      13,
      12 + random() * 19,
      14,
    );
  for (const [x, z, h] of [
    [-3.3, -4, 4],
    [-1.75, -2, 3.1],
    [4.9, -5, 5],
    [8, -5, 5.4],
    [8.65, 3.8, 3.8],
    [-3.47, 5, 2.7],
  ])
    tree(x!, z!, h!);
  for (const [x, z] of [
    [-2.6, 0.52],
    [4.74, 0.6],
    [4.73, 5.15],
    [-2.25, 5.4],
    [7.4, 2.1],
  ]) {
    box(g, wood, x!, 0.21, z!, 1.62, 0.38, 0.69);
    for (let i = 0; i < 21; i++) {
      const xx = x! + random() * 1.44 - 0.72,
        zz = z! + random() * 0.47 - 0.23,
        y = 0.52 + random() * 0.22;
      m.put(g, "ball", pick([0x5b882c, 0x427538, 0x96a737]), xx, y - 0.12, zz, 0.35, 0.46, 0.32);
      m.put(g, "ball", pick([clay, brass, cream, 0xf75456]), xx, y + 0.12, zz, 0.16, 0.16, 0.16);
    }
  }
  // Small neighborhood landmarks behind the shop.
  if (craft) {
    for (const x of [-2.85, 7.92]) {
      m.put(g, "round", wood, x, 2, -7, 1, 6, 1);
      for (let i = 0; i < 5; i++) m.put(g, "round", stone, x, 1 + i, -7, 1.14, 0.17, 1.14);
      for (let i = 0; i < 4; i++)
        m.put(g, "ball", 0xecd8ba, x - i * 0.37, 5.6 + i * 0.5, -7, 0.6 + i * 0.2, 0.74, 0.72);
    }
  } else if (high) {
    for (const s of [-1, 1]) {
      const x = 2 + s * 5;
      m.put(g, "round", cream, x, 1.1, -6, 2.1, 3, 2.1);
      m.put(g, "ball", jade, x, 2.65, -6, 2.24, 2, 2.24);
      m.put(g, "round", brass, x, 3.82, -6, 0.45, 2.95, 0.45, s * 0.9);
      m.put(g, "round", beam, x - s * 1.1, 4.7, -6, 0.76, 0.33, 0.76, s * 0.9);
    }
  } else {
    for (let i = 0; i < 11; i++) {
      const x = -4 + i * 1.1,
        y = 3.4 + 0.04 * (i - 5) ** 2;
      box(g, wood, x, y, -4, 1.21, 0.05, 0.07, (i - 5) * 0.073);
      m.put(g, "flag", [clay, brass, copper, cream][i % 4]!, x, y - 0.16, -4, 0.5, 0.63, 1, pi);
    }
  }
  for (const x of [-2.76, 5.73]) {
    box(g, beam, x, 1, 5.62, 0.1, 2, 0.1);
    m.lamp(g, x, 2.15, 5.62);
  }
  if (n < 16) approach(m, g);
}

export function landmark(m: Model, parent: T.Group, n: number) {
  const g = group(parent, 2, 0, 0),
    { box } = m,
    roof = roofs[n]!,
    high = n >= 12,
    twins = n === 5 || n === 3,
    workshop = n >= 7 && !high;
  const lit = m.night ? 0xffbb52 : 0x2d6463;
  const round = (color: number, x: number, y: number, z: number, d: number, h: number) =>
    m.put(g, "round", color, x, y, z, d, h, d);
  const dial = (x: number, y: number, z: number, d: number) => {
    m.put(g, "round", cream, x, y, z, d, 0.18, d, 0, 0, pi / 2);
    m.put(g, "ring", brass, x, y, z + 0.11, d, d, 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6;
      box(
        g,
        beam,
        x + Math.sin(a) * d * 0.38,
        y + Math.cos(a) * d * 0.38,
        z + 0.12,
        0.045,
        0.11,
        0.05,
        -a,
      );
    }
    box(g, pine, x - 0.09, y + 0.13, z + 0.14, 0.057, 0.38, 0.05, 0.61);
    box(g, pine, x + 0.18, y + 0.12, z + 0.15, 0.057, 0.5, 0.05, -0.99);
  };
  const tower = (x: number, y: number, z: number, d: number) => {
    round(stone, x, y * 0.5, z, d, y);
    for (const h of [0.22, y - 0.87, y - 0.14]) round(cream, x, h, z, d + 0.19, 0.17);
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 5;
      box(
        g,
        lit,
        x + (Math.sin(a) * d) / 2,
        y - 0.52,
        z + (Math.cos(a) * d) / 2,
        0.23,
        0.48,
        0.09,
        0,
        a,
      );
    }
    m.put(g, "cone", roof, x, y + 0.88, z, d + 0.51, 1.86, d + 0.51);
    round(brass, x, y + 1.95, z, 0.065, 0.88);
    m.put(g, "flag", clay, x + 0.32, y + 2.14, z, 0.45, 0.86, 1, -pi / 2);
  };
  if (twins) {
    for (const s of [-1, 1]) tower(s * 1.98, 4.5, -1.48, 1.55);
    m.put(g, "arch", cream, 0, 1.44, -1.18, 3.8, 3.84, 9);
    box(g, stone, 0, 3.51, -1.5, 4, 0.51, 1.76);
    for (let i = -5; i <= 5; i++) box(g, cream, i * 0.33, 3.93, -1.51, 0.19, 0.43, 1.61);
    if (n === 5) {
      box(g, water, 0, 0.08, 0.05, 2.73, 0.08, 3);
      for (const z of [-0.58, 0.84]) {
        m.put(g, "arch", oak, 0, 0.02, z, 3.5, 1.46, 2.5);
        for (let i = -8; i <= 8; i++)
          box(g, wood, i * 0.21, 0.78 - 0.008 * i * i, z, 0.21, 0.1, 0.66, -i * 0.08);
      }
    }
  } else {
    box(g, high ? cream : stone, 0, 1.93, -2.15, 5, 3.84, 3.67);
    box(g, beam, 0, 1.61, -0.23, 4.65, 3.12, 0.33);
    for (let i = -10; i <= 10; i++) box(g, wood, i * 0.218, 1.6, -0.04, 0.206, 3.06, 0.12);
    for (const y of [0.23, 3.17, 3.84]) box(g, cream, 0, y, -1.78, 5.32, 0.2, 4.33);
    if (high) {
      round(cream, 0, 4.3, -1.91, 4.76, 0.85);
      round(brass, 0, 4.78, -1.91, 4.95, 0.16);
      m.put(g, "ball", roof, 0, 4.66, -1.91, 5.06, n === 15 ? 5.5 : 3.8, 5.06);
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        box(g, lit, 2.37 * Math.sin(a), 4.34, -1.91 + 2.37 * Math.cos(a), 0.5, 0.54, 0.09, 0, a);
        m.put(g, "arch", brass, 0, 4.72, -1.91, 5.25, n === 15 ? 5.65 : 4.05, 0.89, 0, a);
      }
      round(brass, 0, 6.92, -1.91, 0.09, 1.32);
      m.put(g, "ring", brass, 0, 7.59, -1.91, 0.67, 0.67, 1.7);
      if (n === 15 || n === 16)
        for (let i = 0; i < 3; i++)
          m.put(g, "ring", brass, 0, 5.74, -1.91, 6.57, 4.3, 1.5, i * 0.52 - 0.52, 0.16, 1.03);
      if (n === 12) m.put(g, "round", brass, -1, 5.44, -0.24, 0.67, 3.4, 0.67, 0.91);
    } else {
      const rise = n === 4 ? 1.87 : 1.19;
      for (let i = 0; i < 12; i++)
        box(g, stone, 0, 3.93 + (i * rise) / 12, -2.1, 5.04 - i * 0.41, rise / 11, 3.81);
      for (const s of [-1, 1]) {
        const a = -s * Math.atan(rise / 2.52);
        box(
          g,
          roof,
          s * 1.41,
          3.9 + rise * 0.43,
          -1.88,
          Math.hypot(2.86, rise * 1.13),
          0.25,
          4.85,
          a,
        );
        for (let i = 0; i < 14; i++)
          box(
            g,
            i % 2 ? roof : pine,
            s * 1.4,
            4.02 + rise * 0.43,
            0.48 - i * 0.35,
            Math.hypot(2.86, rise * 1.13),
            0.07,
            0.055,
            a,
          );
        box(
          g,
          cream,
          s * 1.4,
          3.9 + rise * 0.43,
          0.6,
          Math.hypot(2.86, rise * 1.13),
          0.19,
          0.16,
          a,
        );
      }
      if (n === 9) {
        tower(0, 6.38, -1.28, 2.16);
        dial(0, 5.43, -0.04, 1.51);
      } else if (n === 6 || n === 4) tower(n === 6 ? 1.39 : 0, 5.5, -2, 1.55);
      else if (workshop) {
        box(g, wood, 1.48, 4.35, -1.65, 0.59, 2.92, 0.62);
        for (let j = 0; j < 4; j++) box(g, clay, 1.48, 5.14 + j * 0.19, -1.65, 0.75, 0.15, 0.78);
      }
      if (n !== 9) {
        const emblem = ["", "ID", "?", "", "Σ", "", "()", "Aa", "÷", "", "⇄", ""][n]!;
        if (emblem) m.sign(g, 0, 4.31, 0.51, 0.92, emblem);
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 2.29;
    if (high) round(cream, x, 1.69, 0.34, 0.37, 3.11);
    else box(g, wood, x, 1.67, 0.27, 0.31, 3.2, 0.39);
    for (const y of [0.19, 0.43, 2.92, 3.16])
      box(g, y === 0.43 ? brass : cream, x, y, 0.29, 0.52, 0.19, 0.59);
    m.lamp(g, x, 2.41, 0.75, 0.94);
  }
  box(g, beam, 0, 3.35, 0.36, 5.14, 0.33, 0.6);
  m.sign(g, 0, 3.35, 0.73, 3.02, chapters[n]!.name.replace(/^The /, ""));
  if ([1, 2, 7, 10].includes(n))
    for (let i = 0; i < 14; i++) {
      const x = -2.47 + i * 0.38,
        c = i % 2 ? cream : roof;
      box(g, c, x, 3.91, 0.54, 0.38, 0.13, 1.46, 0, 0, 0.28);
      m.put(g, "round", c, x, 3.71, 1.22, 0.38, 0.17, 0.38, 0, 0, pi / 2);
    }
  // Working furniture and tools. Keep the front edge clear for the cards.
  if (!twins) {
    for (const x of [-1.67, 1.67]) box(g, wood, x, 0.49, 0.82, 0.26, 0.95, 0.57);
    box(g, n === 16 ? brass : oak, 0, 0.95, 0.76, 4.31, 0.17, 1.33);
    box(g, beam, 0, 0.81, 0.76, 4.34, 0.11, 1.35);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.56;
      if ([1, 4, 6, 16].includes(n)) {
        for (let j = 0; j < 3; j++) {
          box(g, j % 2 ? oak : wood, x, 1.28 + j * 0.58, 0.27, 0.52, 0.54, 0.53);
          box(g, brass, x, 1.28 + j * 0.58, 0.56, 0.18, 0.07, 0.08);
        }
      } else if (n === 2 || high)
        for (let j = 0; j < 4; j++) {
          const h = 0.67 + m.random() * 0.65;
          box(
            g,
            m.pick([pine, clay, copper, brass]),
            x + j * 0.13 - 0.2,
            1.03 + h / 2,
            0.18,
            0.11,
            h,
            0.3,
          );
          box(g, cream, x + j * 0.13 - 0.2, 1.05 + h - 0.1, 0.34, 0.1, 0.05, 0.01);
        }
    }
  }
  if (n === 3)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) box(g, oak, s * (0.87 + i * 0.18), 1.05, 0.15, 0.16, 1.98, 0.19);
  if (n === 8) {
    round(brass, 0, 1.84, 0.68, 0.12, 1.62);
    box(g, brass, 0, 2.56, 0.68, 3.35, 0.1, 0.12);
    for (const s of [-1, 1]) {
      round(brass, s * 1.26, 1.46, 0.68, 1.32, 0.13);
      for (const a of [-1, 1])
        box(g, brass, s * 1.26 + a * 0.3, 2, 0.68, 0.04, 1.26, 0.05, a * 0.51);
    }
  }
  if (n === 11) {
    m.put(g, "round", jade, 0, 1.82, 0.42, 2.53, 0.55, 2.53, 0, 0, pi / 2);
    for (let j = 0; j < 4; j++) box(g, brass, 0, 1.82, 0.75, 0.07, 2.14, 0.07, (j * pi) / 4);
    m.put(g, "ring", brass, 0, 1.82, 0.76, 2.38, 2.38, 3);
  }
  if (n === 7 || n === 10) {
    for (const x of [-1.46, 1.46]) round(brass, x, 1.88, 0.55, 0.15, 1.74);
    box(g, pine, 0, 2.76, 0.55, 3.31, 0.28, 0.48);
    for (let j = 0; j < 6; j++) round(beam, 0, 2.14 + j * 0.11, 0.55, 0.38, 0.07);
    box(g, brass, 0, 2.05, 0.55, 2.35, 0.21, 0.71);
  }
  if (n === 9) dial(0, 1.96, 0.37, 1.73);
  if (n === 13 || n === 14)
    for (let i = 0; i < 5; i++) {
      const h = n === 13 ? [1, 0.66, 0.34, 0.34, 0.08][i]! : i * 0.24 + 0.1;
      box(g, n === 13 ? stone : water, (i - 2) * 0.81, 1 + h / 2, 0.88, 0.8, h, 0.86);
      box(g, n === 13 ? brass : 0x98eee4, (i - 2) * 0.81, 1 + h, 0.88, 0.79, 0.06, 0.9);
    }
  if (n === 16) {
    // The summit has two open reading galleries around the delivery desk.
    for (const s of [-1, 1]) {
      const x = s * 3.46;
      round(cream, x, 1.55, -1, 1.86, 3.1);
      round(brass, x, 3.09, -1, 2.13, 0.14);
      m.put(g, "ball", copper, x, 3.14, -1, 2.09, 2.3, 2.09);
      for (const y of [0.6, 1.52, 2.44]) {
        for (let i = -3; i <= 3; i++)
          box(g, m.pick([pine, clay, oak, brass]), x + 0.19 * i, y, -0.05, 0.17, 0.62, 0.29);
        box(g, wood, x, y - 0.34, 0.02, 1.48, 0.1, 0.42);
      }
      m.lamp(g, x, 3.02, 0.04, 0.8);
    }
    // Open book and ribbon above the portico.
    for (const s of [-1, 1]) {
      box(g, wood, s * 0.49, 4.34, 0.87, 1.04, 0.91, 0.13, s * 0.17);
      box(g, cream, s * 0.48, 4.36, 0.98, 0.96, 0.82, 0.13, s * 0.17);
      for (let j = 0; j < 4; j++)
        box(g, oak, s * 0.48, 4.2 + j * 0.12, 1.06, 0.66, 0.032, 0.04, s * 0.17);
    }
    box(g, clay, 0, 4.19, 1.12, 0.095, 1, 0.05);
  }
  if (n === 14) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = s * (2.7 + 0.22 * j),
          y = 2.24 - 0.54 * j;
        round(cream, x, y / 2, 0.11, 0.92, y);
        round(water, x, y, 0.11, 0.85, 0.1);
        box(g, water, x, y - 0.26, 0.56, 0.52, 0.58, 0.07);
        m.put(g, "ball", 0xb2efed, x, y - 0.55, 0.54, 0.66, 0.19, 0.23);
      }
    }
  }
  if (n === 12) {
    m.put(g, "ring", brass, 0, 2.17, 0.72, 1.45, 1.45, 2);
    box(g, brass, 0.72, 1.45, 0.72, 0.15, 0.89, 0.1, 0.78);
  }
  if (n === 13)
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.85,
        y = 4.3 - 0.18 * Math.abs(i);
      box(g, brass, x, 4.55, 0.64, 0.056, 1.58, 0.09);
      box(g, i % 2 ? clay : pine, x, y, 0.73, 0.66, 1.07, 0.09);
      m.put(g, "flag", i % 2 ? clay : pine, x, y - 0.55, 0.73, 0.76, 0.74, 1, pi);
      m.put(g, "ring", brass, x, y, 0.82, 0.44, 0.44, 1.1);
    }
  return g;
}
