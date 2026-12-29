import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { BiomeId } from "../types";

/**
 * Flat artwork for the pages inside a level. It uses the colours of the 3D map, by day and by
 * night, as CSS variables, so every shape below follows the region and the site theme.
 */
const BIOME: Record<BiomeId, string> = {
  meadow:
    "[--sky:#c3e6fa] [--haze:#eef9f6] [--far:#a9d3dd] [--mid:#94cf8a] [--ground:#7fc265] [--shade:#68ae55] [--trail:#ecd8a8] [--leaf:#3f9d58] [--leaf-2:#5cb96c] [--trunk:#8a5a34] [--rock:#b3a996] [--bloom:#f28aa5] dark:[--sky:#0c1733] dark:[--haze:#284872] dark:[--far:#24466a] dark:[--mid:#1f5250] dark:[--ground:#1d4a3c] dark:[--shade:#173d33] dark:[--trail:#6f6a58] dark:[--leaf:#1f6b4b] dark:[--leaf-2:#2b8259] dark:[--trunk:#4a3626] dark:[--rock:#4e5b6b] dark:[--bloom:#b0628a]",
  forest:
    "[--sky:#c2e4ec] [--haze:#ebf6ee] [--far:#9ccbbf] [--mid:#6bb07e] [--ground:#5da368] [--shade:#4a9059] [--trail:#dcc497] [--leaf:#23704a] [--leaf-2:#35895a] [--trunk:#7a4f2f] [--rock:#929a94] [--bloom:#e0574f] dark:[--sky:#091529] dark:[--haze:#1f4a5a] dark:[--far:#1c4350] dark:[--mid:#194a40] dark:[--ground:#184034] dark:[--shade:#12342b] dark:[--trail:#635d4b] dark:[--leaf:#175540] dark:[--leaf-2:#20694c] dark:[--trunk:#453222] dark:[--rock:#46545c] dark:[--bloom:#a8453f]",
  canyon:
    "[--sky:#c9e2f4] [--haze:#fdeedb] [--far:#eebf95] [--mid:#dd9058] [--ground:#e2ab66] [--shade:#cf9250] [--trail:#f8e1b2] [--leaf:#5d9656] [--leaf-2:#78ad67] [--trunk:#8a5a34] [--rock:#c06a48] [--bloom:#e8536b] dark:[--sky:#160f30] dark:[--haze:#573a64] dark:[--far:#4e3560] dark:[--mid:#5c3848] dark:[--ground:#573a35] dark:[--shade:#48302d] dark:[--trail:#8a7258] dark:[--leaf:#33604a] dark:[--leaf-2:#41755a] dark:[--trunk:#4a3626] dark:[--rock:#77443d] dark:[--bloom:#a8455c]",
  summit:
    "[--sky:#c5dcf6] [--haze:#f0f6fd] [--far:#a9c2e0] [--mid:#c6d8ec] [--ground:#dde9f6] [--shade:#c4d5e8] [--trail:#b3c1d3] [--leaf:#3a7a6d] [--leaf-2:#569585] [--trunk:#6d5442] [--rock:#8b9ab0] [--bloom:#7fa9e8] dark:[--sky:#08102c] dark:[--haze:#2c4d7c] dark:[--far:#2b466f] dark:[--mid:#2e4a70] dark:[--ground:#2c4464] dark:[--shade:#243956] dark:[--trail:#61738e] dark:[--leaf:#1f5552] dark:[--leaf-2:#2c6a64] dark:[--trunk:#3e3229] dark:[--rock:#4d5f7c] dark:[--bloom:#5578b0]",
};

const fill = (name: string) => ({ fill: `var(--${name})` });

function RoundTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0 L-2 -20 H2 L3 0Z" style={fill("trunk")} />
      <path d="M0 -58 L17 -48 L22 -30 L12 -14 H-12 L-22 -30 L-17 -48Z" style={fill("leaf")} />
      <path d="M0 -58 L-17 -48 L-22 -30 L-6 -36Z" style={fill("leaf-2")} />
    </g>
  );
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0 V-12 H3 V0Z" style={fill("trunk")} />
      <path
        d="M0 -44 L20 -10 H-20Z M0 -60 L16 -30 H-16Z M0 -74 L11 -50 H-11Z"
        style={fill("leaf")}
      />
      <path d="M0 -44 V-10 H-20Z M0 -60 V-30 H-16Z M0 -74 V-50 H-11Z" style={fill("leaf-2")} />
    </g>
  );
}

function Cactus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 0 V-46 M0 -16 H-14 V-32 M0 -22 H13 V-36" strokeWidth="9" stroke="var(--leaf)" />
      <path d="M-2 -4 V-45" strokeWidth="2.5" stroke="var(--leaf-2)" />
    </g>
  );
}

function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-20 0 L-15 -15 L-2 -23 L13 -17 L21 0Z" style={fill("rock")} />
      <path d="M-20 0 L-15 -15 L-2 -23 L-5 0Z" fill="#fff" opacity=".18" />
    </g>
  );
}

function Flower({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-14" stroke="var(--leaf)" strokeWidth="2.5" />
      <path d="M0 -26 L6 -20 L0 -14 L-6 -20Z M-8 -20 L0 -25 L8 -20 L0 -15Z" style={fill("bloom")} />
      <circle cy="-20" r="2.6" fill="#ffd35c" />
    </g>
  );
}

const TREE = { meadow: RoundTree, forest: Pine, canyon: Cactus, summit: Pine };

