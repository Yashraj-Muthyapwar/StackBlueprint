import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Cpu, Database, Monitor, ShieldCheck } from "lucide-react";
import { VisualPlayer } from "@/components/lesson/VisualPlayer";
import { MotionFrame, TONE, ZoneLabel } from "./visual-shared";

const STEPS = [
  {
    label: "1. You run a cell",
    note: "You write SQL or Python in a notebook and select Run. The browser only sends your code. It does not process data.",
  },
  {
    label: "2. Control plane",
    note: "The control plane, which Databricks manages, receives the request and sends the code to your compute.",
  },
  {
    label: "3. Plan and check",
    note: "The Spark driver builds an execution plan. Unity Catalog checks that you can read the requested table.",
  },
  {
    label: "4. Parallel work",
    note: "The driver splits the work into tasks. Each executor reads a part of the data files from cloud storage and processes it.",
  },
  {
    label: "5. Result",
    note: "The driver collects the small final result and returns it to your notebook. The data files stay in cloud storage.",
  },
] as const;

function Packet({ children }: { children: ReactNode }) {
  return (
    <motion.span
      layoutId="packet"
      className="inline-block rounded-full border border-mint bg-mint/20 px-3 py-1 font-mono text-[11px] text-foreground shadow-[0_0_18px] shadow-mint/40"
    >
      {children}
    </motion.span>
  );
}

function Zone({
  title,
  icon,
  active,
  children,
}: {
  title: string;
  icon: ReactNode;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border p-3 transition-colors duration-500 ${active ? "border-mint/60 bg-mint/5" : "border-hairline bg-surface"}`}
    >
      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
        {icon}
        <ZoneLabel>{title}</ZoneLabel>
      </div>
      {children}
    </div>
  );
}

const chip = (on: boolean, tone: keyof typeof TONE = "mint") =>
  `rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors duration-500 ${on ? TONE[tone] : TONE.muted}`;

function Frame({ step }: { step: number }) {
  return (
    <div className="space-y-2">
      <Zone
        title="Your browser"
        icon={<Monitor aria-hidden="true" className="size-4" />}
        active={step === 0 || step === 4}
      >
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          <span className={chip(step === 0 || step === 4)}>Notebook</span>
          {step === 0 ? <Packet>SELECT ... GROUP BY</Packet> : null}
          {step === 4 ? <Packet>3 result rows</Packet> : null}
        </div>
      </Zone>

      <Zone
        title="Control plane (managed by Databricks)"
        icon={<ShieldCheck aria-hidden="true" className="size-4" />}
        active={step === 1 || step === 2}
      >
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          <span className={chip(step === 1)}>Web application</span>
          <span className={chip(step === 1)}>Compute manager</span>
          <span className={chip(step === 2, "violet")}>
            Unity Catalog{step === 2 ? ": access allowed" : ""}
          </span>
          {step === 1 ? <Packet>your code</Packet> : null}
        </div>
      </Zone>

      <Zone
        title="Compute plane (runs your code)"
        icon={<Cpu aria-hidden="true" className="size-4" />}
        active={step === 2 || step === 3}
      >
        <div className="grid grid-cols-3 gap-2">
          <div
            className={`${chip(step === 2)} flex min-h-16 flex-col items-center justify-center gap-1 text-center`}
          >
            Driver
            {step === 2 ? <Packet>plan</Packet> : null}
          </div>
          {[1, 2].map((executor) => (
            <div
              key={executor}
              className={`${chip(step === 3)} flex min-h-16 flex-col items-center justify-center gap-1 text-center`}
            >
              Executor {executor}
              {step === 3 ? (
                <motion.span
                  layoutId={`file-${executor}`}
                  className={`rounded border px-1.5 ${TONE.amber}`}
                >
                  file {executor}
                </motion.span>
              ) : null}
            </div>
          ))}
        </div>
      </Zone>

      <Zone
        title="Cloud storage (ADLS Gen2 on Azure)"
        icon={<Database aria-hidden="true" className="size-4" />}
        active={step === 3}
      >
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          {[1, 2].map((file) =>
            step === 3 ? (
              <span key={file} className={`${chip(false)} opacity-50`}>
                file {file}
              </span>
            ) : (
              <motion.span key={file} layoutId={`file-${file}`} className={chip(false)}>
                file {file}
              </motion.span>
            ),
          )}
          <span className={chip(false)}>transaction log</span>
        </div>
      </Zone>
    </div>
  );
}

export function ArchitectureVisual({ caption }: { caption: string }) {
  return (
    <VisualPlayer
      caption={caption}
      steps={STEPS}
      placeholderHeight={560}
      renderStep={(step) => (
        <MotionFrame>
          <Frame step={step} />
        </MotionFrame>
      )}
    />
  );
}
