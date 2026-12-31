import * as T from "three";
import { warmUp } from "@/components/journey/world/warm-up";
import { group, Model, dispose, pi } from "./model";
import { dwell, follow, glide } from "@/components/journey/world/scroll";
import { harbor } from "./harbor";
import { gate, slots, storehouse } from "./storehouse";
import { step, landmark, terrace, approach } from "./city";
import { motions } from "./motions";
import { standBack, vista } from "./vista";
import { chapters, commitExample } from "./chapters";
import { cart, record, resultSlip, resultTable } from "./cart";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const p = clamp(x);
  return p * p * (3 - 2 * p);
};
const mix = T.MathUtils.lerp;

export type State = {
  progress: number;
  gates: boolean[];
  home: number;
  commit: boolean;
  arrival: number;
  delivered: boolean;
  failed: boolean;
  demo: number;
  /** How far the demonstration is, from 0 to 1, and where it should stop. */
  time: number;
  until: number;
  playing: boolean;
  scroll: number;
};
export function mount(
  canvas: HTMLCanvasElement,
  state: State,
  night: boolean,
  open: () => void,
  fail: () => void,
  moved: (time: number, playing: boolean) => void,
  /** A small or low-power device: smaller shadows and fewer pixels. */
  light: boolean,
  shown: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(43, 1, 0.1, 540);
  scene.fog = new T.FogExp2(night ? 0x364768 : 0xfff4de, night ? 0.032 : 0.024);
  scene.add(
    new T.HemisphereLight(
      night ? 0x94c8ff : 0xfff9eb,
      night ? 0x9a739a : 0xffe0c8,
      night ? 0.85 : 1.67,
    ),
  );
  const sun = new T.DirectionalLight(night ? 0xb5d7ff : 0xffefd2, night ? 1.02 : 2.13);
  sun.position.set(-8, 14, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 10,
    bottom: -10,
    near: 0.5,
    far: 42,
  });
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.00025;
  scene.add(sun, sun.target);
  const lights = group(scene);
  // The stars are a backdrop for the street view, so the flyover hides them.
  const sky = group(lights);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  if (night) {
    for (const [x, y, z] of [
      [2, 2, 1.43],
      [-2.6, 2, 1.72],
      [5.55, 2.25, 1.33],
    ]) {
      const lamp = new T.PointLight(0xff9b35, 8, 6);
      lamp.position.set(x, y, z);
      lights.add(lamp);
    }
    const stars = new T.BufferGeometry();
    const points = [];
    for (let i = 0; i < 600; i++)
      points.push(Math.sin(i * 12.83) * 56, 6 + ((i * 37) % 291) * 0.058, -39);
    stars.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    sky.add(
      new T.Points(stars, new T.PointsMaterial({ color: 0xfff2c9, size: 0.094, fog: false })),
    );
  }
  const m = new Model(night),
    town = group(scene);
  const { water, move: afloat } = harbor(m, town);
  approach(m, town);
  const places = Array.from({ length: 17 }, (_, i) => {
    const root = i ? group(scene) : town;
    root.position.copy(step).multiplyScalar(i);
    if (i) terrace(m, root, i);
    const building = i ? landmark(m, root, i) : storehouse(m, root);
    const archway = group(root);
    const setGate = i < 16 ? gate(m, archway) : undefined;
    return { root, building, setGate, archway };
  });
  const hero = cart(m, group(scene));
  const table = resultTable(m, group(scene));
  const slip = resultSlip(m, group(scene));
  const work = group(scene);
  const display = motions(m, work);
  const files = slots.map(([x, y], i) => {
    const card = record(m, town, i);
    return { card, end: new T.Vector3(x, y, 0.693) };
  });
  const threads = slots.slice(1).map(([, y]) => {
    const path = new T.CubicBezierCurve3(
      new T.Vector3(1.35, 1.66, 0.8),
      new T.Vector3(2, 1.66, 1.46),
      new T.Vector3(2.18, y, 1.46),
      new T.Vector3(2.84, y, 0.8),
    );
    const link = new T.Mesh(
      new T.TubeGeometry(path, 48, 0.037, 8, false),
      new T.MeshBasicMaterial({ color: 0xffda4a }),
    );
    town.add(link);
    return link;
  });
  m.flush();
  // Only the last stop flies over the town, so its land and route wait until the learner is near.
  function buildFlyover() {
    const all = group(scene);
    const fire = new T.MeshBasicMaterial({ color: 0xffd934, fog: false });
    const points = places.flatMap(({ root }) =>
      [
        new T.Vector3(0, 0.39, 3),
        new T.Vector3(5, 0.39, 2),
        new T.Vector3(6, 0.39, -1.53),
        new T.Vector3(12, 2.39, -1.53),
      ].map((v) => v.add(root.position)),
    );
    const road = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 544, 0.47, 6), fire);
    all.add(road);
    const beacons = places.map(({ root }) => {
      const star = new T.Mesh(new T.SphereGeometry(1.57, 10, 8), fire);
      star.position.copy(root.position).add(new T.Vector3(2, 7, 0));
      all.add(star);
      return star;
    });
    vista(m, all);
    m.flush();
    all.visible = false;
    renderer.compile(scene, camera);
    return { all, road, beacons };
  }
  let flyover: ReturnType<typeof buildFlyover> | undefined;
  // Everything the flyover has to show: each terrace from its paving to its roof.
  const sights = places.flatMap(({ root }) =>
    [new T.Vector3(-4, 0, 8), new T.Vector3(12, 0, 8), new T.Vector3(2, 10, -4)].map((v) =>
      v.add(root.position),
    ),
  );
  const path = new T.CatmullRomCurve3([
    new T.Vector3(4.2, 0.03, 2.63),
    new T.Vector3(5.94, 0.03, 0.52),
    new T.Vector3(6, 0.03, -1.46),
    new T.Vector3(9, 1.08, -1.55),
    new T.Vector3(12, 2.05, -1.55),
    new T.Vector3(15.3, 2.05, -1.45),
  ]);
  const moveCamera = follow();
  const moveCart = glide(5.2);
  const moveFocus = glide(9.5);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = false,
    ready = false,
    drawn = false,
    frame = 0,
    previous = 0,
    time = 0,
    zoom = 0,
    show = 0,
    filed = 0,
    lastDemo = 0;
  let travel = state.failed ? 0.85 : Math.max(0, state.progress * 0.71 - 0.12);
  /** Where the camera has got to, before it slows near a stop. */
  let flow = state.scroll;
  let view = dwell(flow),
    arrival = state.arrival >= 0 ? 0 : 1;
  const origin = new T.Vector3(),
    aim = new T.Vector3(),
    forward = new T.Vector3();
  const fog = scene.fog;
  const density = fog.density;
  let aspect = 1;
  let ratio = Math.min(light ? 1.25 : 1.5, window.devicePixelRatio);
  let frames = 0,
    spent = 0;
  /** Lowers resolution, then shadows, when a device cannot keep up. */
  function tuneQuality(seconds: number) {
    // The first frame after a pause says nothing, and a very long one is a hidden tab.
    if (!seconds || seconds > 0.25) {
      frames = spent = 0;
      return;
    }
    frames++;
    spent += seconds;
    if (frames < 70) return;
    const average = spent / frames;
    frames = spent = 0;
    if (average < 0.027) return;
    if (ratio > 1) {
      ratio = Math.max(1, ratio - 0.25);
      updateSize();
    } else if (sun.castShadow && average > 0.036) sun.castShadow = false;
  }
  const updateSize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    aspect = w / Math.max(h, 1);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    renderer.shadowMap.needsUpdate = true;
    wake();
  };
  function draw(now: number) {
    frame = 0;
    // Keep the demonstration on time even if a large view takes longer to draw.
    // visibility() resets previous so time spent in another tab never counts.
    const elapsed = previous ? (now - previous) / 1000 : 0;
    const dt = Math.min(0.05, elapsed);
    tuneQuality(elapsed);
    previous = now;
    const still = motion.matches;
    const prevView = view;

    if (arrival < 1) {
      arrival = still || state.arrival < 0 ? 1 : clamp(arrival + elapsed / 2.9);
      if (arrival === 1) state.arrival = -1;
    }
    const crossing = arrival < 1;
    flow = crossing
      ? state.arrival + ease((arrival - 0.24) / 0.76)
      : moveCamera(flow, state.scroll, dt, still);
    view = crossing ? flow : dwell(flow);
    const index = Math.round(state.scroll);
    const dest = state.progress * (state.failed ? 0.59 : 0.71);
    const prior = travel;
    if (!still) time += dt;
    travel = moveCart(travel, dest, dt, still);
    const restarted = state.demo !== lastDemo;
    if (restarted) {
      renderer.shadowMap.needsUpdate = true;
      lastDemo = state.demo;
    }
    if (lastDemo && state.playing) {
      const from = state.time;
      state.time = still
        ? state.until
        : Math.min(state.until, from + (restarted ? 0 : elapsed) / 7.4);
      state.playing = state.time < state.until;
      if (state.time !== from || !state.playing) moved(state.time, state.playing);
    }
    const priorShow = show;
    show = lastDemo ? state.time : 0;
    // When the last step is over, the result goes back to the cart.
    const over = !!lastDemo && show === 1 && (index !== 16 || state.delivered);
    const priorFiled = filed;
    filed = over ? (still ? 1 : clamp(filed + elapsed / 1.1)) : 0;
    const target = state.demo ? 1 : 0;
    const priorZoom = zoom;
    zoom = moveFocus(zoom, target, dt, still);
    const fly = index === 16 && lastDemo ? ease(show / 0.19) * (1 - ease((show - 0.54) / 0.22)) : 0;

    if (state.scroll > 14.5) flyover ??= buildFlyover();
    if (flyover) {
      flyover.all.visible = fly > 0.01;
      water.visible = sky.visible = !flyover.all.visible;
      flyover.road.geometry.setDrawRange(0, Math.floor(544 * clamp((show - 0.12) / 0.43)) * 36);
      flyover.beacons.forEach((v, i) => (v.visible = show > 0.12 + i * 0.025));
    }
    fog.density = density * (0.0011 / density) ** fly;
    origin.copy(step).multiplyScalar(view);
    lights.position.copy(origin);
    sun.target.position.copy(origin);
    sun.position.set(-8, 14, 7).add(origin);
    places.forEach(({ root, setGate, archway }, i) => {
      // Let the arch leave the close-up gradually instead of popping out.
      archway.position.x = 4 * ease((zoom - 0.28) / 0.72) * (1 - fly);
      root.visible = fly > 0 || Math.abs(i - view) < 1.55;
      if (root.visible)
        setGate?.(
          state.gates[i] ? (crossing && i === state.arrival ? ease(arrival / 0.23) : 1) : 0,
        );
    });
    work.position.copy(step).multiplyScalar(index);

    const phone = aspect < 1.12;
    // Frame the facade and the cart together even on narrow screens.
    const spread = phone ? Math.max(1, 0.87 / aspect) : Math.max(1, 1.56 / aspect);
    const focus = zoom;
    const pan = phone ? 3.53 * travel : 0;
    const cx = mix(phone ? 0.8 + pan : -0.29, phone ? 1.85 : 0.89, focus);
    const cy = mix(phone ? 4.06 : 2.26, phone ? 0.55 : 1.93, focus);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(0.393 * spread));
    camera.position.set(
      cx - 1.06 * (1 - focus),
      mix(4.33, 2.48, focus),
      mix(phone ? 12.6 : 13.47, phone ? 9.6 : 8.86, focus),
    );
    camera.position.add(origin);
    aim.set(cx, cy, 0).add(origin);
    if (crossing && phone) {
      const offset = 4.1 * (1 - ease((arrival - 0.46) / 0.46));
      camera.position.x += offset;
      aim.x += offset;
    }
    if (fly) {
      // Look up the route from the harbor. A tall screen looks more along it than across it, and
      // both keep the town clear of the SQL panel.
      const yaw = phone ? 0.95 : 0.48,
        pitch = phone ? 0.5 : 0.43;
      forward.set(
        Math.sin(yaw) * Math.cos(pitch),
        -Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
      );
      const stand = standBack(
        sights,
        forward,
        0.393 * spread,
        aspect,
        phone ? [-0.7, 0.9, -0.12, 0.72] : [-0.85, 0.92, -0.78, 0.7],
      );
      camera.position.lerp(stand, fly);
      aim.lerp(stand.addScaledVector(forward, 200), fly);
    }
    camera.near = fly ? 0.5 : 0.1;
    camera.far = fly ? 12000 : 540;
    camera.lookAt(aim);
    camera.updateProjectionMatrix();
    const x = mix(phone ? 0.53 : -0.73, phone ? 5.26 : 5.18, travel);
    const z = mix(3.05, 2.27, travel * travel);
    const pulled = ease((focus - 0.48) / 0.52);
    // Park below the first row, clear of both the labels and the SQL panel.
    hero.body.position.set(
      mix(x, phone ? 0.36 : -1.08, pulled),
      0.03,
      mix(z, phone ? 2.52 : 2.7, focus),
    );
    hero.body.position.add(origin);
    // The plaza is level. Only the connecting ramp gains height.
    const fraction = view - Math.floor(view);
    const localX = fraction * step.x + x;
    const slope = clamp((localX - 6) / 6);
    const rise = mix(slope, ease(slope), 0.32);
    hero.body.position.y += step.y * (rise - fraction) * (1 - focus);
    // Travel on the near side of each closed gate when browsing.
    const ramp = ease((localX - 4.75) / 4.3) * (1 - ease((localX - 11.1) / 4.1)) * (1 - focus);
    hero.body.position.z = mix(hero.body.position.z, Math.floor(view) * step.z - 1.53, ramp);
    if (crossing) {
      // Remain at the gate until both doors swing clear.
      const p = ease((arrival - 0.15) / 0.85);
      // Blend into the actual landing point, including mobile framing and
      // any lessons already finished at the next stop.
      const landing = path.getPointAt(p, aim).add(places[state.arrival]!.root.position);
      hero.body.position.lerp(landing, 1 - ease((p - 0.8) / 0.2));
    }
    hero.body.rotation.y = -0.3 + travel * 0.64;
    hero.body.scale.setScalar(
      (phone ? 1.08 : 1.12) -
        (phone ? 0.56 : 0.48) * focus -
        (crossing ? 0.32 * Math.sin(pi * arrival) : 0),
    );
    const complete = state.home === 16;
    const delivery = index === 16 && state.demo && state.delivered ? ease((show - 0.76) / 0.21) : 0;
    hero.setProgress(state.progress, state.home);
    table.visible = !!delivery || complete;
    hero.body.updateMatrix();
    table.position.set(0, 1.52, 0.22).applyMatrix4(hero.body.matrix);
    table.position.lerp(aim.set(2, 1.86, 1.38).add(origin), delivery);
    table.position.y += Math.sin(delivery * pi) * 1.22;
    table.scale.setScalar(mix(hero.body.scale.x * 0.82, 1.22, delivery));
    slip.g.visible = filed > 0;
    if (filed) {
      const p = ease(filed);
      slip.write((index === 11 && state.commit ? commitExample : chapters[index]!).rows);
      slip.g.position.set(0, 1.66, 0.5).applyMatrix4(hero.body.matrix);
      slip.g.position.lerp(aim.set(2, 1.6, 2.1).add(origin), 1 - p);
      slip.g.position.y += Math.sin(p * pi) * 0.9;
      slip.g.rotation.y = hero.body.rotation.y * p;
      slip.g.scale.setScalar(hero.body.scale.x * (0.4 + 0.6 * ease(filed / 0.35)));
    }
    const taken = display(index, show, state.commit, (i, to) => {
      if (hero.pile[i]) hero.pile[i].getWorldPosition(to);
      else hero.body.localToWorld(to.set(0, 1.4, 0.2));
    });
    hero.pile.forEach((item, i) => {
      if (taken.has(i)) item.visible = false;
    });
    for (const w of hero.wheels) w.rotation.z = -travel * 16 - view * 38;
    afloat(time);
    if (
      prior !== travel ||
      crossing ||
      prevView !== view ||
      priorZoom !== zoom ||
      priorShow !== show ||
      priorFiled !== filed ||
      renderer.info.render.frame < 2
    )
      renderer.shadowMap.needsUpdate = true;
    files.forEach(({ card, end }, i) => {
      const p = index === 0 ? ease((show - 0.08 - i * 0.151) / 0.24) : 0;
      const source = hero.pile[i]!;
      if (p > 0) source.visible = false;
      card.visible = p > 0;
      if (!card.visible) return;
      source.getWorldPosition(card.position);
      card.position.lerp(end, p);
      card.position.y += Math.sin(pi * p) * 1.2;
      card.scale.setScalar(0.92 + Math.sin(pi * p) * 0.49);
      card.rotation.z = (1 - p) * source.rotation.z;
    });
    threads.forEach((line, i) => {
      const p = index === 0 ? ease((show - 0.65 - i * 0.13) / 0.16) : 0;
      line.visible = p > 0;
      line.geometry.setDrawRange(0, Math.floor(48 * p) * 48);
    });
    if (fly > 0.06) renderer.shadowMap.needsUpdate = false;
    renderer.render(scene, camera);
    if (!drawn) {
      drawn = true;
      shown();
    }
    if (
      !still &&
      (flow !== state.scroll ||
        travel !== dest ||
        zoom !== target ||
        crossing ||
        view < 1.55 ||
        (over && filed < 1) ||
        (!!state.demo && state.playing))
    ) {
      wake();
    } else {
      // The first frame after a pause must not integrate the idle time.
      previous = 0;
    }
  }
  function wake() {
    if (active && ready && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry!.isIntersecting;
    visibility();
  });
  const resize = new ResizeObserver(updateSize);
  function visibility() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    wake();
  }
  function click(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((event.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((event.clientY - rect.top) * 2) / rect.height,
      ),
      camera,
    );
    if (
      ray.intersectObject(places[Math.round(view)]!.building).length ||
      ray.intersectObject(hero.body).length
    )
      open();
  }
  observer.observe(canvas);
  resize.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", wake);
  canvas.addEventListener("click", click);
  canvas.addEventListener("webglcontextlost", fail);
  updateSize();
  const cancel = warmUp(renderer, scene, camera, () => {
    ready = true;
    wake();
  });
  return {
    wake,
    dispose() {
      cancel();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", wake);
      canvas.removeEventListener("click", click);
      canvas.removeEventListener("webglcontextlost", fail);
      dispose(scene);
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
