/**
 * The railway behind the Git and GitHub roadmap. Plain three.js with a small interface: React says
 * where the learner has scrolled and how far their train has come, and the world reports where
 * labels belong and what was clicked.
 */
import {
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createBurst, createGlowTexture } from "@/components/journey/world/effects";
import { clamp, lerp, smooth } from "@/components/journey/world/layout";
import { dwell, follow } from "@/components/journey/world/scroll";
import { warmUp } from "@/components/journey/world/warm-up";
import type { LevelStatus } from "@/components/journey/types";
import { createGates } from "./gates";
import { TONE, ZONES, blend, createHalos, createMaterials, tint, type Pool } from "./kit";
import {
  DAY,
  NIGHT,
  WATER_Y,
  createGround,
  createSky,
  createWater,
  mixMood,
  newMood,
  overview,
} from "./land";
import { DECK, DECK_TOP, RIVER, STEP, createLine } from "./line";
import { createScenery } from "./scenery";
import { buildStation } from "./stations";
import { createTerminal } from "./terminal";
import { createTrack } from "./track";
import { createTrain } from "./train";

export type LineLevel = { slug: string; status: LevelStatus; region: number };
/** Free screen space the camera should frame the scene into, in pixels. */
export type Inset = { right: number; bottom: number };

export type LineWorldOptions = {
  levels: LineLevel[];
  dark: boolean;
  reducedMotion: boolean;
  /** Small or low-power device: fewer pieces and smaller shadows. */
  light: boolean;
  onPick: (level: number) => void;
  onHover: (level: number | null) => void;
  /** Called every frame with x, y and distance in levels for each level and the terminal. */
  onFrame: (labels: Float32Array) => void;
  /** Called while a station runs by itself, with its place in the cycle from 0 to 1. */
  onCycle: (level: number, at: number) => void;
  onReady: () => void;
  onLost: () => void;
};
export type LineWorld = ReturnType<typeof createLineWorld>;

/** Length of a demonstration, in seconds. */
const DEMO_SECONDS = 11;
/** A station in view repeats its demonstration: one run, a short pause, then it starts again. */
const CYCLE_SECONDS = 12;
const CYCLE_PAUSE = 0.2;
/** At a station the train waits a little to the left, so it never hides the demonstration. */
const ASIDE = 0.33;

