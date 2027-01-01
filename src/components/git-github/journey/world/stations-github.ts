import { CylinderGeometry, Group } from "three";
import { lerp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import {
  Pool,
  TONE,
  along,
  ball,
  blend,
  cube,
  link,
  sign,
  solid,
  type Build,
  type Zone,
} from "./kit";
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
  tiled,
} from "./details";

/** A white ball with baked colours, for smoke and steam. */
const puff = () => new Sculpt().ball(0.5, TONE.white).bake();

/** 6. One repository, and the three ways to make your own copy of it. */
export const repositoryHall: Build = (parent, zone, m) => {
  const s = new Sculpt();
  s.box(9.6, 0.3, 3, TONE.stone, { at: [0, 0.15, -2.4] })
    .box(8.8, 3.4, 1.6, TONE.cream, { at: [0, 2, -2.9] })
    .box(9.6, 0.5, 2.7, TONE.stone, { at: [0, 4, -2.4] });
  for (let i = 0; i < 7; i++)
    s.tube(0.26, 0.3, 3.5, TONE.white, { at: [(i - 3) * 1.45, 2, -1.3] }, 12);
  tiled(s, [0, 4.25, -2.4], [9.8, 1.5, 2.9], zone.main, "#2f76c4");
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 1.45;
    s.box(0.72, 0.18, 0.72, TONE.cream, { at: [x, 0.38, -1.3] })
      .tube(0.36, 0.36, 0.1, TONE.white, { at: [x, 0.52, -1.3] }, 14)
      .tube(0.38, 0.28, 0.18, TONE.white, { at: [x, 3.54, -1.3] }, 14)
      .box(0.74, 0.14, 0.74, TONE.cream, { at: [x, 3.7, -1.3] });
  }
  for (let i = 0; i < 26; i++)
    s.box(0.2, 0.14, 0.12, TONE.white, { at: [-4.6 + i * 0.368, 3.94, -0.99] });
  // Steps, a door, shelves of books in the windows, and a commit graph as the emblem.
  s.box(9.2, 0.16, 0.5, TONE.cream, { at: [0, 0.08, -0.72] })
    .box(1.3, 2.4, 0.1, TONE.woodDark, { at: [0, 1.5, -2.06] })
    .box(1.6, 0.16, 0.2, TONE.stone, { at: [0, 2.78, -2.02] })
    .box(0.05, 2.3, 0.05, TONE.amber, { at: [0, 1.5, -2] })
    .tube(0.52, 0.52, 0.16, TONE.cream, { at: [0, 4.95, -1.18], rot: FLAT }, 26)
    .ring(0.52, 0.06, TONE.amber, { at: [0, 4.95, -1.08] })
    .box(0.07, 0.56, 0.05, TONE.slateDark, { at: [-0.14, 4.95, -1.07] })
    .box(0.07, 0.36, 0.05, TONE.slateDark, { at: [0, 4.95, -1.07], rot: [0, 0, -0.9] });
  for (const [x, y] of [
    [-0.14, 5.22],
    [-0.14, 4.68],
    [0.16, 5.06],
  ] as const)
    s.orb(0.1, TONE.orange, { at: [x, y, -1.05] });
  const spines = [TONE.orange, TONE.teal, TONE.amber, TONE.violet, TONE.blue];
  for (const x of [-3.62, -2.17, 2.17, 3.62]) {
    s.box(0.86, 2.2, 0.08, TONE.slateDark, { at: [x, 1.75, -2.08] });
    for (let row = 0; row < 3; row++) {
      s.box(0.86, 0.06, 0.14, TONE.wood, { at: [x, 0.86 + row * 0.7, -2.02] });
      for (let i = 0; i < 6; i++)
        s.box(0.1, 0.36 + ((i * 7 + row) % 3) * 0.07, 0.08, spines[(i + row) % 5]!, {
          at: [x - 0.32 + i * 0.13, 1.1 + row * 0.7, -2],
        });
    }
  }
  flag(s, [-5.5, 0, -1.9], 4.4, zone.main);
  flag(s, [5.2, 0, -1.9], 4.4, TONE.orange);
  for (const [x, color] of [
    [-3.6, TONE.slate],
    [-1.2, TONE.wood],
    [1.2, zone.main],
    [3.6, TONE.green],
  ] as const)
    s.tube(0.95, 1.1, 0.36, color, { at: [x, 0.18, 1.3] }, 24)
      .tube(1.16, 1.2, 0.1, TONE.cream, { at: [x, 0.05, 1.3] }, 24)
      .ring(0.97, 0.045, TONE.cream, { at: [x, 0.36, 1.3], rot: FLAT });
  // A laptop holds the clone, because a clone lives on your machine.
  s.box(1.7, 0.12, 1.2, TONE.steel, { at: [-1.2, 0.42, 1.3] }).box(1.7, 1.15, 0.1, TONE.slateDark, {
    at: [-1.2, 1, 0.64],
    rot: [-0.2, 0, 0],
  });
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 8; i++)
      s.box(0.13, 0.03, 0.1, TONE.slateDark, { at: [-1.81 + i * 0.175, 0.49, 1.66 + row * 0.14] });
  solid(parent, s, m.matte);
  ["Original", "Clone", "Fork", "Template"].forEach((name, i) =>
    sign(parent, name, [-3.6 + i * 2.4, 0.2, 2.75]),
  );
  const blocks = new Pool(parent, cube(), m.data, 16);
  const links = new Pool(parent, cube(), m.data, 1);
  const colors = [TONE.slate, TONE.teal, TONE.blue, TONE.orange];
  return {
    rest: 0.97,
    pose(p, time) {
      for (let i = 0; i < 4; i++) {
        blocks.set(i, -3.6, 0.62 + i * 0.52, 1.3, [1, 0.44, 1], colors[i]!);
        [0.2, 0.45, 0.7].forEach((start, k) => {
          // A template copies the files only. Its history starts again with one commit.
          const only = k === 2;
          const t = start + i * 0.03;
          const y = only ? 0.62 : 0.72 + i * 0.52 - (k ? 0.1 : 0);
          const at = along(p, [
            [t, -3.6, 0.62 + i * 0.52, 1.3],
            [t + 0.13, -1.2 + k * 2.4, y, 1.3, 1.2],
          ]);
          const shown = p > t && (!only || i === 3);
          blocks.set(
            4 + k * 4 + i,
            at.x,
            at.y,
            at.z,
            shown ? [k ? 1 : 0.86, 0.44, k ? 1 : 0.86] : 0,
            colors[i]!,
            Math.sin(at.moving * 3) * 0.5,
          );
        });
      }
      link(
        links,
        0,
        [-3.2, 3 + Math.sin(time) * 0.04],
        [1.2, 3],
        1.3,
        TONE.cream,
        smooth(0.6, 0.68, p) * (1 - smooth(0.72, 0.78, p)),
        0.08,
      );
      blocks.commit();
      links.commit();
    },
  };
};

