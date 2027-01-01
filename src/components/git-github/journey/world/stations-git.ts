import { Group } from "three";
import { clamp, lerp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { Pool, TONE, along, ball, blend, cube, link, sign, solid, type Build } from "./kit";
import {
  FLAT,
  barrel,
  bench,
  board,
  courses,
  crate,
  flag,
  ladder,
  pipe,
  planter,
  railing,
  rim,
  sash,
  tiled,
} from "./details";

const FILES = [TONE.orange, TONE.blue, TONE.violet];

/** 1. Two files go from the working tree to staging and become one commit. Then a third one. */
export const depot: Build = (parent, zone, m) => {
  const s = new Sculpt();
  s.box(8.6, 2.9, 2.6, TONE.cream, { at: [0, 1.45, -2.5] })
    .box(8.8, 0.35, 2.8, TONE.brick, { at: [0, 0.2, -2.5] })
    .box(1.9, 5.6, 1.9, TONE.cream, { at: [2.9, 2.8, -2.6] })
    .cone(1.75, 1.7, zone.dark, { at: [2.9, 6.4, -2.6], rot: [0, Math.PI / 4, 0] }, 4)
    .tube(0.62, 0.62, 0.14, TONE.white, { at: [2.9, 4.7, -1.62], rot: FLAT }, 24)
    .box(0.08, 0.46, 0.06, TONE.slateDark, { at: [2.9, 4.88, -1.53] })
    .box(0.34, 0.08, 0.06, TONE.slateDark, { at: [3.04, 4.7, -1.53] })
    .box(1, 1.9, 0.12, TONE.woodDark, { at: [-0.4, 1.1, -1.18] })
    .box(0.5, 1.5, 0.5, TONE.brick, { at: [-3, 4.5, -2.8] });
  tiled(s, [-0.9, 2.9, -2.5], [7.4, 1.7, 3.7], TONE.orangeDark, "#c1452b");
  for (const x of [-3.2, -1.9, 1.1]) {
    sash(s, [x, 1.7, -1.14], 0.8, 1);
    planter(s, [x, 0.78, -0.96], 0.9, TONE.red);
  }
  s.box(1.5, 0.12, 0.9, zone.dark, { at: [-0.4, 2.3, -0.8], rot: [0.16, 0, 0] })
    .box(0.07, 0.5, 0.07, TONE.woodDark, { at: [-1, 2.06, -0.95], rot: [-0.7, 0, 0] })
    .box(0.07, 0.5, 0.07, TONE.woodDark, { at: [0.2, 2.06, -0.95], rot: [-0.7, 0, 0] })
    .orb(0.06, TONE.amber, { at: [-0.06, 1.1, -1.08] })
    .box(1.3, 0.12, 0.5, TONE.stone, { at: [-0.4, 0.06, -0.94] })
    .box(0.66, 0.14, 0.66, TONE.stone, { at: [-3, 5.3, -2.8] });
  for (const y of [3.95, 5.5]) s.box(2.14, 0.16, 2.14, TONE.brick, { at: [2.9, y, -2.6] });
  for (const x of [2, 3.8])
    for (let i = 0; i < 9; i++)
      s.box(i % 2 ? 0.22 : 0.34, 0.24, 0.06, TONE.stone, { at: [x, 0.55 + i * 0.36, -1.63] });
  s.ring(0.66, 0.07, TONE.amber, { at: [2.9, 4.7, -1.58] });
  flag(s, [2.9, 7.1, -2.6], 1.3, zone.main);
  bench(s, [4.85, 0, -1.2], 1.9);
  crate(s, [-5.3, 0, -2.3], 0.8);
  crate(s, [-5.2, 0.8, -2.35], 0.55, TONE.amber, 0.4);
  barrel(s, [-5.45, 0, -1.4]);
  for (const x of [-3.3, 0, 3.3]) rim(s, [x, 0.34, 1.3], [2.7, 2.1], TONE.cream);
  for (const [x, color] of [
    [-3.3, TONE.wood],
    [0, TONE.amber],
    [3.3, TONE.green],
  ] as const)
    s.box(2.7, 0.3, 2.1, color, { at: [x, 0.15, 1.3] }).box(2.9, 0.1, 2.3, TONE.slateDark, {
      at: [x, 0.05, 1.3],
    });
  solid(parent, s, m.matte);
  const panes = new Pool(parent, cube(), m.panes, 3);
  [-3.2, -1.9, 1.1].forEach((x, i) => panes.set(i, x, 1.7, -1.17, [0.8, 1, 0.08], TONE.white));
  panes.commit();
  sign(parent, "Working tree", [-3.3, 0.24, 2.75]);
  sign(parent, "Staging area", [0, 0.24, 2.75]);
  sign(parent, "Repository", [3.3, 0.24, 2.75]);
  const files = new Pool(parent, cube(), m.data, 3);
  const commits = new Pool(parent, ball(), m.data, 3);
  const links = new Pool(parent, cube(), m.data, 2);
  return {
    rest: 0.44,
    pose(p, time) {
      const sealed = [0.5, 0.53, 0.84];
      for (let i = 0; i < 3; i++) {
        const add = i < 2 ? 0.2 + i * 0.07 : 0.7;
        const x = -4 + i * 0.72;
        const at = along(p, [
          [0.02 + i * 0.03, x, 3.2, 1.3],
          [0.08 + i * 0.03, x, 0.65, 1.3],
          [add, x, 0.65, 1.3],
          [add + 0.09, -0.4 + (i % 2) * 0.8, 0.65, 1.3, 1.5],
          [sealed[i]!, -0.4 + (i % 2) * 0.8, 0.65, 1.3],
          [sealed[i]! + 0.1, 3.3, i < 2 ? 1.5 : 2.3, 1.3, 1.4],
        ]);
        const gone = smooth(sealed[i]! + 0.07, sealed[i]! + 0.1, p);
        const grown = smooth(0.01 + i * 0.03, 0.06 + i * 0.03, p);
        files.set(i, at.x, at.y, at.z, 0.62 * grown * (1 - gone), FILES[i]!, at.moving * 0.6);
      }
      const made = [1, smooth(0.6, 0.66, p), smooth(0.92, 0.97, p)];
      made.forEach((size, i) =>
        commits.set(i, 3.3, 0.72 + i * 0.86, 1.3, 0.66 * size, i ? TONE.orange : TONE.slate, time),
      );
      for (let i = 0; i < 2; i++)
        link(
          links,
          i,
          [3.3, 0.72 + i * 0.86],
          [3.3, 1.58 + i * 0.86],
          1.3,
          TONE.white,
          made[i + 1],
        );
      [files, commits, links].forEach((pool) => pool.commit());
    },
  };
};

/** 2. The crane stages red files, commit seals them, and the log lists the result. */
export const loadingYard: Build = (parent, zone, m) => {
  const s = new Sculpt();
  for (const x of [-4.7, 4.7])
    for (const z of [-1, 2]) s.box(0.34, 5.6, 0.34, TONE.amber, { at: [x, 2.8, z] });
  for (const z of [-1, 2]) s.box(9.8, 0.42, 0.42, TONE.amber, { at: [0, 5.6, z] });
  s.box(4.6, 3.5, 0.2, TONE.slateDark, { at: [2.1, 2.75, -2.4] })
    .box(4.9, 0.22, 0.34, zone.main, { at: [2.1, 4.55, -2.4] })
    .box(0.2, 1.2, 0.2, TONE.slate, { at: [0.4, 0.6, -2.4] })
    .box(0.2, 1.2, 0.2, TONE.slate, { at: [3.8, 0.6, -2.4] })
    .box(4.5, 2.6, 2.2, zone.dark, { at: [-2.6, 1.3, -2.7] })
    .box(4.2, 0.24, 1.7, TONE.wood, { at: [-2.5, 0.12, 0.8] })
    .box(3.2, 0.2, 1.7, TONE.green, { at: [2.4, 0.3, 0.8] })
    .box(3.4, 0.12, 1.9, TONE.slateDark, { at: [2.4, 0.14, 0.8] });
  tiled(s, [-2.6, 2.6, -2.7], [4.8, 1.3, 3], TONE.slate, "#66748a");
  board(s, [2.1, 2.75, -2.3], [4.6, 3.5], zone.main, false);
  courses(s, [-2.6, 0, -1.59], [4.5, 2.6], "#8d3f2b");
  // The shed: a rolling door and a lamp over it.
  s.box(2, 2.1, 0.08, TONE.steel, { at: [-3, 1.05, -1.56] });
  for (let i = 0; i < 8; i++) s.box(2, 0.05, 0.05, TONE.slate, { at: [-3, 0.2 + i * 0.26, -1.5] });
  s.box(2.3, 0.18, 0.2, TONE.cream, { at: [-3, 2.2, -1.5] });
  sash(s, [-1.25, 1.5, -1.53], 0.7, 0.8);
  // The crane frame: braces, wheels on rails, warning stripes and a ladder.
  for (const x of [-4.7, 4.7]) {
    s.box(0.3, 0.3, 3, TONE.amber, { at: [x, 4.1, 0.5] })
      .box(0.14, 2.6, 0.14, TONE.slate, { at: [x, 4.8, 0.5], rot: [0.9, 0, 0] })
      .box(0.5, 0.08, 4.6, TONE.steel, { at: [x, 0.05, 0.5] });
    for (const z of [-1, 2])
      s.box(0.62, 0.36, 0.7, TONE.slateDark, { at: [x, 0.26, z] })
        .box(0.38, 0.14, 0.38, TONE.slateDark, { at: [x, 1.3, z] })
        .box(0.38, 0.14, 0.38, TONE.slateDark, { at: [x, 1.6, z] });
  }
  for (let i = 0; i < 14; i++)
    s.box(0.3, 0.43, 0.02, TONE.slateDark, {
      at: [-4.4 + i * 0.68, 5.6, 2.22],
      rot: [0, 0, -0.5],
      scale: [0.7, 0.85, 1],
    });
  ladder(s, [4.7, 0.4, 2.25], 5.1, TONE.slate);
  rim(s, [-2.5, 0.28, 0.8], [4.2, 1.7], TONE.woodDark);
  rim(s, [2.4, 0.42, 0.8], [3.2, 1.7], "#1d8f52");
  barrel(s, [-5.4, 0, -2.6], TONE.blue);
  barrel(s, [-5.45, 0, -2], TONE.orange);
  crate(s, [5.4, 0, -2.6], 0.8);
  crate(s, [5.35, 0.8, -2.6], 0.5, TONE.teal, 0.5);
  solid(parent, s, m.matte);
  sign(parent, "Modified", [-2.5, 0.2, 2.1]);
  sign(parent, "Staged", [2.4, 0.2, 2.1]);
  sign(parent, "git log", [2.1, 4.05, -2.2], TONE.slate);
  sign(parent, ".gitignore", [-3.35, 1.45, 0.8], TONE.slate);
  const crane = new Group();
  parent.add(crane);
  const hook = new Sculpt();
  hook
    .box(0.9, 0.36, 3.4, TONE.slate, { at: [0, 5.95, 0.5] })
    .box(1, 0.5, 0.8, TONE.orange, { at: [0, 6.3, 0.8] })
    .tube(0.2, 0.2, 1.1, TONE.steel, { at: [0, 6.1, 0.1], rot: [0, 0, Math.PI / 2] }, 12);
  solid(crane, hook, m.metal);
  const rope = new Pool(parent, cube(), m.data, 2);
  const files = new Pool(parent, cube(), m.data, 4);
  const commits = new Pool(parent, ball(), m.data, 4);
  const rows = new Pool(parent, cube(), m.glow, 4);
  return {
    rest: 0.45,
    pose(p, _time, power) {
      const from = (i: number) => -3.1 + i * 0.95;
      const to = (i: number) => 1.5 + i * 0.9;
      let hookX = -3.1;
      let hookY = 4.6;
      const packed = smooth(0.56, 0.66, p);
      for (let i = 0; i < 3; i++) {
        const t = 0.2 + i * 0.11;
        const at = along(p, [
          [t, from(i), 0.6, 0.8],
          [t + 0.03, from(i), 3, 0.8],
          [t + 0.07, to(i), 3, 0.8],
          [t + 0.1, to(i), 0.75, 0.8],
        ]);
        if (p >= t - 0.02 && p < t + 0.11) {
          hookX = at.x;
          hookY = at.y + 0.45;
        } else if (p >= t + 0.11) hookX = to(i);
        const staged = smooth(t + 0.08, t + 0.11, p);
        const seen = smooth(0.03 + i * 0.03, 0.07 + i * 0.03, p);
        files.set(
          i,
          lerp(at.x, 2.4, packed),
          at.y,
          at.z,
          0.66 * (1 - smooth(0.62, 0.68, p)),
          staged ? blend(TONE.red, TONE.green, staged) : blend(TONE.ghost, TONE.red, seen),
        );
      }
      files.set(3, -4.1, 0.56, 0.8, 0.6, TONE.ghost);
      crane.position.x = hookX;
      rope.set(0, hookX, (5.8 + hookY) / 2, 0.8, [0.07, 5.8 - hookY, 0.07], TONE.slateDark);
      rope.set(1, hookX, hookY, 0.8, [0.5, 0.14, 0.5], TONE.slateDark);
      // The new commit flies to the top of the log, and the older ones are already there.
      const fly = along(p, [
        [0.68, 2.4, 0.9, 0.8],
        [0.8, 0.5, 3.4, -2.15, 0.6],
      ]);
      commits.set(
        0,
        fly.x,
        fly.y,
        fly.z,
        lerp(0.9, 0.42, smooth(0.7, 0.8, p)) * smooth(0.64, 0.69, p),
        TONE.orange,
      );
      for (let i = 1; i < 4; i++) commits.set(i, 0.5, 3.4 - i * 0.62, -2.15, 0.42, TONE.teal);
      for (let i = 0; i < 4; i++) {
        const grow = i ? 1 : smooth(0.8, 0.9, p);
        const wide = [2.5, 1.9, 2.7, 2.2][i]!;
        rows.set(
          i,
          1.05 + (wide * grow) / 2,
          3.4 - i * 0.62,
          -2.26,
          [wide * grow, 0.16, 0.05],
          i ? blend(TONE.slate, TONE.cream, 0.3 + power * 0.5) : TONE.amber,
        );
      }
      [files, rope, commits, rows].forEach((pool) => pool.commit());
    },
  };
};

/** 3. A branch grows, merges, and then the same work is replayed with a rebase. */
export const junction: Build = (parent, zone, m) => {
  const s = new Sculpt();
  s.box(8.2, 3.9, 0.24, TONE.slateDark, { at: [-0.7, 2.75, -1.2] })
    .box(8.5, 0.24, 0.42, zone.main, { at: [-0.7, 4.8, -1.2] })
    .box(8.5, 0.24, 0.42, zone.main, { at: [-0.7, 0.75, -1.2] })
    .box(0.3, 1, 0.3, TONE.slate, { at: [-4.2, 0.4, -1.2] })
    .box(0.3, 1, 0.3, TONE.slate, { at: [2.8, 0.4, -1.2] })
    .box(1.5, 4.6, 1.5, TONE.brick, { at: [4.5, 2.3, -2.2] })
    .box(2.4, 1.7, 2.3, TONE.cream, { at: [4.5, 5.2, -2.2] })
    .cone(2.1, 1.3, zone.dark, { at: [4.5, 6.7, -2.2], rot: [0, Math.PI / 4, 0] }, 4);
  // Two levers, as in a real signal cabin.
  for (const x of [-2.2, -0.7, 0.8])
    s.box(0.5, 0.3, 0.5, TONE.slate, { at: [x, 0.15, 1.4] }).box(0.1, 1.1, 0.1, TONE.red, {
      at: [x, 0.8, 1.4],
      rot: [0, 0, x * 0.2],
    });
  board(s, [-0.7, 2.78, -1.08], [8.2, 3.9], TONE.slate);
  courses(s, [4.5, 0, -1.43], [1.5, 4.3], "#8d3f2b");
  // The signal cabin: a balcony, window bars, steps and a finial.
  s.box(2.9, 0.16, 3, TONE.wood, { at: [4.5, 4.3, -2] })
    .box(2.6, 0.2, 2.5, TONE.brick, { at: [4.5, 6.02, -2.2] })
    .box(0.9, 1.7, 0.1, TONE.woodDark, { at: [4.5, 0.85, -1.4] })
    .box(1.1, 0.14, 0.5, TONE.stone, { at: [4.5, 0.07, -1.2] })
    .tube(0.04, 0.04, 0.8, TONE.steel, { at: [4.5, 7.7, -2.2] }, 6)
    .orb(0.13, TONE.amber, { at: [4.5, 7.5, -2.2] });
  railing(s, [4.5, 4.36, -0.56], 2.8, TONE.cream);
  ladder(s, [5.75, 0, -1.1], 4.3);
  for (const x of [-0.72, 0, 0.72]) sash(s, [4.5 + x, 5.35, -0.99], 0.6, 0.9);
  // The lever frame in front of the board.
  s.box(4.2, 0.12, 1, TONE.slateDark, { at: [-0.7, 0.06, 1.4] });
  for (const x of [-2.2, -0.7, 0.8])
    s.orb(0.13, TONE.amber, { at: [x - Math.sin(x * 0.2) * 0.58, 1.36, 1.4] }).box(
      0.6,
      0.06,
      0.6,
      TONE.amber,
      { at: [x, 0.32, 1.4] },
    );
  // A semaphore signal: one arm for each track.
  s.tube(0.08, 0.11, 5.2, TONE.white, { at: [-5.5, 2.6, -1.4] }, 8)
    .box(0.5, 0.2, 0.5, TONE.slate, { at: [-5.5, 0.1, -1.4] })
    .cone(0.16, 0.3, TONE.red, { at: [-5.5, 5.35, -1.4] }, 8)
    .box(1, 0.24, 0.06, TONE.red, { at: [-5.05, 4.7, -1.28], rot: [0, 0, 0.5] })
    .box(0.14, 0.25, 0.07, TONE.white, { at: [-4.8, 4.84, -1.27], rot: [0, 0, 0.5] })
    .box(0.8, 0.2, 0.06, zone.main, { at: [-5.15, 3.7, -1.28] });
  solid(parent, s, m.matte);
  const panes = new Pool(parent, cube(), m.panes, 3);
  [-0.72, 0, 0.72].forEach((x, i) =>
    panes.set(i, 4.5 + x, 5.35, -1.02, [0.6, 0.9, 0.08], TONE.white),
  );
  panes.commit();
  const mainTag = sign(parent, "main", [0, 1, -0.6], TONE.orangeDark);
  const sideTag = sign(parent, "feature", [0, 1, -0.6], "#0f7466");
  const z = -0.85;
  const commits = new Pool(parent, ball(), m.data, 7);
  const links = new Pool(parent, cube(), m.data, 8);
  const [LOW, HIGH] = [1.95, 3.55];
  return {
    rest: 0.52,
    pose(p) {
      const b0: [number, number] = [-3.9, LOW];
      const b1: [number, number] = [-2.5, LOW];
      const m2: [number, number] = [0.3, LOW];
      const grow = (from: number) => smooth(from, from + 0.07, p);
      const merged = grow(0.42) * (1 - smooth(0.58, 0.63, p));
      const replay1 = smooth(0.66, 0.76, p);
      const replay2 = smooth(0.74, 0.84, p);
      const f1: [number, number] = [
        lerp(-1.5, 1.35, replay1),
        lerp(HIGH, LOW, replay1) + Math.sin(replay1 * Math.PI) * 0.5,
      ];
      const f2: [number, number] = [
        lerp(-0.1, 2.4, replay2),
        lerp(HIGH, LOW, replay2) + Math.sin(replay2 * Math.PI) * 0.5,
      ];
      const mc: [number, number] = [1.9, LOW];
      const old = 1 - smooth(0.62, 0.68, p);
      commits.set(0, ...b0, z, 0.62, TONE.orange);
      commits.set(1, ...b1, z, 0.62, TONE.orange);
      commits.set(2, ...f1, z, 0.62 * grow(0.14), TONE.teal);
      commits.set(3, ...f2, z, 0.62 * grow(0.22), TONE.teal);
      commits.set(4, ...m2, z, 0.62 * grow(0.3), TONE.orange);
      commits.set(5, ...mc, z, 0.78 * merged, TONE.amber);
      commits.set(6, 0, 0, z, 0, TONE.white);
      link(links, 0, b0, b1, z, TONE.orange);
      link(links, 1, b1, f1, z, TONE.teal, grow(0.12) * old);
      link(links, 2, f1, f2, z, TONE.teal, grow(0.2));
      link(links, 3, b1, m2, z, TONE.orange, grow(0.28));
      link(links, 4, m2, mc, z, TONE.orange, merged);
      link(links, 5, f2, mc, z, TONE.teal, p < 0.63 ? merged : 0);
      link(links, 6, m2, f1, z, TONE.teal, smooth(0.74, 0.78, p));
      links.set(7, 0, 0, 0, 0, TONE.white);
      // A branch name is only a pointer: it moves to the newest commit.
      const mainX = p < 0.28 ? -2.5 : lerp(lerp(-2.5, 0.3, grow(0.28)), 1.9, merged);
      const end = smooth(0.9, 0.96, p);
      mainTag.position.set(lerp(mainX, 2.4, end), LOW - 0.72, -0.5);
      const tip = lerp(lerp(-2.5, -1.5, grow(0.14)), -0.1, grow(0.22));
      sideTag.position.set(lerp(tip, 2.4, replay2), lerp(HIGH, LOW, replay2) + 0.74, -0.5);
      sideTag.material.opacity = smooth(0.06, 0.12, p);
      commits.commit();
      links.commit();
    },
  };
};

/** 4. Push sends commits out. Fetch brings new ones to origin/main, and merge moves main. */
export const twinStations: Build = (parent, zone, m) => {
  const s = new Sculpt();
  for (const [x, color] of [
    [-3.2, TONE.brick],
    [3.4, TONE.slate],
  ] as const) {
    s.box(3.6, 2.5, 2, TONE.cream, { at: [x, 1.25, -2.5] })
      .box(3.9, 0.3, 2.3, color, { at: [x, 2.6, -2.5] })
      .tube(1.1, 1.3, 0.5, TONE.cream, { at: [x, 3, -2.5] }, 18)
      .orb(1.1, zone.main, { at: [x, 3.2, -2.5], scale: [1, 0.85, 1] })
      .tube(0.05, 0.05, 1.3, TONE.slateDark, { at: [x, 4.6, -2.5] })
      .box(x < 0 ? 3.9 : 2.3, 0.3, 1.9, color, { at: [x, 0.15, 1.3] });
  }
  // A truss bridge joins the two sides.
  s.box(4.4, 0.24, 0.9, TONE.steel, { at: [0.35, 2.1, -1] })
    .ring(2, 0.13, zone.dark, { at: [0.35, 1.9, -0.6], scale: [1.05, 0.9, 1] }, Math.PI)
    .ring(2, 0.13, zone.dark, { at: [0.35, 1.9, -1.4], scale: [1.05, 0.9, 1] }, Math.PI);
  for (let i = 0; i < 5; i++) {
    const x = -1.4 + i * 0.7;
    s.box(0.08, Math.sqrt(Math.max(0, 1 - (x / 2.05) ** 2)) * 1.8, 0.08, TONE.steel, {
      at: [x + 0.35, 1.95 + Math.sqrt(1 - (x / 2.05) ** 2) * 0.9, -0.6],
    });
  }
  for (const [x, color] of [
    [-3.2, TONE.brick],
    [3.4, TONE.slate],
  ] as const) {
    s.box(4.1, 0.14, 2.5, TONE.cream, { at: [x, 2.82, -2.5] }).box(3.8, 0.3, 2.2, TONE.stone, {
      at: [x, 0.15, -2.5],
    });
    for (const k of [-1, 1]) s.box(0.26, 2.3, 0.14, color, { at: [x + k * 1.67, 1.3, -1.46] });
    for (const k of [-0.95, 0.95]) sash(s, [x + k, 1.5, -1.45], 0.7, 1.1);
    // Ribs on the dome.
    for (let i = 0; i < 6; i++)
      s.ring(
        1.11,
        0.035,
        zone.dark,
        {
          at: [x, 3.2, -2.5],
          rot: [0, (i * Math.PI) / 6, 0],
          scale: [1, 0.85, 1],
        },
        Math.PI,
      );
    s.orb(0.12, TONE.red, { at: [x, 5.3, -2.5] })
      .box(0.5, 0.04, 0.04, TONE.slateDark, { at: [x, 4.75, -2.5] })
      .box(0.34, 0.04, 0.04, TONE.slateDark, { at: [x, 4.98, -2.5] });
    rim(s, [x, 0.3, 1.3], [x < 0 ? 3.9 : 2.3, 1.9], TONE.cream);
  }
  railing(s, [0.35, 2.2, -0.58], 4.1, zone.dark);
  for (const z of [-0.6, -1.4])
    for (const x of [-1.72, 2.42]) s.box(0.3, 2.2, 0.3, TONE.stone, { at: [x, 1.1, z] });
  // Cables between the two sites run under the bridge.
  pipe(s, [0.35, 0.16, -0.9], 3.6, TONE.orange, 0.07);
  pipe(s, [0.35, 0.16, -1.2], 3.6, TONE.blue, 0.07);
  planter(s, [0.5, 0, -2.9], 2, TONE.amber);
  crate(s, [-5.6, 0, -2.6], 0.6);
  solid(parent, s, m.matte);
  const panes = new Pool(parent, cube(), m.panes, 4);
  [-4.15, -2.25, 2.45, 4.35].forEach((x, i) =>
    panes.set(i, x, 1.5, -1.49, [0.7, 1.1, 0.06], TONE.white),
  );
  panes.commit();
  sign(parent, "main", [-4.1, 0.24, 2.6], TONE.orangeDark);
  sign(parent, "origin/main", [-2.3, 0.24, 2.6], TONE.slate);
  sign(parent, "main on GitHub", [3.4, 0.24, 2.6]);
  const commits = new Pool(parent, ball(), m.data, 20);
  const y = (i: number) => 0.62 + i * 0.66;
  return {
    rest: 0.5,
    pose(p) {
      const [local, tracking, remote] = [-4.1, -2.3, 3.4];
      for (let i = 0; i < 4; i++) {
        const fresh = i > 1;
        const color = fresh ? TONE.orange : TONE.slate;
        commits.set(i, local, y(i), 1.3, 0.62, color);
        const t = 0.14 + (i - 2) * 0.08;
        const at = along(p, [
          [fresh ? t : -1, local, y(i), 1.3],
          [fresh ? t + 0.16 : 0, remote, y(i), 1.3, 1.9],
        ]);
        commits.set(4 + i, at.x, at.y, at.z, fresh && p < t ? 0 : 0.62, color);
        // A successful push also updates the local record of the remote branch.
        commits.set(
          8 + i,
          tracking,
          y(i),
          1.3,
          0.62 * (fresh ? smooth(t + 0.14, t + 0.2, p) : 1),
          color,
        );
      }
      const arrive = along(p, [
        [0.44, 5.4, 5.4, 1.3],
        [0.54, remote, y(4), 1.3],
      ]);
      commits.set(12, arrive.x, arrive.y, arrive.z, 0.62 * smooth(0.43, 0.47, p), TONE.blue);
      const fetched = along(p, [
        [0.6, remote, y(4), 1.3],
        [0.74, tracking, y(4), 1.3, 1.5],
      ]);
      commits.set(13, fetched.x, fetched.y, fetched.z, p < 0.6 ? 0 : 0.62, TONE.blue);
      const merged = along(p, [
        [0.82, tracking, y(4), 1.3],
        [0.91, local, y(4), 1.3, 0.8],
      ]);
      commits.set(14, merged.x, merged.y, merged.z, p < 0.82 ? 0 : 0.62, TONE.blue);
      commits.commit();
    },
  };
};

/** 5. The turntable: reset moves the branch back, the reflog finds the commit, revert adds one. */
export const turntable: Build = (parent, zone, m) => {
  const s = new Sculpt();
  // The roundhouse: a fan of engine sheds behind the turntable.
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.42;
    const x = Math.sin(a) * 6;
    const z = 2.6 - Math.cos(a) * 6;
    s.box(2.3, 3.4, 1.5, TONE.brick, { at: [x, 1.7, z], rot: [0, -a, 0] })
      .box(1.5, 2.5, 0.1, TONE.slateDark, {
        at: [x - Math.sin(a) * 0.76, 1.3, z + Math.cos(a) * 0.76],
        rot: [0, -a, 0],
      })
      .box(2.5, 0.3, 1.8, zone.dark, { at: [x, 3.5, z], rot: [0, -a, 0] });
    // `out` is the distance from the wall and `across` is the place along it.
    const on = (across: number, y: number, out: number): [number, number, number] => [
      x + Math.cos(a) * across - Math.sin(a) * out,
      y,
      z + Math.sin(a) * across + Math.cos(a) * out,
    ];
    const rot: [number, number, number] = [0, -a, 0];
    for (const k of [-1, 1]) {
      s.box(0.66, 2.3, 0.08, TONE.woodDark, { at: on(k * 0.36, 1.2, 0.83), rot })
        .box(0.66, 0.08, 0.04, TONE.steel, { at: on(k * 0.36, 0.6, 0.88), rot })
        .box(0.66, 0.08, 0.04, TONE.steel, { at: on(k * 0.36, 1.8, 0.88), rot })
        .box(0.16, 3.3, 0.2, TONE.stone, { at: on(k * 1.05, 1.65, 0.78), rot });
    }
    s.box(1.8, 0.2, 0.2, TONE.cream, { at: on(0, 2.62, 0.84), rot })
      .box(2.3, 0.1, 0.12, TONE.cream, { at: on(0, 3.28, 0.86), rot })
      .box(0.9, 0.34, 0.9, TONE.slate, { at: on(0, 3.8, -0.2), rot })
      .tube(0.2, 0.26, 0.6, TONE.slateDark, { at: on(0, 4.2, -0.2) }, 10)
      .cone(0.34, 0.24, TONE.steel, { at: on(0, 4.6, -0.2) }, 10)
      // A lamp over each door, and the rails that lead to the table.
      .box(0.08, 0.08, 0.4, TONE.slateDark, { at: on(0, 3.02, 1), rot })
      .cone(0.2, 0.2, TONE.amber, { at: on(0, 2.92, 1.18) }, 10);
    for (const k of [-0.26, 0.26])
      s.box(0.07, 0.07, 1.1, TONE.steel, { at: on(k, 0.05, 1.35), rot });
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    s.box(0.26, 0.06, 0.12, i % 2 ? TONE.amber : TONE.slateDark, {
      at: [Math.cos(a) * 2.42, 0.18, 0.9 + Math.sin(a) * 2.42],
      rot: [0, -a, 0],
    });
  }
  barrel(s, [-5.3, 0, 1.2]);
  barrel(s, [-5.5, 0, 0.5], TONE.slate);
  crate(s, [5.6, 0, -0.9], 0.75);
  bench(s, [4.7, 0, 2.6], 1.5, false);
  s.tube(2.6, 2.6, 0.16, TONE.slate, { at: [0, 0.08, 0.9] }, 36).ring(2.6, 0.12, TONE.amber, {
    at: [0, 0.18, 0.9],
    rot: FLAT,
  });
  solid(parent, s, m.matte);
  const table = new Group();
  table.position.set(0, 0.25, 0.9);
  const bridge = new Sculpt();
  bridge
    .box(5, 0.16, 1, TONE.wood)
    .box(5, 0.12, 0.12, TONE.steel, { at: [0, 0.14, 0.3] })
    .box(5, 0.12, 0.12, TONE.steel, { at: [0, 0.14, -0.3] });
  for (const z of [-0.5, 0.5]) railing(bridge, [0, 0.06, z], 4.9, TONE.cream);
  for (let i = 0; i < 12; i++)
    bridge.box(0.14, 0.05, 0.94, TONE.woodDark, { at: [-2.3 + i * 0.42, 0.09, 0] });
  solid(table, bridge, m.metal);
  parent.add(table);
  const head = sign(parent, "HEAD", [0, 3, 1.2], TONE.orangeDark);
  const log = sign(parent, "git reflog", [0, 4.5, -0.6], TONE.slate);
  const commits = new Pool(parent, ball(), m.data, 5);
  const links = new Pool(parent, cube(), m.data, 4);
  const x = (i: number) => -3.3 + i * 1.65;
  return {
    rest: 0.4,
    pose(p, time) {
      const back = smooth(0.2, 0.32, p) * (1 - smooth(0.62, 0.74, p));
      const revert = smooth(0.82, 0.92, p);
      const at = lerp(lerp(3, 1, back), 4, revert);
      for (let i = 0; i < 4; i++) {
        const lost = i > 1 ? back : 0;
        commits.set(
          i,
          x(i),
          2.05 + Math.sin(time + i) * 0.03,
          1,
          lerp(0.86, 0.6, lost),
          blend(i === 3 ? TONE.red : TONE.orange, TONE.slate, lost),
        );
        if (i)
          link(
            links,
            i - 1,
            [x(i - 1), 2.05],
            [x(i), 2.05],
            1,
            blend(TONE.cream, TONE.slate, lost),
          );
      }
      commits.set(4, x(4), 2.05, 1, 0.86 * revert, TONE.green);
      link(links, 3, [x(3), 2.05], [x(4), 2.05], 1, TONE.cream, revert);
      head.position.x = x(at);
      head.position.y = 3 + Math.sin(time * 2) * 0.05;
      table.rotation.y = back * Math.PI - clamp(revert) * 0.35;
      log.material.opacity = smooth(0.42, 0.48, p) * (1 - smooth(0.74, 0.8, p));
      commits.commit();
      links.commit();
    },
  };
};
