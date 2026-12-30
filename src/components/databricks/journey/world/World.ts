/**
 * The refinery behind the Databricks roadmap. Plain three.js with a small interface: React says
 * where the learner has scrolled and how far their data has come, and the world reports where
 * labels belong and what was clicked.
 */
import {
  NeutralToneMapping,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createBurst, createGlowTexture } from "@/components/journey/world/effects";
import { clamp, lerp, smooth } from "@/components/journey/world/layout";
import { warmUp } from "@/components/journey/world/warm-up";
import type { LevelStatus } from "@/components/journey/types";
import { createCore } from "./core";
import { createGates, createQuarantine } from "./gates";
import { createHero } from "./hero";
import { METALS, TONE, blend, createMaterials, tint, type Pool } from "./kit";
import { buildDeck, buildMachine, hitPlane } from "./machines";
import { RING, createRoute } from "./route";
import {
  DAY,
  NIGHT,
  createLake,
  createPipe,
  createScenery,
  createSky,
  mixMood,
  newMood,
} from "./scenery";

export type RunLevel = { slug: string; status: LevelStatus; region: number };
/** Free screen space the camera should frame the scene into, in pixels. */
export type Inset = { right: number; bottom: number };

export type RunWorldOptions = {
  levels: RunLevel[];
  dark: boolean;
  reducedMotion: boolean;
  /** Small or low-power device: fewer pieces and smaller shadows. */
  light: boolean;
  onPick: (level: number) => void;
  onHover: (level: number | null) => void;
  /** Called every frame with x, y and distance in levels for each level and the core. */
  onFrame: (labels: Float32Array) => void;
  /** Called while a machine runs by itself, with its place in the cycle from 0 to 1. */
  onCycle: (level: number, at: number) => void;
  onReady: () => void;
  onLost: () => void;
};
export type RunWorld = ReturnType<typeof createRunWorld>;

/** Length of a machine's animation, in seconds. */
export const DEMO_SECONDS = 9;
/** A machine in view repeats its work: one run, a short pause, then its data clears. */
const CYCLE_SECONDS = 11;
const CYCLE_PAUSE = 0.2;
/** At a level the data waits a little to the left, so it never hides the machine. */
const ASIDE = 0.155;

