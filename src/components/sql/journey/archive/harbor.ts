import * as T from "three";
import { Model, group, beam, brass, wood, oak, cream, stone, copper, pine, pi } from "./model";

export function skiff(m: Model, sea: T.Group, x: number, z: number, s: number, red: boolean) {
  const g = group(sea, x, -0.55, z);
  g.scale.setScalar(s);
  g.rotation.y = 0.28;
  for (let j = 0; j < 3; j++)
    m.put(
      g,
      "round",
      [beam, red ? 0xb94629 : pine, cream][j]!,
      0,
      0.12 + j * 0.16,
      0,
      2.75 + 0.32 * j,
      0.17,
      1 + 0.09 * j,
    );
  m.put(g, "round", wood, 0, 1.96, 0, 0.068, 3.36, 0.068);
  for (const side of [-1, 1]) {
    const shape = new T.Shape();
    shape.moveTo(0.06 * side, 0.71);
    shape.lineTo(side * 1.46, 0.83);
    shape.quadraticCurveTo(side * 0.72, 1.73, side * 0.06, side < 0 ? 3.43 : 2.94);
    const sail = new T.Mesh(
      new T.ShapeGeometry(shape),
      new T.MeshStandardMaterial({ side: T.DoubleSide, color: side > 0 && red ? 0xe76539 : cream }),
    );
    g.add(sail);
  }
  m.put(g, "flag", red ? pine : 0xf05826, 0.32, 3.55, 0, 0.35, 0.8, 1, -pi / 2);
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++)
      m.box(
        g,
        cream,
        side * (0.87 + j * 0.12),
        0.57,
        0,
        0.105,
        0.33 + m.random() * 0.16,
        0.4,
        side * -0.16,
      );
  return g;
}

