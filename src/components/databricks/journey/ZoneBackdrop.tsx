import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DATABRICKS_MODULES } from "@/lessons/outline/databricks/curriculum";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";

/** Flat colours of each zone, by day and by night, as CSS variables for the shapes below. */
const ZONE = [
  "[--sky:#e9c4a2] [--haze:#fbeddd] [--far:#deb48f] [--mid:#bd835a] [--near:#8f5838] [--deep:#4a2c20] [--line:#f0b27c] dark:[--sky:#140b08] dark:[--haze:#4a2a1b] dark:[--far:#3c2217] dark:[--mid:#552f1e] dark:[--near:#38201a] dark:[--deep:#150c0a] dark:[--line:#a35a2c]",
  "[--sky:#c3d0dc] [--haze:#eff3f7] [--far:#bdcad6] [--mid:#93a5b6] [--near:#6c8093] [--deep:#43535f] [--line:#e2ebf3] dark:[--sky:#090f17] dark:[--haze:#2c3c4c] dark:[--far:#243240] dark:[--mid:#334556] dark:[--near:#223040] dark:[--deep:#0e151d] dark:[--line:#5c7a94]",
  "[--sky:#f3d08a] [--haze:#fff6e2] [--far:#f0cd85] [--mid:#dfae4b] [--near:#bd8727] [--deep:#7a5418] [--line:#fff0c4] dark:[--sky:#130c05] dark:[--haze:#57390f] dark:[--far:#46300f] dark:[--mid:#6b4a16] dark:[--near:#443011] dark:[--deep:#1a1207] dark:[--line:#c08a2c]",
];
const fill = (name: string) => ({ fill: `var(--${name})` });
const line = (name: string, width: number) => ({
  stroke: `var(--${name})`,
  strokeWidth: width,
  fill: "none",
});

/** Dark water, stilts and a few raw files. */
function RawLake() {
  return (
    <>
      <path
        d="M60 210V110h40V80h34v130zM250 210v-76h60v76zM880 210V96h46V60h30v150zM1060 210v-90h70v90z"
        style={fill("far")}
      />
      <path d="M0 216H1200V400H0z" style={fill("near")} />
      <path d="M0 300Q150 282 300 300T600 300T900 300T1200 300V400H0z" style={fill("deep")} />
      {[238, 262, 286, 330, 356].map((y, i) => (
        <path
          key={y}
          d={`M${40 + i * 70} ${y}h180M${460 + i * 40} ${y + 6}h120M${820 - i * 30} ${y}h220`}
          style={line("line", 2.5)}
          opacity={0.5 - i * 0.06}
        />
      ))}
      <path d="M160 300l20-130M330 300l-20-130M190 230h112M182 266h136" style={line("mid", 9)} />
      <path d="M166 122h158v50H166z" style={fill("mid")} />
      <path d="M166 122h158v10H166z" style={fill("line")} />
      {(
        [
          [470, 236, -8, "JSON"],
          [720, 262, 6, "CSV"],
          [1010, 244, -5, "Parquet"],
        ] as const
      ).map(([x, y, turn, name]) => (
        <g key={name} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M0 0h44l16 16v58H0z" style={fill("haze")} />
          <path d="M0 48h60v26H0z" style={fill("mid")} />
          <text x="30" y="66" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">
            {name}
          </text>
        </g>
      ))}
    </>
  );
}

/** Tanks, pipes, a filter and a conveyor. */
function RefineryFloor() {
  return (
    <>
      <path
        d="M80 400V150h50V96h34v54h56v250zM520 400V170h40v-60h26v60h60v230zM930 400V130h44V84h30v46h70v270z"
        style={fill("far")}
      />
      <path
        d="M0 250h260v-70h230v96h250v-110h210v76h250M0 286h130v60h420v-34h360v44h290"
        style={line("mid", 18)}
      />
      <path
        d="M0 250h260v-70h230v96h250v-110h210v76h250M0 286h130v60h420v-34h360v44h290"
        style={line("line", 4)}
        strokeDasharray="22 20"
        opacity=".7"
      />
      {[
        [300, 214, 80, 150],
        [780, 200, 96, 170],
        [1050, 226, 70, 140],
      ].map(([x, y, w, h]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={h} rx="30" style={fill("near")} />
          <rect
            x={x! + 10}
            y={y! + 34}
            width="9"
            height={h! - 66}
            rx="4"
            style={fill("line")}
            opacity=".6"
          />
        </g>
      ))}
      <path d="M560 216h110l-36 60v52h-38v-52z" style={fill("near")} />
      <path d="M0 372H1200V400H0z" style={fill("deep")} />
      <path d="M0 366H1200" style={line("mid", 9)} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={30 + i * 86} y="338" width="26" height="24" rx="3" style={fill("line")} />
      ))}
    </>
  );
}

/** Clean towers, thin rings and a crystal. */
function GoldSummit() {
  return (
    <>
      <path
        d="M600 40L340 400H860zM210 150L70 400H350zM990 130L850 400H1130z"
        style={fill("far")}
        opacity=".75"
      />
      <ellipse cx="600" cy="196" rx="250" ry="42" style={line("mid", 4)} />
      <ellipse cx="600" cy="196" rx="340" ry="62" style={line("line", 3)} />
      <path d="M150 400V210l34-46 34 46v190zM960 400V190l38-52 38 52v210z" style={fill("mid")} />
      <path d="M184 164l34 46v190h-34zM998 138l38 52v210h-38z" style={fill("near")} />
      <path d="M560 400l14-130h52l14 130z" style={fill("near")} />
      <path d="M600 90l58 84-58 96-58-96z" style={fill("mid")} />
      <path d="M600 90l58 84h-58z" style={fill("line")} />
      <path d="M542 174h58v96z" style={fill("near")} opacity=".5" />
      <path d="M0 372L300 344H900L1200 372V400H0z" style={fill("deep")} />
      <path d="M0 372L300 344H900L1200 372" style={line("line", 3)} />
    </>
  );
}

const SCENES = [RawLake, RefineryFloor, GoldSummit];

const zoneOf = (topic: string) =>
  Math.max(
    0,
    CATEGORY_BY_SLUG.databricks?.sections?.findIndex((section) =>
      sectionPatterns(section).some((module) => module.slug === topic),
    ) ?? 0,
  );

/**
 * Puts a module or lesson page in front of its zone. The scene is flat and still, and stays at
 * the bottom of the screen while the page scrolls over it.
 */
export function ZoneBackdrop({ topic, children }: { topic: string; children: ReactNode }) {
  const zone = zoneOf(topic) % SCENES.length;
  const Scene = SCENES[zone]!;
  return (
    <div className={cn(ZONE[zone], "relative isolate min-h-[calc(100svh-3rem)]")}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-12 flex h-[calc(100svh-3rem)] flex-col justify-end overflow-hidden bg-linear-to-b from-(--sky) to-(--haze) to-70%">
          <svg
            viewBox="0 0 1200 400"
            preserveAspectRatio="xMidYMax slice"
            className="block h-[46svh] w-full shrink-0"
          >
            <Scene />
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}

/** Number of a module on the map, starting at 1. */
export const levelNumber = (topic: string) =>
  DATABRICKS_MODULES.findIndex((module) => module.slug === topic) + 1;
