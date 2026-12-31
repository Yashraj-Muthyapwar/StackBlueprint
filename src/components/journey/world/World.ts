/**
 * The roadmap's 3D world. Plain three.js behind a small interface: React tells it
 * where the visitor has scrolled and what state each level is in, and it reports
 * back where labels belong and what was clicked.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import type { BiomeId, WorldLevel } from "../types";
import { createCheckpoints } from "./checkpoints";
import {
  createBeam,
  createBurst,
  createGlowTexture,
  createMotes,
  createPathGlow,
  createSky,
  type Shared,
} from "./effects";
import { createExplorer } from "./explorer";
import { buildCitadel, buildCitadelWindows, buildLandmark, buildSails } from "./landmarks";
import { SEA_LEVEL, STEP, clamp, createLayout, lerp, seeded, smooth } from "./layout";
import { dwell, follow } from "./scroll";
import { ACCENT, DAY, NIGHT, mixMood, newMood } from "./palettes";
import { createGates } from "./gates";
import { createScenery } from "./scenery";
import { Sculpt, leafGeometry } from "./sculpt";
import { createPath, createTerrain, riverRibbon } from "./terrain";
import { warmUp } from "./warm-up";

/** Free screen space the camera should frame the scene into, in pixels. */
export type Inset = { right: number; bottom: number };

export type WorldOptions = {
  levels: WorldLevel[];
  biomes: BiomeId[];
  dark: boolean;
  reducedMotion: boolean;
  /** Small or low-power device: fewer plants, smaller shadows. */
  light: boolean;
  onPick: (level: number) => void;
  onHover: (level: number | null) => void;
  /** Called every frame with x, y and distance-in-levels for each level, the citadel and the explorer. */
  onFrame: (labels: Float32Array) => void;
  onReady: () => void;
  onLost: () => void;
};

export type World = ReturnType<typeof createWorld>;

const EXPLORER_REST = 0.13;

