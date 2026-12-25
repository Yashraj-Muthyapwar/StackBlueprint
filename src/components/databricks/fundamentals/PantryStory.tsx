import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

import { FlowPlayer, type Scene, type StageState } from "./FlowPlayer";

/*
 * The kitchen analogy drawn as a scene. The left picture is the story and the
 * right picture is the same moment in Databricks. Both use the same slots, so
 * each object on the left sits where its Databricks twin sits on the right.
 */

type Point = [number, number];
type Draw = StageState & { at: number };

const CENTERS = [68, 200, 332];
const TONE = {
  amber: "var(--pantry-amber)",
  mint: "var(--pantry-mint)",
  rose: "var(--pantry-rose)",
  sky: "var(--pantry-sky)",
  violet: "var(--pantry-violet)",
  muted: "var(--pantry-muted)",
  text: "var(--pantry-text)",
};

function Label({
  x,
  y,
  children,
  fill = TONE.text,
  size = 11,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  fill?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} className="font-mono">
      {children}
    </text>
  );
}

/** Fades in once, when it first appears. */
function Show({
  delay = 0,
  still,
  children,
}: {
  delay?: number;
  still: boolean;
  children: ReactNode;
}) {
  return (
    <motion.g
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      {children}
    </motion.g>
  );
}

/** Something that travels from one place to another and is then gone. */
function Move({
  from,
  to,
  delay,
  duration = 1,
  lift = 26,
  tone = TONE.amber,
  still,
  live,
  children,
}: {
  from: Point;
  to: Point;
  delay: number;
  duration?: number;
  lift?: number;
  tone?: string;
  still: boolean;
  live: boolean;
  children: ReactNode;
}) {
  if (still || !live) return null;
  const middle: Point = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - lift];
  return (
    <g aria-hidden="true">
      <motion.path
        d={`M${from.join(" ")} Q${middle.join(" ")} ${to.join(" ")}`}
        fill="none"
        stroke={tone}
        strokeWidth={2.25}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: [0, 0.8, 0.45, 0] }}
        transition={{ delay, duration: duration + 0.35 }}
      />
      <motion.g
        initial={{ x: from[0], y: from[1], opacity: 0 }}
        animate={{
          x: [from[0], middle[0], to[0]],
          y: [from[1], (from[1] + 2 * middle[1] + to[1]) / 4, to[1]],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration,
          delay,
          ease: "easeInOut",
          opacity: { duration, delay, times: [0, 0.14, 0.86, 1] },
        }}
      >
        {children}
      </motion.g>
      <motion.circle
        cx={to[0]}
        cy={to[1]}
        fill="none"
        stroke={tone}
        strokeWidth={2}
        initial={{ r: 5, opacity: 0 }}
        animate={{ r: [5, 7, 25], opacity: [0, 0.9, 0] }}
        transition={{ delay: delay + duration - 0.08, duration: 0.45 }}
      />
    </g>
  );
}

function Sack({ tone = TONE.amber, label }: { tone?: string; label?: string }) {
  return (
    <g>
      <path
        d="M-12 -12 Q-16 6 -13 12 L13 12 Q16 6 12 -12 Q6 -9 4 -14 L-4 -14 Q-6 -9 -12 -12 Z"
        fill="var(--pantry-warm)"
        stroke={tone}
        strokeWidth="1.5"
      />
      <path d="M-5 -14 L-7 -19 M5 -14 L7 -19" stroke={tone} strokeWidth="1.5" />
      <Label x={0} y={5} size={8} fill={tone}>
        {label ?? "FLOUR"}
      </Label>
    </g>
  );
}

/** A small block of rows: the Databricks twin of a flour sack. */
function Rows({ tone = TONE.amber }: { tone?: string }) {
  return (
    <g>
      <rect
        x="-13"
        y="-12"
        width="26"
        height="24"
        rx="3"
        fill="var(--pantry-panel)"
        stroke={tone}
      />
      {[-6, 0, 6].map((y) => (
        <path key={y} d={`M-8 ${y} H8`} stroke={tone} strokeWidth="2" strokeLinecap="round" />
      ))}
    </g>
  );
}

