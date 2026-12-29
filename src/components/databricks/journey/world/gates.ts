import {
  BoxGeometry,
  CircleGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
  CylinderGeometry,
} from "three";
import { Sculpt } from "@/components/journey/world/sculpt";
import type { LevelStatus } from "@/components/journey/types";
import { GATE_AT, type Route } from "./route";
import { METALS, Pool, TONE, blend, type Materials } from "./kit";

const LAMPS = 7;

/** Round doors on the pipe. Their lamps turn green one by one, then the two halves slide apart. */
export function createGates(route: Route, zones: number[], materials: Materials) {
  const group = new Group();
  const lamps = new Pool(
    group,
    new SphereGeometry(0.17, 12, 8),
    materials.glow,
    LAMPS * route.count,
  );
  const point = new Vector3();
  const ahead = new Vector3();
  const frameMaterial = materials.metal;

  const gates = zones.map((zone, i) => {
    const metal = METALS[zone]!;
    const holder = new Group();
    route.pipe(i + GATE_AT, point);
    route.pipe(i + GATE_AT + 0.02, ahead);
    holder.position.copy(point);
    holder.lookAt(ahead);
    const frame = new Sculpt();
    frame
      .ring(2.35, 0.3, metal.dark)
      .ring(2.35, 0.17, metal.main, { at: [0, 0, 0.24] })
      .ring(2.35, 0.17, metal.main, { at: [0, 0, -0.24] });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      frame.box(0.5, 0.9, 0.95, metal.main, {
        at: [Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0],
        rot: [0, 0, -a],
      });
    }
    const ring = new Mesh(frame.bake(), frameMaterial);
    ring.castShadow = true;
    holder.add(ring);
    const doorMaterial = new MeshBasicMaterial({
      color: TONE.orange,
      transparent: true,
      opacity: 0.4,
      side: DoubleSide,
      depthWrite: false,
    });
    const doors = [0, 1].map((side) => {
      const door = new Mesh(
        new CircleGeometry(2.15, 28, side ? Math.PI / 2 : -Math.PI / 2, Math.PI),
        doorMaterial,
      );
      holder.add(door);
      return door;
    });
    group.add(holder);
    holder.updateMatrixWorld();
    const spots = Array.from({ length: LAMPS }, (_, k) => {
      const a = ((k - (LAMPS - 1) / 2) / LAMPS) * Math.PI * 1.2;
      return new Vector3(Math.sin(a) * 2.36, Math.cos(a) * 2.36, -0.5).applyMatrix4(
        holder.matrixWorld,
      );
    });
    return { doors, doorMaterial, spots, open: 0, goal: 0 };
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
    /** Closes a gate again so that its opening can be shown to the learner who earned it. */
    replay(i: number) {
      if (gates[i]) gates[i].open = 0;
    },
    /** Returns true while a gate is still moving. */
    update(dt: number, time: number) {
      let moving = false;
      gates.forEach((gate, i) => {
        if (gate.open !== gate.goal) {
          moving = true;
          const next = gate.open + Math.sign(gate.goal - gate.open) * dt * 0.55;
          gate.open = Math.min(1, Math.max(0, next));
        }
        // The first two thirds light the lamps. The last third opens the doors.
        const slide = Math.max(0, gate.open * 3 - 2);
        const eased = slide * slide * (3 - 2 * slide);
        gate.doors.forEach((door, side) => {
          door.position.x = (side ? -1 : 1) * eased * 2.1;
          door.scale.x = 1 - eased * 0.96;
        });
        gate.doorMaterial.color.copy(blend(TONE.orange, TONE.green, gate.open * 1.5));
        gate.doorMaterial.opacity = (0.36 + Math.sin(time * 1.6 + i) * 0.05) * (1 - eased);
        gate.spots.forEach((spot, k) => {
          const lit = gate.open * 1.5 * LAMPS > k + 0.5;
          lamps.set(i * LAMPS + k, spot.x, spot.y, spot.z, 1, lit ? TONE.green : TONE.orange);
        });
      });
      lamps.commit();
      return moving;
    },
  };
}

/** A glass bay under the pipe. A batch that fails its checks waits here to be cleaned. */
export function createQuarantine(route: Route, materials: Materials) {
  const group = new Group();
  const s = new Sculpt();
  s.tube(2.7, 2.3, 0.45, "#4d3026", { at: [0, -2, 0] }, 8).ring(2.55, 0.12, TONE.amber, {
    at: [0, -1.75, 0],
    rot: [Math.PI / 2, 0, 0],
  });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    s.box(0.12, 4.1, 0.12, i % 2 ? "#3a3230" : TONE.amber, {
      at: [Math.sin(a) * 2.45, 0.2, Math.cos(a) * 2.45],
    });
  }
  s.ring(2.45, 0.12, TONE.bronze, { at: [0, 2.25, 0], rot: [Math.PI / 2, 0, 0] });
  const bay = new Mesh(s.bake(), materials.metal);
  bay.castShadow = true;
  const glass = new Mesh(
    new CylinderGeometry(2.4, 2.4, 4, 8, 1, true),
    new MeshBasicMaterial({
      color: TONE.amber,
      transparent: true,
      opacity: 0.1,
      side: DoubleSide,
      depthWrite: false,
    }),
  );
  const sweepMaterial = new MeshBasicMaterial({
    color: TONE.amber,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const sweep = new Mesh(new BoxGeometry(4.2, 0.05, 4.2), sweepMaterial);
  group.add(bay, glass, sweep);
  group.visible = false;
  const spot = new Vector3();
  return {
    group,
    spot,
    /** Stands below the gate of a level, or hides when nothing is held. */
    hold(level: number | null) {
      group.visible = level !== null;
      if (level === null) return;
      route.pipe(level + 0.4, spot);
      spot.y -= 4.6;
      group.position.copy(spot);
      group.rotation.y = route.angle(level + 0.4);
    },
    update(time: number) {
      sweep.position.y = Math.sin(time * 1.2) * 1.7;
    },
  };
}
