/** The four flat scenes behind the module and lesson pages. They show the same places as the 3D view. */
import type { ReactNode } from "react";

const fill = (name: string) => ({ fill: `var(--${name})` });
const stroke = (name: string, width: number) => ({
  stroke: `var(--${name})`,
  strokeWidth: width,
  fill: "none",
});
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Shade and light that work on any colour, by day and by night. */
const Shade = ({ d, o = 0.14 }: { d: string; o?: number }) => (
  <path d={d} fill="#0b1230" opacity={o} />
);
const Light = ({ d, o = 0.22 }: { d: string; o?: number }) => (
  <path d={d} fill="#fff" opacity={o} className="dark:opacity-[.07]" />
);
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const ball = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;

type Plant = { x: number; y: number; r: number; tone?: string };

/** A round tree with a crown of several masses, lit from the upper right. */
function Tree({ x, y, r, tone = "leaf" }: Plant) {
  const top = y - r * 2.1;
  return (
    <>
      <ellipse cx={x + r * 0.3} cy={y} rx={r * 1.1} ry={r * 0.18} fill="#0b1230" opacity=".16" />
      <path
        d={`M${x - r * 0.13} ${y}l${r * 0.05} ${-r * 1.5}h${r * 0.16}l${r * 0.05} ${r * 1.5}zM${x} ${y - r * 0.9}l${r * 0.5} ${-r * 0.5}`}
        style={{ ...fill("deep"), stroke: "var(--deep)", strokeWidth: r * 0.1 }}
      />
      <path
        d={
          ball(x, top, r * 0.82) +
          ball(x - r * 0.62, top + r * 0.42, r * 0.56) +
          ball(x + r * 0.62, top + r * 0.38, r * 0.6) +
          ball(x + r * 0.05, top + r * 0.55, r * 0.62)
        }
        style={fill(tone)}
      />
      <Shade d={ball(x - r * 0.62, top + r * 0.5, r * 0.46) + ball(x, top + r * 0.68, r * 0.48)} />
      <Light d={ball(x + r * 0.22, top - r * 0.28, r * 0.42)} />
    </>
  );
}

/** A pine with four tiers. Its left half is in the shade. */
function Pine({ x, y, r, tone = "pine" }: Plant) {
  const h = r * 3.6;
  const tier = (i: number) => {
    const [top, wide] = [y - h + i * h * 0.19, r * (0.46 + i * 0.2)];
    return [top, top + h * 0.34, wide] as const;
  };
  return (
    <>
      <ellipse cx={x + r * 0.3} cy={y} rx={r} ry={r * 0.16} fill="#0b1230" opacity=".16" />
      <path d={box(x - r * 0.12, y - h * 0.14, r * 0.24, h * 0.14)} style={fill("deep")} />
      {[3, 2, 1, 0].map((i) => {
        const [top, foot, wide] = tier(i);
        return (
          <g key={i}>
            <path d={`M${x} ${top}L${x + wide} ${foot}H${x - wide}z`} style={fill(tone)} />
            <Shade d={`M${x} ${top}V${foot}H${x - wide}z`} />
            <Shade
              d={`M${x - wide} ${foot}H${x + wide}l${-wide * 0.2} ${-h * 0.04}H${x - wide * 0.8}z`}
            />
          </g>
        );
      })}
    </>
  );
}

const Bush = ({ x, y, r, tone = "bush" }: Plant) => (
  <>
    <path
      d={
        ball(x, y - r * 0.5, r * 0.7) +
        ball(x - r * 0.8, y - r * 0.3, r * 0.48) +
        ball(x + r * 0.8, y - r * 0.32, r * 0.5)
      }
      style={fill(tone)}
    />
    <Shade d={ball(x - r * 0.3, y - r * 0.18, r * 0.42)} />
    <Light d={ball(x + r * 0.2, y - r * 0.75, r * 0.3)} />
  </>
);

