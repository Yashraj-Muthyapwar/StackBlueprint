import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type IUniform,
} from "three";
import { STEP, seeded, type WorldLayout } from "./layout";

export type Shared = {
  uTime: IUniform<number>;
  /** 0 by day, 1 by night. */
  uNight: IUniform<number>;
};

export function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,.45)");
  g.addColorStop(0.6, "rgba(255,255,255,.1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

/** Gradient sky with a sun or moon, stars, and an aurora over the summit. */
export function createSky(shared: Shared) {
  const uniforms = {
    ...shared,
    uTop: { value: new Color() },
    uHorizon: { value: new Color() },
    uSun: { value: new Color() },
    uSunDir: { value: new Vector3() },
    uAurora: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 vDir;
      uniform vec3 uTop, uHorizon, uSun, uSunDir; uniform float uTime, uNight, uAurora;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.23,37.71))) * 43758.54); }
      void main(){
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.);
        vec3 c = mix(uHorizon, uTop, smoothstep(0., .5, h));
        float s = max(dot(d, normalize(uSunDir)), 0.);
        c += uSun * (pow(s, 7.) * .16 + pow(s, 60.) * .28) * (1. - uNight * .45);
        c = mix(c, uSun * 1.12, smoothstep(.9982, .9988, s));
        vec3 cell = floor(d * 130.);
        float star = step(.9975, hash(cell)) * smoothstep(.55, .05, length(fract(d * 130.) - .5));
        c += star * (.55 + .45 * sin(uTime * 1.6 + hash(cell + 3.) * 40.)) * uNight * smoothstep(.02, .25, h);
        float band = sin(d.x * 5. + sin(d.x * 9. + uTime * .16) * .8 + uTime * .09);
        float veil = smoothstep(.1, .22, h) * smoothstep(.62, .24, h) * (.55 + .45 * sin(d.x * 42. + uTime * .5));
        c += mix(vec3(.08,.85,.55), vec3(.42,.32,.95), smoothstep(.15,.5,h)) * veil * smoothstep(-.2, 1., band) * uAurora * .42;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(420, 40, 24), material);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** The light that runs along the walked part of the path. */
