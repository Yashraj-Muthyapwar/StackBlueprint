import { DoubleSide, Group, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry } from "three";
import { Sculpt } from "@/components/journey/world/sculpt";
import type { Line } from "./line";
import { Pool, TONE, ZONES, blend, cube, sign, solid, type Materials } from "./kit";

const LENGTH = 26;
const RADIUS = 9;

/** Grand Terminal: a glass train hall over the last platform. It lights up when the train arrives. */
export function createTerminal(line: Line, materials: Materials) {
  const group = new Group();
  const u = line.terminal;
  line.at(u, 0, 0, group.position);
  group.rotation.y = line.turn(u);

  const s = new Sculpt();
  for (const z of [-4.6, 4.6]) {
    s.box(LENGTH + 4, 0.9, 5, TONE.stone, { at: [0, 0.45, z * 1.05] }).box(
      LENGTH + 4,
      0.1,
      0.3,
      TONE.amber,
      {
        at: [0, 0.95, z * 0.56],
      },
    );
  }
  // The head house behind the hall, with its clock tower.
  s.box(LENGTH + 4, 9, 6, TONE.cream, { at: [0, 4.5, -13] })
    .box(LENGTH + 5, 0.7, 6.8, TONE.brick, { at: [0, 9.2, -13] })
    .box(5.4, 21, 5.4, TONE.cream, { at: [-9.5, 10.5, -13.4] })
    .box(6, 0.8, 6, TONE.brick, { at: [-9.5, 16, -13.4] })
    .cone(4.6, 5.4, TONE.orangeDark, { at: [-9.5, 23.6, -13.4], rot: [0, Math.PI / 4, 0] }, 4)
    .tube(0.1, 0.1, 3, TONE.slate, { at: [-9.5, 27.2, -13.4] })
    .tube(2.1, 2.1, 0.3, TONE.white, { at: [-9.5, 18.6, -10.6], rot: [Math.PI / 2, 0, 0] }, 28)
    .box(0.2, 1.5, 0.12, TONE.slateDark, { at: [-9.5, 19.2, -10.35] })
    .box(1.1, 0.2, 0.12, TONE.slateDark, { at: [-9, 18.6, -10.35] });
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 3.2;
    s.box(0.5, 7.6, 0.5, TONE.stone, { at: [x, 4, -9.9] });
  }
  solid(group, s, materials.matte);

  const ribs = new Sculpt();
  const RIBS = 9;
  for (let i = 0; i < RIBS; i++) {
    const x = ((i / (RIBS - 1)) * 2 - 1) * (LENGTH / 2);
    ribs.add(new TorusGeometry(RADIUS, 0.2, 6, 36, Math.PI), i % 2 ? TONE.steel : TONE.orange, {
      at: [x, 1, 0],
      rot: [0, Math.PI / 2, 0],
    });
  }
  for (let k = 1; k < 8; k++) {
    const a = (k / 8) * Math.PI;
    ribs.box(LENGTH, 0.12, 0.12, TONE.steel, {
      at: [0, 1 + Math.sin(a) * RADIUS, Math.cos(a) * RADIUS],
    });
  }
  const frame = solid(group, ribs, materials.metal);
  frame.receiveShadow = false;
  const glassMaterial = new MeshBasicMaterial({
    color: "#cfe9f7",
    transparent: true,
    opacity: 0.16,
    side: DoubleSide,
    depthWrite: false,
  });
  const arc = new Sculpt();
  arc.tube(RADIUS, RADIUS, LENGTH, TONE.white, { rot: [0, 0, Math.PI / 2], at: [0, 1, 0] }, 40);
  const glass = new Mesh(arc.bake(), glassMaterial);
  glass.renderOrder = 2;
  group.add(glass);
  sign(group, "Grand Terminal", [3.5, 11.6, -9.6], TONE.orangeDark, 1.8);

  const panes = new Pool(group, cube(), materials.panes, 8 + 6);
  for (let i = 0; i < 8; i++)
    panes.set(i, (i - 3.5) * 3.2, 4.4, -9.96, [1.7, 4.6, 0.1], TONE.white);
  for (let i = 0; i < 6; i++)
    panes.set(
      8 + i,
      -9.5 + ((i % 2) - 0.5) * 2,
      9.5 + Math.floor(i / 2) * 2.4,
      -10.66,
      [0.8, 1.4, 0.1],
      TONE.white,
    );
  panes.commit();

  const bulbs = new Pool(group, new SphereGeometry(0.28, 12, 8), materials.glow, RIBS * 5);
  const sparks = new Pool(group, new SphereGeometry(0.26, 8, 6), materials.glow, 60);
  let power = 0;
  return {
    group,
    update(time: number, dt: number, complete: boolean, still: boolean) {
      power += ((complete ? 1 : 0) - power) * (still ? 1 : 1 - Math.exp(-dt * 1.2));
      for (let i = 0; i < RIBS; i++)
        for (let k = 0; k < 5; k++) {
          const a = ((k + 1) / 6) * Math.PI;
          const x = ((i / (RIBS - 1)) * 2 - 1) * (LENGTH / 2);
          const on = Math.min(1, Math.max(0, power * 2 - i / RIBS));
          bulbs.set(
            i * 5 + k,
            x,
            1 + Math.sin(a) * (RADIUS - 0.4),
            Math.cos(a) * (RADIUS - 0.4),
            1,
            blend(TONE.ghost, TONE.amber, 0.25 + on),
          );
        }
      bulbs.commit();
      for (let i = 0; i < 60; i++) {
        const t = (time * 0.24 + i / 60) % 1;
        const a = i * 2.4;
        const r = (3 + (i % 5)) * t * 1.6;
        sparks.set(
          i,
          ((i % 3) - 1) * 9 + Math.cos(a) * r,
          11 + Math.sin(t * Math.PI) * (7 + (i % 4)),
          Math.sin(a) * r,
          power * Math.sin(t * Math.PI),
          ZONES[i % 4]!.main,
        );
      }
      sparks.commit();
    },
  };
}