/** Rows of windows. Some rooms are dark, as in the 3D city. */
function Windows({
  x,
  y,
  columns,
  rows,
  step,
  size,
  seed,
}: {
  x: number;
  y: number;
  columns: number;
  rows: number;
  step: [number, number];
  size: [number, number];
  seed: number;
}) {
  const parts = ["", ""];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++)
      parts[(r * 5 + c * 3 + seed * 7 + r * c) % 4 === 0 ? 1 : 0] += box(
        x + c * step[0],
        y + r * step[1],
        ...size,
      );
  return (
    <>
      <path d={parts[0]} style={fill("pane")} />
      <path d={parts[1]} style={fill("dim")} />
    </>
  );
}

/** A house with a tiled roof, shutters and a door. */
function House({
  x,
  y,
  w,
  h,
  tone = "roof",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: string;
}) {
  const eave = y - h;
  const rise = h * 0.72;
  return (
    <>
      <path d={box(x + w * 0.7, eave - rise - 4, w * 0.1, rise)} style={fill("brick")} />
      <path d={box(x, eave, w, h)} style={fill("wall")} />
      <Shade d={box(x, eave, w, h * 0.14)} o={0.18} />
      <Shade d={box(x, y - h * 0.1, w, h * 0.1)} />
      <path
        d={`M${x - w * 0.07} ${eave + 2}l${w * 0.17} ${-rise}h${w * 0.8}l${w * 0.17} ${rise}z`}
        style={fill(tone)}
      />
      {[0.25, 0.5, 0.75].map((t) => (
        <path
          key={t}
          d={`M${x - w * 0.07 + w * 0.17 * (1 - t)} ${eave + 2 - rise * (1 - t)}H${x + w * 1.07 - w * 0.17 * (1 - t)}`}
          stroke="#0b1230"
          strokeWidth="1.6"
          opacity=".2"
        />
      ))}
      <path d={box(x + w * 0.43, y - h * 0.6, w * 0.15, h * 0.6)} style={fill("deep")} />
      {[0.13, 0.7].map((t) => (
        <g key={t}>
          <path
            d={box(x + w * t - 5, y - h * 0.64, w * 0.17 + 10, h * 0.34)}
            style={fill("accent")}
          />
          <path d={box(x + w * t, y - h * 0.66, w * 0.17, h * 0.38)} style={fill("cream")} />
          <path
            d={box(x + w * t + 1.5, y - h * 0.63, w * 0.17 - 3, h * 0.32)}
            style={fill("pane")}
          />
        </g>
      ))}
    </>
  );
}

/** A platform with a paved top, a yellow edge and two lamps. */
function Platform({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) {
  return (
    <>
      {children}
      <path d={box(x - 8, y + 8, w + 16, 8)} style={fill("iron")} />
      <path d={box(x, y, w, 10)} style={fill("cream")} />
      <path d={box(x, y, w, 2.6)} style={fill("brass")} />
      {[x + 10, x + w - 10].map((at, i) => {
        const arm = at + (i ? -11 : 11);
        return (
          <g key={at}>
            <circle
              cx={arm}
              cy={y - 46}
              r="30"
              fill="url(#line-lamp)"
              className="opacity-0 dark:opacity-100"
            />
            <path d={`M${at} ${y}v-54H${arm}v4`} style={stroke("iron", 2.6)} />
            <path d={`M${arm - 6} ${y - 46}l6 -7 6 7z`} style={fill("line")} />
            <path d={box(arm - 2, y - 46, 4, 3)} style={fill("pane")} />
          </g>
        );
      })}
    </>
  );
}

/** Commits and links on a board, as [x, y] points. */
const Graph = ({ main, side }: { main: [number, number][]; side: [number, number][] }) => (
  <>
    <path d={`M${side.map((p) => p.join(" ")).join("L")}`} style={stroke("accent", 3)} />
    <path d={`M${main.map((p) => p.join(" ")).join("L")}`} style={stroke("red", 3)} />
    {side.slice(1, -1).map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="5.5" style={fill("accent")} />
    ))}
    {main.map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="5.5" style={fill("red")} />
    ))}
  </>
);