export function createPathGlow(layout: WorldLayout, shared: Shared, skip: (u: number) => boolean) {
  const from = -0.72;
  const to = layout.castleU - 0.62;
  const steps = Math.round((to - from) * 60);
  const position: number[] = [];
  const along: number[] = [];
  const across: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = from + ((to - from) * i) / steps;
    const dx = layout.pathX(u + 0.01) - layout.pathX(u - 0.01);
    const dz = -0.02 * STEP;
    const len = Math.hypot(dx, dz);
    const y = layout.walkY(u) + (skip(u) ? 0.16 : 0.15);
    for (const side of [-1, 1]) {
      position.push(
        layout.pathX(u) - (dz / len) * side * 0.62,
        y,
        -u * STEP + (dx / len) * side * 0.62,
      );
      along.push(u);
      across.push(side);
    }
    if (i < steps) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("aU", new BufferAttribute(new Float32Array(along), 1));
  geometry.setAttribute("aV", new BufferAttribute(new Float32Array(across), 1));
  geometry.setIndex(index);
  const uniforms = {
    ...shared,
    uReach: { value: 0 },
    uCount: { value: layout.count },
    uLit: { value: new Color("#19e3a0") },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    vertexShader: `attribute float aU, aV; varying float vU, vV, vDist;
      void main(){ vU = aU; vV = aV; vec4 mv = modelViewMatrix * vec4(position,1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vU, vV, vDist;
      uniform float uTime, uReach, uNight, uCount; uniform vec3 uLit;
      void main(){
        float n = abs(vU - floor(vU + .5));
        float pad = vU > -.2 && vU < uCount - .8 ? smoothstep(.1, .16, n) : 1.;
        float lit = 1. - smoothstep(uReach - .015, uReach + .015, vU);
        float core = smoothstep(.34, .12, abs(vV));
        float halo = pow(1. - abs(vV), 2.);
        float pulse = pow(.5 + .5 * sin(vU * 26. - uTime * 3.2), 6.);
        float head = smoothstep(.22, 0., uReach - vU) * lit;
        vec3 c = mix(uLit, vec3(1.), core * (.35 + .55 * pulse) + head * .3);
        float a = lit * (core * .82 + halo * (.34 + .3 * uNight) + pulse * halo * .5);
        float dash = smoothstep(.3, .1, length(vec2((fract(vU * 9.) - .5) * 1.67, vV * .62))) * (.5 - uNight * .2);
        vec3 col = mix(vec3(1.), c, lit);
        a = max(a, dash * (1. - lit));
        gl_FragColor = vec4(col, a * pad * smoothstep(120., 60., vDist));
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 2;
  return { mesh, uniforms };
}

export function createBeam(shared: Shared, color: Color, radius: number, height: number) {
  const geometry = new CylinderGeometry(radius * 1.1, radius, height, 24, 1, true);
  geometry.translate(0, height / 2, 0);
  const uniforms = { ...shared, uColor: { value: color.clone() }, uPower: { value: 1 } };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    vertexShader: `varying vec2 vUv; varying vec3 vN, vView;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vN, vView; uniform vec3 uColor; uniform float uTime, uPower, uNight;
      void main(){
        float edge = pow(abs(dot(normalize(vN), vView)), 1.6);
        float ray = .75 + .25 * sin(vUv.x * 50. + uTime * .8);
        float a = pow(1. - vUv.y, 1.7) * edge * ray * uPower * (.42 + uNight * .2);
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
  return { mesh: new Mesh(geometry, material), uniforms };
}

/** Drifting motes that stay around the camera: pollen, fireflies or snow. */
export function createMotes(count: number, shared: Shared, scale: IUniform<number>) {
  const random = seeded(77);
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    position.set([random() * 60, random() * 22, random() * 60], i * 3);
    seed[i] = random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seed, 1));
  const uniforms = {
    ...shared,
    uScale: scale,
    uCenter: { value: new Vector3() },
    uColor: { value: new Color("#fff") },
    /** 0 floats like pollen, 1 falls like snow. */
    uSnow: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute float aSeed; uniform float uTime, uScale, uSnow, uNight; uniform vec3 uCenter; varying float vA;
      void main(){
        vec3 p = position;
        float t = uTime + aSeed * 100.;
        p.y -= t * mix(-.12, 1.5, uSnow) * (.6 + aSeed * .6);
        p.x += sin(t * .6) * 1.4 + t * .25;
        p.z += cos(t * .5) * 1.2;
        vec3 box = vec3(60., 22., 60.);
        p = mod(p - uCenter + box * .5, box) - box * .5 + uCenter;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float glow = .45 + .55 * sin(t * (1.2 + aSeed));
        vA = mix(glow, .85, uSnow) * smoothstep(1.5, 5., -mv.z) * smoothstep(48., 26., -mv.z);
        gl_PointSize = uScale * mix(.11 + uNight * .08, .15, uSnow) * (.6 + aSeed * .8) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(uColor, vA * smoothstep(1., .1, d));
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 4;
  return { points, uniforms };
}

/** One reusable burst of confetti-like sparks. */
export function createBurst(scale: IUniform<number>) {
  const count = 130;
  const random = seeded(5);
  const velocity = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const tones = ["#19e3a0", "#ffc53d", "#ffffff", "#6fd3ff"].map((c) => new Color(c));
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2;
    const lift = 0.35 + random() * 0.9;
    const speed = 2.5 + random() * 4.5;
    velocity.set([Math.cos(a) * speed * 0.7, lift * 8, Math.sin(a) * speed * 0.7], i * 3);
    const c = tones[i % tones.length]!;
    color.set([c.r, c.g, c.b], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(velocity, 3));
  geometry.setAttribute("aColor", new BufferAttribute(color, 3));
  const uniforms = { uAge: { value: 9 }, uScale: scale };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 aColor; uniform float uAge, uScale; varying vec3 vC; varying float vA;
      void main(){
        float drag = (1. - exp(-uAge * 1.5)) / 1.5;
        vec3 p = position * drag; p.y -= 2.3 * uAge * uAge;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vC = aColor; vA = smoothstep(2.4, 1.2, uAge);
        gl_PointSize = uScale * .3 * (1. - uAge * .25) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC, vA * smoothstep(1., .55, d));
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 5;
  return {
    points,
    fire(x: number, y: number, z: number) {
      points.position.set(x, y, z);
      uniforms.uAge.value = 0;
      points.visible = true;
    },
    update(dt: number) {
      if (!points.visible) return;
      uniforms.uAge.value += dt;
      if (uniforms.uAge.value > 2.5) points.visible = false;
    },
  };
}