export function createLineWorld(canvas: HTMLCanvasElement, options: LineWorldOptions) {
  const { reducedMotion, light } = options;
  let levels = options.levels;
  const line = createLine(levels.map((level) => level.region % ZONES.length));
  const { count, last } = line;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // The frame loop decides when the shadows are drawn again.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let ratio = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const fog = new Fog(0xffffff, 60, 260);
  scene.fog = fog;
  const camera = new PerspectiveCamera(38, 1, 0.5, 1000);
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
  const ground = createGround(line, shared, light);
  const water = createWater(shared);
  line.at(RIVER, -60, WATER_Y, water.mesh.position);
  const track = createTrack(line, materials, shared, light);
  const scenery = createScenery(line, materials, shared, light);
  const gates = createGates(line, materials);
  const terminal = createTerminal(line, materials);
  const train = createTrain(line, materials, glow);
  const burst = createBurst(pointScale);
  const sparks = burst.points.geometry.getAttribute("aColor");
  for (let i = 0; i < sparks.count; i++) {
    const { r, g, b } = tint(ZONES[i % ZONES.length]!.main);
    sparks.setXYZ(i, r, g, b);
  }
  scene.add(sky.mesh, ground, water.mesh, track.group, scenery.group, gates.group);
  scene.add(terminal.group, train.group, burst.points);

  const hemisphere = new HemisphereLight(0xffffff, 0xffffff, 1);
  const sun = new DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, {
    left: -27,
    right: 27,
    top: 24,
    bottom: -24,
    near: 1,
    far: 110,
  });
  // A low light from behind the hills draws a bright edge on roofs, trees and the train.
  const rim = new DirectionalLight(0xffffff, 1);
  scene.add(hemisphere, sun, sun.target, rim, rim.target);

  const targets: Mesh[] = [];
  const stations = levels.map((level, i) => {
    const holder = new Group();
    line.at(i, DECK, DECK_TOP, holder.position);
    holder.rotation.y = line.turn(i);
    const station = buildStation(level.slug, level.region, holder, materials);
    station.pose(station.rest, 0, 0);
    targets.push(station.hit);
    scene.add(holder);
    const data = holder.children
      .filter((child) => (child as Mesh).material === materials.data)
      .map((child) => child.userData.pool as Pool);
    return { ...station, holder, data, power: 0, cycle: station.rest, seen: false };
  });

  // Lamps glow at night: two on each platform, the radio masts and the last hall.
  const shine = scenery.beacons.map(([x, y, z]) => ({
    at: new Vector3(x, y, z),
    color: "#ff4a3a",
    size: 7,
  }));
  levels.forEach((_, i) => {
    for (const side of [-1, 1])
      shine.push({
        at: line.at(i + (side * 5.2) / STEP, DECK + 3.3, DECK_TOP + 2.8, new Vector3()),
        color: "#ffc46b",
        size: 5,
      });
  });
  for (let i = 0; i < 8; i++)
    shine.push({
      at: line.at(line.terminal + ((i - 3.5) * 3.2) / STEP, -9.4, 5, new Vector3()),
      color: "#ff9d45",
      size: 5,
    });
  const halos = createHalos(shine, pointScale, shared.uNight);
  scene.add(halos);

  // -------------------------------------------------------------------- state
  let width = 1;
  let height = 1;
  let scroll = 0;
  let viewScroll = 0;
  /** The scroll position as the camera follows it. */
  let flow = 0;
  const moveCamera = follow();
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
  let odd = false;
  let previous = 0;
  let slow = 0;
  let measured = 0;

  /** Where the learner's train is, in levels. */
  const trip = { place: 0, target: 0, speed: 0.4 };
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

  const trainAt = (place: number) =>
    place > last
      ? lerp(place, line.terminal + 0.22, smooth(last, count, place))
      : place - ASIDE * (1 - smooth(0, 0.16, place - Math.floor(place)));

  // ------------------------------------------------------------------- camera
  const position = new Vector3();
  const look = new Vector3();
  const pA = new Vector3();
  const lA = new Vector3();
  const pB = new Vector3();
  const lB = new Vector3();

  function levelPose(u: number, tall: number, p: Vector3, l: Vector3) {
    line.at(u - 0.06, lerp(17, 25, tall), lerp(8.9, 11.5, tall), p);
    line.at(u + 0.015, -7, lerp(3.1, 2.4, tall), l);
  }

  function placeCamera() {
    const aspect = width / height;
    const tall = smooth(1.2, 0.6, aspect);
    const s = viewScroll;
    if (s < 1) {
      // The opening looks along the line from a hill, so the whole trip lies ahead.
      line.at(lerp(-0.95, -0.72, tall), lerp(27, 34, tall), lerp(17, 23, tall), pA);
      line.at(lerp(-0.3, -0.14, tall), lerp(-9, -4, tall), lerp(5.5, 14, tall), lA);
      levelPose(0, tall, pB, lB);
      const t = smooth(0, 1, s);
      position.lerpVectors(pA, pB, t);
      look.lerpVectors(lA, lB, t);
    } else if (s > count) {
      levelPose(last, tall, pA, lA);
      line.at(line.terminal - 0.42, lerp(33, 50, tall), lerp(14, 20, tall), pB);
      line.at(line.terminal - 0.04, -4, lerp(6.5, 5, tall), lB);
      const t = smooth(0, 1, s - count);
      position.lerpVectors(pA, pB, t);
      look.lerpVectors(lA, lB, t);
    } else {
      levelPose(s - 1, tall, position, look);
      // Step back a little between two stations, which shows the gate and the branches.
      const between = Math.sin((s % 1) * Math.PI) ** 2;
      pA.copy(position).sub(look).setY(0).normalize();
      position.addScaledVector(pA, between * 3);
      position.y += between * 1.6;
    }
    if (zoom > 0.001) {
      line.at(zoomAt - 0.02, lerp(11.5, 15, tall), lerp(6.8, 8.5, tall), pA);
      line.at(zoomAt, DECK, DECK_TOP + 2.7, lA);
      position.lerp(pA, zoom);
      look.lerp(lA, zoom);
    }
    const a = line.turn(s - 1);
    position.x += Math.cos(a) * drift.x * 1.1;
    position.z -= Math.sin(a) * drift.x * 1.1;
    position.y -= drift.y * 0.6;
    camera.position.copy(position);
    camera.lookAt(look);
    camera.fov = lerp(38, 50, tall);
    camera.setViewOffset(width, height, shift.x, shift.y, width, height);
    pointScale.value = (height * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  // --------------------------------------------------------------- atmosphere
  const day = newMood();
  const dusk = newMood();
  const mood = newMood();

  function paintAtmosphere() {
    const u = clamp(viewScroll - 1, 0, last);
    const from = Math.floor(u);
    const a = line.zoneAt(from);
    const b = line.zoneAt(from + 1);
    const t = smooth(0.2, 0.9, u - from);
    mixMood(day, DAY[a]!, DAY[b]!, t);
    mixMood(dusk, NIGHT[a]!, NIGHT[b]!, t);
    mixMood(mood, day, dusk, night);
    sky.uniforms.uTop.value.copy(mood.top);
    sky.uniforms.uHorizon.value.copy(mood.horizon);
    sky.uniforms.uSun.value.copy(mood.sun);
    // The sun stands over the hills ahead of the train.
    const angle = line.turn(viewScroll - 1) + Math.PI - 0.55;
    sky.uniforms.uSunDir.value.set(Math.sin(angle), 0.2, Math.cos(angle));
    const far = overview(viewScroll);
    fog.color.copy(mood.horizon);
    fog.near = lerp(55, 90, far);
    fog.far = lerp(270, 400, far);
    water.uniforms.uDeep.value.copy(mood.water);
    water.uniforms.uHorizon.value.copy(mood.horizon);
    water.uniforms.uFade.value = fog.far;
    hemisphere.color.copy(mood.horizon);
    hemisphere.groundColor.copy(mood.bounce);
    hemisphere.intensity = mood.fill;
    sun.color.copy(mood.sun);
    sun.intensity = mood.sunPower;
    rim.color.copy(mood.horizon);
    rim.intensity = lerp(1.1, 0.8, night);
    scene.environmentIntensity = lerp(0.55, 0.22, night);
    materials.panes.color.copy(blend("#8fb4cc", "#ffd27a", night));
    renderer.toneMappingExposure = lerp(1, 1.14, night);
    shared.uNight.value = night;
    halos.visible = night > 0.02;
  }

  function moveTrain(dt: number) {
    const gap = trip.target - trip.place;
    const moving = Math.abs(gap) > 0.001;
    if (moving) {
      const ease = 0.3 + 0.7 * smooth(0, 0.2, Math.abs(gap));
      const step = Math.min(Math.abs(gap), trip.speed * dt * ease);
      trip.place += Math.sign(gap) * step;
      onStride?.(trip.place);
    } else if (onArrive) {
      const done = onArrive;
      onArrive = null;
      onStride = null;
      done();
    }
    const u = trainAt(trip.place);
    train.update(time, dt, u, Math.floor(trip.place + 0.001), night, reducedMotion);
    track.update(time, trip.place >= count ? line.terminal + 1 : u);
    return moving;
  }

  // -------------------------------------------------------------------- frame
  const labels = new Float32Array((count + 1) * 3);
  const point = new Vector3();
  function reportLabels() {
    for (let i = 0; i <= count; i++) {
      if (i < count) line.at(i, DECK, DECK_TOP + 7.6, point);
      else line.at(line.terminal, 0, 14, point);
      point.project(camera);
      labels[i * 3] = point.z < 1 ? (point.x * 0.5 + 0.5) * width : -9999;
      labels[i * 3 + 1] = (-point.y * 0.5 + 0.5) * height;
      labels[i * 3 + 2] = i + 1 - viewScroll;
    }
    options.onFrame(labels);
  }

  function poseStations(dt: number) {
    // The opening looks down the line. After that only the stations close by can be in view.
    const reach = lerp(7, 2.6, smooth(0.2, 1, viewScroll));
    stations.forEach((station, i) => {
      const away = Math.abs(i + 1 - viewScroll);
      station.holder.visible = away < reach || demo?.level === i;
      const status = levels[i]!.status;
      const active = demo?.level === i;
      const focus = active || hovered === i || external === i || selected === i;
      const inView = !active && !reducedMotion && away < 0.55;
      const wanted =
        active || status === "completed" || inView ? 1 : status === "current" ? 0.9 : 0.4;
      station.power += (wanted - station.power) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 3));
      const color =
        status === "completed" ? TONE.green : status === "current" ? TONE.amber : TONE.white;
      if (away < 3) station.platform.update(time, focus, station.power, color);
      if (active) station.cycle = demo!.at;
      else if (inView) {
        // On arrival the old scene clears first, so the learner sees the story from its start.
        if (!station.seen) station.cycle = Math.max(station.cycle, 1 + CYCLE_PAUSE * 0.6);
        station.cycle += dt / CYCLE_SECONDS;
        if (station.cycle > 1 + CYCLE_PAUSE) station.cycle = 0;
        options.onCycle(i, Math.min(1, station.cycle));
      }
      station.seen = active || inView;
      if (away < 2 || active) {
        const clear = smooth(1 + CYCLE_PAUSE, 1 + CYCLE_PAUSE * 0.6, station.cycle);
        const size = active || reducedMotion ? 1 : clear * smooth(0, 0.03, station.cycle);
        station.data.forEach((pool) => (pool.zoom = size));
        station.pose(
          reducedMotion && !active ? station.rest : Math.min(1, station.cycle),
          time,
          station.power,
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
    flow = moveCamera(flow, scroll, dt, reducedMotion);
    viewScroll = dwell(flow);
    const close = demo?.level ?? selected;
    if (close !== null) zoomAt = zoom < 0.02 ? close : lerp(zoomAt, close, ease(4));
    zoom += ((close === null ? 0 : 1) - zoom) * ease(3.4);
    shift.x += (inset.right / 2 - shift.x) * ease(5);
    shift.y += (inset.bottom / 2 - shift.y) * ease(5);
    night += (nightTarget - night) * ease(3);
    drift.lerp(pointer, ease(2.5));

    if (demo && !demo.finished && !reducedMotion) {
      // Real time, so the demonstration keeps its length on slow devices.
      demo.at = Math.min(1, demo.at + Math.min(raw, 0.25) / DEMO_SECONDS);
      demo.progress(demo.at);
      if (demo.at === 1) finishDemo();
    }
    const travelling = moveTrain(dt);
    const opening = gates.update(reducedMotion ? 10 : dt, time);
    poseStations(dt);
    burst.update(dt);
    placeCamera();
    scenery.update(time, viewScroll - 1, night);
    terminal.update(time, dt, trip.place >= count, reducedMotion);
    paintAtmosphere();
    sky.mesh.position.copy(camera.position);

    // Shadows follow the station in view. Small steps keep their edges steady.
    const focus = Math.round(clamp(viewScroll - 1, -0.4, line.terminal) * 8) / 8;
    line.at(focus, -5, 0, sun.target.position);
    line.at(focus - 16 / STEP, 17, 27, sun.position);
    line.at(focus, -5, 0, rim.target.position);
    line.at(focus + 20 / STEP, -40, 20, rim.position);

    // Shadows barely change between two frames, so every second one is enough unless the train runs.
    odd = !odd;
    if (odd || travelling || reducedMotion || !ready) renderer.shadowMap.needsUpdate = true;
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
    if (!hit || hit.distance > 90) return null;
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
    /** 0 is the opening view, 1 is the first level, `count + 1` is the terminal. */
    setScroll(value: number) {
      scroll = clamp(value, 0, count + 1);
      schedule();
    },
    setLevels(next: LineLevel[]) {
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
    /** Puts the train at a place without driving there. */
    place(place: number) {
      trip.place = trip.target = place;
      gates.setLevels(levels, true);
      schedule();
    },
    /** Drives the train. Long trips go faster, so nobody waits more than a few seconds. */
    travel(place: number, stride: (place: number) => void, arrive: () => void) {
      if (reducedMotion) {
        trip.place = trip.target = place;
        arrive();
        schedule();
        return;
      }
      trip.target = place;
      trip.speed = Math.max(0.3, Math.abs(place - trip.place) / 5);
      onStride = stride;
      onArrive = arrive;
      schedule();
    },
    /** Shows a gate opening again for the learner who has just earned it. */
    openGate(level: number) {
      if (!reducedMotion) gates.replay(level);
      schedule();
    },
    /** Sparks and a small jump when a commit is merged. */
    celebrate() {
      if (reducedMotion) return;
      train.cheer();
      const { x, y, z } = train.spot;
      burst.fire(x, y + 4, z);
    },
    /** Plays a station's demonstration. With reduced motion it steps through four still views. */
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
      glow.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