export function createRunWorld(canvas: HTMLCanvasElement, options: RunWorldOptions) {
  const { reducedMotion, light } = options;
  let levels = options.levels;
  const zones = levels.map((level) => Math.min(level.region, METALS.length - 1));
  const route = createRoute(levels.length);
  const { count, last } = route;
  /** The final view stands past the last gate, so nothing blocks the core. */
  const END = count + 0.4;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  let ratio = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const fog = new Fog(0xffffff, 40, 230);
  scene.fog = fog;
  const camera = new PerspectiveCamera(38, 1, 0.5, 900);
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  scene.environment = environment.texture;

  const shared = { uTime: { value: 0 }, uNight: { value: options.dark ? 1 : 0 } };
  const pointScale = { value: 1000 };
  const glow = createGlowTexture();
  const materials = createMaterials();

  const sky = createSky(shared);
  const lake = createLake(shared);
  const pipe = createPipe(route, zones, shared, light);
  const scenery = createScenery(route, zones, materials, light);
  const gates = createGates(route, zones, materials);
  const quarantine = createQuarantine(route, materials);
  const hero = createHero(materials, glow);
  const core = createCore(route.coreY, materials);
  const burst = createBurst(pointScale);
  // Sparks from hot metal, in the colours of the refinery.
  const sparks = burst.points.geometry.getAttribute("aColor");
  for (let i = 0; i < sparks.count; i++) {
    const { r, g, b } = tint([TONE.gold, TONE.orange, TONE.white, TONE.silver][i % 4]!);
    sparks.setXYZ(i, r, g, b);
  }
  scene.add(sky.mesh, lake.mesh, pipe.group, scenery.group, gates.group);
  scene.add(quarantine.group, hero.root, core.group, burst.points);

  const hemisphere = new HemisphereLight(0xffffff, 0xffffff, 1);
  const sun = new DirectionalLight(0xffffff, 3);
  const rimLight = new DirectionalLight(0xa9d7ff, 0.9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 1,
    far: 90,
  });
  scene.add(hemisphere, sun, sun.target, rimLight, rimLight.target);

  // Wide invisible targets make the machines easy to click.
  const hitGeometry = hitPlane();
  const hitMaterial = new MeshBasicMaterial({ visible: false });
  const targets: Mesh[] = [];
  const machines = levels.map((level, i) => {
    const holder = new Group();
    route.onRing(i, RING, route.deckY(i), holder.position);
    holder.rotation.y = route.angle(i);
    const metal = METALS[zones[i]!]!;
    const deck = buildDeck(holder, metal, materials);
    const machine = buildMachine(level.slug, holder, metal, materials);
    machine.pose(machine.rest, 0, 0);
    const hit = new Mesh(hitGeometry, hitMaterial);
    hit.position.set(0, 2.5, 1);
    holder.add(hit);
    targets.push(hit);
    scene.add(holder);
    holder.updateMatrixWorld(true);
    const data = holder.children
      .filter((child) => (child as Mesh).material === materials.data || child.userData.clears)
      .map((child) => child.userData.pool as Pool);
    return { ...machine, deck, data, power: 0, cycle: machine.rest, seen: false };
  });

  // -------------------------------------------------------------------- state
  let width = 1;
  let height = 1;
  let scroll = 0;
  let viewScroll = 0;
  /** The scroll position as the camera follows it, and its speed. */
  let flow = 0;
  let flowSpeed = 0;
  let zoom = 0;
  let zoomAt = 0;
  let selected: number | null = null;
  let hovered: number | null = null;
  let external: number | null = null;
  let inset: Inset = { right: 0, bottom: 0 };
  const shift = { x: 0, y: 0 };
  let night = shared.uNight.value;
  let nightTarget = night;
  const pointer = new Vector2();
  const drift = new Vector2();
  let time = 0;
  let frameId = 0;
  let running = true;
  let ready = false;
  let warm = false;
  let previous = 0;
  let slow = 0;
  let measured = 0;

  /** `place` is measured in levels. The held share moves the data into the quarantine bay. */
  const data = { place: 0, target: 0, speed: 0.4, held: 0, hold: null as number | null };
  let onStride: ((place: number) => void) | null = null;
  let onArrive: (() => void) | null = null;
  let demo: {
    level: number;
    at: number;
    progress: (at: number) => void;
    done: () => void;
    finished: boolean;
  } | null = null;
  let demoTimer = 0;

  const pipeAt = (place: number) =>
    place >= count ? count : place - ASIDE * (1 - smooth(0, 0.16, place - Math.floor(place)));

  // ------------------------------------------------------------------- camera
  const position = new Vector3();
  const look = new Vector3();
  const pA = new Vector3();
  const lA = new Vector3();
  const pB = new Vector3();
  const lB = new Vector3();

  /** Slows the camera near a machine and speeds it up between two, so each one gets its moment. */
  const dwell = (s: number) =>
    s <= 1 || s >= count ? s : s - (Math.sin((s % 1) * Math.PI * 2) / (Math.PI * 2)) * 0.6;

  function levelPose(u: number, tall: number, p: Vector3, l: Vector3) {
    const y = lerp(route.deckY(u), route.lift(u), 0.85);
    route.onRing(u + 0.1, RING + lerp(23, 29, tall), y + lerp(6, 8, tall), p);
    route.onRing(u + 0.05, RING - 1, y + lerp(2.7, 2.2, tall), l);
  }

  function placeCamera() {
    const aspect = width / height;
    const tall = smooth(1.2, 0.6, aspect);
    const s = viewScroll;
    if (s < 1) {
      // The opening looks up from just above the lake: raw files come in, the tower climbs away.
      // On a tall screen the upper area is left for the intro.
      pA.set(lerp(-16, -3, tall), lerp(13, 14, tall), lerp(92, 112, tall));
      lA.set(lerp(-22, 0, tall), lerp(31, 42, tall), 0);
      levelPose(0, tall, pB, lB);
      const t = smooth(0, 1, s);
      position.lerpVectors(pA, pB, t);
      look.lerpVectors(lA, lB, t);
    } else if (s > count) {
      levelPose(last, tall, pA, lA);
      const t = smooth(0, 1, s - count);
      const u = lerp(last + 0.1, END, t);
      const [r0, r1] = [RING + lerp(23, 29, tall), lerp(33, 44, tall)];
      route.onRing(
        u,
        lerp(r0, r1, t) + Math.sin(t * Math.PI) * 6,
        lerp(pA.y, route.coreY + 2.5, t),
        position,
      );
      lB.set(0, route.coreY + lerp(-1.6, -1, tall), 0);
      look.lerpVectors(lA, lB, t);
    } else {
      levelPose(s - 1, tall, position, look);
      // Step back between two machines, which shows the climb and clears the gate.
      const between = Math.sin((s % 1) * Math.PI) ** 2;
      position.x *= 1 + between * 0.13;
      position.z *= 1 + between * 0.13;
      position.y += between * 1.4;
    }
    // While data is held, its place on the pipe looks at the bay, clear of the note beside it.
    const bay =
      data.hold === null ? 0 : data.held * smooth(0.5, 0.15, Math.abs(s - 1 - data.place));
    if (bay > 0.001) {
      const level = data.hold! + 0.4;
      const y = quarantine.spot.y;
      const aside = lerp(0.2, 0, tall);
      route.onRing(level - aside * 0.3, RING + lerp(27, 34, tall), y + 6, pA);
      route.onRing(level - aside, RING + 4, y + lerp(1.6, -2.6, tall), lA);
      position.lerp(pA, bay);
      look.lerp(lA, bay);
    }
    if (zoom > 0.001) {
      route.onRing(
        zoomAt + 0.03,
        RING + lerp(19.5, 22, tall),
        route.deckY(zoomAt) + lerp(4.8, 6, tall),
        pA,
      );
      route.onRing(zoomAt, RING, route.deckY(zoomAt) + 2.5, lA);
      position.lerp(pA, zoom);
      look.lerp(lA, zoom);
    }
    const a = route.angle(clamp(s - 1, 0, count));
    position.x += Math.cos(a) * drift.x * 1.2;
    position.z -= Math.sin(a) * drift.x * 1.2;
    position.y = Math.max(2, position.y - drift.y * 0.7);
    camera.position.copy(position);
    camera.lookAt(look);
    camera.fov = lerp(38, 50, tall);
    camera.setViewOffset(width, height, shift.x, shift.y, width, height);
    pointScale.value = (height * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    return tall;
  }

  // --------------------------------------------------------------- atmosphere
  const day = newMood();
  const dusk = newMood();
  const mood = newMood();
  const tone = new Color();

  function paintAtmosphere() {
    const u = clamp(viewScroll - 1, 0, last);
    const from = Math.floor(u);
    const a = zones[from]!;
    const b = zones[Math.min(last, from + 1)]!;
    const t = smooth(0.25, 0.8, u - from);
    mixMood(day, DAY[a]!, DAY[b]!, t);
    mixMood(dusk, NIGHT[a]!, NIGHT[b]!, t);
    mixMood(mood, day, dusk, night);
    sky.uniforms.uTop.value.copy(mood.top);
    sky.uniforms.uHorizon.value.copy(mood.horizon);
    sky.uniforms.uSun.value.copy(mood.sun);
    const angle = route.angle(viewScroll - 1) + Math.PI - 0.5;
    sky.uniforms.uSunDir.value.set(Math.sin(angle), 0.16, Math.cos(angle));
    fog.color.copy(mood.horizon);
    const overview = 1 - smooth(0, 1, viewScroll);
    fog.near = lerp(lerp(48, 34, night), 120, overview);
    fog.far = lerp(lerp(240, 210, night), 340, overview);
    lake.uniforms.uDeep.value.copy(mood.lake);
    lake.uniforms.uHorizon.value.copy(mood.horizon);
    lake.uniforms.uFade.value = fog.far;
    hemisphere.color.copy(mood.horizon);
    hemisphere.groundColor.copy(mood.bounce);
    hemisphere.intensity = mood.fill;
    sun.color.copy(mood.sun);
    sun.intensity = mood.sunPower;
    scene.environmentIntensity = mood.reflect;
    scenery.farMaterial.color.copy(mood.bounce).lerp(tone.set("#000"), night * 0.4);
    renderer.toneMappingExposure = lerp(1.02, 1.12, night);
    shared.uNight.value = night;
  }

  const spot = new Vector3();
  const pull = new Vector3();
  const velocity = new Vector3();
  function moveData(dt: number) {
    const gap = data.target - data.place;
    const moving = Math.abs(gap) > 0.001;
    if (moving) {
      const step = Math.min(
        Math.abs(gap),
        data.speed * dt * (0.3 + 0.7 * smooth(0, 0.2, Math.abs(gap))),
      );
      data.place += Math.sign(gap) * step;
      onStride?.(data.place);
    } else if (onArrive) {
      const done = onArrive;
      onArrive = null;
      onStride = null;
      done();
    }
    const holding = data.hold !== null && !moving ? 1 : 0;
    data.held += (holding - data.held) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 1.8));
    const u = pipeAt(data.place);
    route.pipe(u, spot);
    if (data.held > 0.001) spot.lerp(quarantine.spot, smooth(0, 1, data.held));
    velocity.copy(spot).sub(hero.root.position).divideScalar(Math.max(dt, 0.001));
    if (velocity.length() > 40) velocity.setScalar(0);
    pull.lerp(velocity.clampLength(0, 9), 1 - Math.exp(-dt * 5));
    hero.root.position.copy(spot);
    hero.update(time, dt, data.place / count, night, data.held > 0.4, reducedMotion, pull);
    pipe.uniforms.uReach.value = data.place >= count ? count + 1 : u;
    pipe.update(time, u);
    return moving || Math.abs(holding - data.held) > 0.01;
  }

  // -------------------------------------------------------------------- frame
  const labels = new Float32Array((count + 1) * 3);
  const point = new Vector3();
  function reportLabels() {
    for (let i = 0; i <= count; i++) {
      if (i < count) route.onRing(i, RING, route.deckY(i) + 6.6, point);
      else point.set(0, route.coreY + 12, 0);
      point.project(camera);
      labels[i * 3] = point.z < 1 ? (point.x * 0.5 + 0.5) * width : -9999;
      labels[i * 3 + 1] = (-point.y * 0.5 + 0.5) * height;
      labels[i * 3 + 2] = i + 1 - viewScroll;
    }
    options.onFrame(labels);
  }

  function poseMachines(dt: number) {
    machines.forEach((machine, i) => {
      const away = Math.abs(i + 1 - viewScroll);
      const status = levels[i]!.status;
      const active = demo?.level === i;
      const focus = active || hovered === i || external === i || selected === i;
      const inView = !active && !reducedMotion && away < 0.55;
      const wanted =
        active || status === "completed" ? 1 : inView ? 0.9 : status === "current" ? 0.8 : 0.3;
      machine.power += (wanted - machine.power) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 3));
      const statusColor =
        status === "completed" ? TONE.green : status === "current" ? TONE.amber : TONE.white;
      machine.deck.rim.color.copy(
        blend(
          TONE.dim,
          statusColor,
          status === "upcoming" || status === "locked" ? (focus ? 0.8 : 0.25) : 1,
        ),
      );
      machine.deck.update(time, focus, machine.power, statusColor);
      if (active) machine.cycle = demo!.at;
      else if (inView) {
        // On arrival the old scene clears first, so the learner sees the work from its start.
        if (!machine.seen) machine.cycle = Math.max(machine.cycle, 1 + CYCLE_PAUSE * 0.6);
        machine.cycle += dt / (machine.seconds ?? CYCLE_SECONDS);
        if (machine.cycle > 1 + CYCLE_PAUSE) machine.cycle = 0;
        options.onCycle(i, Math.min(1, machine.cycle));
      }
      machine.seen = active || inView;
      if (away < 2 || active) {
        const clear = smooth(1 + CYCLE_PAUSE, 1 + CYCLE_PAUSE * 0.6, machine.cycle);
        const zoom = active || reducedMotion ? 1 : clear * smooth(0, 0.03, machine.cycle);
        machine.data.forEach((pool) => (pool.zoom = zoom));
        machine.pose(
          reducedMotion && !active ? machine.rest : Math.min(1, machine.cycle),
          time,
          machine.power,
        );
      }
    });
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
    if (reducedMotion) flow = scroll;
    else {
      // A damped spring: the camera eases into a move as well as out of it.
      const stiff = 7;
      flowSpeed += ((scroll - flow) * stiff * stiff - flowSpeed * 2 * stiff) * dt;
      flowSpeed = clamp(flowSpeed, -5, 5);
      flow += flowSpeed * dt;
      if (Math.abs(scroll - flow) < 0.0004 && Math.abs(flowSpeed) < 0.002) flow = scroll;
    }
    viewScroll = dwell(clamp(flow, 0, count + 1));
    const close = demo?.level ?? selected;
    if (close !== null) zoomAt = zoom < 0.02 ? close : lerp(zoomAt, close, ease(4));
    zoom += ((close === null ? 0 : 1) - zoom) * ease(3.4);
    shift.x += (inset.right / 2 - shift.x) * ease(5);
    shift.y += (inset.bottom / 2 - shift.y) * ease(5);
    night += (nightTarget - night) * ease(3);
    drift.lerp(pointer, ease(2.5));

    if (demo && !demo.finished && !reducedMotion) {
      // Real time, so the animation keeps its length on slow devices.
      demo.at = Math.min(1, demo.at + Math.min(raw, 0.25) / DEMO_SECONDS);
      demo.progress(demo.at);
      if (demo.at === 1) finishDemo();
    }
    const travelling = moveData(dt);
    const opening = gates.update(reducedMotion ? 10 : dt, time);
    quarantine.update(time);
    poseMachines(dt);
    burst.update(dt);

    const tall = placeCamera();
    scenery.update(time, viewScroll - 1, camera.position, tall);
    core.update(time, dt, data.place >= count, route.angle(END), reducedMotion, tall);
    paintAtmosphere();
    sky.mesh.position.copy(camera.position);

    // Shadows follow the machine in view. Small steps keep their edges steady.
    const focus = Math.round(clamp(viewScroll - 1, 0, count) * 4) / 4;
    route.onRing(
      focus,
      RING - 1,
      focus > last ? lerp(route.deckY(last), route.coreY, focus - last) : route.deckY(focus),
      sun.target.position,
    );
    route.onRing(focus - 0.75, 26, sun.target.position.y + 30, sun.position);
    sun.position.add(point.copy(sun.target.position).setY(0).multiplyScalar(0.8));
    rimLight.target.position.copy(sun.target.position);
    route.onRing(focus + 1.6, RING + 12, sun.target.position.y + 14, rimLight.position);
    rimLight.intensity = lerp(0.7, 1.05, night);
    rimLight.color.copy(blend("#d5eaff", "#84b8ff", night));

    renderer.render(scene, camera);
    reportLabels();

    if (!ready) {
      ready = true;
      options.onReady();
    } else if (!reducedMotion && document.visibilityState === "visible") {
      tuneQuality(raw);
    }
    if (!reducedMotion || travelling || opening) schedule();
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
  function finishDemo() {
    if (!demo || demo.finished) return;
    demo.finished = true;
    demo.at = 1;
    demo.progress(1);
    window.clearInterval(demoTimer);
    demo.done();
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
    if (!hit || hit.distance > 80) return null;
    return targets.indexOf(hit.object as Mesh);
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
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);
  canvas.addEventListener("webglcontextlost", onLost);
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
    /** 0 is the opening view, 1 is the first level, `count + 1` is the core. */
    setScroll(value: number) {
      scroll = clamp(value, 0, count + 1);
      schedule();
    },
    setLevels(next: RunLevel[]) {
      levels = next;
      // Until the first frame there is nothing to watch, so gates start in their final state.
      gates.setLevels(next, !ready);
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
    /** Puts the data at a place without travelling. `hold` is the level whose bay it waits in. */
    place(place: number, hold: number | null) {
      data.place = data.target = place;
      data.hold = hold;
      data.held = hold === null ? 0 : 1;
      quarantine.hold(hold);
      gates.setLevels(levels, true);
      schedule();
    },
    /** Sends the data along the pipe. Long trips go faster, so nobody waits more than a few seconds. */
    travel(
      place: number,
      hold: number | null,
      stride: (place: number) => void,
      arrive: () => void,
    ) {
      data.hold = hold;
      quarantine.hold(hold);
      if (reducedMotion) {
        data.place = data.target = place;
        arrive();
        schedule();
        return;
      }
      data.target = place;
      data.speed = Math.max(0.3, Math.abs(place - data.place) / 5);
      onStride = stride;
      onArrive = arrive;
      schedule();
    },
    /** Shows a gate opening again for the learner who has just earned it. */
    openGate(level: number) {
      if (!reducedMotion) gates.replay(level);
      schedule();
    },
    transform() {
      if (reducedMotion) return;
      hero.transform();
      const { x, y, z } = hero.root.position;
      burst.fire(x, y, z);
    },
    /** Plays a machine's short animation. With reduced motion it steps through four still views. */
    play(level: number, progress: (at: number) => void, done: () => void) {
      window.clearInterval(demoTimer);
      demo = { level, at: 0, progress, done, finished: false };
      if (reducedMotion) {
        const stills = [0.3, 0.5, 0.75, 1];
        let i = 0;
        demo.at = stills[0]!;
        progress(demo.at);
        demoTimer = window.setInterval(() => {
          i++;
          if (!demo || i >= stills.length) finishDemo();
          else progress((demo.at = stills[i]!));
          schedule();
        }, 2200);
      }
      schedule();
    },
    stop() {
      demo = null;
      window.clearInterval(demoTimer);
      schedule();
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
      window.clearInterval(demoTimer);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const list = mesh.material as Material | Material[] | undefined;
        (Array.isArray(list) ? list : list ? [list] : []).forEach((material) => {
          (material as MeshBasicMaterial).map?.dispose();
          material.dispose();
        });
      });
      (glow as Texture).dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
