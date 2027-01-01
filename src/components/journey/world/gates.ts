import { Group, Mesh, MeshStandardMaterial, type Material } from "three";
import type { WorldLevel } from "../types";
import { STEP, clamp, type WorldLayout } from "./layout";
import { Sculpt } from "./sculpt";

/** Where a gate stands between two levels: well short of the next platform, so it never hides the explorer. */
const GATE_AT = 0.62;
const DROP = 2.75;

/** One gate after every level. Its bars sink into the ground when the level is cleared. */
export function createGates(layout: WorldLayout, stone: Material) {
  const group = new Group();

  const frame = new Sculpt();
  for (const x of [-1.95, 1.95]) {
    frame
      .box(0.8, 4.2, 0.8, "#cfc8ba", { at: [x, 1.1, 0] })
      .box(1.02, 0.3, 1.02, "#a49e92", { at: [x, 3.3, 0] })
      .cone(0.62, 0.75, "#13a06f", { at: [x, 3.8, 0], rot: [0, Math.PI / 4, 0] }, 4);
  }
  frame.box(3.3, 0.42, 0.55, "#a49e92", { at: [0, 3.05, 0] });
  const frameGeometry = frame.bake();

  const bars = new Sculpt();
  for (let i = 0; i < 6; i++) {
    const x = -1.3 + i * 0.52;
    bars.box(0.13, 2.5, 0.13, "#ffffff", { at: [x, 1.4, 0] });
    bars.cone(0.12, 0.26, "#ffffff", { at: [x, 2.76, 0], rot: [0, Math.PI / 4, 0] }, 4);
  }
  for (const y of [0.75, 2]) bars.box(3.05, 0.15, 0.17, "#ffffff", { at: [0, y, 0] });
  const barGeometry = bars.bake();
  const barMaterial = new MeshStandardMaterial({
    color: "#ffb020",
    emissive: "#ff9d00",
    emissiveIntensity: 0.4,
    roughness: 0.4,
    metalness: 0.2,
  });

  const items = layout.xs.map((_, i) => {
    const u = i + GATE_AT;
    const holder = new Group();
    holder.position.set(layout.pathX(u), layout.elevation(u), -u * STEP);
    holder.rotation.y = Math.atan2(layout.pathX(u + 0.01) - layout.pathX(u - 0.01), -0.02 * STEP);
    const posts = new Mesh(frameGeometry, stone);
    const bar = new Mesh(barGeometry, barMaterial);
    posts.castShadow = posts.receiveShadow = bar.castShadow = true;
    holder.add(posts, bar);
    group.add(holder);
    return { bar, open: 0, target: 0 };
  });

  return {
    group,
    setLevels(levels: WorldLevel[], instant = false) {
      items.forEach((item, i) => {
        item.target = levels[i]!.status === "completed" ? 1 : 0;
        if (instant) item.open = item.target;
      });
    },
    /** Returns true while a gate is still opening or closing. */
    update(dt: number) {
      let moving = false;
      for (const item of items) {
        const gap = item.target - item.open;
        item.open += clamp(gap, -dt * 0.8, dt * 0.8);
        moving ||= item.open !== item.target;
        item.bar.position.y = -item.open * DROP;
        item.bar.visible = item.open < 0.995;
      }
      return moving;
    },
  };
}