/** Ploughed fields, farms and the first depot. */
function MapleValley() {
  return (
    <>
      <path d="M0 196Q150 96 330 172T720 140T1010 150T1200 120V400H0z" style={fill("far")} />
      <path d="M0 226Q240 160 470 214T900 190T1200 210V400H0z" style={fill("hill")} />
      {range(9).map((i) => (
        <path
          key={i}
          d={`M${250 + i * 22} 262Q${300 + i * 15} 222 ${338 + i * 9} 194`}
          stroke="#0b1230"
          strokeWidth="2.4"
          fill="none"
          opacity=".13"
        />
      ))}
      {range(13).map((i) => (
        <Tree
          key={i}
          x={20 + i * 96}
          y={208 + ((i * 17) % 22)}
          r={9 + ((i * 5) % 5)}
          tone={["leaf", "leaf2", "leaf3"][i % 3]}
        />
      ))}
      <path d="M0 258Q260 226 560 250T1200 240V400H0z" style={fill("mid")} />
      <House x={176} y={268} w={82} h={36} />
      <House x={1040} y={262} w={74} h={32} tone="brick" />
      {[330, 352, 690, 980].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={274 - (i % 2) * 6} rx="11" ry="9" style={fill("leaf3")} />
          <circle
            cx={x + 3}
            cy={274 - (i % 2) * 6}
            r="5"
            fill="none"
            stroke="#0b1230"
            opacity=".2"
          />
        </g>
      ))}
      <Pine x={120} y={284} r={19} />
      <Tree x={60} y={286} r={25} />
      <Tree x={290} y={288} r={20} tone="leaf3" />
      <Tree x={424} y={286} r={27} tone="leaf2" />
      <Pine x={486} y={284} r={21} />
      <Tree x={548} y={288} r={22} tone="leaf3" />
      <Tree x={990} y={284} r={28} />
      <Pine x={1136} y={286} r={23} />
      <Tree x={1180} y={290} r={24} tone="leaf2" />
      <Platform x={690} y={290} w={240}>
        <House x={724} y={290} w={130} h={50} />
        <path d={box(856, 196, 42, 94)} style={fill("wall")} />
        <Shade d={box(856, 196, 12, 94)} />
        <path d={box(852, 226, 50, 5) + box(852, 194, 50, 5)} style={fill("brick")} />
        <path d="M850 194l27-34 27 34z" style={fill("roof")} />
        <Shade d="M877 160v34h-27z" />
        <circle
          cx="877"
          cy="212"
          r="10"
          style={{ ...fill("cream"), ...{ stroke: "var(--brass)", strokeWidth: 2.5 } }}
        />
        <path d="M877 212v-6M877 212h4" style={stroke("iron", 1.8)} />
      </Platform>
    </>
  );
}

