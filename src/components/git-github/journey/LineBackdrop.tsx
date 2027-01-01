import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { Glows, SCENES, Sky, Track } from "./scenes";

/** Flat colours of each phase, by day and by night, as CSS variables for the scenes. */
const ZONE = [
  "[--cream:#fff3dc] [--iron:#2c3547] [--steel:#a9b5c2] [--brass:#f2b340] [--red:#ea5638] [--brick:#b0543a] [--violet:#7f66d6] [--green:#35b873] [--gravel:#cdbfa6] [--dim:#7d93ab] [--sky:#a6d2ee] [--haze:#fff0d6] [--far:#c3cf9c] [--hill:#b4bd6c] [--mid:#a3ad55] [--near:#94a24c] [--deep:#6b4a33] [--wall:#f8ead0] [--roof:#c44a30] [--leaf:#e07a2c] [--leaf2:#cb4630] [--leaf3:#e9a93d] [--pine:#37775a] [--bush:#6f8d45] [--fence:#a9764a] [--pane:#8fb8d4] [--line:#f05033] [--accent:#3d8f84] dark:[--cream:#8d8aa0] dark:[--iron:#0d1322] dark:[--steel:#5d6a80] dark:[--brass:#b98532] dark:[--red:#a8402f] dark:[--brick:#6b3830] dark:[--violet:#4d4194] dark:[--green:#2b8f5e] dark:[--gravel:#3d4152] dark:[--dim:#2c3550] dark:[--sky:#0a1433] dark:[--haze:#33466f] dark:[--far:#22335a] dark:[--hill:#26384f] dark:[--mid:#283d44] dark:[--near:#24363a] dark:[--deep:#171c28] dark:[--wall:#5c5c70] dark:[--roof:#6a3434] dark:[--leaf:#8d4c31] dark:[--leaf2:#77322d] dark:[--leaf3:#8f6a34] dark:[--pine:#1f4640] dark:[--bush:#2c4a3c] dark:[--fence:#4f4040] dark:[--pane:#ffd27a] dark:[--line:#d1492f] dark:[--accent:#2c6a66]",
  "[--cream:#fff3dc] [--iron:#2c3547] [--steel:#a9b5c2] [--brass:#f2b340] [--red:#ea5638] [--brick:#b0543a] [--violet:#7f66d6] [--green:#35b873] [--gravel:#cdbfa6] [--dim:#7d93ab] [--sky:#9ccbee] [--haze:#eef6fa] [--far:#b6cad6] [--hill:#9dbb97] [--mid:#8fb07c] [--near:#83a672] [--deep:#4f4a42] [--wall:#e6ebee] [--roof:#2f7f79] [--leaf:#3a7a5a] [--leaf2:#2f6b52] [--leaf3:#dca84a] [--pine:#35735a] [--bush:#4d8260] [--fence:#93a0ac] [--pane:#9cc4dc] [--line:#19b7a0] [--accent:#23b3a0] dark:[--cream:#8d8aa0] dark:[--iron:#0d1322] dark:[--steel:#5d6a80] dark:[--brass:#b98532] dark:[--red:#a8402f] dark:[--brick:#6b3830] dark:[--violet:#4d4194] dark:[--green:#2b8f5e] dark:[--gravel:#3d4152] dark:[--dim:#2c3550] dark:[--sky:#071428] dark:[--haze:#284c66] dark:[--far:#1c384e] dark:[--hill:#1e3d47] dark:[--mid:#20403f] dark:[--near:#1d3a38] dark:[--deep:#10191f] dark:[--wall:#465a68] dark:[--roof:#1f4e50] dark:[--leaf:#23493f] dark:[--leaf2:#1b3c35] dark:[--leaf3:#7a6334] dark:[--pine:#1b4038] dark:[--bush:#265043] dark:[--fence:#3c4b58] dark:[--pane:#ffd27a] dark:[--line:#19917f] dark:[--accent:#1f8a7d]",
  "[--cream:#fff3dc] [--iron:#2c3547] [--steel:#a9b5c2] [--brass:#f2b340] [--red:#ea5638] [--brick:#b0543a] [--violet:#7f66d6] [--green:#35b873] [--gravel:#cdbfa6] [--dim:#7d93ab] [--sky:#a8bdee] [--haze:#ffe8c8] [--far:#cbc6d6] [--hill:#b9c0d2] [--mid:#a9b8d0] [--near:#86b068] [--deep:#594a44] [--wall:#eee6da] [--roof:#5f6e8c] [--brick2:#e2bda4] [--park:#93ba70] [--leaf:#5f9f58] [--leaf2:#7cb163] [--leaf3:#e3a550] [--pine:#39785a] [--bush:#5a9a56] [--fence:#f4ead8] [--pane:#6f95bb] [--line:#3b8fe8] [--accent:#26a893] dark:[--cream:#8d8aa0] dark:[--iron:#0d1322] dark:[--steel:#5d6a80] dark:[--brass:#b98532] dark:[--red:#a8402f] dark:[--brick:#6b3830] dark:[--violet:#4d4194] dark:[--green:#2b8f5e] dark:[--gravel:#3d4152] dark:[--dim:#2c3550] dark:[--sky:#100f30] dark:[--haze:#544074] dark:[--far:#31295a] dark:[--hill:#2d2a56] dark:[--mid:#35376a] dark:[--near:#22403f] dark:[--deep:#14152a] dark:[--wall:#4a4670] dark:[--roof:#25254a] dark:[--brick2:#54405e] dark:[--park:#25453f] dark:[--leaf:#2b5146] dark:[--leaf2:#35604c] dark:[--leaf3:#77583a] dark:[--pine:#1f4640] dark:[--bush:#28513f] dark:[--fence:#5a5674] dark:[--pane:#ffd27a] dark:[--line:#2d68b4] dark:[--accent:#1f7d72]",
  "[--cream:#fff3dc] [--iron:#2c3547] [--steel:#a9b5c2] [--brass:#f2b340] [--red:#ea5638] [--brick:#b0543a] [--violet:#7f66d6] [--green:#35b873] [--gravel:#cdbfa6] [--dim:#7d93ab] [--sky:#9ca6e4] [--haze:#fbdde2] [--far:#c9bbdd] [--hill:#aea6d0] [--mid:#9c97c6] [--near:#8b88bb] [--deep:#453f66] [--wall:#eceaf5] [--roof:#5c6396] [--leaf:#4d6896] [--leaf2:#6a5aa2] [--leaf3:#8a78c4] [--pine:#3f6184] [--bush:#62589a] [--fence:#7c70b6] [--pane:#a9c6e4] [--line:#8c6cf0] [--accent:#3fb0b8] dark:[--cream:#8d8aa0] dark:[--iron:#0d1322] dark:[--steel:#5d6a80] dark:[--brass:#b98532] dark:[--red:#a8402f] dark:[--brick:#6b3830] dark:[--violet:#4d4194] dark:[--green:#2b8f5e] dark:[--gravel:#3d4152] dark:[--dim:#2c3550] dark:[--sky:#0a0a26] dark:[--haze:#3b427a] dark:[--far:#27295a] dark:[--hill:#25265a] dark:[--mid:#25275a] dark:[--near:#20224e] dark:[--deep:#0f1029] dark:[--wall:#4a4c86] dark:[--roof:#2c2e60] dark:[--leaf:#253668] dark:[--leaf2:#372c68] dark:[--leaf3:#45397c] dark:[--pine:#22335e] dark:[--bush:#302b64] dark:[--fence:#3a3670] dark:[--pane:#ffd27a] dark:[--line:#6a50c4] dark:[--accent:#2d7d8a]",
];

const zoneOf = (topic: string) =>
  Math.max(
    0,
    CATEGORY_BY_SLUG["git-github"]?.sections?.findIndex((section) =>
      sectionPatterns(section).some((module) => module.slug === topic),
    ) ?? 0,
  );

/**
 * Puts a module or lesson page in front of its part of the line. The scene is flat and still, and
 * stays at the bottom of the screen while the page scrolls over it.
 */
export function LineBackdrop({ topic, children }: { topic: string; children: ReactNode }) {
  const zone = zoneOf(topic) % SCENES.length;
  const Scene = SCENES[zone]!;
  return (
    <div className={cn(ZONE[zone], "relative isolate min-h-[calc(100svh-3rem)]")}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-12 flex h-[calc(100svh-3rem)] flex-col justify-end overflow-hidden bg-linear-to-b from-(--sky) to-(--haze) to-70%">
          <Sky />
          <svg
            viewBox="0 0 1200 400"
            preserveAspectRatio="xMidYMax slice"
            className="relative block h-[46svh] w-full shrink-0"
          >
            <Glows />
            <Scene />
            <Track />
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