export function createWorld(canvas: HTMLCanvasElement, options: WorldOptions) {
  const { reducedMotion, light, biomes } = options;
  let levels = options.levels;
  const layout = createLayout(levels, biomes);
  const { count, last } = layout;
  const castleZ = -layout.castleU * STEP;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  let ratio = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const fog = new Fog(0xffffff, 45, 190);
  scene.fog = fog;
  const camera = new PerspectiveCamera(38, 1, 0.5, 900);

  const shared: Shared = { uTime: { value: 0 }, uNight: { value: options.dark ? 1 : 0 } };
  const pointScale = { value: 1000 };
  const glow = createGlowTexture();

  // ---------------------------------------------------------------- materials
  const terrainMaterial = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.96,
  });
  const propMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  const swayMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  swayMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 root = instanceMatrix[3].xyz;
          float bend = position.y * position.y * .011;
          transformed.x += sin(uTime * 1.25 + root.x * .35 + root.z * .22) * bend;
          transformed.z += cos(uTime * .95 + root.x * .2) * bend * .7;
        #endif`,
      );
  };
  const water = (color: string, wave: number) => {
    const m = new MeshStandardMaterial({
      color,
      roughness: 0.22,
      metalness: 0.05,
      flatShading: true,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          transformed.y += (sin(position.x * .55 + uTime * 1.1) + sin(position.z * .7 - uTime * .9 + position.x * .3)) * ${wave.toFixed(3)};`,
        );
    };
    m.customProgramCacheKey = () => `water-${wave}`;
    return m;
  };
  const seaMaterial = water("#2fb0c4", 0.13);
  const riverMaterial = water("#58c5e0", 0.045);

  // ------------------------------------------------------------------- lights
  const sky = createSky(shared);
  scene.add(sky.mesh);
  const hemisphere = new HemisphereLight(0xffffff, 0xffffff, 1);
  const sun = new DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  const shadowSize = light ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  const box = sun.shadow.camera;
  box.left = -36;
  box.right = 36;
  box.top = 40;
  box.bottom = -30;
  box.far = 140;
  scene.add(hemisphere, sun, sun.target);

  // ------------------------------------------------------------------- ground
  scene.add(createTerrain(layout, terrainMaterial));
  const path = createPath(layout, terrainMaterial, propMaterial);
  scene.add(path.group);
  const pathGlow = createPathGlow(layout, shared, path.onBridge);
  scene.add(pathGlow.mesh);

  const seaGeometry = new PlaneGeometry(420, 300, light ? 70 : 120, light ? 50 : 90);
  seaGeometry.rotateX(-Math.PI / 2);
  const sea = new Mesh(seaGeometry, seaMaterial);
  sea.position.set(0, SEA_LEVEL, -70);
  sea.receiveShadow = true;
  scene.add(sea);
  for (const geometry of riverRibbon(layout)) scene.add(new Mesh(geometry, riverMaterial));

  // ------------------------------------------------------------------ scenery
  const starts = [-0.8, ...layout.rivers.map((r) => r.u)];
  const scenery = createScenery(
    layout,
    biomes.slice(0, starts.length).map((biome, i) => ({
      biome,
      from: starts[i]!,
      to: starts[i + 1] ?? layout.castleU + 1.4,
    })),
    light ? 0.5 : 1,
    propMaterial,
    swayMaterial,
  );
  scene.add(scenery.group);

  const windmills: Object3D[] = [];
  layout.landmarks.forEach((spot, i) => {
    const holder = new Group();
    holder.position.set(spot.x, spot.y - 0.08, spot.z);
    holder.rotation.y = -spot.side * 0.42;
    const mesh = new Mesh(buildLandmark(levels[i]!.landmark), propMaterial);
    mesh.castShadow = mesh.receiveShadow = true;
    holder.add(mesh);
    if (levels[i]!.landmark === "windmill") {
      const sails = new Mesh(buildSails(), propMaterial);
      sails.position.set(0, 4.1, 1.85);
      sails.castShadow = true;
      holder.add(sails);
      windmills.push(sails);
    }
    scene.add(holder);
  });

  // Lanterns: glass, plus one draw call for all their halos.
  const glassMaterial = new MeshStandardMaterial({
    color: "#ffd98a",
    emissive: "#ffb545",
    emissiveIntensity: 0.3,
  });
  const glass = new InstancedMesh(
    new BoxGeometry(0.26, 0.32, 0.26),
    glassMaterial,
    path.lamps.length,
  );
  const helper = new Object3D();
  const halos = new Float32Array(path.lamps.length * 3);
  path.lamps.forEach((lamp, i) => {
    helper.position.set(lamp.x, lamp.y, lamp.z);
    helper.updateMatrix();
    glass.setMatrixAt(i, helper.matrix);
    halos.set([lamp.x, lamp.y, lamp.z], i * 3);
  });
  glass.computeBoundingSphere();
  const haloGeometry = new BufferGeometry();
  haloGeometry.setAttribute("position", new BufferAttribute(halos, 3));
  const haloMaterial = new PointsMaterial({
    map: glow,
    color: "#ffb54d",
    size: 6,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const lampGlow = new Points(haloGeometry, haloMaterial);
  lampGlow.renderOrder = 3;
  scene.add(glass, lampGlow);

  // Distant ranges and clouds move slower than the path, which gives the depth.
  const random = seeded(31);
  const range = new Sculpt();
  for (let i = 0; i < 46; i++) {
    const ahead = i >= 32;
    const side = i % 2 ? 1 : -1;
    const x = ahead ? lerp(-150, 150, (i - 32) / 13) : side * (104 + random() * 66);
    const z = ahead ? castleZ - 74 - random() * 46 : lerp(-34, castleZ - 40, i / 31);
    const rise = clamp(-z / -castleZ);
    const h = 24 + random() * 24 + rise * 34 + (ahead ? Math.abs(x) * 0.12 : 0);
    const r = h * (0.62 + random() * 0.24);
    const turn = random() * 3;
    range.cone(
      r,
      h,
      rise > 0.72 ? "#8b9cb8" : rise > 0.45 ? "#b0806f" : "#6f9a8c",
      { at: [x, h / 2 - 6, z], rot: [0, turn, 0] },
      6,
    );
    range.cone(
      r * 0.36,
      h * 0.36,
      "#f4f8fd",
      { at: [x, h * 0.825 - 5.8, z], rot: [0, turn, 0] },
      6,
    );
  }
  scene.add(new Mesh(range.bake(), propMaterial));

  const cloudMaterial = new MeshStandardMaterial({
    color: "#ffffff",
    roughness: 1,
    emissive: "#ffffff",
    emissiveIntensity: 0.25,
  });
  const puff = new Sculpt();
  puff
    .ball(1.5, "#fff", { at: [0, 0.2, 0], scale: [1.2, 0.8, 1] }, 2)
    .ball(1.1, "#fff", { at: [1.5, 0, 0.2], scale: [1.2, 0.75, 1] }, 2)
    .ball(1, "#fff", { at: [-1.5, -0.05, 0.1], scale: [1.2, 0.75, 1] }, 2)
    .ball(0.7, "#fff", { at: [2.6, -0.2, 0], scale: [1.2, 0.7, 1] }, 1);
  const cloudGeometry = puff.bake();
  const clouds = Array.from({ length: light ? 14 : 26 }, (_, i) => {
    const mesh = new Mesh(cloudGeometry, cloudMaterial);
    const u = lerp(0.6, layout.castleU + 1, i / (light ? 13 : 25));
    const side = i % 2 ? 1 : -1;
    const home = side * (24 + random() * 34);
    mesh.position.set(home, layout.elevation(u) + 13 + random() * 13, -u * STEP - random() * 10);
    mesh.scale.setScalar(1.3 + random() * 1.7);
    scene.add(mesh);
    return { mesh, home, phase: random() * 6 };
  });

  // Sailing boat by the starting beach
  const hull = new Sculpt();
  hull
    .box(2.6, 0.55, 1.1, "#8a5a36", { at: [0, 0.2, 0] })
    .cone(0.56, 0.9, "#8a5a36", { at: [1.72, 0.2, 0], rot: [0, 0, -Math.PI / 2] }, 4)
    .box(2.7, 0.12, 1.2, "#f7efdc", { at: [0, 0.5, 0] })
    .tube(0.06, 0.07, 3.4, "#6b4630", { at: [0.1, 2.1, 0] }, 6)
    .box(1.5, 2, 0.06, "#f7efdc", { at: [-0.68, 2.4, 0.04] })
    .box(1.5, 0.45, 0.07, "#13a06f", { at: [-0.68, 2.4, 0.05] });
  const boat = new Mesh(hull.bake(), propMaterial);
  boat.castShadow = true;
  boat.position.set(-17, SEA_LEVEL, 15);
  scene.add(boat);

  // ------------------------------------------------------------------ citadel
  const citadel = new Group();
  citadel.position.set(0, layout.castleY - 0.1, castleZ);
  const walls = new Mesh(buildCitadel(), propMaterial);
  walls.castShadow = walls.receiveShadow = true;
  const windowMaterial = new MeshStandardMaterial({
    vertexColors: true,
    emissive: "#ffb347",
    emissiveIntensity: 0.3,
  });
  const emblemMaterial = new MeshStandardMaterial({
    color: "#1fd993",
    emissive: "#0fae6e",
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const emblem = new Mesh(leafGeometry(0.22), emblemMaterial);
  emblem.scale.setScalar(2.1);
  emblem.position.set(0, 22.2, -1.4);
  const beacon = createBeam(shared, ACCENT.done, 1.5, 120);
  beacon.mesh.position.set(0, 17, -1.4);
  beacon.mesh.renderOrder = 3;
  citadel.add(walls, new Mesh(buildCitadelWindows(), windowMaterial), emblem, beacon.mesh);
  scene.add(citadel);

  // ------------------------------------------------- checkpoints and explorer
  const gates = createGates(layout, propMaterial);
  scene.add(gates.group);
  const checkpoints = createCheckpoints(layout, shared, glow);
  scene.add(checkpoints.group);
  const explorer = createExplorer();
  scene.add(explorer.root);
  const staffLight = new PointLight("#46f0b4", 0, 9, 1.6);
  scene.add(staffLight);
  const burst = createBurst(pointScale);
  scene.add(burst.points);
  const motes = createMotes(light ? 90 : 220, shared, pointScale);
  if (!reducedMotion) scene.add(motes.points);

  // Generous invisible targets make the platforms easy to click.
  const hitGeometry = new CylinderGeometry(2.5, 2.5, 4.4, 10);
  const hitMaterial = new MeshBasicMaterial({ visible: false });
  const targets = layout.xs.map((x, i) => {
    const mesh = new Mesh(hitGeometry, hitMaterial);
    mesh.position.set(x, layout.ys[i]! + 1.8, -i * STEP);
    mesh.updateMatrixWorld();
    return mesh;
  });

  // -------------------------------------------------------------------- state
  let width = 1;
  let height = 1;
  let scroll = 0;
  /** The scroll position as the camera follows it. */
  let flow = 0;
  let viewScroll = 0;
  const moveCamera = follow();
  let zoom = 0;
  let selected: number | null = null;
  let hovered: number | null = null;
  let external: number | null = null;
  let inset: Inset = { right: 0, bottom: 0 };
  const shift = { x: 0, y: 0 };
  let night = shared.uNight.value;
  let nightTarget = night;
  const pointer = new Vector2(0, 0);
  const drift = new Vector2(0, 0);
  let time = 0;
  let frameId = 0;
  let running = true;
  let ready = false;
  let warm = false;
  let previous = 0;
  let slow = 0;
  let measured = 0;

  const explorerState = {
    u: -EXPLORER_REST,
    target: -EXPLORER_REST,
    speed: 0.4,
    walk: 0,
    turn: 0,
    queue: [] as number[],
  };
  let onArrive: (() => void) | null = null;
  let onStride: ((u: number) => void) | null = null;

  /** Whole numbers stand beside a platform. Fractions stand on the path beyond it. */
  const restingPlace = (place: number) => {
    if (place >= count) return layout.castleU - 0.72;
    const beyond = place - Math.floor(place);
    return place - EXPLORER_REST * (1 - smooth(0, 0.12, beyond));
  };
  /** 1 when the explorer is at a platform's resting spot, 0 anywhere else on the path. */
  const beside = (u: number) => {
    const level = Math.round(u + EXPLORER_REST);
    if (level > last) return 0;
    return 1 - smooth(0.03, 0.12, Math.abs(u + EXPLORER_REST - level));
  };

  // ------------------------------------------------------------------- camera
  const position = new Vector3();
  const look = new Vector3();
  const pA = new Vector3();
  const lA = new Vector3();
  const pB = new Vector3();
  const lB = new Vector3();

  function levelPose(u: number, tall: number, p: Vector3, l: Vector3) {
    p.set(
      layout.pathX(u) * lerp(0.5, 0.8, tall),
      layout.elevation(u) + lerp(9.6, 13.5, tall),
      -u * STEP + lerp(17.5, 23, tall),
    );
    l.set(
      layout.pathX(u + 0.32) * lerp(0.55, 0.75, tall),
      layout.elevation(u + 0.35) + lerp(1.2, 1.6, tall),
      -(u + lerp(0.42, 0.3, tall)) * STEP,
    );
  }

  function placeCamera() {
    const aspect = width / height;
    const tall = smooth(1.15, 0.6, aspect);
    const s = viewScroll;
    if (s < 1) {
      pA.set(lerp(4.5, 0.5, tall), lerp(7.2, 10, tall), lerp(25, 31, tall));
      lA.set(lerp(-1.5, 0, tall), lerp(9.6, 12.5, tall), -42);
      levelPose(0, tall, pB, lB);
      const t = smooth(0, 1, s);
      position.lerpVectors(pA, pB, t);
      look.lerpVectors(lA, lB, t);
    } else if (s > count) {
      levelPose(last, tall, pA, lA);
      // Framed high, because the closing card sits over the lower part of the view.
      pB.set(0, layout.castleY + 9, castleZ + lerp(56, 66, tall));
      lB.set(0, layout.castleY + lerp(7.5, 5, tall), castleZ);
      const t = smooth(0, 1, s - count);
      position.lerpVectors(pA, pB, t);
      position.y += Math.sin(t * Math.PI) * 3;
      look.lerpVectors(lA, lB, t);
    } else {
      levelPose(s - 1, tall, position, look);
    }
    if (zoom > 0.001) {
      const u = clamp(s - 1, 0, last);
      pA.set(layout.pathX(u) * 0.9, layout.elevation(u) + 6.6, -u * STEP + lerp(13, 17, tall));
      lA.set(layout.pathX(u), layout.elevation(u) + 1.9, -u * STEP - 1);
      position.lerp(pA, zoom * 0.85);
      look.lerp(lA, zoom * 0.9);
    }
    position.x += drift.x * 1.1;
    position.y += -drift.y * 0.5;
    // Never dip under the ground on the climb to the citadel.
    position.y = Math.max(position.y, layout.height(position.x, position.z) + 2.4);
    camera.position.copy(position);
    camera.lookAt(look);
    const fov = lerp(38, 52, tall);
    if (camera.fov !== fov) camera.fov = fov;
    camera.setViewOffset(width, height, shift.x, shift.y, width, height);
    pointScale.value = (height * ratio) / (2 * Math.tan((fov * Math.PI) / 360));
  }

  // --------------------------------------------------------------- atmosphere
  const day = newMood();
  const dusk = newMood();
  const mood = newMood();
  const white = new Color("#ffffff");
  const tone = new Color();

  function paintAtmosphere() {
    const u = clamp(viewScroll - 1, 0, last);
    const { from, to, t } = layout.biomeAt(u);
    mixMood(day, DAY[from], DAY[to], t);
    mixMood(dusk, NIGHT[from], NIGHT[to], t);
    mixMood(mood, day, dusk, night);
    const summit = (from === "summit" ? 1 - t : 0) + (to === "summit" ? t : 0);
    sky.uniforms.uTop.value.copy(mood.top);
    sky.uniforms.uHorizon.value.copy(mood.horizon);
    sky.uniforms.uSun.value.copy(mood.sun);
    sky.uniforms.uSunDir.value.set(0.42, lerp(0.3, 0.27, night), -0.85);
    sky.uniforms.uAurora.value = summit * night;
    fog.color.copy(mood.horizon);
    const open = 1 - smooth(0, 1, viewScroll);
    const end = smooth(count, count + 1, viewScroll);
    fog.near = lerp(44, 60, Math.max(open, end));
    fog.far = lerp(lerp(205, 170, night), 400, open);
    hemisphere.color.copy(mood.sky);
    hemisphere.groundColor.copy(mood.bounce);
    hemisphere.intensity = mood.skyPower;
    sun.color.copy(mood.sun);
    sun.intensity = mood.sunPower;
    seaMaterial.color.copy(mood.sea);
    riverMaterial.color.copy(mood.sea).lerp(white, 0.22 * (1 - night));
    cloudMaterial.emissiveIntensity = lerp(0.28, 0.02, night);
    cloudMaterial.color.lerpColors(white, tone.set("#7f97c9"), night);
    glassMaterial.emissiveIntensity = lerp(0.25, 2.2, night);
    haloMaterial.opacity = lerp(0.05, 0.62, night);
    windowMaterial.emissiveIntensity = lerp(0.12, 1.5, night);
    emblemMaterial.emissiveIntensity = lerp(0.35, 0.9, night);
    beacon.uniforms.uPower.value = lerp(0.8, 1.15, night);
    motes.uniforms.uSnow.value = smooth(0.4, 0.6, summit);
    motes.uniforms.uColor.value.set("#fffbe0").lerp(tone.set("#d8ff8a"), night).lerp(white, summit);
    shared.uNight.value = night;
  }

  function moveExplorer(dt: number) {
    const e = explorerState;
    const gap = e.target - e.u;
    const moving = Math.abs(gap) > 0.002;
    if (moving) {
      const step = Math.min(
        Math.abs(gap),
        e.speed * dt * (0.35 + 0.65 * smooth(0, 0.2, Math.abs(gap))),
      );
      e.u += Math.sign(gap) * step;
      onStride?.(e.u);
    } else if (onArrive) {
      const done = onArrive;
      onArrive = null;
      done();
    }
    e.walk += ((moving ? 1 : 0) - e.walk) * (1 - Math.exp(-dt * 8));
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
    const ahead = layout.pathX(e.u + 0.03) - layout.pathX(e.u - 0.03);
    // At rest the explorer steps aside from the platform and looks back at you.
    const level = Math.round(e.u + EXPLORER_REST);
    const side = -Math.sign(layout.xs[clamp(level, 0, last)]!) * 2.35 * beside(e.u);
    const walking = moving ? 1 : 0;
    const heading = moving
      ? Math.atan2(ahead * Math.sign(gap), -0.06 * STEP * Math.sign(gap))
      : Math.sign(side) * 0.22;
    let delta = heading - e.turn;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    e.turn += delta * ease;
    const x = layout.pathX(e.u) + side * (1 - (reducedMotion ? walking : e.walk));
    const z = -e.u * STEP;
    const y = lerp(
      layout.walkY(e.u) + 0.08,
      layout.elevation(e.u) + 0.05,
      smooth(1.5, 2.2, Math.abs(x - layout.pathX(e.u))),
    );
    explorer.root.position.set(x, y, z);
    explorer.root.rotation.y = e.turn;
    explorer.pose(time, dt, e.walk);
    staffLight.position.set(x + 0.7, y + 2.3, z + 2.2);
    staffLight.intensity = night * 14;
  }

  // -------------------------------------------------------------------- frame
  const labels = new Float32Array((count + 2) * 3);
  const point = new Vector3();

  function reportLabels() {
    for (let i = 0; i <= count + 1; i++) {
      if (i > count) point.copy(explorer.root.position).y += 3.1;
      else if (i < count) point.set(layout.xs[i]!, layout.ys[i]! + 3.5, -i * STEP);
      else point.set(0, layout.castleY + 26, castleZ);
      point.project(camera);
      const visible = point.z < 1;
      labels[i * 3] = visible ? (point.x * 0.5 + 0.5) * width : -9999;
      labels[i * 3 + 1] = (-point.y * 0.5 + 0.5) * height;
      labels[i * 3 + 2] = (i > count ? explorerState.u : i) + 1 - viewScroll;
    }
    options.onFrame(labels);
  }

  function frame(now: number) {
    frameId = 0;
    if (!running) return;
    const raw = previous ? (now - previous) / 1000 : 0.016;
    previous = now;
    const dt = Math.min(raw, 0.05);
    if (!reducedMotion) time += dt;
    shared.uTime.value = time;

    const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-dt * rate));
    flow = moveCamera(flow, scroll, dt, reducedMotion);
    viewScroll = dwell(flow);
    zoom += ((selected === null ? 0 : 1) - zoom) * ease(4);
    shift.x += (inset.right / 2 - shift.x) * ease(5);
    shift.y += (inset.bottom / 2 - shift.y) * ease(5);
    night += (nightTarget - night) * ease(3);
    drift.lerp(pointer, ease(2.5));

    moveExplorer(dt);
    const gatesMoving = gates.update(reducedMotion ? 1 : dt);
    checkpoints.update(time, dt, hovered ?? external ?? selected);
    pathGlow.uniforms.uReach.value =
      explorerState.u + (EXPLORER_REST - 0.02) * beside(explorerState.u) * (1 - explorerState.walk);
    windmills.forEach((w) => (w.rotation.z = -time * 0.55));
    clouds.forEach(
      ({ mesh, home, phase }) => (mesh.position.x = home + Math.sin(time * 0.045 + phase) * 9),
    );
    boat.position.y = SEA_LEVEL + 0.12 + Math.sin(time * 1.1) * 0.12;
    boat.rotation.set(Math.sin(time * 0.9) * 0.05, 0.5, Math.sin(time * 1.1) * 0.05);
    emblem.rotation.y = reducedMotion ? 0.3 : time * 0.6;
    emblem.position.y = 22.2 + Math.sin(time * 1.2) * 0.3;
    burst.update(dt);

    placeCamera();
    paintAtmosphere();
    sky.mesh.position.copy(camera.position);
    motes.uniforms.uCenter.value.set(look.x, camera.position.y - 5, camera.position.z - 24);
    // The sea only matters near the coast.
    sea.visible = camera.position.z > -5.5 * STEP;

    // Shadows cover what is in view; moving in steps keeps their edges steady.
    const focusU = clamp(viewScroll - 1, -0.4, layout.castleU - 0.2);
    const fz = Math.round((-focusU * STEP - 5) / 5) * 5;
    sun.target.position.set(0, layout.elevation(-fz / STEP), fz);
    sun.position.copy(sun.target.position).add(point.set(38, 52, 26));

    renderer.render(scene, camera);
    reportLabels();

    if (!ready) {
      ready = true;
      options.onReady();
    } else if (!reducedMotion && document.visibilityState === "visible") {
      tuneQuality(raw);
    }
    if (!reducedMotion || explorerState.walk > 0.01 || gatesMoving) schedule();
  }

  /** Lowers resolution, then shadows, when a device cannot keep up. */
  function tuneQuality(seconds: number) {
    if (seconds > 0.25) {
      // A hidden or throttled tab, not a slow device.
      measured = slow = 0;
      return;
    }
    measured++;
    slow += seconds;
    if (measured < 70) return;
    const average = slow / measured;
    measured = slow = 0;
    if (average < 0.027) return;
    if (ratio > 1) {
      ratio = Math.max(1, ratio - 0.35);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    } else if (sun.castShadow && average > 0.036) {
      sun.castShadow = false;
    }
  }

  function schedule() {
    if (running && warm && !frameId) frameId = requestAnimationFrame(frame);
  }

  // -------------------------------------------------------------------- input
  const ray = new Raycaster();
  const cursor = new Vector2();
  function levelAt(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    ray.setFromCamera(cursor, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit || hit.distance > 75) return null;
    return targets.indexOf(hit.object as (typeof targets)[number]);
  }
  function setHovered(next: number | null) {
    if (next === hovered) return;
    hovered = next;
    canvas.style.cursor = next === null ? "" : "pointer";
    options.onHover(next);
    schedule();
  }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (!reducedMotion) {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      );
    }
    setHovered(levelAt(event));
  };
  const onLeave = () => {
    pointer.set(0, 0);
    setHovered(null);
  };
  const onClick = (event: MouseEvent) => {
    const level = levelAt(event);
    if (level !== null) options.onPick(level);
    else if (!reducedMotion) {
      point.copy(explorer.root.position).y += 1.2;
      if (ray.ray.distanceToPoint(point) < 1.4) explorer.cheer();
    }
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);
  canvas.addEventListener("webglcontextlost", onLost);

  checkpoints.setLevels(levels);
  gates.setLevels(levels, true);

  const stopWarmUp = warmUp(renderer, scene, camera, () => {
    warm = true;
    schedule();
  });

  return {
    resize(w: number, h: number) {
      if (!w || !h) return;
      width = w;
      height = h;
      camera.aspect = w / h;
      renderer.setSize(w, h, false);
      schedule();
    },
    /** 0 is the opening view, 1 is the first level, `count + 1` is the citadel. */
    setScroll(value: number, jump = false) {
      scroll = clamp(value, 0, count + 1);
      if (jump) viewScroll = flow = scroll;
      schedule();
    },
    setLevels(next: WorldLevel[]) {
      levels = next;
      checkpoints.setLevels(next);
      gates.setLevels(next);
      schedule();
    },
    select(level: number | null, space: Inset) {
      selected = level;
      inset = space;
      schedule();
    },
    highlight(level: number | null) {
      external = level;
      schedule();
    },
    setDark(dark: boolean) {
      nightTarget = dark ? 1 : 0;
      schedule();
    },
    /** Puts the explorer beside a level without walking there. `count` is the citadel. */
    placeExplorer(place: number) {
      explorerState.u = explorerState.target = restingPlace(place);
      schedule();
    },
    /** Walks to a level. Long walks go faster so nobody waits more than a few seconds. */
    walkExplorer(place: number, stride: (scroll: number) => void, arrive: () => void) {
      const target = restingPlace(place);
      if (reducedMotion) {
        explorerState.u = explorerState.target = target;
        arrive();
        schedule();
        return;
      }
      explorerState.target = target;
      explorerState.speed = Math.max(0.36, Math.abs(target - explorerState.u) / 5);
      onStride = (u) => stride(u + 1);
      onArrive = () => {
        onStride = null;
        explorer.cheer();
        arrive();
      };
      schedule();
    },
    celebrate(level: number) {
      if (reducedMotion) return;
      if (level > last) burst.fire(0, layout.castleY + 14, castleZ + 8);
      else burst.fire(layout.xs[level]!, layout.ys[level]! + 1.4, -level * STEP);
    },
    setRunning(next: boolean) {
      if (next === running) return;
      running = next;
      previous = 0;
      schedule();
    },
    dispose() {
      running = false;
      stopWarmUp();
      cancelAnimationFrame(frameId);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onLost);
      checkpoints.dispose();
      explorer.dispose();
      scenery.dispose();
      hitGeometry.dispose();
      hitMaterial.dispose();
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as Material | Material[] | undefined;
        (Array.isArray(material) ? material : material ? [material] : []).forEach((m) =>
          m.dispose(),
        );
      });
      (glow as Texture).dispose();
      renderer.dispose();
    },
  };
}