/** Cranes, stacked freight, a water tower and the junction board. */
function JunctionYard() {
  const freight: [number, number, string][] = [
    [436, 268, "red"],
    [500, 268, "accent"],
    [468, 244, "brass"],
    [980, 268, "accent"],
    [1044, 268, "violet"],
    [1108, 268, "red"],
    [1012, 244, "red"],
    [1076, 244, "brass"],
    [1044, 220, "accent"],
  ];
  return (
    <>
      <path d="M0 200L170 96L360 196L560 110L820 190L1010 92L1200 176V400H0z" style={fill("far")} />
      <Light
        d="M170 96L360 196L230 180zM560 110L820 190L640 176zM1010 92L1200 176L1060 166z"
        o={0.25}
      />
      <path d="M0 236Q300 190 600 226T1200 214V400H0z" style={fill("hill")} />
      {range(17).map((i) => (
        <Pine key={i} x={14 + i * 73} y={238 + ((i * 11) % 12)} r={10 + ((i * 7) % 5)} />
      ))}
      <path d="M0 266Q600 250 1200 264V400H0z" style={fill("mid")} />
      {/* The gantry crane */}
      <path d="M120 290V112M304 290V112M132 290V112M292 290V112" style={stroke("brass", 7)} />
      <path d={box(92, 98, 244, 13)} style={fill("brass")} />
      {range(12).map((i) => (
        <path key={i} d={`M${100 + i * 20} 111l6 -13h7l-6 13z`} style={fill("iron")} opacity=".8" />
      ))}
      <path d={box(196, 88, 42, 14)} style={fill("red")} />
      <path d="M204 110v44M230 110v44" style={stroke("iron", 2)} />
      {[[184, 154, "accent"] as [number, number, string], ...freight].map(([x, y, tone]) => (
        <g key={`${x}-${y}`}>
          <path d={box(x, y, 62, 23)} style={fill(tone)} />
          <path
            d={range(7)
              .map((i) => `M${x + 8 + i * 8} ${y + 3}v17`)
              .join("")}
            stroke="#0b1230"
            strokeWidth="1.8"
            opacity=".2"
          />
          <Light d={box(x, y, 62, 3)} />
        </g>
      ))}
      <path
        d="M884 290l6-80M926 290l-6-80M888 250h34M886 272l34-44M924 272l-34-44"
        style={stroke("deep", 4)}
      />
      <path d={box(876, 168, 58, 44)} style={fill("brick")} />
      <Shade d={box(876, 168, 16, 44) + box(876, 182, 58, 2) + box(876, 198, 58, 2)} />
      <path d="M868 170l37-26 37 26z" style={fill("roof")} />
      <Pine x={60} y={290} r={24} />
      <Pine x={370} y={288} r={25} />
      <Pine x={836} y={290} r={21} />
      <Pine x={1176} y={292} r={25} />
      <Platform x={580} y={290} w={236}>
        <path d="M614 290v-20M738 290v-20" style={stroke("iron", 6)} />
        <path d={box(596, 190, 162, 84)} style={fill("accent")} />
        <path d={box(602, 196, 150, 72)} style={fill("iron")} />
        <path
          d="M632 196v72M662 196v72M692 196v72M722 196v72M602 220h150M602 244h150"
          stroke="#fff"
          opacity=".07"
        />
        <Graph
          main={[
            [616, 250],
            [642, 250],
            [694, 250],
            [734, 250],
          ]}
          side={[
            [642, 250],
            [662, 218],
            [698, 218],
            [734, 250],
          ]}
        />
        <path d={box(768, 206, 28, 84)} style={fill("brick")} />
        <path
          d={range(8)
            .map((i) => `M768 ${216 + i * 9}h28M${778 + (i % 2) * 8} ${216 + i * 9}v9`)
            .join("")}
          stroke="#0b1230"
          opacity=".2"
        />
        <path d={box(760, 176, 44, 32)} style={fill("cream")} />
        <path
          d={box(765, 182, 10, 14) + box(777, 182, 10, 14) + box(789, 182, 10, 14)}
          style={fill("pane")}
        />
        <path d="M754 177l28-22 28 22z" style={fill("roof")} />
      </Platform>
    </>
  );
}