/** 7. A pull request: one review comment, one fix, two approvals, and a merge. */
export const reviewBridge: Build = (parent, zone, m) => {
  const s = new Sculpt();
  for (const x of [0.2, 2.2])
    s.box(0.7, 4.6, 1.9, TONE.brick, { at: [x, 2.3, -0.5] }).box(0.95, 0.4, 2.1, TONE.cream, {
      at: [x, 0.2, -0.5],
    });
  s.box(3.9, 1.5, 2.2, TONE.cream, { at: [1.2, 5.2, -0.5] })
    .box(4.3, 0.3, 2.6, zone.main, { at: [1.2, 6.1, -0.5] })
    .box(3, 0.24, 1.8, TONE.slate, { at: [1.2, 4.4, -0.5] })
    .box(3.6, 0.24, 1.2, TONE.teal, { at: [-2.9, 2.2, 0] })
    .box(0.3, 2.1, 0.8, TONE.slate, { at: [-4.1, 1.05, 0] })
    .box(0.3, 2.1, 0.8, TONE.slate, { at: [-1.6, 1.05, 0] })
    .box(9.4, 0.22, 1.2, TONE.orange, { at: [0, 0.5, 1.5] })
    .box(9.4, 0.4, 0.9, TONE.slate, { at: [0, 0.2, 1.5] });
  for (const x of [0.2, 2.2]) {
    courses(s, [x, 0.4, 0.46], [0.7, 3.9], "#8d3f2b", 0.34);
    s.box(0.95, 0.24, 2.1, TONE.cream, { at: [x, 4.1, -0.5] });
  }
  // The review room: lamp housings, corner posts, a roof rail and an aerial.
  for (const x of [0.5, 1.9])
    s.tube(0.52, 0.52, 0.14, TONE.slateDark, { at: [x, 5.2, 0.62], rot: FLAT }, 24).ring(
      0.5,
      0.07,
      TONE.amber,
      { at: [x, 5.2, 0.7] },
    );
  for (const x of [-0.7, 3.1]) s.box(0.16, 1.5, 0.16, TONE.brick, { at: [x, 5.2, 0.58] });
  s.box(3.9, 0.12, 0.1, TONE.brick, { at: [1.2, 4.56, 0.62] })
    .tube(0.04, 0.05, 1.5, TONE.steel, { at: [2.7, 7, -0.9] }, 6)
    .orb(0.11, TONE.red, { at: [2.7, 7.8, -0.9] })
    .box(0.9, 0.5, 0.9, TONE.slate, { at: [0, 6.5, -0.7] });
  railing(s, [1.2, 6.25, 0.7], 4.1, TONE.cream);
  ladder(s, [3.35, 0, -0.2], 5.9);
  // The pull request stands on a footbridge of its own.
  railing(s, [-2.9, 2.32, -0.52], 3.5, zone.dark);
  for (const x of [-4.1, -1.6])
    s.box(0.6, 0.2, 1.1, TONE.cream, { at: [x, 0.1, 0] }).box(0.44, 0.16, 1, TONE.cream, {
      at: [x, 2, 0],
    });
  s.box(0.12, 2.9, 0.12, TONE.steel, { at: [-2.85, 1.1, -0.3], rot: [0, 0, 1.02] }).box(
    0.12,
    2.9,
    0.12,
    TONE.steel,
    { at: [-2.85, 1.1, -0.3], rot: [0, 0, -1.02] },
  );
  // The main deck has sleepers, edge rails and a buffer at its end.
  for (let i = 0; i < 16; i++)
    s.box(0.14, 0.04, 1.1, TONE.orangeDark, { at: [-4.5 + i * 0.6, 0.62, 1.5] });
  for (const z of [0.94, 2.06]) s.box(9.4, 0.1, 0.07, TONE.cream, { at: [0, 0.66, z] });
  s.box(0.24, 0.7, 1.2, TONE.slateDark, { at: [4.8, 0.7, 1.5] });
  for (const z of [1.2, 1.8])
    s.tube(0.14, 0.14, 0.2, TONE.red, { at: [4.62, 0.8, z], rot: [0, 0, Math.PI / 2] }, 12);
  planter(s, [-3.2, 0, -2.9], 3, TONE.amber);
  bench(s, [4.9, 0, -2.4], 1.6);
  solid(parent, s, m.matte);
  sign(parent, "Pull request", [-2.9, 3.9, 0.3], "#0f7466");
  sign(parent, "main", [-3.9, 0.5, 2.3], TONE.orangeDark);
  const commits = new Pool(parent, ball(), m.data, 8);
  const lights = new Pool(parent, ball(), m.glow, 2);
  const note = sign(parent, "Change requested", [-2, 4.7, 0.4], "#a32226");
  return {
    rest: 0.6,
    pose(p, time) {
      for (let i = 0; i < 3; i++) commits.set(i, -3.9 + i * 2.1, 0.95, 1.5, 0.66, TONE.orange);
      const fixed = smooth(0.34, 0.42, p);
      for (let i = 0; i < 4; i++) {
        const start = i < 3 ? 0.02 + i * 0.05 : 0.3;
        const go = 0.68 + (3 - i) * 0.025;
        const x = -4.1 + i * 0.8;
        const at = along(p, [
          [start, x - 0.5, 4.4, 0],
          [start + 0.07, x, 2.68, 0],
          [go, x, 2.68, 0],
          [go + 0.09, 1.2, 2.5, 0.5],
          [go + 0.17, 3.6, 0.98, 1.5, 0.5],
        ]);
        const merged = smooth(go + 0.14, go + 0.17, p);
        commits.set(
          3 + i,
          at.x,
          at.y,
          at.z,
          p < start ? 0 : 0.6 * (1 - merged),
          i === 1 ? blend(TONE.red, TONE.teal, fixed) : TONE.teal,
        );
      }
      commits.set(7, 3.6, 1, 1.5, 0.86 * smooth(0.84, 0.92, p), TONE.amber, time);
      note.material.opacity = smooth(0.2, 0.25, p) * (1 - smooth(0.36, 0.42, p));
      [0.5, 0.58].forEach((t, i) =>
        lights.set(
          i,
          0.5 + i * 1.4,
          5.2,
          0.66,
          0.78,
          blend(TONE.ghost, TONE.green, smooth(t, t + 0.04, p)),
        ),
      );
      commits.commit();
      lights.commit();
    },
  };
};

