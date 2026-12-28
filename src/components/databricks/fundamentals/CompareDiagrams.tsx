import { Fragment, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/** An arrow with a dot that travels along it, to show data being moved. */
function Arrow({ tone = "amber", delay = 0 }: { tone?: "amber" | "mint"; delay?: number }) {
  const reduceMotion = useReducedMotion();
  const color = tone === "amber" ? "text-amber" : "text-mint";
  return (
    <div aria-hidden="true" className={`flex items-center justify-center ${color}`}>
      {/* Points down when the boxes stack on narrow screens, right otherwise. */}
      <div className="relative h-7 w-4 rotate-0 sm:h-4 sm:w-8">
        <div className="absolute left-1/2 top-0 h-full -translate-x-1/2 border-l-2 border-dashed border-current sm:left-0 sm:top-1/2 sm:h-0 sm:w-full sm:translate-x-0 sm:-translate-y-1/2 sm:border-l-0 sm:border-t-2" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-90 text-[10px] leading-none sm:-right-1 sm:bottom-auto sm:left-auto sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0 sm:rotate-0">
          ▶
        </span>
        {reduceMotion ? null : (
          <>
            <motion.span
              className="absolute left-1/2 -ml-1 size-2 rounded-full bg-current sm:hidden"
              animate={{ top: ["0%", "80%"], opacity: [0, 1, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, delay }}
            />
            <motion.span
              className="absolute top-1/2 -mt-1 hidden size-2 rounded-full bg-current sm:block"
              animate={{ left: ["0%", "80%"], opacity: [0, 1, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, delay }}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Flow({ steps, tone }: { steps: [string, string?][]; tone: "amber" | "mint" }) {
  return (
    <div className="flex flex-col items-stretch gap-1.5 sm:flex-row">
      {steps.map(([title, detail], index) => (
        <Fragment key={title}>
          {index > 0 ? <Arrow tone={tone} delay={index * 0.35} /> : null}
          <div
            className={`flex flex-1 flex-col items-center justify-center rounded-xl border px-2 py-3 text-center ${tone === "mint" ? "border-mint/40 bg-mint/5" : "border-hairline bg-surface-2/40"}`}
          >
            <span className="text-sm font-semibold text-foreground">{title}</span>
            {detail ? <span className="text-xs text-muted-foreground">{detail}</span> : null}
          </div>
        </Fragment>
      ))}
    </div>
  );
}

function Panel({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      <figcaption className="border-b border-hairline px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {caption}
      </figcaption>
      <div className="divide-y divide-hairline">{children}</div>
    </figure>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 p-4 lg:p-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {children}
    </div>
  );
}

export function ArchitectureCompare({ caption }: { caption: string }) {
  return (
    <Panel caption={caption}>
      <Part title="Traditional architecture">
        <Flow
          tone="amber"
          steps={[
            ["Data Lake", "Raw data"],
            ["Data Warehouse", "Analytics"],
            ["ML Platform", "Machine learning"],
          ]}
        />
        <p className="text-center text-sm text-foreground">
          Data movement · Duplication · Integration
        </p>
      </Part>
      <Part title="Databricks architecture">
        <div className="space-y-2 rounded-xl border-2 border-rose-500/60 bg-rose-500/5 p-3 text-center">
          <p className="text-base font-bold tracking-wide text-rose-600 dark:text-rose-400">
            DATABRICKS
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {["Data Engineering", "SQL Analytics", "AI / ML"].map((workload) => (
              <div
                key={workload}
                className="rounded-lg bg-violet/10 px-2 py-2.5 text-sm font-semibold text-foreground"
              >
                {workload}
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-violet/30 bg-violet/15 px-2 py-2.5 text-sm text-foreground">
            Unity Catalog: Shared governance
          </div>
          <div className="rounded-lg border border-mint/30 bg-mint/10 px-2 py-2.5 text-sm text-foreground">
            Delta Lake: Shared data on cloud storage
          </div>
        </div>
      </Part>
    </Panel>
  );
}

export function EtlCompare({ caption }: { caption: string }) {
  return (
    <Panel caption={caption}>
      <Part title="Traditional approach">
        <Flow
          tone="amber"
          steps={[["Amazon S3"], ["External ETL Engine"], ["Data Warehouse"], ["BI Reports"]]}
        />
      </Part>
      <Part title="Databricks approach">
        <Flow tone="mint" steps={[["Raw Data"], ["PySpark"], ["Delta Table"], ["SQL Analytics"]]} />
      </Part>
    </Panel>
  );
}
