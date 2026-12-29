import {
  AdditiveBlending,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PointLight,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  type Texture,
  type Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clamp, lerp, seeded, smooth } from "@/components/journey/world/layout";
import { Pool, TONE, blend, tint, type Materials } from "./kit";

/** Distance between two records in the finished crystal, and how many steps it has to its tip. */
const GAP = 0.45;
const STEPS = 3;
/** The crystal is a little taller than it is wide. */
const TALL = 1.18;
const RAW = ["#ff9a4d", "#ffc58a", "#f28a3a"];

/**
 * The learner's data: one batch of records, each a small cube. In a raw batch the records float
 * loose, and some are wrong (red) or incomplete (flickering). A repaired record snaps into its
 * place and takes the metal of the zone, until the whole batch is one gold crystal.
 */
export function createHero(materials: Materials, glow: Texture) {
  const root = new Group();
  const random = seeded(11);

  const homes: [number, number, number][] = [];
  for (let x = -STEPS; x <= STEPS; x++)
    for (let y = -STEPS; y <= STEPS; y++)
      for (let z = -STEPS; z <= STEPS; z++)
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) <= STEPS)
          homes.push([x * GAP, y * GAP * TALL, z * GAP]);
  const count = homes.length;
  // Repairs start in the middle, so the clean part is a solid core that grows with the learner.
  homes.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const records = homes.map((home, i) => ({
    home,
    // Loose records stay near their place, so the batch always reads as one thing.
    stray: home.map((v) => v * 1.14 + (random() - 0.5) * 0.42) as [number, number, number],
    lean: (random() - 0.5) * 1.1,
    phase: random() * 40,
    lag: 0.25 + random() * 0.75,
    kind: i % 7 === 3 ? "wrong" : i % 9 === 4 ? "partial" : "raw",
    color: RAW[i % RAW.length]!,
    order: i / count,
  }));

  const cells = new Pool(
    root,
    new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.06),
    materials.data,
    count,
  );
  cells.mesh.castShadow = true;

  const crystal = new Group();
  root.add(crystal);
  const shellMaterial = new MeshStandardMaterial({
    color: TONE.gold,
    emissive: "#c97a10",
    emissiveIntensity: 0.5,
    metalness: 0.7,
    roughness: 0.16,
    flatShading: true,
    transparent: true,
    opacity: 0,
  });
  const shell = new Mesh(new OctahedronGeometry(1.85), shellMaterial);
  shell.castShadow = true;
  crystal.add(shell);
  const edgesMaterial = new LineBasicMaterial({
    color: TONE.white,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const edges = new LineSegments(new EdgesGeometry(shell.geometry), edgesMaterial);
  edges.scale.setScalar(1.005);
  shell.add(edges);

  // A quality check passes through the batch, again and again. Records light up as it reads them.
  const scanMaterial = new MeshBasicMaterial({
    color: TONE.amber,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    toneMapped: false,
  });
  const scan = new Mesh(new TorusGeometry(2.05, 0.035, 8, 72), scanMaterial);
  scan.rotation.x = Math.PI / 2;
  root.add(scan);

  const haloMaterial = new SpriteMaterial({
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    fog: false,
  });
  const halo = new Sprite(haloMaterial);
  root.add(halo);
  const light = new PointLight(0xffffff, 10, 13, 1.7);
  root.add(light);

  const metal = new Color();
  const paint = new Color();
  const state = { purity: 0, flash: 0, turn: 0 };

  return {
    root,
    /** Plays the short transformation after a gate opens. */
    transform() {
      state.flash = 1;
    },
    /**
     * `purity` runs from 0, a raw batch, to 1, the finished gold crystal. `pull` is the speed of
     * the batch: loose records trail behind it, and clean ones keep up.
     */
    update(
      time: number,
      dt: number,
      purity: number,
      night: number,
      held: boolean,
      still: boolean,
      pull: Vector3,
    ) {
      state.purity += (purity - state.purity) * (still ? 1 : 1 - Math.exp(-dt * 2.2));
      state.flash = still ? 0 : Math.max(0, state.flash - dt * 0.6);
      const q = state.purity;
      const toSilver = smooth(0.34, 0.42, q);
      const toGold = smooth(0.68, 0.82, q);
      metal.copy(blend(TONE.bronze, TONE.silver, toSilver)).lerp(tint(TONE.gold), toGold);
      // The transformation opens the batch and closes it again with one fast turn.
      const burst = Math.sin(state.flash * Math.PI);
      state.turn += dt * (lerp(0.3, 0.55, q) + burst * 7);
      const cos = Math.cos(state.turn);
      const sin = Math.sin(state.turn);
      const reach = STEPS * GAP * TALL + 0.35;
      const scanY = Math.sin(time * 1.15) * reach;

      records.forEach((record, i) => {
        const fixed = smooth(0, 0.05, q * 1.08 - record.order);
        const loose = 1 - fixed;
        const float = (held ? 0.16 : 0.09) * loose;
        const out = 1 + burst * 0.7;
        const at = (axis: 0 | 1 | 2) => lerp(record.stray[axis], record.home[axis], fixed) * out;
        const lx = at(0) + Math.sin(time * 1.1 + record.phase) * float;
        const y = at(1) + Math.cos(time * 0.9 + record.phase) * float;
        const lz = at(2) + Math.sin(time * 0.8 + record.phase * 2) * float;
        const trail = record.lag * (0.04 + loose * 0.13);
        const read = Math.max(0, 1 - Math.abs(y - scanY) * 3.2);
        const partial =
          record.kind === "partial" ? 0.45 + 0.3 * Math.sin(time * 3 + record.phase) : 1;
        paint
          .copy(tint(record.kind === "wrong" ? TONE.red : record.color))
          .lerp(metal, fixed)
          .lerp(tint(TONE.white), read * 0.55);
        const lean = (record.lean + Math.sin(time * 0.7 + record.phase) * 0.25) * loose;
        cells.set(
          i,
          lx * cos + lz * sin - pull.x * trail,
          y - pull.y * trail,
          lz * cos - lx * sin - pull.z * trail,
          lerp(partial * 0.92, 1, fixed) * (1 + read * 0.1),
          paint,
          state.turn + lean,
          lean * 0.8,
          lean * 0.5,
        );
      });
      cells.commit();

      const solid = smooth(0.6, 1, q);
      const open = solid * (1 + burst * 0.5);
      shell.visible = solid > 0.01;
      shellMaterial.opacity = solid * (q > 0.995 ? 1 : 0.4);
      shellMaterial.emissiveIntensity = lerp(0.35, 0.6, night) + burst;
      shell.scale.set(open, open * TALL * 1.12, open);
      crystal.rotation.y = state.turn;
      edgesMaterial.color.copy(metal).lerp(tint(TONE.white), 0.6);
      edgesMaterial.opacity = solid * (0.35 + burst * 0.55);

      // The ring is as wide as the batch at its height.
      scan.position.y = scanY;
      scan.scale.setScalar(lerp(1.05, 0.62, Math.abs(scanY) / reach) * (1 + burst * 0.6));
      scanMaterial.color.copy(tint(held ? TONE.red : TONE.amber)).lerp(metal, held ? 0 : q * 0.7);
      scanMaterial.opacity = 0.9 * smooth(1, 0.8, Math.abs(scanY) / reach);

      haloMaterial.color.copy(metal).lerp(tint(held ? TONE.red : TONE.orange), held ? 0.7 : 0.35);
      haloMaterial.opacity = clamp(lerp(0.12, 0.36, night) + q * 0.25 + burst * 0.5);
      halo.scale.setScalar(6 + q * 3 + burst * 5);
      light.color.copy(haloMaterial.color);
      light.intensity = lerp(8, 30, night) * (0.6 + q) + burst * 60;
    },
  };
}
