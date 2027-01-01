import type { ReactNode } from "react";
import { HarborBackdrop } from "./archive/HarborBackdrop";
import { cn } from "@/lib/utils";
import { sectionPatterns } from "@/lessons/roadmap";
import { SQL_CATEGORY } from "./useSqlJourney";

/** Flat colours of each zone, by day and by night, as CSS variables for the shapes below. */
const TONES = [
  "[--sky:#c4e3f5] [--haze:#eef8f8] [--far:#b9dcd2] [--mid:#94c8a8] [--near:#74b387] [--deep:#4f9068] [--build:#79aed6] [--trim:#f4faf8] [--lit:#ffcf66] dark:[--sky:#0a1a3a] dark:[--haze:#16385a] dark:[--far:#153b52] dark:[--mid:#1a4a50] dark:[--near:#1f5a50] dark:[--deep:#0e3238] dark:[--build:#2c5f92] dark:[--trim:#8fb9d6] dark:[--lit:#ffcf66]",
  "[--sky:#fbdcb4] [--haze:#fff4e2] [--far:#f1c79c] [--mid:#e2a878] [--near:#d18e5c] [--deep:#a8643f] [--build:#c0705a] [--trim:#fff5e8] [--lit:#ffcf66] dark:[--sky:#1d1230] dark:[--haze:#4d2b3b] dark:[--far:#4c2c3c] dark:[--mid:#5d3640] dark:[--near:#704343] dark:[--deep:#2f1a28] dark:[--build:#87504c] dark:[--trim:#e8b795] dark:[--lit:#ffcf66]",
  "[--sky:#d3dcf5] [--haze:#fdf0f2] [--far:#ecd0da] [--mid:#c5cf9f] [--near:#a3ba7c] [--deep:#74905a] [--build:#b58aa8] [--trim:#fff8f4] [--lit:#ffcf66] dark:[--sky:#17123a] dark:[--haze:#41305f] dark:[--far:#403160] dark:[--mid:#3a4259] dark:[--near:#435253] dark:[--deep:#222b38] dark:[--build:#6f5284] dark:[--trim:#d3b7d6] dark:[--lit:#ffcf66]",
  "[--sky:#bfd9f7] [--haze:#f2f8ff] [--far:#c5d5ea] [--mid:#a5bcd8] [--near:#dbe7f4] [--deep:#8aa3c2] [--build:#7f9bc6] [--trim:#ffffff] [--lit:#ffcf66] dark:[--sky:#08122e] dark:[--haze:#1d3a66] dark:[--far:#213f6c] dark:[--mid:#2c4d7d] dark:[--near:#355787] dark:[--deep:#122443] dark:[--build:#466ba1] dark:[--trim:#bcd3ef] dark:[--lit:#ffcf66]",
];

const fill = (name: string) => ({ fill: `var(--${name})` });

/** Storage silos on the coast. */
function Vault() {
  return (
    <>
      {[
        [150, 150, 74],
        [300, 196, 60],
        [905, 172, 68],
        [1050, 128, 80],
      ].map(([x, top, r]) => (
        <g key={x}>
          <path d={`M${x! - r!} 330V${top}a${r} 18 0 0 1 ${r! * 2} 0V330z`} style={fill("build")} />
          <path
            d={`M${x! - r!} ${top}L${x} ${top! - 34}L${x! + r!} ${top}z`}
            style={fill("trim")}
          />
          {[1, 2, 3].map((k) => (
            <path
              key={k}
              d={`M${x! - r!} ${top! + k * 40}h${r! * 2}v7h${-r! * 2}z`}
              style={fill("trim")}
              opacity=".7"
            />
          ))}
        </g>
      ))}
    </>
  );
}

/** Brick sheds, chimneys and signals. */
function Engine() {
  return (
    <>
      {[90, 850].map((x) => (
        <g key={x}>
          <path d={`M${x + 28} 330V120h30v210zM${x + 218} 330V160h26v170z`} style={fill("build")} />
          <path d={`M${x} 330V240l64-40v40l64-40v40l64-40v40l64-40v130z`} style={fill("build")} />
          {[0, 1, 2, 3].map((k) => (
            <rect
              key={k}
              x={x + 18 + k * 60}
              y="264"
              width="28"
              height="32"
              style={fill("lit")}
              opacity=".8"
            />
          ))}
        </g>
      ))}
      {[470, 730].map((x) => (
        <g key={x}>
          <path d={`M${x} 340V170h8v170z`} style={fill("deep")} />
          <path d={`M${x + 4} 178l54-26 6 13-54 26z`} style={fill("build")} />
          <circle cx={x + 4} cy="184" r="9" style={fill("lit")} />
        </g>
      ))}
    </>
  );
}

