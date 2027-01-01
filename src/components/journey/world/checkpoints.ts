import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  type BufferGeometry,
  type Texture,
} from "three";
import type { LevelStatus, WorldLevel } from "../types";
import { createBeam, type Shared } from "./effects";
import { STEP, type WorldLayout } from "./layout";
import { ACCENT } from "./palettes";
import { Sculpt, leafGeometry } from "./sculpt";

const TONE: Record<LevelStatus, Color> = {
  completed: ACCENT.done,
  current: ACCENT.current,
  upcoming: ACCENT.idle,
  locked: ACCENT.locked,
};

/** Stone platforms whose ring, emblem and light tell you the state of a level. */
export function createCheckpoints(layout: WorldLayout, shared: Shared, glow: Texture) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const keep = <T extends BufferGeometry>(g: T) => (geometries.push(g), g);

  const base = new Sculpt();
  base
    .tube(2.15, 2.35, 0.36, "#b9b3a7", { at: [0, 0.18, 0] }, 12)
    .tube(1.85, 1.98, 0.26, "#d9d3c6", { at: [0, 0.47, 0] }, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    base.box(0.42, 0.5, 0.42, "#a49e92", {
      at: [Math.cos(a) * 2.1, 0.32, Math.sin(a) * 2.1],
      rot: [0, -a, 0],
    });
  }
  const baseGeo = keep(base.bake());
  const discGeo = keep(new CylinderGeometry(1.22, 1.22, 0.07, 32));
  const ringGeo = keep(new TorusGeometry(1.52, 0.09, 10, 48));
  ringGeo.rotateX(Math.PI / 2);
  const gemGeo = keep(new OctahedronGeometry(0.62));
  gemGeo.scale(0.82, 1.25, 0.82);
  const leafGeo = keep(leafGeometry(0.2));
  leafGeo.scale(0.72, 0.72, 0.72);
  const lock = new Sculpt();
  lock
    .box(1, 0.8, 0.42, "#8b97a8")
    .ring(0.3, 0.09, "#c4ccd6", { at: [0, 0.42, 0] }, Math.PI)
    .box(0.14, 0.3, 0.46, "#3d4756");
  const lockGeo = keep(lock.bake());

  const stone: Record<LevelStatus, MeshStandardMaterial> = {
    completed: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
    current: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, color: "#fff4dc" }),
    upcoming: new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color: "#d5dbe3" }),
    locked: new MeshStandardMaterial({ vertexColors: true, roughness: 1, color: "#8a93a1" }),
  };
  const light = {} as Record<LevelStatus, MeshStandardMaterial>;
  const disc = {} as Record<LevelStatus, MeshStandardMaterial>;
  const emblem = {} as Record<LevelStatus, MeshStandardMaterial>;
  const power = { completed: 0.75, current: 0.9, upcoming: 0.06, locked: 0 };
  for (const s of Object.keys(TONE) as LevelStatus[]) {
    const color = TONE[s];
    light[s] = new MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: power[s],
      roughness: 0.4,
    });
    disc[s] = new MeshStandardMaterial({
      color: color
        .clone()
        .lerp(
          new Color(s === "completed" ? "#0a5c44" : s === "current" ? "#8a4b00" : "#5d6a7b"),
          0.45,
        ),
      emissive: color,
      emissiveIntensity: power[s] * 0.25,
      roughness: 0.55,
    });
    emblem[s] = new MeshStandardMaterial({
      color: s === "locked" ? "#ffffff" : color,
      vertexColors: s === "locked",
      emissive: s === "locked" ? "#000000" : color,
      emissiveIntensity: power[s] * 0.55,
      roughness: 0.25,
      metalness: 0.1,
      transparent: s === "upcoming",
      opacity: s === "upcoming" ? 0.72 : 1,
    });
  }
  const halo = {} as Record<LevelStatus, SpriteMaterial>;
  for (const s of Object.keys(TONE) as LevelStatus[]) {
    halo[s] = new SpriteMaterial({
      map: glow,
      color: TONE[s],
      transparent: true,
      depthWrite: false,
      opacity: 0,
      blending: AdditiveBlending,
    });
  }

  const items = layout.xs.map((x, i) => {
    const node = new Group();
    node.position.set(x, layout.ys[i]!, -i * STEP);
    const baseMesh = new Mesh(baseGeo, stone.upcoming);
    baseMesh.castShadow = baseMesh.receiveShadow = true;
    const discMesh = new Mesh(discGeo, disc.upcoming);
    discMesh.position.y = 0.61;
    discMesh.receiveShadow = true;
    const ring = new Mesh(ringGeo, light.upcoming);
    ring.position.y = 0.63;
    const icon = new Mesh<BufferGeometry, MeshStandardMaterial>(gemGeo, emblem.upcoming);
    icon.castShadow = true;
    const sprite = new Sprite(halo.upcoming);
    sprite.position.y = 1.8;
    sprite.scale.setScalar(6);
    node.add(baseMesh, discMesh, ring, icon, sprite);
    group.add(node);
    return {
      node,
      baseMesh,
      discMesh,
      ring,
      icon,
      sprite,
      status: "upcoming" as LevelStatus,
      lift: 0,
    };
  });

  const beam = createBeam(shared, ACCENT.current, 1.35, 11);
  beam.mesh.visible = false;
  beam.mesh.renderOrder = 3;
  group.add(beam.mesh);

  return {
    group,
    setLevels(levels: WorldLevel[]) {
      beam.mesh.visible = false;
      items.forEach((item, i) => {
        const s = levels[i]!.status;
        item.status = s;
        item.baseMesh.material = stone[s];
        item.discMesh.material = disc[s];
        item.ring.material = light[s];
        item.icon.material = emblem[s];
        item.icon.geometry = s === "completed" ? leafGeo : s === "locked" ? lockGeo : gemGeo;
        item.sprite.material = halo[s];
        item.sprite.visible = s === "completed" || s === "current";
        if (s === "current") {
          beam.mesh.visible = true;
          beam.mesh.position.copy(item.node.position).y += 0.6;
        }
      });
    },
    update(time: number, dt: number, active: number | null) {
      const night = shared.uNight.value;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.4);
      light.current.emissiveIntensity = 0.55 + pulse * 0.7;
      halo.current.opacity = 0.26 + night * 0.3 + pulse * 0.12;
      halo.completed.opacity = 0.16 + night * 0.3;
      beam.uniforms.uPower.value = 0.85 + pulse * 0.25;
      items.forEach((item, i) => {
        item.lift += ((active === i ? 1 : 0) - item.lift) * (1 - Math.exp(-dt * 9));
        const s = item.status;
        const live = s === "current" ? 1 : s === "completed" ? 0.6 : s === "upcoming" ? 0.18 : 0;
        const size =
          (s === "upcoming" ? 0.68 : s === "current" ? 1.12 : 1) * (1 + item.lift * 0.22);
        item.icon.scale.setScalar(size);
        item.icon.position.y = 1.65 + item.lift * 0.35 + Math.sin(time * 1.7 + i) * 0.14 * live;
        item.icon.rotation.y = s === "locked" ? 0 : time * (0.5 * live + item.lift) + i;
        item.ring.scale.setScalar(1 + item.lift * 0.08 + (s === "current" ? pulse * 0.03 : 0));
      });
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      for (const set of [stone, light, disc, emblem, halo]) {
        Object.values(set).forEach((m) => m.dispose());
      }
      beam.mesh.geometry.dispose();
      beam.mesh.material.dispose();
    },
  };
}