function Chef({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 -22 Q-16 -32 -6 -33 Q0 -41 6 -33 Q16 -32 9 -22 L8 -16 H-8 Z" fill="#f8fafc" />
      <circle cy="-9" r="8" fill="#fcd9b0" />
      <path d="M-13 22 V10 Q-13 0 0 0 Q13 0 13 10 V22 Z" fill="#e2e8f0" />
      <path d="M0 1 V22" stroke="var(--pantry-muted)" />
    </g>
  );
}

function Analyst({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-12" r="8" fill="#fcd9b0" />
      <path d="M-12 14 V6 Q-12 -3 0 -3 Q12 -3 12 6 V14 Z" fill="#475569" />
      <rect
        x="-15"
        y="7"
        width="30"
        height="17"
        rx="2"
        fill="var(--pantry-raised)"
        stroke="var(--pantry-muted)"
      />
      <path d="M-19 26 H19" stroke="var(--pantry-muted)" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Database({ tone }: { tone: string }) {
  return (
    <g fill="var(--pantry-panel)" stroke={tone} strokeWidth="1.5">
      <path d="M-20 -20 V20 C-20 30 20 30 20 20 V-20" />
      <ellipse cy="-20" rx="20" ry="7" />
      <path d="M-20 -6 C-20 2 20 2 20 -6 M-20 8 C-20 16 20 16 20 8" fill="none" />
    </g>
  );
}

function Truck({ load, rolling }: { load: string; rolling: boolean }) {
  return (
    <g>
      <rect
        x="0"
        y="0"
        width="60"
        height="34"
        rx="3"
        fill="var(--pantry-raised)"
        stroke={TONE.amber}
      />
      <Label x={30} y={21} size={10} fill={TONE.amber}>
        {load}
      </Label>
      <path d="M63 9 H80 L92 21 V34 H63 Z" fill="var(--pantry-line)" stroke={TONE.amber} />
      <path d="M68 13 H78 L85 21 H68 Z" fill={TONE.sky} opacity="0.7" />
      {[16, 76].map((cx) => (
        <motion.g
          key={cx}
          animate={rolling ? { rotate: [0, 360] } : { rotate: 0 }}
          transition={rolling ? { duration: 0.55, repeat: 1, ease: "linear" } : { duration: 0 }}
        >
          <circle cx={cx} cy="36" r="8" fill="#020617" stroke="#cbd5e1" strokeWidth="2" />
          <path d={`M${cx - 5} 36 H${cx + 5} M${cx} 31 V41`} stroke="#cbd5e1" />
        </motion.g>
      ))}
    </g>
  );
}

/** Parked on the road. On a delivery step it drives in from the left. */
function Delivery({
  load,
  arriving,
  still,
  live,
}: {
  load: string;
  arriving: boolean;
  still: boolean;
  live: boolean;
}) {
  const drive = arriving && !still && live;
  return (
    <motion.g
      initial={{ x: drive ? -110 : 22, y: 20 }}
      animate={{ x: 22, y: 20 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
    >
      <Truck load={load} rolling={drive} />
    </motion.g>
  );
}

function Slot({
  x,
  y,
  w,
  h,
  title,
  tone = "var(--pantry-line)",
  dashed,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  tone?: string;
  dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill="var(--pantry-panel)"
        stroke={tone}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      <Label x={x + 8} y={y + 15} size={9} fill="var(--pantry-muted)" anchor="start">
        {title}
      </Label>
    </g>
  );
}

/** What each team holds at a given step, while the teams still keep their own copies. */
function holding(at: number, team: number) {
  if (at === 0) return team === 0 ? { amount: 20, tone: TONE.amber } : null;
  if (at === 1) return { amount: 20, tone: TONE.amber };
  return team === 0 ? { amount: 35, tone: TONE.mint } : { amount: 20, tone: TONE.rose };
}

/** When a team's stock appears: after the delivery or the copy reaches it. */
const arrival = (at: number, team: number) => (at === 0 ? 1.9 : 0.9 + team * 0.35);

const ROLES = ["write", "read", "read"];
/** Clear of the lock and shield icons on the left. */
const RULE_X = [116, 232, 336];

type Request = "read" | "write";

function Picture({
  at,
  still,
  live,
  databricks,
  request,
}: Draw & { databricks: boolean; request: Request }) {
  const shared = at >= 3;
  const move = { still, live };
  const teams = databricks
    ? ["Data engineering", "BI reports", "Machine learning"]
    : ["Prep kitchen", "Menu office", "Test kitchen"];
  const store = databricks ? <Rows /> : <Sack />;
  const allowed = request === "read";
  const requestTone = allowed ? TONE.mint : TONE.rose;

  return (
    <svg viewBox="0 0 400 390" className="block h-auto w-full" role="img">
      <title>{databricks ? "The same step in Databricks" : "The kitchen story"}</title>
      <path
        d="M0 88 H400 M0 230 H400 M0 320 H400"
        stroke="var(--pantry-line)"
        strokeDasharray="2 6"
        opacity="0.7"
      />

      {/* Where new stock comes from */}
      {databricks ? (
        <g>
          <rect
            x="8"
            y="14"
            width="88"
            height="44"
            rx="6"
            fill="var(--pantry-raised)"
            stroke={TONE.amber}
          />
          {[26, 38, 50].map((y) => (
            <circle key={y} cx="19" cy={y - 2} r="2.5" fill={TONE.mint} />
          ))}
          <Label x={58} y={33}>
            orders app
          </Label>
          <Label x={58} y={48} size={9} fill={TONE.muted}>
            data source
          </Label>
          <path
            d="M96 40 C130 40 68 66 68 90"
            fill="none"
            stroke="var(--pantry-line)"
            strokeDasharray="4 4"
          />
        </g>
      ) : (
        <g>
          <path d="M0 66 H400" stroke="var(--pantry-line)" strokeWidth="2" />
          <path
            d="M0 74 H400"
            stroke="var(--pantry-raised)"
            strokeWidth="2"
            strokeDasharray="14 12"
          />
        </g>
      )}

      {databricks ? null : (
        <Delivery
          key={at === 0 || at === 2 ? `truck-${at}` : "truck-parked"}
          load={at === 0 ? "20 kg" : at === 2 ? "15 kg" : "supplier"}
          arriving={at === 0 || at === 2}
          {...move}
        />
      )}

      {/* Three teams */}
      {CENTERS.map((cx, team) => {
        const stock = shared ? null : holding(at, team);
        return (
          <g key={team}>
            <Slot x={cx - 62} y={92} w={124} h={132} title={teams[team]} />
            {databricks ? <Analyst x={cx - 28} y={158} /> : <Chef x={cx - 28} y={162} />}

            {/* Own pantry or own database */}
            <AnimatePresence>
              {shared ? null : (
                <Show key="own" still={still}>
                  {databricks ? (
                    <g transform={`translate(${cx + 27} 156)`}>
                      <Database tone={stock?.tone ?? "#475569"} />
                    </g>
                  ) : (
                    <path
                      d={`M${cx + 6} 128 V184 M${cx + 50} 128 V184 M${cx + 6} 184 H${cx + 50}`}
                      stroke="#475569"
                      strokeWidth="3"
                      fill="none"
                    />
                  )}
                </Show>
              )}
            </AnimatePresence>

            {stock ? (
              <Show key={`${stock.amount}-${stock.tone}`} still={still} delay={arrival(at, team)}>
                {databricks ? null : (
                  <g transform={`translate(${cx + 28} 170)`}>
                    <Sack tone={stock.tone} label="20" />
                    {stock.amount > 20 ? (
                      <g transform="translate(0 -30)">
                        <Sack tone={stock.tone} label="15" />
                      </g>
                    ) : null}
                  </g>
                )}
                <Label x={cx} y={212} fill={stock.tone}>
                  {stock.amount} {databricks ? "rows" : "kg"}
                  {stock.tone === TONE.rose ? " · stale" : ""}
                </Label>
              </Show>
            ) : null}

            {!stock && !shared ? (
              <Label x={cx} y={212} fill={TONE.muted}>
                nothing yet
              </Label>
            ) : null}

            {shared ? (
              <Show key="uses" still={still} delay={at === 3 ? 2.2 : 0}>
                <g transform={`translate(${cx + 28} 165)`}>{store}</g>
                <Label x={cx} y={212} fill={at === 4 ? TONE.violet : TONE.sky}>
                  {at === 4 ? `can ${ROLES[team]}` : databricks ? "reads 35 rows" : "sees 35 kg"}
                </Label>
              </Show>
            ) : null}
          </g>
        );
      })}

      {/* The one shared store */}
      <Slot
        x={8}
        y={238}
        w={384}
        h={78}
        title={databricks ? "Cloud storage: one copy of the data" : "Shared pantry: one stock"}
        tone={shared ? TONE.mint : "var(--pantry-line)"}
        dashed={!shared}
      />
      {databricks ? (
        <path
          d="M28 300 C16 300 16 282 30 282 C32 268 56 266 60 280 C76 276 80 300 62 300 Z"
          fill={shared ? "var(--pantry-green)" : "var(--pantry-panel)"}
          stroke={shared ? TONE.mint : "#475569"}
        />
      ) : (
        <path
          d="M24 264 V304 M80 264 V304 M24 284 H80 M24 304 H80"
          stroke={shared ? TONE.mint : "#475569"}
          strokeWidth="3"
          fill="none"
        />
      )}
      {shared ? (
        <Show still={still} delay={at === 3 ? 1.2 : 0}>
          {databricks ? (
            <g>
              <rect
                x="130"
                y="260"
                width="180"
                height="46"
                rx="4"
                fill="var(--pantry-panel)"
                stroke="#34d399"
              />
              <path d="M130 275 H310 M130 291 H310 M220 275 V306" stroke="var(--pantry-line)" />
              <Label x={220} y={271} size={10} fill={TONE.mint}>
                sales table
              </Label>
              <Label x={175} y={287} size={9}>
                35 rows
              </Label>
              <Label x={265} y={287} size={9}>
                current state
              </Label>
              <Label x={175} y={302} size={9} fill={TONE.muted}>
                Delta
              </Label>
              <Label x={265} y={302} size={9} fill={TONE.muted}>
                shared table
              </Label>
            </g>
          ) : (
            <g>
              {[150, 184].map((x) => (
                <g key={x} transform={`translate(${x} 288)`}>
                  <Sack label={x === 150 ? "20" : "15"} />
                </g>
              ))}
              <Label x={262} y={293} fill={TONE.mint} size={13}>
                = 35 kg
              </Label>
            </g>
          )}
        </Show>
      ) : (
        <Label x={220} y={288} fill={TONE.muted}>
          not set up yet
        </Label>
      )}

      {/* Who may open it */}
      <Slot
        x={8}
        y={326}
        w={384}
        h={56}
        title={databricks ? "Unity Catalog" : "Access list at the pantry door"}
        tone={at === 4 ? TONE.violet : "var(--pantry-line)"}
        dashed={at !== 4}
      />
      {databricks ? (
        <path
          d="M30 348 L44 353 V363 Q44 373 30 378 Q16 373 16 363 V353 Z"
          fill="var(--pantry-rule)"
          stroke={at === 4 ? TONE.violet : "#475569"}
        />
      ) : (
        <g stroke={at === 4 ? TONE.violet : "#475569"} fill="var(--pantry-rule)">
          <rect x="19" y="360" width="22" height="16" rx="3" />
          <path d="M23 360 V355 Q30 345 37 355 V360" fill="none" />
        </g>
      )}
      {at === 4 ? (
        (databricks
          ? ["engineers: MODIFY", "BI: SELECT", "ML: SELECT"]
          : ["prep: add and take", "menu: take", "test: take"]
        ).map((rule, i) => (
          <Show key={rule} still={still} delay={0.3 + i * 0.3}>
            <Label x={RULE_X[i]} y={364} size={10} fill={TONE.violet}>
              {rule}
            </Label>
          </Show>
        ))
      ) : (
        <Label x={220} y={364} fill={TONE.muted}>
          no shared rules
        </Label>
      )}

      {/* Movement for this step */}
      <g key={at}>
        {at === 0 || at === 2 ? (
          <>
            {databricks ? (
              [0, 1, 2].map((i) => (
                <Move key={i} from={[70, 40]} to={[95, 156]} delay={0.8 + i * 0.25} {...move}>
                  <Rows />
                </Move>
              ))
            ) : (
              <>
                <Move from={[52, 38]} to={[96, 170]} delay={1.1} duration={0.9} {...move}>
                  <Sack label={at === 0 ? "20" : "15"} />
                </Move>
              </>
            )}
          </>
        ) : null}

        {at === 1
          ? [1, 2].map((team) => (
              <Move
                key={team}
                from={[95, 160]}
                to={[CENTERS[team] + 28, 165]}
                delay={0.2 + (team - 1) * 0.4}
                duration={1.2}
                lift={70}
                {...move}
              >
                {store}
                <Label x={0} y={-22} size={10} fill={TONE.amber}>
                  {databricks ? "copy job" : "copy"}
                </Label>
              </Move>
            ))
          : null}

        {at === 3 && (
          <>
            <Move from={[96, 165]} to={[220, 282]} delay={0.2} lift={0} tone={TONE.mint} {...move}>
              {store}
            </Move>
            {CENTERS.map((cx, team) => (
              <Move
                key={cx}
                from={[220, 282]}
                to={[cx - 20, 182]}
                delay={1.45 + team * 0.24}
                lift={0}
                tone={TONE.sky}
                {...move}
              >
                <circle r="12" fill="var(--pantry-panel)" stroke={TONE.sky} />
                <Label x={0} y={4} fill={TONE.sky} size={9}>
                  35
                </Label>
              </Move>
            ))}
          </>
        )}

        {at === 4 && (
          <>
            <Move
              from={[185, 162]}
              to={[30, 360]}
              delay={0.1}
              lift={0}
              tone={TONE.violet}
              {...move}
            >
              <rect
                x="-27"
                y="-10"
                width="54"
                height="20"
                rx="5"
                fill="var(--pantry-rule)"
                stroke={TONE.violet}
              />
              <Label x={0} y={3} size={8} fill={TONE.violet}>
                {databricks ? (allowed ? "SELECT" : "MODIFY") : allowed ? "TAKE" : "ADD"}
              </Label>
            </Move>
            {allowed && (
              <Move
                from={[30, 360]}
                to={[220, 282]}
                delay={1.05}
                duration={0.65}
                lift={0}
                tone={TONE.mint}
                {...move}
              >
                <circle r="7" fill={TONE.mint} />
              </Move>
            )}
            <Move
              from={allowed ? [220, 282] : [30, 360]}
              to={[185, 162]}
              delay={allowed ? 1.7 : 1.1}
              lift={0}
              tone={requestTone}
              {...move}
            >
              <circle r="11" fill="var(--pantry-panel)" stroke={requestTone} strokeWidth="2" />
              <Label x={0} y={4} fill={requestTone}>
                {allowed ? "✓" : "×"}
              </Label>
            </Move>
          </>
        )}
      </g>
    </svg>
  );
}

function Side({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-hairline bg-surface/70 shadow-sm">
      <h5
        className={`border-b border-hairline bg-surface-2/60 px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${tone}`}
      >
        {title}
      </h5>
      <div className="p-1.5">{children}</div>
    </section>
  );
}

const outcomes = [
  ["20 kg received", "20 rows ingested"],
  ["3 local stock records", "3 independent copies"],
  ["35 kg here · 20 kg elsewhere", "35 current rows · 20 stale rows"],
  ["All teams see 35 kg", "All authorized readers see 35 rows"],
] as const;

function Story({ at, still, live, wide, pause }: Draw) {
  const [request, setRequest] = useState<Request>("read");
  const [attempt, setAttempt] = useState(0);
  const allowed = request === "read";

  function runRequest(next: Request) {
    pause?.();
    setRequest(next);
    setAttempt((current) => current + 1);
  }

  return (
    <div className="space-y-3 [--pantry-amber:#92400e] [--pantry-mint:#047857] [--pantry-rose:#be123c] [--pantry-sky:#0369a1] [--pantry-violet:#6d28d9] [--pantry-muted:#475569] [--pantry-text:#0f172a] [--pantry-line:#94a3b8] [--pantry-panel:#fff] [--pantry-raised:#dbeafe] [--pantry-warm:#fef3c7] [--pantry-green:#d1fae5] [--pantry-rule:#ede9fe] dark:[--pantry-amber:#fbbf24] dark:[--pantry-mint:#34d399] dark:[--pantry-rose:#fb7185] dark:[--pantry-sky:#38bdf8] dark:[--pantry-violet:#a78bfa] dark:[--pantry-muted:#a1b0c4] dark:[--pantry-text:#e2e8f0] dark:[--pantry-line:#475569] dark:[--pantry-panel:#10182b] dark:[--pantry-raised:#1e293b] dark:[--pantry-warm:#3b2f14] dark:[--pantry-green:#0f2a22] dark:[--pantry-rule:#211938]">
      <div className={`grid gap-2 ${wide ? "grid-cols-2" : "grid-cols-1"}`}>
        <Side title="The restaurant" tone="text-amber-800 dark:text-amber-300">
          <Picture
            key={attempt}
            at={at}
            still={still}
            live={live}
            wide={wide}
            request={request}
            databricks={false}
          />
          {at < 4 && <p className="px-2 pb-2 text-center text-xs font-medium">{outcomes[at][0]}</p>}
        </Side>
        <Side title="Databricks" tone="text-mint">
          <Picture
            key={attempt}
            at={at}
            still={still}
            live={live}
            wide={wide}
            request={request}
            databricks
          />
          {at < 4 && <p className="px-2 pb-2 text-center text-xs font-medium">{outcomes[at][1]}</p>}
        </Side>
      </div>
      {at === 4 && (
        <section
          aria-label="Try the access rules"
          className="space-y-2 rounded-xl border border-hairline bg-surface px-3 py-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-1 text-sm font-medium">Try a request as the menu team / BI analyst</p>
            <Button
              type="button"
              size="sm"
              variant={allowed ? "secondary" : "outline"}
              aria-pressed={allowed}
              onClick={() => runRequest("read")}
            >
              Read stock / SELECT
            </Button>
            <Button
              type="button"
              size="sm"
              variant={allowed ? "outline" : "secondary"}
              aria-pressed={!allowed}
              onClick={() => runRequest("write")}
            >
              Add stock / MODIFY
            </Button>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {allowed
              ? "Allowed. The analyst has SELECT and receives the current 35 rows."
              : "Denied. The analyst has SELECT but lacks MODIFY. The table still contains 35 rows."}
          </p>
        </section>
      )}
    </div>
  );
}

const step = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const scene: Scene = {
  eyebrow: "The mental model",
  title: "From separate copies to one shared source",
  render: (at, state) => <Story at={at} {...state} />,
  steps: [
    step(
      "Delivery",
      "A truck brings 20 kg of flour to the prep kitchen. In a company, an app sends 20 new rows to the data engineering system.",
    ),
    step(
      "Copy",
      "The menu office and test kitchen each copy the prep team's stock count. In Databricks terms, a copy job can put the same rows into separate systems.",
    ),
    step(
      "Drift",
      "Another 15 kg arrives. The prep team's count rises to 35 kg, but the other teams still see 20 kg. Their copies are now stale.",
    ),
    step(
      "One pantry",
      "The prep team brings the current stock into a shared pantry. Teams read from the same source. Compare that with reading one shared table in Databricks.",
    ),
    step(
      "One rulebook",
      "The menu team can take flour but cannot add stock. The BI analyst can read the table, but Unity Catalog rejects a write without MODIFY.",
    ),
  ],
};

export const PantryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