export function harbor(m: Model, g: T.Group) {
  const { box, random, pick } = m;
  const sea = group(g);
  const water = new T.Mesh(
    new T.PlaneGeometry(320, 180),
    new T.MeshBasicMaterial({ color: m.night ? 0x20566b : 0x36b3be }),
  );
  water.rotation.x = -pi / 2;
  water.position.set(0, -0.58, -60);
  sea.add(water);
  const foam = group(sea);
  for (let i = 0; i < 1800; i++) {
    const x = -random() * 52,
      z = 6 - random() * 55;
    box(
      foam,
      pick(m.night ? [0x8baaaa, 0x416e92, 0x4d97a2] : [0xd4ffff, 0x95e9e5, 0x3096b3, 0x5dcad4]),
      x,
      -0.55,
      z,
      0.15 + random() * 1.47,
      0.01,
      0.03 + random() * 0.11,
    );
  }
  const boats = [
    skiff(m, sea, -6.15, -2, 0.86, true),
    skiff(m, sea, -14, -13, 1.1, false),
    skiff(m, sea, -7.7, -17, 0.68, true),
  ];
  // The waterfront wraps around the loading pier.
  box(g, 0xc6a183, 10, -0.8, 0, 26, 1.55, 20);
  for (let j = 0; j < 29; j++) {
    const z = 8 - j * 0.56;
    for (let i = 0; i < 22; i++) {
      const x = -2.6 + i * 0.88 + (j % 2) * 0.26;
      const road = Math.abs(z - 3.61 + Math.max(0, x - 1) * 0.52) < 1.57;
      box(
        g,
        road
          ? pick([0xf2c585, 0xecc185, 0xf4cf98, 0xfad49d])
          : pick([0xcba582, 0xd7b697, 0xdbb598, 0xeacba3]),
        x,
        -0.064,
        z,
        0.861,
        0.14,
        0.545,
      );
    }
    box(g, stone, -3, -0.17, z, 0.4, 0.51, 0.54);
  }
  for (let j = 0; j < 21; j++) {
    const x = -3 - j * 0.245;
    box(g, pick([wood, oak, 0xb87c49]), x, -0.035, 2.46, 0.235, 0.15, 1.8);
    if (j % 5 === 0)
      for (const z of [1.55, 3.37]) {
        m.put(g, "round", wood, x, -0.18, z, 0.24, 1.3, 0.24);
        for (let k = 0; k < 3; k++)
          m.put(g, "round", stone, x, 0.23 + k * 0.05, z, 0.267, 0.041, 0.267);
      }
  }
  // Limestone headlands, distant rooftops and umbrella pines.
  function tree(x: number, y: number, z: number, s: number, tall = false) {
    m.put(g, "round", beam, x, y + 0.65 * s, z, 0.19 * s, 1.31 * s, 0.19 * s);
    for (let j = 0; j < (tall ? 2 : 6); j++) {
      const angle = j * 2.4;
      const color = tall
        ? [0x1d5742, 0x287450][j]!
        : pick([0x408343, 0x75a638, 0x598e30, 0x93b743]);
      m.put(
        g,
        "ball",
        color,
        x + (tall ? 0 : 0.62 * s * Math.cos(angle)),
        y + s * (tall ? 1.51 + j * 0.86 : 1.52 + random() * 0.55),
        z + (tall ? 0 : 0.62 * s * Math.sin(angle)),
        s * (tall ? 0.74 - j * 0.21 : 1.43),
        s * (tall ? 2.57 : 1.33),
        s * (tall ? 0.74 - j * 0.21 : 1.48),
      );
    }
  }
  for (let j = 0; j < 36; j++)
    m.put(
      g,
      "ball",
      pick([0x659490, 0x5f939e, 0x41887c]),
      -69 + j * 4,
      -3,
      -43 - random() * 17,
      16,
      8 + random() * 19,
      19,
    );
  for (let j = 0; j < 33; j++) {
    const x = -2 + random() * 10,
      z = -8 - random() * 26;
    const h = Math.max(1, (-z * 0.215 + x * 0.11) * (random() * 0.45 + 0.7));
    m.put(g, "ball", 0x9b8969, x, -2, z, 8, (h + 1.54) * 2, 10);
    m.put(g, "ball", pick([0x87a341, 0x718e32, 0x77a755]), x, h - 1.4, z, 8.5, 3.1, 10.5);
    tree(x + 1.7, h - 0.39, z, 1 + random() * 0.5, true);
    const wall = pick([0xffdfa6, 0xe69b67, 0xf3cc8c, 0xffebcd]);
    const roof = pick([0xd46038, 0xb45733, 0xd2763b, copper]);
    const height = 1.35 + random() * 2.13;
    box(g, wall, x, h + height / 2 - 0.7, z, 2.85, height + 1, 2.61);
    for (let k = 0; k < 6; k++)
      box(g, wall, x, h + height - 0.17 + k * 0.12, z, 2.72 - 0.46 * k, 0.13, 2.61);
    for (const side of [-1, 1])
      box(g, roof, x + side * 0.8, h + height + 0.12, z, 1.87, 0.2, 3.2, -side * 0.46);
    for (const i of [-1, 0, 1])
      for (const y of [0.7, 1.82]) {
        box(g, m.night ? 0xffaf36 : pine, x + i * 0.77, h + height - y, z + 1.32, 0.37, 0.61, 0.06);
        box(g, cream, x + i * 0.77, h + height - y - 0.34, z + 1.39, 0.54, 0.09, 0.15);
      }
  }
  // Breakwater lighthouse and keeper's cottage.
  const light = group(g, -6.5, 0, -13);
  light.scale.setScalar(0.9);
  for (let j = 0; j < 20; j++)
    m.put(
      light,
      "ball",
      pick([0x998875, 0xc7b49e, 0x85877b]),
      random() * 5 - 2.5,
      -0.27,
      random() * 2 - 1,
      1.9,
      1.83,
      2,
    );
  for (let j = 0; j < 6; j++)
    m.put(
      light,
      "round",
      j === 3 ? 0xd85639 : cream,
      0,
      0.89 + j * 0.81,
      0,
      1.92 - j * 0.155,
      0.85,
      1.92 - j * 0.155,
    );
  for (const y of [1.19, 2.7, 4.26])
    box(light, pine, 0, y, 0.94 - (y - 1) * 0.085, 0.25, 0.49, 0.12);
  m.put(light, "round", pine, 0, 5.45, 0, 1.98, 0.28, 1.98);
  m.put(light, "round", brass, 0, 6, 0, 1.1, 0.91, 1.1);
  m.put(light, "cone", 0xb53f23, 0, 6.87, 0, 1.8, 0.91, 1.8);
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5;
    box(light, beam, 0.62 * Math.cos(a), 6, 0.62 * Math.sin(a), 0.06, 1, 0.06);
  }
  m.lamp(light, 0, 6, 0.66, 1.35);
  tree(-1.72, 0, -1.25, 1.35, true);
  tree(-2.46, 0, -2.84, 1.01, true);
  tree(9.75, 0, 5.08, 1.67);
  tree(8, 0, -4, 1.84, true);
  tree(5.07, 0, -5, 1.16, true);
  tree(8.45, 0, 5.65, 1.27);
  for (const [x, z] of [
    [-2.29, 0.46],
    [4.47, 1.04],
    [4.04, 4.95],
    [-2, 5.32],
    [7.56, 2.35],
  ]) {
    for (let i = 0; i < 28; i++) {
      const xx = x + random() * 1.43 - 0.7,
        zz = z + random() * 0.66 - 0.33;
      const y = random() * 0.38 + 0.17;
      m.put(g, "ball", pick([0x428040, 0x8aa637, 0x2e6842]), xx, y / 2, zz, 0.44, y + 0.19, 0.36);
      m.put(
        g,
        "ball",
        pick([0xff764e, 0xffbe28, 0xf34453, cream]),
        xx,
        y + 0.14,
        zz,
        0.149,
        0.132,
        0.148,
      );
    }
  }
  for (const [x, z] of [
    [-3.23, 2.14],
    [-4.05, 2.26],
    [4.52, 0.91],
    [-2.5, 4.13],
  ]) {
    m.put(g, "round", oak, x, 0.49, z, 0.74, 0.96, 0.74);
    for (const y of [0.13, 0.33, 0.8, 0.96]) m.put(g, "round", beam, x, y, z, 0.77, 0.062, 0.77);
    m.put(g, "round", stone, x, 0.99, z, 0.62, 0.032, 0.62);
  }
  for (const [x, z] of [
    [-2.71, 1.18],
    [5.43, 5.86],
    [-5.53, 3.4],
  ]) {
    m.put(g, "round", beam, x, 1.03, z, 0.11, 2.04, 0.11);
    m.put(g, "round", pine, x, 0.29, z, 0.24, 0.58, 0.24);
    m.lamp(g, x, 2.22, z, 1.23);
  }
  for (let j = 0; j < 21; j++) {
    const x = -2.51 - j * 0.33,
      y = 3.05 + 0.008 * (j - 7) ** 2;
    box(g, beam, x, y, 1.24, 0.36, 0.025, 0.027, -0.048 * (j - 7));
    if (j % 2 === 0)
      m.put(
        g,
        "flag",
        [0xd65434, cream, copper, brass][(j / 2) % 4]!,
        x,
        y - 0.13,
        1.24,
        0.55,
        0.55,
        1,
        pi,
      );
  }
  m.put(g, "round", beam, -2.53, 1.76, 1.24, 0.075, 3.56, 0.075);
  const gulls = group(g, -4, 6, -8);
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1]) {
      box(
        gulls,
        0xfff8ec,
        -i * 1.32 + s * 0.207,
        Math.sin(i * 2.32) * 0.65,
        -i * 1.3,
        0.46,
        0.065,
        0.18,
        s * 0.33,
      );
    }
  const move = (time: number) => {
    boats.forEach((boat, i) => {
      boat.rotation.z = 0.04 * Math.sin(time + i);
      boat.position.y = -0.55 + 0.033 * Math.sin(time * 2 + i);
    });
    foam.position.x = 0.42 * Math.sin(time * 0.55);
    gulls.position.x = -4 + Math.sin(time * 0.17) * 4;
    gulls.position.y = 6 + 0.21 * Math.sin(time * 0.52);
  };
  return { water, move };
}