/** 8. The dispatch board: issues move from Todo to Done until the milestone is complete. */
export const dispatchBoard: Build = (parent, zone, m) => {
  const s = new Sculpt();
  s.box(9.6, 5, 0.3, TONE.slateDark, { at: [0, 3.3, -1.4] })
    .box(10, 0.4, 0.6, zone.main, { at: [0, 5.95, -1.4] })
    .box(0.5, 6.4, 0.5, TONE.slate, { at: [-4.9, 3.2, -1.5] })
    .box(0.5, 6.4, 0.5, TONE.slate, { at: [4.9, 3.2, -1.5] })
    .tube(0.95, 0.95, 0.3, TONE.cream, { at: [0, 6.8, -1.4], rot: FLAT }, 26)
    .box(0.1, 0.62, 0.08, TONE.slateDark, { at: [0, 7.05, -1.2] })
    .box(0.44, 0.1, 0.08, TONE.slateDark, { at: [0.18, 6.8, -1.2] });
  for (const x of [-1.55, 1.55]) s.box(0.07, 3.9, 0.1, TONE.slate, { at: [x, 3.3, -1.2] });
  board(s, [0, 3.3, -1.25], [9.5, 4.9], TONE.slate, false);
  // Empty slots show where a card can go.
  for (const x of [-3.1, 0, 3.1]) {
    s.box(2.9, 0.62, 0.03, zone.dark, { at: [x, 5.25, -1.24] });
    for (let row = 0; row < 5; row++)
      s.box(2.66, 0.56, 0.02, "#313c54", { at: [x, 4.5 - row * 0.64, -1.24] });
  }
  s.ring(0.97, 0.1, TONE.amber, { at: [0, 6.8, -1.24] })
    .box(0.7, 0.5, 0.4, TONE.slate, { at: [0, 6.05, -1.4] })
    .box(10.4, 0.14, 1.5, zone.main, { at: [0, 6.18, -1.1] });
  for (let i = 0; i < 12; i++)
    s.tube(0.03, 0.03, 0.02, TONE.slateDark, {
      at: [Math.sin((i * Math.PI) / 6) * 0.78, 6.8 + Math.cos((i * Math.PI) / 6) * 0.78, -1.23],
      rot: FLAT,
      scale: 1.6,
    });
  for (const x of [-4.9, 4.9])
    s.box(0.9, 0.3, 0.9, TONE.stone, { at: [x, 0.15, -1.5] })
      .box(0.64, 0.16, 0.64, TONE.cream, { at: [x, 1.1, -1.5] })
      .orb(0.2, TONE.amber, { at: [x, 6.6, -1.5] });
  // Benches and bags, where travelers would watch the board.
  for (const x of [-3, 0, 3]) bench(s, [x, 0, 1.7], 2, false);
  for (const [x, z, color] of [
    [-4.55, 1.7, TONE.brick],
    [1.5, 1.9, TONE.teal],
    [4.6, 1.6, TONE.violet],
  ] as const)
    s.box(0.62, 0.46, 0.26, color, { at: [x, 0.27, z], rot: [0, 0.3, 0] })
      .box(0.64, 0.05, 0.28, TONE.amber, { at: [x, 0.34, z], rot: [0, 0.3, 0] })
      .box(0.24, 0.1, 0.05, TONE.slateDark, { at: [x, 0.55, z], rot: [0, 0.3, 0] });
  solid(parent, s, m.matte);
  ["Todo", "In progress", "Done"].forEach((name, i) =>
    sign(parent, name, [(i - 1) * 3.1, 5.25, -1.1], TONE.slate),
  );
  const cards = new Pool(parent, cube(), m.data, 5);
  const dots = new Pool(parent, ball(), m.glow, 5);
  const bar = new Pool(parent, cube(), m.glow, 2);
  const colors = [TONE.blue, TONE.orange, TONE.violet, TONE.teal, TONE.amber];
  return {
    rest: 0.5,
    pose(p) {
      let done = 0;
      const y = (row: number) => 4.5 - row * 0.64;
      for (let i = 0; i < 5; i++) {
        const start = 0.14 + i * 0.1;
        const finish = 0.36 + i * 0.1;
        const at = along(p, [
          [start, -3.1, y(i), -1.1],
          [start + 0.08, 0, y(i % 3), -1.1, 0.25],
          [finish, 0, y(i % 3), -1.1],
          [finish + 0.08, 3.1, y(i), -1.1, 0.25],
        ]);
        const closed = smooth(finish + 0.06, finish + 0.1, p);
        done += closed;
        cards.set(i, at.x, at.y, at.z + at.moving * 0.5, [2.5, 0.5, 0.12], TONE.cream);
        dots.set(
          i,
          at.x - 1,
          at.y,
          at.z + 0.1 + at.moving * 0.5,
          [0.28, 0.28, 0.1],
          closed > 0.5 ? TONE.green : colors[i]!,
        );
      }
      const wide = 8.6 * (done / 5);
      bar.set(0, 0, 1.2, -1.2, [8.6, 0.24, 0.06], TONE.slate);
      bar.set(1, -4.3 + wide / 2, 1.2, -1.16, [Math.max(wide, 0.01), 0.24, 0.08], TONE.green);
      [cards, dots, bar].forEach((pool) => pool.commit());
    },
  };
};