/** A skyline with lit windows, shops, a park and the repository hall. */
function MergeCity() {
  const towers: [number, number, number, string][] = [
    [-8, 122, 92, "wall"],
    [92, 62, 74, "mid"],
    [176, 142, 100, "brick2"],
    [288, 88, 80, "mid"],
    [380, 36, 70, "wall"],
    [462, 128, 104, "mid"],
    [578, 74, 78, "brick2"],
    [668, 132, 92, "wall"],
    [772, 48, 76, "mid"],
    [860, 110, 96, "brick2"],
    [968, 70, 76, "wall"],
    [1056, 134, 74, "mid"],
    [1140, 92, 80, "brick2"],
  ];
  return (
    <>
      <path
        d="M0 150h60v-70h60v90h100v-120h56v80h130v-70h70v90h120v-130h54v100h130v-70h70v90h120v-110h60v70h80v-50h90V400H0z"
        style={fill("far")}
      />
      {towers.map(([x, y, w, tone], i) => {
        const columns = Math.floor((w - 8) / 15);
        const left = x + (w - columns * 15 + 6) / 2;
        return (
          <g key={x}>
            {i % 3 === 0 ? (
              <path d={`M${x + w * 0.6} ${y}v-26`} style={stroke("iron", 2.4)} />
            ) : (
              <path d={box(x + w * 0.24, y - 13, w * 0.42, 12)} style={fill("roof")} />
            )}
            <path d={box(x, y, w, 300 - y)} style={fill(tone)} />
            <Shade d={box(x, y, w * 0.13, 300 - y) + box(x, 226, w, 74)} o={0.1} />
            <path d={box(x - 3, y - 3, w + 6, 6)} style={fill("cream")} />
            <Windows
              x={left}
              y={y + 13}
              columns={columns}
              rows={Math.floor((244 - y) / 18)}
              step={[15, 18]}
              size={[9, 11]}
              seed={i}
            />
            <path d={box(x, 266, w, 34)} style={fill(i % 2 ? "iron" : "brick")} />
            <path d={box(x + 7, 274, w - 14, 20)} style={fill("pane")} />
            <path
              d={`M${x + 2} 264h${w - 4}l4 9H${x - 2}z`}
              style={fill(["red", "accent", "line", "violet"][i % 4]!)}
            />
          </g>
        );
      })}
      <path d="M0 290Q300 278 600 288T1200 284V400H0z" style={fill("park")} />
      {[52, 158, 268, 356, 452, 850, 946, 1040, 1150].map((x, i) => (
        <Tree
          key={x}
          x={x}
          y={300 - (i % 2) * 3}
          r={17 + ((i * 5) % 8)}
          tone={i % 4 === 2 ? "leaf3" : i % 2 ? "leaf2" : "leaf"}
        />
      ))}
      {[100, 400, 906, 1096].map((x) => (
        <Bush key={x} x={x} y={302} r={11} />
      ))}
      <Platform x={520} y={292} w={270}>
        <path d={box(556, 226, 198, 60)} style={fill("wall")} />
        <Shade d={box(556, 226, 198, 12)} o={0.2} />
        {[575, 611, 681, 717].map((x, i) => (
          <g key={x}>
            <path d={box(x - 1, 238, 20, 40)} style={fill("iron")} />
            {range(3).map((row) =>
              range(4).map((k) => (
                <path
                  key={`${row}-${k}`}
                  d={box(x + 1 + k * 4.4, 241 + row * 13, 3.2, 10)}
                  style={fill(["red", "accent", "brass", "line", "violet"][(row + k + i) % 5]!)}
                />
              )),
            )}
          </g>
        ))}
        <path d={box(643, 240, 24, 46)} style={fill("deep")} />
        {range(7).map((i) => (
          <g key={i}>
            <path d={box(557 + i * 31, 228, 9, 56)} style={fill("cream")} />
            <Shade d={box(557 + i * 31, 228, 3, 56)} />
            <path
              d={box(554 + i * 31, 226, 15, 4) + box(554 + i * 31, 281, 15, 4)}
              style={fill("cream")}
            />
          </g>
        ))}
        <path d={box(544, 285, 222, 7)} style={fill("cream")} />
        <path d={box(546, 218, 218, 9)} style={fill("cream")} />
        <path d="M540 218L566 180H744L770 218z" style={fill("line")} />
        <path
          d="M559 190H751M552 199H758M546 208H764"
          stroke="#0b1230"
          opacity=".2"
          strokeWidth="1.8"
        />
        <circle
          cx="655"
          cy="200"
          r="15"
          style={{ ...fill("cream"), ...{ stroke: "var(--brass)", strokeWidth: 3 } }}
        />
        <path d="M651 208v-16M651 203l8-7" style={stroke("iron", 2)} />
        <path
          d={ball(651, 192, 2.8) + ball(651, 208, 2.8) + ball(660, 196, 2.8)}
          style={fill("red")}
        />
      </Platform>
    </>
  );
}