const HORIZON: Record<BiomeId, { far: string; mid: string }> = {
  meadow: {
    far: "M0 160 V92 L90 62 L170 88 L270 44 L380 90 L500 58 L610 92 L740 40 L860 86 L980 54 L1090 84 L1200 60 V160Z",
    mid: "M0 160 V112 Q150 80 320 108 T640 104 T940 108 T1200 98 V160Z",
  },
  forest: {
    far: "M0 160 V80 L110 48 L230 84 L340 40 L470 82 L590 50 L700 86 L820 36 L950 80 L1070 46 L1200 78 V160Z",
    mid: "M0 160 V104 Q120 84 260 102 T560 98 T860 102 T1200 92 V160Z",
  },
  canyon: {
    far: "M0 160 V78 H70 L84 46 H190 L204 74 H330 L346 36 H470 L488 80 H640 L656 50 H770 L786 28 H880 L898 76 H1040 L1056 48 H1150 L1166 78 H1200 V160Z",
    mid: "M0 160 V110 L90 104 L110 86 H220 L244 108 L470 112 L500 92 H600 L626 110 L850 106 L872 88 H980 L1004 108 L1200 104 V160Z",
  },
  summit: {
    far: "M0 160 V84 L100 30 L190 82 L300 14 L420 86 L520 36 L620 84 L750 10 L880 82 L990 28 L1100 80 L1200 40 V160Z",
    mid: "M0 160 V108 L140 82 L280 108 L430 86 L600 110 L760 84 L920 108 L1070 86 L1200 104 V160Z",
  },
};

/** Hills and trees that end in the region's ground colour. */
function Landscape({ biome, className }: { biome: BiomeId; className?: string }) {
  const Tree = TREE[biome];
  const { far, mid } = HORIZON[biome];
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 160"
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none block w-full", className)}
    >
      <path d={far} style={fill("far")} />
      {biome === "summit" && (
        <path
          d="M300 14 L334 34 L312 40 L298 32 L282 40 L270 33Z M750 10 L784 30 L762 37 L748 28 L730 38 L720 29Z M100 30 L124 44 L104 48 L78 42Z M990 28 L1016 44 L994 49 L966 42Z"
          fill="#fff"
          opacity=".85"
        />
      )}
      {/* The citadel, always in the distance. */}
      <path
        d="M806 84 V58 L812 48 L818 58 V66 H826 V46 L834 32 L842 46 V66 H850 V58 L856 48 L862 58 V84Z"
        style={fill("haze")}
        opacity=".9"
      />
      <path d={mid} style={fill("mid")} />
      {[60, 116, 214, 350, 420, 566, 655, 742, 905, 960, 1078, 1150].map((x, i) => (
        <Tree key={x} x={x} y={128 + (i % 3) * 4} s={0.62 + ((i * 7) % 5) * 0.09} />
      ))}
      <path
        d="M0 160 V130 Q160 112 330 126 T660 124 T960 128 T1200 120 V161Z"
        style={fill("ground")}
      />
    </svg>
  );
}

const CLOUD =
  "M20 44 L8 36 L14 24 L30 22 L40 8 L62 4 L78 16 L98 14 L112 26 L132 28 L138 38 L126 44Z";

/** Plants in the near corners, where the page content leaves room for them. */
function Corner({ biome, className }: { biome: BiomeId; className?: string }) {
  const Tree = TREE[biome];
  return (
    <svg
      aria-hidden
      viewBox="0 0 260 260"
      className={cn("absolute bottom-0 hidden w-60 md:block xl:w-72", className)}
    >
      <path d="M0 260 V196 Q90 176 170 214 T260 260Z" style={fill("shade")} />
      <Tree x={52} y={214} s={2.5} />
      <Tree x={116} y={222} s={1.5} />
      <Rock x={164} y={236} s={1.1} />
      <Flower x={20} y={240} s={1.5} />
      <Flower x={86} y={246} s={1.3} />
      <Flower x={136} y={250} s={1.1} />
    </svg>
  );
}

/**
 * Puts a page in front of its region: sky at the top, hills, trees and ground at the bottom. The
 * scene stays still while the page scrolls over it.
 */
export function RegionBackdrop({ biome, children }: { biome: BiomeId; children: ReactNode }) {
  return (
    <div className={cn(BIOME[biome], "relative isolate min-h-[calc(100svh-3rem)]")}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-12 flex h-[calc(100svh-3rem)] flex-col justify-end overflow-hidden bg-linear-to-b from-(--sky) to-(--haze) to-75%">
          <svg
            viewBox="0 0 146 48"
            className="absolute hidden right-[7%] top-[9%] w-36 dark:opacity-10 lg:block"
          >
            <path d={CLOUD} fill="#fff" opacity=".85" />
          </svg>
          <svg
            viewBox="0 0 146 48"
            className="absolute hidden right-[27%] top-[4%] w-20 dark:opacity-10 lg:block"
          >
            <path d={CLOUD} fill="#fff" opacity=".7" />
          </svg>
          <svg
            viewBox="0 0 146 48"
            className="absolute hidden left-[2%] top-[34%] w-28 dark:opacity-10 lg:block"
          >
            <path d={CLOUD} fill="#fff" opacity=".7" />
          </svg>
          <svg
            viewBox="0 0 1200 300"
            preserveAspectRatio="xMidYMin slice"
            className="absolute inset-x-0 top-0 hidden h-1/2 w-full dark:block"
          >
            {STARS.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".55" />
            ))}
          </svg>
          <Landscape biome={biome} className="-mb-px h-[26svh] shrink-0" />
          <div className="h-[20svh] shrink-0 bg-(--ground)" />
          <Corner biome={biome} className="left-0" />
          <Corner biome={biome} className="right-0 -scale-x-100" />
        </div>
      </div>
      {children}
    </div>
  );
}

const STARS = Array.from({ length: 46 }, (_, i) => [
  (i * 263) % 1200,
  (i * 97) % 290,
  1 + (i % 3) * 0.45,
]);