/** 9. The signal works: a push starts two jobs, build waits for both, and deploy comes last. */
export const signalWorks: Build = (parent, zone, m) => {
  const s = new Sculpt();
  s.box(9.6, 4.9, 1.5, zone.dark, { at: [0, 2.45, -2.3] }).box(9.1, 4, 0.16, TONE.slateDark, {
    at: [0, 2.6, -1.5],
  });
  for (let i = 0; i < 4; i++) {
    const x = -3.6 + i * 2.4;
    s.box(2.4, 0.9, 1.5, TONE.cream, { at: [x, 5.1, -2.3], rot: [0, 0, 0.36] });
  }
  for (const x of [-4.1, 4.1])
    s.tube(0.34, 0.46, 3.4, TONE.brick, { at: [x, 6.3, -2.6] }, 12).tube(
      0.44,
      0.44,
      0.24,
      TONE.cream,
      { at: [x, 8, -2.6] },
      12,
    );
  board(s, [0, 2.6, -1.42], [9.1, 4], TONE.steel);
  // Brick bands and a walkway on the stacks, and a pipe that joins them.
  for (const x of [-4.1, 4.1])
    for (const y of [5.3, 6.2, 7.1])
      s.tube(
        0.46 - (y - 5) * 0.03,
        0.47 - (y - 5) * 0.03,
        0.12,
        TONE.cream,
        { at: [x, y, -2.6] },
        14,
      );
  pipe(s, [0, 5.95, -3], 7.6, TONE.orange, 0.13);
  for (const x of [-4.65, 4.65]) {
    s.box(0.3, 4.9, 1.7, TONE.slate, { at: [x, 2.45, -2.3] });
    for (const y of [1, 2, 3, 4]) s.box(0.34, 0.1, 1.74, TONE.steel, { at: [x, y, -2.3] });
  }
  // Pressure gauges and a tank at the side.
  s.tube(0.62, 0.62, 2, TONE.steel, { at: [-5.5, 1.2, -2.3] }, 18)
    .orb(0.62, TONE.steel, { at: [-5.5, 2.2, -2.3], scale: [1, 0.5, 1] })
    .tube(0.66, 0.66, 0.12, zone.main, { at: [-5.5, 0.8, -2.3] }, 18)
    .tube(0.66, 0.66, 0.12, zone.main, { at: [-5.5, 1.7, -2.3] }, 18)
    .tube(0.22, 0.22, 0.08, TONE.white, { at: [-5.5, 1.3, -1.64], rot: FLAT }, 18)
    .ring(0.22, 0.04, TONE.amber, { at: [-5.5, 1.3, -1.6] })
    .box(0.03, 0.18, 0.02, TONE.red, { at: [-5.46, 1.36, -1.58], rot: [0, 0, -0.6] });
  crate(s, [5.5, 0, -2.4], 0.8, TONE.orange);
  crate(s, [5.45, 0.8, -2.4], 0.6, TONE.orange, 0.3);
  // The belt: legs, side rails and its drive.
  s.box(9, 0.3, 1.1, TONE.slate, { at: [0, 0.35, 1.4] });
  for (const z of [0.84, 1.96]) s.box(9.1, 0.12, 0.08, TONE.amber, { at: [0, 0.64, z] });
  for (const x of [-4, -2, 0, 2, 4])
    for (const z of [0.95, 1.85]) s.box(0.16, 0.36, 0.16, TONE.slateDark, { at: [x, 0.16, z] });
  s.box(0.7, 0.8, 0.7, zone.main, { at: [-4.7, 0.4, 1.4] }).box(0.72, 0.1, 0.72, TONE.cream, {
    at: [-4.7, 0.82, 1.4],
  });
  for (let i = 0; i < 10; i++)
    s.tube(0.17, 0.17, 1, TONE.steel, { at: [-4 + i * 0.89, 0.56, 1.4], rot: FLAT }, 10);
  solid(parent, s, m.matte);
  // Glass in the saw-tooth roof, two gears on the drive, and smoke from the stacks.
  const skylights = new Pool(parent, cube(), m.panes, 4);
  for (let i = 0; i < 4; i++)
    skylights.set(i, -3.6 + i * 2.4, 5.16, -1.53, [1.7, 0.42, 0.04], TONE.white, 0, 0, 0.36);
  skylights.commit();
  const teeth = new Sculpt();
  teeth.tube(0.3, 0.3, 0.12, TONE.amber, { rot: FLAT }, 18);
  for (let i = 0; i < 8; i++)
    teeth.box(0.14, 0.78, 0.1, TONE.amber, { rot: [0, 0, (i * Math.PI) / 8] });
  teeth.tube(0.1, 0.1, 0.18, TONE.slateDark, { rot: FLAT }, 10);
  const gear = solid(parent, teeth, m.metal);
  gear.position.set(-4.7, 0.5, 1.84);
  const smoke = new Pool(parent, puff(), m.matte, 10);
  const jobs = [
    { name: "push", x: -3.7, y: 2.6, from: 0, to: 0.08 },
    { name: "lint", x: -1.3, y: 3.5, from: 0.16, to: 0.34 },
    { name: "test", x: -1.3, y: 1.7, from: 0.16, to: 0.42 },
    { name: "build", x: 1.2, y: 2.6, from: 0.48, to: 0.62 },
    { name: "deploy", x: 3.6, y: 2.6, from: 0.72, to: 0.86 },
  ];
  const wires = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ] as const;
  jobs.forEach((job) => sign(parent, job.name, [job.x, job.y - 0.68, -1.1], TONE.slate));
  const nodes = new Pool(parent, ball(), m.glow, 5);
  const links = new Pool(parent, cube(), m.data, 5);
  const pulses = new Pool(parent, ball(), m.glow, 5);
  const box = new Pool(parent, cube(), m.data, 1);
  return {
    rest: 0.55,
    pose(p, time) {
      jobs.forEach((job, i) => {
        const on = smooth(job.from, job.from + 0.02, p);
        const done = smooth(job.to, job.to + 0.03, p);
        const beat = on * (1 - done) * (0.5 + 0.5 * Math.sin(time * 9)) * 0.14;
        const busy = blend(TONE.ghost, TONE.amber, on);
        nodes.set(
          i,
          job.x,
          job.y,
          -1.2,
          [0.84 + beat, 0.84 + beat, 0.3],
          done > 0.5 ? TONE.green : busy,
        );
      });
      wires.forEach(([a, b], i) => {
        const [from, to] = [jobs[a]!, jobs[b]!];
        link(links, i, [from.x, from.y], [to.x, to.y], -1.34, TONE.steel, 1, 0.09);
        const t = smooth(to.from - 0.06, to.from, p);
        pulses.set(
          i,
          lerp(from.x, to.x, t),
          lerp(from.y, to.y, t),
          -1.15,
          t > 0 && t < 1 ? 0.3 : 0,
          TONE.white,
        );
      });
      // The artifact that build makes travels on the belt to deploy.
      const x = along(p, [
        [0.6, 1.2, 1.05, 1.4],
        [0.8, 3.7, 1.05, 1.4],
      ]).x;
      box.set(0, x, 1.05, 1.4, 0.7 * smooth(0.58, 0.63, p), TONE.orange);
      gear.rotation.z = -time * 1.4;
      for (let i = 0; i < 10; i++) {
        const age = (time * 0.16 + i / 5 + (i % 2) * 0.1) % 1;
        smoke.set(
          i,
          (i % 2 ? 4.1 : -4.1) + age * 0.9,
          8.1 + age * 2.4,
          -2.6,
          (0.3 + age * 0.9) * smooth(0, 0.1, age) * smooth(1, 0.5, age),
          TONE.white,
          i,
        );
      }
      smoke.commit();
      [nodes, links, pulses, box].forEach((pool) => pool.commit());
    },
  };
};

