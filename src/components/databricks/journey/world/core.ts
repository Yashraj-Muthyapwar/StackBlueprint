import {
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { Sculpt } from "@/components/journey/world/sculpt";
import { Pool, TONE, blend, drawTexture, type Materials } from "./kit";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const panel =
  (title: string, draw: Draw): Draw =>
  (ctx, w, h) => {
    ctx.fillStyle = "#2a1a10";
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 26);
    ctx.fill();
    ctx.strokeStyle = "#ffc65c";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = "#fff3d8";
    ctx.font = '700 40px "Inter Variable", system-ui, sans-serif';
    ctx.fillText(title, 34, 62);
    draw(ctx, w, h);
  };

const dashboard = panel("Dashboards", (ctx) => {
  [90, 150, 120, 200, 235].forEach((height, i) => {
    ctx.fillStyle = i === 4 ? "#ff5b3a" : "#ffc65c";
    ctx.fillRect(40 + i * 54, 330 - height, 36, height);
  });
  ctx.strokeStyle = "#8fd8ff";
  ctx.lineWidth = 8;
  ctx.beginPath();
  [300, 250, 270, 190, 130].forEach((y, i) => ctx.lineTo(330 + i * 34, y));
  ctx.stroke();
});
const report = panel("Reports", (ctx) => {
  ctx.fillStyle = "#ffc65c";
  ctx.fillRect(40, 96, 250, 20);
  ctx.fillStyle = "#cbb593";
  [140, 172, 204, 236, 268, 300].forEach((y, i) =>
    ctx.fillRect(40, y, i % 3 === 2 ? 180 : 270, 12),
  );
  ctx.lineWidth = 34;
  ctx.strokeStyle = "#ffc65c";
  ctx.beginPath();
  ctx.arc(405, 215, 56, 0, Math.PI * 1.4);
  ctx.stroke();
  ctx.strokeStyle = "#ff5b3a";
  ctx.beginPath();
  ctx.arc(405, 215, 56, Math.PI * 1.45, Math.PI * 1.95);
  ctx.stroke();
});
const model = panel("AI models", (ctx) => {
  const layers = [3, 4, 4, 2].map((n, x) =>
    Array.from({ length: n }, (_, i) => [80 + x * 116, 215 + (i - (n - 1) / 2) * 62] as const),
  );
  ctx.strokeStyle = "#9c7a4a";
  ctx.lineWidth = 3;
  layers.slice(1).forEach((layer, x) =>
    layer.forEach((b) =>
      layers[x]!.forEach((a) => {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
      }),
    ),
  );
  layers.forEach((layer, x) =>
    layer.forEach(([cx, cy]) => {
      ctx.fillStyle = x === 3 ? "#ff5b3a" : "#ffc65c";
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, 7);
      ctx.fill();
    }),
  );
});

/** The top of the refinery. It stays dark until the finished crystal arrives. */
export function createCore(y: number, materials: Materials) {
  const group = new Group();
  group.position.y = y;
  const base = new Sculpt();
  base
    .tube(5.2, 3.2, 1.2, TONE.gold, { at: [0, -5.2, 0] }, 16)
    .tube(3.1, 1.2, 2.6, TONE.goldDark, { at: [0, -7, 0] }, 16)
    .ring(4.6, 0.2, TONE.white, { at: [0, -4.5, 0], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    base.box(0.5, 4.2, 0.9, TONE.gold, {
      at: [Math.sin(a) * 4.3, -3.2, Math.cos(a) * 4.3],
      rot: [-0.32 * Math.cos(a), a, 0.32 * Math.sin(a)],
    });
  }
  const pedestal = new Mesh(base.bake(), materials.metal);
  pedestal.castShadow = pedestal.receiveShadow = true;
  group.add(pedestal);

  const rings = [4.4, 5.6, 6.8].map((radius, i) => {
    const s = new Sculpt();
    s.ring(radius, 0.12, i === 1 ? TONE.white : TONE.gold);
    const ring = new Mesh(s.bake(), materials.metal);
    group.add(ring);
    return ring;
  });

  // The panels stand around the core and face outwards to the final camera position.
  const screens = [dashboard, report, model].map((draw, i) => {
    const material = new MeshBasicMaterial({
      map: drawTexture(512, 384, draw),
      transparent: true,
      side: DoubleSide,
      toneMapped: false,
    });
    const mesh = new Mesh(new PlaneGeometry(6.4, 4.8), material);
    group.add(mesh);
    return { mesh, material, i };
  });
  const sparks = new Pool(group, new SphereGeometry(0.12, 8, 6), materials.glow, 48);
  const seed = new Mesh(
    new IcosahedronGeometry(1.6, 1),
    new MeshBasicMaterial({ color: TONE.gold, wireframe: true, transparent: true, opacity: 0.35 }),
  );
  group.add(seed);
  let power = 0;

  return {
    group,
    update(
      time: number,
      dt: number,
      complete: boolean,
      angle: number,
      still: boolean,
      tall: number,
    ) {
      power += ((complete ? 1 : 0) - power) * (still ? 1 : 1 - Math.exp(-dt * 0.9));
      group.rotation.y = angle;
      rings.forEach((ring, i) => {
        const speed = (0.12 + power * 0.35) * (i % 2 ? -1 : 1);
        ring.rotation.set(1.2 + i * 0.34, time * speed + i, 0);
      });
      seed.rotation.y = time * 0.3;
      seed.visible = power < 0.5;
      screens.forEach(({ mesh, material, i }) => {
        const side = i - 1;
        const wide = 9.6 - tall * 4.4;
        mesh.position.set(
          side * wide,
          (side ? -2 : 6.6) + tall * (side ? 8 : 2.6) + Math.sin(time * 0.7 + i * 2) * 0.25,
          side ? 1 : -2,
        );
        mesh.scale.setScalar(1 - tall * 0.26);
        mesh.rotation.y = -side * 0.22;
        // Without power the panels are only dark glass.
        material.color.copy(blend("#4a4038", "#ffffff", power * 1.6 - i * 0.25));
        material.opacity = 0.5 + power * 0.5;
      });
      for (let i = 0; i < 48; i++) {
        const screen = screens[i % 3]!.mesh.position;
        const t = (time * 0.45 + i / 48) % 1;
        const lift = Math.sin(t * Math.PI) * 1.1;
        sparks.set(
          i,
          screen.x * t,
          screen.y * t + lift,
          screen.z * t,
          power * Math.sin(t * Math.PI),
          i % 2 ? TONE.amber : TONE.red,
        );
      }
      sparks.commit();
    },
  };
}