/** Masts, turbines and the signal works on a high ridge. */
function SignalRidge() {
  return (
    <>
      <path
        d="M0 180L140 66L290 170L470 34L660 176L840 60L990 160L1110 82L1200 140V400H0z"
        style={fill("far")}
      />
      <Light
        d="M140 66L290 170L190 156zM470 34L660 176L530 150zM840 60L990 160L890 146zM1110 82L1200 140V160z"
        o={0.2}
      />
      <path d="M0 240L220 176L460 232L720 172L960 228L1200 186V400H0z" style={fill("hill")} />
      {[
        [90, 212],
        [690, 190],
        [1130, 204],
      ].map(([x, y], i) => (
        <g key={x}>
          <path d={`M${x! - 4} ${y}l2.4 -128h3.2l2.4 128z`} style={fill("cream")} />
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              d={`M${x} ${y! - 128}l4 -18L${x} ${y! - 194}l-3 46z`}
              transform={`rotate(${a + i * 25} ${x} ${y! - 128})`}
              style={fill("cream")}
            />
          ))}
          <circle cx={x} cy={y! - 128} r="5" style={fill("line")} />
        </g>
      ))}
      {range(16).map((i) => (
        <Pine
          key={i}
          x={24 + i * 78}
          y={226 + ((i * 13) % 16)}
          r={11 + ((i * 7) % 5)}
          tone={i % 3 ? "leaf" : "leaf2"}
        />
      ))}
      <path d="M0 264L300 244L640 262L900 246L1200 258V400H0z" style={fill("mid")} />
      {[300, 980].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 20} 284L${x - 3} 76M${x + 20} 284L${x + 3} 76`}
            style={stroke("red", 4)}
          />
          <path
            d={range(6)
              .map((i) => {
                const [a, b] = [19 - i * 2.7, 16.3 - i * 2.7];
                const y = 270 - i * 32;
                return `M${x - a} ${y}H${x + a}L${x - b} ${y - 32}M${x - a} ${y}L${x + b} ${y - 32}`;
              })
              .join("")}
            style={stroke("cream", 2)}
          />
          <circle
            cx={x}
            cy="70"
            r="24"
            fill="url(#line-beacon)"
            className="opacity-0 dark:opacity-100"
          />
          <circle cx={x} cy="70" r="5" style={fill("red")} />
          <path d={`M${x + 8} 128a14 14 0 0 0 20 20z`} style={fill("cream")} />
        </g>
      ))}
      {[396, 1046].map((x) => (
        <g key={x}>
          <path d={box(x, 240, 104, 48)} style={fill("roof")} />
          <Shade d={box(x, 240, 16, 48)} />
          <path d={box(x - 3, 234, 110, 8)} style={fill("line")} />
          <path
            d={range(5)
              .map((i) => box(x + 12 + i * 17, 256, 11, 7))
              .join("")}
            style={fill("pane")}
          />
        </g>
      ))}
      <Pine x={40} y={292} r={25} />
      <Tree x={130} y={292} r={25} tone="leaf2" />
      <Pine x={220} y={290} r={24} tone="leaf2" />
      <Pine x={352} y={292} r={22} tone="leaf" />
      <Tree x={536} y={292} r={22} tone="leaf" />
      <Pine x={890} y={292} r={24} tone="leaf" />
      <Tree x={1180} y={294} r={23} tone="leaf2" />
      <Platform x={586} y={290} w={250}>
        {[618, 798].map((x) => (
          <g key={x}>
            <path
              d={ball(x + 4, 140, 7) + ball(x + 12, 126, 10) + ball(x + 24, 110, 13)}
              fill="#fff"
              className="opacity-60 dark:opacity-10"
            />
            <path d={`M${x - 8} 200l3 -50h10l3 50z`} style={fill("brick")} />
            <path d={box(x - 7, 148, 14, 5) + box(x - 7, 168, 14, 3)} style={fill("cream")} />
          </g>
        ))}
        {range(4).map((i) => (
          <g key={i}>
            <path d={`M${610 + i * 50} 204v-6l44 -18v24z`} style={fill("cream")} />
            <path d={`M${618 + i * 50} 200l30 -12v9l-30 6z`} style={fill("pane")} />
          </g>
        ))}
        <path d={box(604, 202, 212, 88)} style={fill("line")} />
        <Shade d={box(604, 202, 212, 88)} o={0.3} />
        <path d={box(612, 208, 196, 62)} style={fill("iron")} />
        <path d="M632 239L674 222L726 239L674 256zM726 239H780" style={stroke("steel", 2.6)} />
        {(
          [
            [632, 239, "green"],
            [674, 222, "green"],
            [674, 256, "green"],
            [726, 239, "brass"],
            [780, 239, "steel"],
          ] as const
        ).map(([x, y, tone]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="7.5" style={fill(tone)} />
        ))}
        <path d={box(620, 278, 180, 7)} style={fill("steel")} />
        <path d={box(742, 266, 13, 12)} style={fill("red")} />
      </Platform>
    </>
  );
}

export const SCENES = [MapleValley, JunctionYard, MergeCity, SignalRidge];

/** The locomotive and its commit cars, waiting on the main line. */
function Train({ x, y }: { x: number; y: number }) {
  const wheel = (cx: number, r: number) => (
    <g key={cx}>
      <circle cx={cx} cy={-r} r={r} style={fill("iron")} />
      <circle cx={cx} cy={-r} r={r * 0.72} style={fill("red")} />
      <path
        d={`M${cx - r * 0.7} ${-r}h${r * 1.4}M${cx} ${-r * 1.7}v${r * 1.4}`}
        style={stroke("iron", 1.4)}
      />
      <circle cx={cx} cy={-r} r={r * 0.26} style={fill("brass")} />
    </g>
  );
  const car = (at: number, tone: string) => (
    <g key={at}>
      <path d={box(at - 4, -16, 72, 5)} style={fill("iron")} />
      <rect x={at} y="-46" width="64" height="31" rx="3" style={fill(tone)} />
      <Shade d={box(at, -24, 64, 9)} />
      <path
        d={box(at - 2, -49, 68, 5) + box(at + 13, -45, 2.4, 29) + box(at + 49, -45, 2.4, 29)}
        style={fill("cream")}
      />
      <circle cx={at + 32} cy="-31" r="10.5" style={fill("iron")} />
      <circle cx={at + 32} cy="-31" r="6.6" style={fill("cream")} />
      {[at + 14, at + 50].map((cx) => wheel(cx, 7))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="10" cy="2" rx="190" ry="4" fill="#0b1230" opacity=".22" />
      {car(-172, "line")}
      {car(-94, "steel")}
      <path d="M-22 -14h10" style={stroke("iron", 3)} />
      <g fill="#fff" className="opacity-75 dark:opacity-15">
        <path d={ball(82, -84, 7) + ball(72, -97, 10) + ball(56, -112, 13)} />
      </g>
      <path d={box(-12, -18, 124, 7)} style={fill("iron")} />
      <rect x="28" y="-50" width="72" height="32" rx="7" style={fill("red")} />
      <Light d={box(32, -47, 62, 5)} />
      <path
        d={box(40, -51, 4, 34) + box(62, -51, 4, 34) + box(86, -51, 4, 34)}
        style={fill("brass")}
      />
      <path d={box(-10, -58, 40, 41)} style={fill("red")} />
      <path d={box(-3, -53, 25, 17)} style={fill("pane")} />
      <path d={box(-10, -31, 40, 3)} style={fill("brass")} />
      <path d={box(-16, -65, 52, 7)} style={fill("iron")} />
      <path d="M77 -50l-2 -22h14l-2 22z" style={fill("iron")} />
      <path d={box(73, -74, 18, 5)} style={fill("brass")} />
      <path d="M48 -50a7 7 0 0 1 14 0z" style={fill("brass")} />
      <path d={box(99, -48, 7, 28)} style={fill("iron")} />
      <circle
        cx="107"
        cy="-46"
        r="32"
        fill="url(#line-lamp)"
        className="opacity-0 dark:opacity-100"
      />
      <circle cx="107" cy="-46" r="5" style={fill("brass")} />
      <path d="M106 -16l16 14h-20z" style={fill("brick")} />
      {[4, 32, 60].map((cx) => wheel(cx, 11))}
      {wheel(88, 7)}
      <path d={box(4, -12.4, 57, 3)} style={fill("steel")} />
      <g>
        <rect
          x="-12"
          y="-88"
          width="44"
          height="17"
          rx="4"
          style={{ ...fill("brick"), stroke: "var(--cream)", strokeWidth: 1.5 }}
        />
        <text x="10" y="-75.6" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">
          HEAD
        </text>
      </g>
    </g>
  );
}

/** The line in front of every scene: a branch leaves the main track and joins it again. */
export function Track() {
  const main = "M0 362H1200";
  const branch = "M180 362C250 362 262 322 334 322H866C938 322 950 362 1020 362";
  return (
    <>
      <path d="M0 300Q600 288 1200 300V400H0z" style={fill("near")} />
      {/* A fence, grass and flowers between the scene and the track. */}
      <path
        d={`M0 297H1200M0 304H1200${range(41)
          .map((i) => `M${i * 30 + 4} 291v18`)
          .join("")}`}
        style={stroke("fence", 2.6)}
      />
      {[24, 150, 470, 560, 820, 1064, 1172].map((x, i) => (
        <Bush key={x} x={x} y={314 + (i % 2) * 4} r={10 + (i % 3) * 3} />
      ))}
      <path
        d={range(90)
          .map((i) => {
            const x = (i * 137) % 1200;
            const y = i % 3 ? 342 + ((i * 7) % 8) : 312 + ((i * 5) % 6);
            return `M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l3 -8`;
          })
          .join("")}
        style={stroke("bush", 1.5)}
      />
      {range(36).map((i) => (
        <circle
          key={i}
          cx={(i * 211) % 1200}
          cy={336 + ((i * 11) % 12)}
          r="2.3"
          style={fill(["red", "brass", "cream"][i % 3]!)}
        />
      ))}
      <path d="M0 374H1200V400H0z" style={fill("deep")} />
      {[branch, main].map((d) => (
        <g key={d}>
          <path d={d} style={stroke("gravel", 24)} />
          <path d={d} style={stroke("deep", 17)} strokeDasharray="6 9" />
          <path d={d} style={stroke("steel", 10)} />
          <path d={d} style={stroke("gravel", 6)} />
          <path d={d} style={stroke(d === main ? "line" : "accent", 3.4)} />
        </g>
      ))}
      {[60, 130, 300, 830, 920, 1080, 1160].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="362"
          r="7.5"
          style={{ ...fill("cream"), ...{ stroke: "var(--line)", strokeWidth: 3.6 } }}
        />
      ))}
      {[380, 500, 620, 740, 840].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="322"
          r="6.5"
          style={{ ...fill("cream"), ...{ stroke: "var(--accent)", strokeWidth: 3.4 } }}
        />
      ))}
      <Train x={424} y={361} />
    </>
  );
}

/** Soft light around lamps and beacons at night. */
export const Glows = () => (
  <defs>
    {(
      [
        ["line-lamp", "#ffc46b"],
        ["line-beacon", "#ff5a4a"],
      ] as const
    ).map(([id, color]) => (
      <radialGradient key={id} id={id}>
        <stop offset="0" stopColor={color} stopOpacity=".6" />
        <stop offset=".45" stopColor={color} stopOpacity=".2" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    ))}
  </defs>
);

/** Sun or moon, clouds and stars. They sit behind the heading, so they stay faint. */
export function Sky() {
  return (
    <svg
      viewBox="0 0 1200 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-x-0 top-0 h-[62svh] w-full"
    >
      <g className="opacity-60 dark:opacity-25">
        <circle cx="560" cy="330" r="92" style={fill("haze")} opacity=".45" />
        <circle cx="560" cy="330" r="54" style={fill("haze")} />
      </g>
      <g fill="#fff" className="opacity-45 dark:opacity-[.05]">
        {(
          [
            [150, 250, 1],
            [470, 90, 0.8],
            [760, 210, 1.15],
            [1060, 330, 0.9],
            [40, 60, 0.7],
          ] as const
        ).map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-70 14a16 16 0 0 1 10-30a30 30 0 0 1 54-12a24 24 0 0 1 42 14a15 15 0 0 1 16 28z"
          />
        ))}
      </g>
      <g fill="#fff" className="hidden dark:block">
        {range(70).map((i) => (
          <circle
            key={i}
            cx={(i * 173) % 1200}
            cy={(i * 97) % 380}
            r={0.7 + (i % 3) * 0.4}
            opacity={0.3 + (i % 4) * 0.14}
          />
        ))}
      </g>
    </svg>
  );
}