/** 10. The gatehouse: a secret is blocked before it arrives, and clean code must pass the rules. */
export const gatehouse: Build = (parent, zone, m) => {
  const s = new Sculpt();
  const tower = (x: number) => {
    s.box(2, 5, 2, TONE.stone, { at: [x, 2.5, -2.2] });
    for (let i = 0; i < 4; i++)
      s.box(0.42, 0.5, 2.1, TONE.stone, { at: [x - 0.84 + i * 0.56, 5.2, -2.2] });
  };
  tower(-4);
  tower(4);
  s.box(6.2, 3.4, 1.3, TONE.stone, { at: [0, 1.7, -2.5] })
    .box(6.2, 0.4, 1.6, zone.main, { at: [0, 3.6, -2.5] })
    // A padlock over the wall.
    .box(1.9, 1.6, 0.6, TONE.amber, { at: [0, 4.7, -2.3] })
    .ring(0.66, 0.16, TONE.steel, { at: [0, 5.5, -2.3] }, Math.PI)
    .tube(0.2, 0.2, 0.7, TONE.slateDark, { at: [0, 4.8, -2.3], rot: FLAT }, 12)
    .box(9.6, 0.34, 1.3, TONE.slate, { at: [0, 0.3, 0.9] });
  for (const [x, color] of [
    [-1.5, TONE.blue],
    [1.7, zone.main],
  ] as const)
    s.box(0.36, 2.6, 0.36, color, { at: [x, 1.4, 0.05] })
      .box(0.36, 2.6, 0.36, color, { at: [x, 1.4, 1.75] })
      .box(0.44, 0.4, 2.1, color, { at: [x, 2.8, 0.9] });
  s.box(1.7, 0.3, 1.1, TONE.red, { at: [-1.5, 0.15, 2.9] });
  rim(s, [-1.5, 0.36, 2.9], [1.7, 1.1], TONE.cream);
  const mortar = "#a89a86";
  for (const x of [-4, 4]) {
    courses(s, [x, 0, -1.19], [2, 4.9], mortar, 0.5);
    s.box(2.24, 0.3, 2.24, TONE.stone, { at: [x, 0.15, -2.2] })
      .box(2.2, 0.16, 2.2, TONE.cream, { at: [x, 4.94, -2.2] })
      .box(0.26, 1, 0.06, TONE.slateDark, { at: [x, 3.3, -1.17] })
      .box(0.7, 0.2, 0.06, TONE.slateDark, { at: [x, 3.3, -1.17] })
      // A long banner with the colour of the phase.
      .box(0.8, 1.5, 0.05, zone.main, { at: [x, 1.9, -1.15] })
      .box(0.8, 0.14, 0.07, TONE.amber, { at: [x, 1.24, -1.14] })
      .box(0.96, 0.08, 0.1, TONE.woodDark, { at: [x, 2.68, -1.13] });
    flag(s, [x, 5.2, -2.2], 1.7, zone.main);
  }
  courses(s, [0, 0, -1.84], [5.9, 3.3], mortar, 0.5);
  // The gate behind the checks, with its bars.
  s.box(2.3, 2.5, 0.1, TONE.slateDark, { at: [0, 1.25, -1.82] })
    .ring(1.2, 0.16, TONE.cream, { at: [0, 2.3, -1.78], scale: [1, 0.5, 1] }, Math.PI)
    .box(2.5, 0.16, 1.8, TONE.cream, { at: [0, 3.42, -2.5] });
  for (let i = 0; i < 6; i++)
    s.box(0.08, 2.5, 0.08, TONE.steel, { at: [-0.95 + i * 0.38, 1.25, -1.74] });
  for (const y of [0.7, 1.5, 2.2]) s.box(2.2, 0.08, 0.08, TONE.steel, { at: [0, y, -1.72] });
  s.box(2.06, 0.14, 0.7, "#d98f16", { at: [0, 4.04, -2.3] })
    .box(2.06, 0.14, 0.7, "#d98f16", { at: [0, 5.36, -2.3] })
    .box(0.1, 0.4, 0.06, TONE.slateDark, { at: [0, 4.52, -1.97] });
  // Rollers on the belt, and warning stripes on both scanners.
  for (let i = 0; i < 17; i++)
    s.tube(0.07, 0.07, 1.2, TONE.steel, { at: [-4.5 + i * 0.56, 0.46, 0.9], rot: FLAT }, 8);
  for (const z of [0.22, 1.58]) s.box(9.6, 0.1, 0.07, TONE.amber, { at: [0, 0.5, z] });
  for (const x of [-1.5, 1.7]) {
    for (const z of [0.05, 1.75])
      s.box(0.56, 0.18, 0.56, TONE.slateDark, { at: [x, 0.1, z] }).box(0.4, 0.14, 0.4, TONE.cream, {
        at: [x, 2.2, z],
      });
    s.box(0.5, 0.12, 2.3, TONE.cream, { at: [x, 3.04, 0.9] }).box(0.3, 0.3, 0.06, TONE.slateDark, {
      at: [x, 1.5, 1.95],
    });
  }
  solid(parent, s, m.matte);
  sign(parent, "Secret scan", [-1.5, 3.4, 1]);
  sign(parent, "Branch rules", [1.7, 3.4, 1]);
  sign(parent, "Blocked", [-3.2, 0.3, 3], "#a32226");
  sign(parent, "main", [4.2, 1.9, 0.9], TONE.orangeDark);
  const crates = new Pool(parent, cube(), m.data, 3);
  const lights = new Pool(parent, ball(), m.glow, 3);
  const beam = new Pool(parent, cube(), m.glow, 1);
  const torches = new Pool(parent, ball(), m.glow, 2);
  return {
    rest: 0.5,
    pose(p, time) {
      const bad = along(p, [
        [0.02, -4.5, 0.87, 0.9],
        [0.2, -1.5, 0.87, 0.9],
        [0.34, -1.5, 0.87, 0.9],
        [0.46, -1.5, 0.72, 2.9, 0.7],
      ]);
      const caught = smooth(0.28, 0.33, p);
      crates.set(0, bad.x, bad.y, bad.z, 0.8, blend(TONE.violet, TONE.red, caught));
      // The key on the crate is the secret that the scan finds.
      crates.set(1, bad.x, bad.y + 0.5, bad.z, [0.5, 0.16, 0.16], TONE.amber, 0.5);
      const good = along(p, [
        [0.3, -4.5, 0.87, 0.9],
        [0.5, -1.5, 0.87, 0.9],
        [0.56, -1.5, 0.87, 0.9],
        [0.66, 1.7, 0.87, 0.9],
        [0.86, 1.7, 0.87, 0.9],
        [0.96, 4.2, 0.87, 0.9],
      ]);
      crates.set(
        2,
        good.x,
        good.y,
        good.z,
        0.8 * smooth(0.26, 0.3, p),
        blend(TONE.blue, TONE.green, smooth(0.84, 0.88, p)),
      );
      const scanning = (p > 0.2 && p < 0.34) || (p > 0.49 && p < 0.57);
      beam.set(
        0,
        -1.5,
        1.3 + Math.sin(time * 8) * 0.7,
        0.9,
        scanning ? [1.1, 0.06, 1.6] : 0,
        p < 0.4 && caught > 0.5 ? TONE.red : TONE.teal,
      );
      for (let i = 0; i < 3; i++)
        lights.set(
          i,
          1.95,
          2.8,
          0.3 + i * 0.6,
          0.34,
          blend(TONE.ghost, TONE.green, smooth(0.68 + i * 0.05, 0.71 + i * 0.05, p)),
        );
      for (let i = 0; i < 2; i++) {
        const flame = 0.26 + Math.sin(time * 7 + i * 2) * 0.03;
        torches.set(i, i ? 2.6 : -2.6, 2.5, -1.6, [flame, flame * 1.5, flame], TONE.amber);
      }
      [crates, lights, beam, torches].forEach((pool) => pool.commit());
    },
  };
};

