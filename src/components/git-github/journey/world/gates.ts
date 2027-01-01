import { Group, SphereGeometry, Vector3 } from "three";
import { Sculpt } from "@/components/journey/world/sculpt";
import type { LevelStatus } from "@/components/journey/types";
import { GATE_AT, type Line } from "./line";
import { Pool, TONE, ZONES, blend, solid, type Materials } from "./kit";

const LAMPS = 5;

/** Merge gates over the main line. The checks turn green one by one, and then the barriers lift. */
export function createGates(line: Line, materials: Materials) {
  const group = new Group();
  const lamps = new Pool(
    group,
    new SphereGeometry(0.24, 14, 10),
    materials.glow,
    LAMPS * line.count,
  );
  const gates = Array.from({ length: line.count }, (_, i) => {
    const zone = ZONES[line.zoneAt(i)]!;
    const holder = new Group();
    const u = i + GATE_AT;
    line.at(u, 0, 0, holder.position);
    holder.rotation.y = line.turn(u);
    const s = new Sculpt();
    for (const z of [-2.35, 2.35]) {
      s.box(0.5, 6.6, 0.34, TONE.slate, { at: [0, 3.3, z] })
        .box(0.9, 0.7, 0.72, zone.dark, { at: [0, 0.35, z] })
        .box(0.66, 0.24, 0.5, zone.main, { at: [0, 6.7, z] });
    }
    s.box(0.34, 0.34, 4.7, TONE.slate, { at: [0, 6.1, 0] })
      .box(0.34, 0.24, 4.7, zone.main, { at: [0, 4.95, 0] })
      .box(0.5, 0.95, 4, TONE.slateDark, { at: [0, 5.5, 0] });
    solid(holder, s, materials.matte);
    // The camera sees the gate from its side, so the barriers reach along the track as well.
    const arms = [-1, 1].map((side) => {
      const pivot = new Group();
      pivot.position.set(-0.3, 1.5, side * 2.1);
      const arm = new Sculpt();
      for (let k = 0; k < 5; k++)
        arm.box(0.16, 0.24, 0.4, k % 2 ? TONE.white : TONE.red, {
          at: [0, 0, -side * (0.2 + k * 0.4)],
        });
      solid(pivot, arm, materials.matte);
      holder.add(pivot);
      return { pivot, side };
    });
    group.add(holder);
    holder.updateMatrixWorld();
    const spots = Array.from({ length: LAMPS }, (_, k) =>
      new Vector3(-0.26, 5.5, (k - (LAMPS - 1) / 2) * 0.74).applyMatrix4(holder.matrixWorld),
    );
    return { arms, spots, open: 0, goal: 0 };
  });

  return {
    group,
    setLevels(levels: { status: LevelStatus }[], jump = false) {
      levels.forEach((level, i) => {
        const gate = gates[i]!;
        gate.goal = level.status === "completed" ? 1 : 0;
        if (jump) gate.open = gate.goal;
      });
    },
    /** Closes a gate again, so the learner who earned it can watch it open. */
    replay(i: number) {
      if (gates[i]) gates[i].open = 0;
    },
    /** Returns true while a gate still moves. */
    update(dt: number, time: number) {
      let moving = false;
      gates.forEach((gate, i) => {
        if (gate.open !== gate.goal) {
          moving = true;
          const next = gate.open + Math.sign(gate.goal - gate.open) * dt * 0.55;
          gate.open = Math.min(1, Math.max(0, next));
        }
        // The first two thirds light the lamps. The last third lifts the barriers.
        const t = Math.max(0, gate.open * 3 - 2);
        const lift = t * t * (3 - 2 * t);
        gate.arms.forEach(({ pivot, side }) => (pivot.rotation.x = side * lift * 1.4));
        gate.spots.forEach((spot, k) => {
          const lit = gate.open * 1.5 * LAMPS > k + 0.5;
          const wait = blend(TONE.orangeDark, TONE.amber, 0.65 + 0.35 * Math.sin(time * 2 + k));
          lamps.set(i * LAMPS + k, spot.x, spot.y, spot.z, 1, lit ? TONE.green : wait);
        });
      });
      lamps.commit();
      return moving;
    },
  };
}
