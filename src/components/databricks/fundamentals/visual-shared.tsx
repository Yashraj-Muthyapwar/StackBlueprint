import { useId, type ReactNode } from "react";
import { LayoutGroup, MotionConfig } from "motion/react";

export const TONE = {
  mint: "border-mint/40 bg-mint/10 text-mint",
  amber: "border-amber/40 bg-amber/10 text-amber",
  violet: "border-violet/40 bg-violet/10 text-violet",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300",
  muted: "border-hairline bg-surface-2/40 text-muted-foreground",
} as const;

export const SPRING = { type: "spring", stiffness: 160, damping: 22 } as const;

/**
 * VisualPlayer draws every step off-screen to measure it. A separate LayoutGroup per
 * instance keeps those hidden copies from sharing `layoutId`s with the visible frame.
 */
export function MotionFrame({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <LayoutGroup id={id}>{children}</LayoutGroup>
    </MotionConfig>
  );
}

export function ZoneLabel({ children }: { children: ReactNode }) {
  return (
    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
      {children}
    </div>
  );
}
