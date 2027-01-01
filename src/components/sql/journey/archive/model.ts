import * as T from "three";

export const pine = 0x12584f,
  copper = 0x278c7d,
  brass = 0xf6b24c,
  wood = 0x84432b,
  oak = 0xbc6c36,
  beam = 0x502d25,
  stone = 0xf1c990,
  cream = 0xffedc3;
export const pi = Math.PI;
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}

// Collect repeated parts by shape in the local space of each moving assembly.
export class Model {
  private shapes = {
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    cone: new T.ConeGeometry(0.5, 1, 12),
    ring: new T.TorusGeometry(0.46, 0.04, 6, 28),
    arch: new T.TorusGeometry(0.457, 0.043, 6, 32, pi),
    flag: new T.CircleGeometry(0.5, 3, pi / 2),
  };
  private paint = new T.MeshStandardMaterial({
    roughness: 0.84,
    flatShading: true,
    side: T.DoubleSide,
  });
  private batches = new Map<
    T.Object3D,
    Map<keyof Model["shapes"], { matrix: T.Matrix4; color: number }[]>
  >();
  private part = new T.Object3D();
  private seed = 72;
  random = () => (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  pick = (colors: number[]) => colors[Math.floor(this.random() * colors.length)]!;
  put(
    g: T.Object3D,
    shape: keyof Model["shapes"],
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    if (!this.batches.has(g)) this.batches.set(g, new Map());
    const batch = this.batches.get(g)!;
    if (!batch.has(shape)) batch.set(shape, []);
    const p = this.part;
    p.position.set(x, y, z);
    p.scale.set(w, h, d);
    p.rotation.set(rx, ry, rz, "YXZ");
    p.updateMatrix();
    batch.get(shape)!.push({ matrix: p.matrix.clone(), color: c });
  }
  box = (
    g: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
    rx = 0,
  ) => this.put(g, "box", c, x, y, z, w, h, d, rz, ry, rx);
  flush() {
    for (const [parent, batch] of this.batches)
      for (const [shape, parts] of batch) {
        const mesh = new T.InstancedMesh(this.shapes[shape], this.paint, parts.length);
        parts.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, new T.Color(color));
        });
        mesh.castShadow = mesh.receiveShadow = true;
        parent.add(mesh);
      }
    this.batches.clear();
  }
  // Small illustrated surfaces are drawn at print resolution so they stay readable up close.
  print(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = Math.round((512 * h) / w);
    const ctx = canvas.getContext("2d")!;
    draw(ctx);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const paper = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
    );
    paper.position.set(x, y, z);
    g.add(paper);
    return { ctx, map };
  }
  sign(g: T.Object3D, x: number, y: number, z: number, width: number, title: string) {
    this.box(g, beam, x, y, z, width, 0.39, 0.14);
    this.print(g, x, y, z + 0.075, width, 0.38, (ctx) => {
      const h = ctx.canvas.height;
      ctx.strokeStyle = "#f6c877";
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, 500, h - 12);
      ctx.fillStyle = "#fff2cd";
      ctx.font = "bold " + Math.min(64, h * 0.66) + "px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, 256, h * 0.51, 470);
    });
  }
  constructor(readonly night: boolean) {}
  lamp(g: T.Object3D, x: number, y: number, z: number, scale = 1) {
    const l = group(g, x, y, z);
    l.scale.setScalar(scale);
    this.put(l, "cone", pine, 0, 0.27, 0, 0.53, 0.29, 0.53);
    this.put(l, "round", beam, 0, -0.21, 0, 0.42, 0.09, 0.42);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) this.box(l, beam, i * 0.135, 0, j * 0.135, 0.027, 0.4, 0.027);
    const light = new T.Mesh(
      new T.BoxGeometry(0.26, 0.34, 0.26),
      new T.MeshBasicMaterial({ color: this.night ? 0xffde83 : 0xffedbe }),
    );
    l.add(light);
    if (this.night) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext("2d")!;
      const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      grad.addColorStop(0, "#ffbd58");
      grad.addColorStop(0.25, "#ff9c3566");
      grad.addColorStop(1, "#ffa53700");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 96, 96);
      const halo = new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(canvas),
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      halo.position.z = 0.22;
      halo.scale.setScalar(2.4);
      l.add(halo);
    }
  }
}

export function dispose(root: T.Object3D) {
  const resources = new Set<{ dispose: () => void }>();
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) resources.add(o);
    if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points) {
      if (!(o instanceof T.Sprite)) resources.add(o.geometry);
      resources.add(o.material);
      if (o.material.map) resources.add(o.material.map);
    }
  });
  resources.forEach((r) => r.dispose());
}
