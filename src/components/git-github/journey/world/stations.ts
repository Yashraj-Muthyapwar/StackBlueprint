import { Mesh, MeshBasicMaterial, BoxGeometry, type Group } from "three";
import { Sculpt } from "@/components/journey/world/sculpt";
import { DECK_TOP } from "./line";
import {
  Pool,
  TONE,
  ZONES,
  blend,
  cube,
  solid,
  type Build,
  type Materials,
  type Zone,
} from "./kit";
import { depot, junction, loadingYard, turntable, twinStations } from "./stations-git";
import {
  dispatchBoard,
  gatehouse,
  repositoryHall,
  reviewBridge,
  signalWorks,
  workshop,
} from "./stations-github";

const BUILD: Record<string, Build> = {
  "introduction-to-git-and-github": depot,
  "essential-git-commands": loadingYard,
  "branching-merging-and-rebasing": junction,
  "remote-repositories": twinStations,
  "undoing-recovering-and-git-internals": turntable,
  "github-repositories-and-cli": repositoryHall,
  "collaboration-and-team-workflows": reviewBridge,
  "project-management-and-open-source": dispatchBoard,
  "github-actions-and-ci-cd": signalWorks,
  "github-security-and-administration": gatehouse,
  "modern-github-development-tools": workshop,
};

const WIDTH = 12.4;
const DEPTH = 8.4;
const LAMPS = 11;

/** The platform under a station. Its edge lamps show the state of the level. */
function buildPlatform(parent: Group, zone: Zone, m: Materials) {
  const s = new Sculpt();
  s.box(WIDTH, 0.7, DEPTH, TONE.stone, { at: [0, -0.35, 0] })
    .box(WIDTH + 0.3, 0.16, DEPTH + 0.3, TONE.cream, { at: [0, -0.06, 0] })
    .box(WIDTH, 0.04, 0.3, TONE.amber, { at: [0, 0.04, DEPTH / 2 - 0.35] })
    .box(WIDTH + 1.4, 0.3, DEPTH + 1, TONE.slate, { at: [0, -0.62, 0] })
    .box(3.2, 0.24, 0.6, TONE.stone, { at: [0, -0.5, DEPTH / 2 + 0.72] });
  // Paving joints and a tactile edge.
  for (let i = 1; i < 8; i++)
    s.box(0.035, 0.012, DEPTH - 0.9, "#dcc8a4", { at: [(i / 8 - 0.5) * WIDTH, 0.026, -0.3] });
  for (let i = 1; i < 5; i++)
    s.box(WIDTH, 0.012, 0.035, "#dcc8a4", { at: [0, 0.026, (i / 5 - 0.5) * DEPTH - 0.2] });
  for (let i = 0; i < 30; i++)
    s.box(0.16, 0.03, 0.16, "#d98f16", {
      at: [((i + 0.5) / 30 - 0.5) * WIDTH, 0.07, DEPTH / 2 - 0.35],
    });
  for (const x of [-WIDTH / 2 + 0.3, WIDTH / 2 - 0.3]) {
    s.tube(0.07, 0.1, 3.2, TONE.slateDark, { at: [x, 1.6, DEPTH / 2 - 0.9] }, 8)
      .box(0.9, 0.08, 0.08, TONE.slateDark, {
        at: [x - Math.sign(x) * 0.35, 3.15, DEPTH / 2 - 0.9],
      })
      .cone(0.3, 0.3, zone.main, { at: [x - Math.sign(x) * 0.7, 3.05, DEPTH / 2 - 0.9] }, 12);
  }
  solid(parent, s, m.matte);
  const bulbs = new Pool(parent, cube(), m.panes, 2);
  [-1, 1].forEach((k, i) =>
    bulbs.set(i, k * (WIDTH / 2 - 1), 2.86, DEPTH / 2 - 0.9, 0.22, TONE.white),
  );
  bulbs.commit();
  const lamps = new Pool(parent, cube(), m.glow, LAMPS);
  return {
    update(time: number, focus: boolean, power: number, color: string) {
      for (let i = 0; i < LAMPS; i++) {
        const run = Math.max(0, Math.sin(time * 2.4 - i * 0.55)) * (focus ? 0.6 : 0.2);
        lamps.set(
          i,
          ((i + 0.5) / LAMPS - 0.5) * WIDTH,
          -0.3,
          DEPTH / 2 + 0.06,
          [0.72, 0.16, 0.08],
          blend(TONE.slate, color, Math.min(1, power * (focus ? 1 : 0.7) + run)),
        );
      }
      lamps.commit();
    },
  };
}

export function buildStation(slug: string, region: number, holder: Group, m: Materials) {
  const zone = ZONES[region % ZONES.length]!;
  const platform = buildPlatform(holder, zone, m);
  const station = BUILD[slug]!(holder, zone, m);
  const hit = new Mesh(new BoxGeometry(WIDTH, 8, DEPTH), new MeshBasicMaterial({ visible: false }));
  hit.position.y = 3.3;
  holder.add(hit);
  return { ...station, platform, hit, top: DECK_TOP };
}