/** 11. The workshop: a codespace lands ready to use, and an agent opens a pull request to review. */
export const workshop: Build = (parent: Group, zone: Zone, m) => {
  const s = new Sculpt();
  s.box(0.6, 7.2, 0.6, TONE.slate, { at: [-4.7, 3.6, -2.4] })
    .box(4.6, 0.44, 0.44, zone.main, { at: [-3, 7, -2.1] })
    .box(4.6, 3.3, 0.26, TONE.slateDark, { at: [0.6, 3, -1.8] })
    .box(4.9, 0.22, 0.4, zone.main, { at: [0.6, 4.75, -1.8] })
    .box(0.3, 1.4, 0.3, TONE.slate, { at: [0.6, 0.7, -1.9] })
    .tube(1.5, 1.7, 0.3, TONE.steel, { at: [-3.1, 0.15, 0.8] }, 20)
    .tube(1, 1.15, 0.3, zone.main, { at: [3.9, 0.15, 0.8] }, 18)
    .tube(1.3, 1.6, 4.4, TONE.cream, { at: [4, 2.2, -2.6] }, 14)
    .tube(1.9, 1.5, 1.2, TONE.slateDark, { at: [4, 5, -2.6] }, 14)
    .tube(2.1, 2.1, 0.24, zone.main, { at: [4, 5.7, -2.6] }, 14);
  board(s, [0.6, 3, -1.67], [4.6, 3.3], zone.dark, false);
  s.box(4.4, 0.3, 0.03, "#3a4560", { at: [0.6, 4.46, -1.66] }).box(1.5, 0.2, 0.8, TONE.slate, {
    at: [0.6, 0.1, -1.9],
  });
  [TONE.red, TONE.amber, TONE.green].forEach((color, i) =>
    s.orb(0.07, color, { at: [-1.4 + i * 0.22, 4.46, -1.63] }),
  );
  // The crane: a lattice mast, its cab, a counterweight and a stay.
  for (let i = 0; i < 9; i++)
    s.box(0.07, 0.95, 0.05, TONE.amber, {
      at: [-4.7, 0.7 + i * 0.72, -2.08],
      rot: [0, 0, i % 2 ? 0.7 : -0.7],
    });
  s.box(1, 0.3, 1, TONE.stone, { at: [-4.7, 0.15, -2.4] })
    .box(1, 0.9, 0.9, TONE.amber, { at: [-4.7, 6.2, -2] })
    .box(0.7, 0.44, 0.06, TONE.slateDark, { at: [-4.7, 6.3, -1.53] })
    .box(0.7, 0.7, 0.8, TONE.slateDark, { at: [-5.5, 6.9, -2.1] })
    .box(0.06, 2.9, 0.06, TONE.steel, { at: [-3.5, 7.7, -2.1], rot: [0, 0, 1.13] })
    .box(0.2, 1.2, 0.2, zone.main, { at: [-4.7, 7.8, -2.1] });
  for (let i = 0; i < 6; i++)
    s.box(0.1, 0.46, 0.46, TONE.slate, { at: [-4.4 + i * 0.66, 7, -2.1] });
  // The landing pad, with its ring and its marks.
  s.ring(1.5, 0.06, TONE.amber, { at: [-3.1, 0.31, 0.8], rot: FLAT }).ring(1, 0.06, TONE.cream, {
    at: [3.9, 0.31, 0.8],
    rot: FLAT,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    s.orb(0.09, i % 2 ? TONE.amber : TONE.teal, {
      at: [-3.1 + Math.cos(a) * 1.58, 0.3, 0.8 + Math.sin(a) * 1.58],
    });
  }
  // The control tower: bands, a door, a rail, an aerial and a dish.
  for (const y of [1.3, 2.6, 3.8])
    s.tube(1.64 - y * 0.068, 1.66 - y * 0.068, 0.14, zone.main, { at: [4, y, -2.6] }, 18);
  s.box(0.8, 1.5, 0.3, TONE.woodDark, { at: [4, 0.75, -1.06] })
    .box(1, 0.12, 0.5, TONE.cream, { at: [4, 1.56, -1] })
    .tube(0.04, 0.05, 1.4, TONE.steel, { at: [4.5, 6.5, -2.8] }, 6)
    .orb(0.1, TONE.red, { at: [4.5, 7.25, -2.8] });
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    s.box(0.07, 1.15, 0.07, TONE.cream, {
      at: [4 + Math.cos(a) * 1.74, 5, -2.6 + Math.sin(a) * 1.74],
      rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3],
    });
  }
  // A tool bench between the two pads.
  s.box(2.2, 0.12, 0.8, TONE.wood, { at: [0.7, 0.9, 0.2] });
  for (const x of [-0.25, 1.65])
    for (const z of [-0.1, 0.5]) s.box(0.1, 0.85, 0.1, TONE.slateDark, { at: [x, 0.43, z] });
  s.box(0.5, 0.3, 0.3, TONE.red, { at: [0.1, 1.1, 0.2] })
    .box(0.3, 0.06, 0.06, TONE.steel, { at: [0.1, 1.3, 0.2] })
    .tube(0.14, 0.12, 0.3, TONE.teal, { at: [0.75, 1.1, 0.2] }, 12)
    .box(0.6, 0.04, 0.4, TONE.steel, { at: [1.35, 0.98, 0.25] })
    .box(0.6, 0.38, 0.04, TONE.slateDark, { at: [1.35, 1.17, 0.05], rot: [-0.2, 0, 0] });
  solid(parent, s, m.matte);
  const glazing = new Pool(parent, new CylinderGeometry(1.84, 1.62, 0.72, 18, 1, true), m.panes, 1);
  glazing.set(0, 4, 5.02, -2.6, 1, TONE.white);
  glazing.commit();
  const plate = new Sculpt();
  plate
    .tube(0.6, 0.16, 0.26, TONE.white, { rot: [1.2, 0, 0], at: [0, 0.3, 0.1] }, 18)
    .tube(0.04, 0.06, 0.5, TONE.steel, {}, 8);
  const dish = solid(parent, plate, m.matte);
  dish.position.set(3.5, 6.05, -2.5);
  sign(parent, "Codespace", [-3.1, 0.24, 2.4]);
  sign(parent, "Agent", [3.9, 0.24, 2.2]);
  const pod = new Group();
  const shell = new Sculpt();
  shell
    .box(2.3, 0.2, 1.7, TONE.slateDark, { at: [0, 0.1, 0] })
    .box(2.3, 0.2, 1.7, zone.main, { at: [0, 1.9, 0] })
    .box(2.3, 1.8, 0.14, zone.dark, { at: [0, 1, -0.78] });
  for (const x of [-1.1, 1.1]) shell.box(0.12, 1.8, 1.6, zone.dark, { at: [x, 1, 0] });
  shell
    .box(1.3, 0.1, 0.6, TONE.wood, { at: [0, 0.8, -0.2] })
    .box(0.8, 0.5, 0.08, TONE.steel, { at: [0, 1.15, -0.4] });
  // Ribs, a lamp, a chair and solar panels make the pod a room you can work in.
  for (const x of [-1.17, 1.17])
    for (const z of [-0.5, 0, 0.5]) shell.box(0.06, 1.7, 0.1, zone.main, { at: [x, 1, z] });
  for (const x of [-1.1, 1.1]) shell.box(0.2, 2, 0.16, TONE.cream, { at: [x, 1, 0.8] });
  shell
    .box(2.5, 0.08, 0.12, TONE.amber, { at: [0, 1.82, 0.88] })
    .box(0.9, 0.05, 1.2, "#2a4f86", { at: [-0.55, 2.06, 0], rot: [0.1, 0, 0] })
    .box(0.9, 0.05, 1.2, "#2a4f86", { at: [0.55, 2.06, 0], rot: [0.1, 0, 0] })
    .box(0.4, 0.08, 0.36, TONE.orange, { at: [0, 0.56, 0.3] })
    .box(0.4, 0.44, 0.07, TONE.orange, { at: [0, 0.8, 0.5] })
    .box(0.08, 0.36, 0.08, TONE.slateDark, { at: [0, 0.36, 0.3] })
    .box(0.66, 0.34, 0.02, TONE.teal, { at: [0, 1.17, -0.35] });
  solid(pod, shell, m.matte);
  parent.add(pod);
  const robot = new Group();
  const bot = new Sculpt();
  bot
    .box(0.9, 0.9, 0.7, TONE.cream, { at: [0, 0.75, 0] })
    .box(1.1, 0.8, 0.8, TONE.white, { at: [0, 1.7, 0] })
    .box(0.86, 0.44, 0.06, TONE.slateDark, { at: [0, 1.7, 0.41] })
    .tube(0.04, 0.04, 0.4, TONE.steel, { at: [0, 2.3, 0] })
    .orb(0.12, TONE.amber, { at: [0, 2.54, 0] });
  for (const x of [-1, 1])
    bot
      .box(0.2, 0.62, 0.24, TONE.steel, { at: [x * 0.57, 0.78, 0.08], rot: [-0.35, 0, x * 0.12] })
      .orb(0.13, zone.main, { at: [x * 0.6, 0.46, 0.2] })
      .orb(0.13, zone.main, { at: [x * 0.52, 1.1, 0] })
      .tube(0.16, 0.16, 0.12, zone.main, { at: [x * 0.6, 1.7, 0], rot: [0, 0, Math.PI / 2] }, 14)
      .box(0.28, 0.3, 0.4, TONE.slateDark, { at: [x * 0.24, 0.16, 0.04] });
  bot
    .box(0.5, 0.34, 0.05, zone.main, { at: [0, 0.82, 0.36] })
    .box(0.3, 0.05, 0.06, TONE.cream, { at: [0, 0.86, 0.38] })
    .box(0.2, 0.05, 0.06, TONE.cream, { at: [-0.05, 0.76, 0.38] })
    .box(1.14, 0.08, 0.84, zone.main, { at: [0, 2.06, 0] });
  solid(robot, bot, m.matte);
  robot.position.set(3.9, 0.3, 0.8);
  parent.add(robot);
  const eyes = new Pool(robot, ball(), m.glow, 2);
  const code = new Pool(parent, cube(), m.glow, 7);
  const rope = new Pool(parent, cube(), m.data, 1);
  const tools = new Pool(parent, cube(), m.data, 3);
  const request = sign(parent, "Pull request", [1.4, 2, -1.2], "#0f7466");
  const wide = [1.9, 2.8, 2.3, 3.2, 1.6, 2.6, 2];
  return {
    rest: 0.62,
    pose(p, time) {
      const down = smooth(0.02, 0.17, p);
      pod.position.set(-3.1, lerp(4.4, 0.3, down), 0.8);
      rope.set(
        0,
        -3.1,
        (pod.position.y + 9) / 2,
        0.8,
        [0.06, Math.max(0.01, 5 - pod.position.y), 0.06],
        TONE.slateDark,
      );
      for (let i = 0; i < 3; i++) {
        const t = 0.19 + i * 0.05;
        const at = along(p, [
          [t, -3.7 + i * 0.6, 4.4, 1.3],
          [t + 0.08, -3.7 + i * 0.6, 0.72, 1.3],
        ]);
        tools.set(i, at.x, at.y, at.z, p < t ? 0 : 0.4, [TONE.blue, TONE.amber, TONE.green][i]!);
      }
      for (let i = 0; i < 7; i++) {
        // You write the first lines, then the agent adds the rest on its own branch.
        const start = i < 3 ? 0.42 + i * 0.06 : 0.66 + (i - 3) * 0.035;
        const grow = smooth(start, start + 0.05, p);
        const x = -1.3 + (i % 3 === 1 ? 0.35 : 0);
        code.set(
          i,
          x + (wide[i]! * grow) / 2,
          4.2 - i * 0.38,
          -1.62,
          [Math.max(0.001, wide[i]! * grow), 0.16, 0.05],
          i < 3 ? TONE.cream : TONE.violet,
        );
      }
      const working = smooth(0.62, 0.66, p) * (1 - smooth(0.84, 0.88, p));
      robot.position.y = 0.3 + Math.abs(Math.sin(time * 5)) * 0.14 * working;
      dish.rotation.y = time * 0.5;
      robot.rotation.y = -0.5 + Math.sin(time * 0.8) * 0.15;
      for (let i = 0; i < 2; i++)
        eyes.set(i, (i - 0.5) * 0.42, 1.7, 0.45, [0.2, 0.2, 0.08], TONE.teal);
      request.material.opacity = smooth(0.85, 0.91, p);
      [eyes, code, rope, tools].forEach((pool) => pool.commit());
    },
  };
};