/** A small town with a clock tower. */
function Workshop() {
  return (
    <>
      {[
        [80, 230, 120],
        [220, 256, 96],
        [830, 246, 110],
        [1040, 226, 120],
      ].map(([x, y, w]) => (
        <g key={x}>
          <path d={`M${x} 340V${y}h${w}v110z`} style={fill("trim")} opacity=".85" />
          <path
            d={`M${x! - 12} ${y}l${w! / 2 + 12} -44l${w! / 2 + 12} 44z`}
            style={fill("build")}
          />
          <rect x={x! + w! / 2 - 12} y={y! + 24} width="24" height="28" style={fill("lit")} />
        </g>
      ))}
      <path d="M960 340V150h62v190z" style={fill("trim")} />
      <path d="M950 150l41-58 41 58z" style={fill("build")} />
      <circle cx="991" cy="184" r="22" style={fill("build")} />
      <circle cx="991" cy="184" r="17" style={fill("trim")} />
      <path d="M991 184V172M991 184h9" stroke="var(--deep)" strokeWidth="3" />
    </>
  );
}

/** Snowy peaks and a dome with an open window. */
function Observatory() {
  return (
    <>
      {[
        [60, 90, 210],
        [330, 150, 160],
        [900, 120, 190],
        [1130, 70, 220],
      ].map(([x, y, w]) => (
        <g key={x}>
          <path d={`M${x! - w!} 350L${x} ${y}L${x! + w!} 350z`} style={fill("mid")} />
          <path
            d={`M${x! - w! * 0.28} ${y! + (350 - y!) * 0.28}L${x} ${y}L${x! + w! * 0.28} ${y! + (350 - y!) * 0.28}l${-w! * 0.14} -10l${-w! * 0.14} 16l${-w! * 0.14} -14z`}
            style={fill("trim")}
          />
        </g>
      ))}
      <path d="M640 340v-60h140v60z" style={fill("trim")} />
      <path d="M646 280a64 64 0 0 1 128 0z" style={fill("build")} />
      <path d="M712 216a64 64 0 0 1 26 8l-10 56h-20z" style={fill("lit")} />
    </>
  );
}

const SCENES = [Vault, Engine, Workshop, Observatory];

/** The train of the roadmap: an engine with three wagons, like three rows of a table. */
function Train() {
  return (
    <g transform="translate(395 318)">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 62} 0)`}>
          <rect y="22" width="54" height="8" rx="2" style={fill("deep")} />
          <rect
            x="6"
            y={i % 2 ? 6 : 2}
            width="42"
            height={i % 2 ? 16 : 20}
            rx="3"
            style={fill("build")}
          />
          <circle cx="13" cy="34" r="6" style={fill("deep")} />
          <circle cx="41" cy="34" r="6" style={fill("deep")} />
        </g>
      ))}
      <g transform="translate(186 0)">
        <path d="M0 26V-14h34v14h44a10 10 0 0 1 10 10v16z" style={fill("build")} />
        <path d="M-5-20h44v7H-5zM64 0v-18h12V0z" style={fill("deep")} />
        <rect x="8" y="-8" width="18" height="14" rx="2" style={fill("lit")} />
        <rect y="24" width="90" height="7" rx="2" style={fill("deep")} />
        {[14, 42, 72].map((x) => (
          <circle key={x} cx={x} cy="32" r="9" style={fill("deep")} />
        ))}
      </g>
    </g>
  );
}

function Land({ children }: { children: ReactNode }) {
  return (
    <>
      <path d="M0 262Q170 176 360 238T720 212T1200 250V400H0z" style={fill("far")} />
      {children}
      <path d="M0 330Q240 292 560 326T1200 312V400H0z" style={fill("near")} />
      <path d="M0 356H1200V400H0z" style={fill("deep")} />
      <path d="M0 361H1200" stroke="var(--trim)" strokeWidth="4" opacity=".75" />
      <path
        d="M0 370H1200"
        stroke="var(--trim)"
        strokeWidth="8"
        strokeDasharray="9 21"
        opacity=".4"
      />
      <Train />
    </>
  );
}

const zoneOf = (topic: string) =>
  Math.max(
    0,
    SQL_CATEGORY.sections?.findIndex((section) =>
      sectionPatterns(section).some((module) => module.slug === topic),
    ) ?? 0,
  );

/**
 * Puts a module or lesson page in front of its zone. The scene is flat and still, and stays at
 * the bottom of the screen while the page scrolls over it.
 */
export function DatabaseBackdrop({ topic, children }: { topic: string; children: ReactNode }) {
  return <HarborBackdrop zone={zoneOf(topic)}>{children}</HarborBackdrop>;
}

export function RailwayBackdrop({ topic, children }: { topic: string; children: ReactNode }) {
  const zone = zoneOf(topic) % SCENES.length;
  const Scene = SCENES[zone]!;
  return (
    <div className={cn(TONES[zone], "relative isolate min-h-[calc(100svh-3rem)]")}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-12 flex h-[calc(100svh-3rem)] flex-col justify-end overflow-hidden bg-linear-to-b from-(--sky) to-(--haze) to-70%">
          <svg
            viewBox="0 0 1200 400"
            preserveAspectRatio="xMidYMax slice"
            className="block h-[46svh] w-full shrink-0"
          >
            <Land>
              <Scene />
            </Land>
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
