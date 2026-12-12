import type { ReactNode } from "react";
import { motion } from "motion/react";
import { StoryPlayer } from "../CloudFrame";
import { Equals, Flow } from "../global-infrastructure/AvailabilityZoneVisuals";
import { LabelChip, Panel, Person, Pill, T, Tag, type Tone } from "../global-infrastructure/RegionsVisuals";
import { Doc, Line, Tick } from "./IamUsersGroupsVisuals";

/* ---------------------------------------------------------------------
   Visuals for the IAM Policies and Least Privilege lesson.
   Amber is the hotel / Terraform side, mint is AWS, red is denied.
   --------------------------------------------------------------------- */

function Door({ x, y, delay = 0.2 }: { x: number; y: number; delay?: number }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ delay, type: "spring", stiffness: 200, damping: 14 }}>
      <rect x={x - 17} y={y - 25} width="34" height="50" rx="4" className={T.amber.ink} strokeWidth="2" />
      <rect x={x - 11} y={y - 19} width="22" height="38" rx="2" className="fill-background/60 stroke-amber/50" strokeWidth="1.4" />
      <circle cx={x + 7} cy={y + 2} r="2.4" className="fill-amber" />
    </motion.g>
  );
}

function Resource({ x, y, delay = 0.2 }: { x: number; y: number; delay?: number }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ delay, type: "spring", stiffness: 200, damping: 14 }}>
      <rect x={x - 20} y={y - 25} width="40" height="50" rx="5" className={T.mint.ink} strokeWidth="2" />
      {[-14, 0, 14].map((d) => (
        <g key={d}>
          <rect x={x - 14} y={y + d - 5} width="28" height="9" rx="2.5" className="fill-background/60 stroke-mint/50" strokeWidth="1.2" />
          <circle cx={x + 9} cy={y + d - 0.5} r="1.8" className="fill-mint" />
        </g>
      ))}
    </motion.g>
  );
}

function KeyCard({ x, y, delay = 0.2 }: { x: number; y: number; delay?: number }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ delay, type: "spring", stiffness: 220, damping: 13 }}>
      <rect x={x - 32} y={y - 21} width="64" height="42" rx="6" className={T.amber.ink} strokeWidth="2" />
      <rect x={x - 32} y={y - 9} width="64" height="8" className="fill-amber/50" />
      <rect x={x - 24} y={y + 7} width="20" height="6" rx="2" className="fill-amber/60" />
      <circle cx={x + 18} cy={y + 10} r="4" className="fill-none stroke-amber" strokeWidth="1.6" />
    </motion.g>
  );
}

function Mini({ x, y, w, h, tone, text, delay = 0.2, size = 10.5 }: { x: number; y: number; w: number; h: number; tone: Tone; text: string; delay?: number; size?: number }) {
  return (
    <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <rect x={x} y={y} width={w} height={h} rx="8" className={T[tone].ink} strokeWidth="2" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className={`${T[tone].text} font-mono font-bold`} style={{ fontSize: size }}>{text}</text>
    </motion.g>
  );
}

/* ======================================================================
   1. INTUITION: a hotel key card compared with an IAM policy
   ====================================================================== */

const HOTEL_SCENES = [
  { label: "Guest / user", note: "IAM User: The hotel guest." },
  { label: "Key card / policy", note: "IAM Policy: Rules defining which doors the card can open." },
  { label: "Action / resource", note: "Action: Opening a door. Resource: The specific room." },
  { label: "Least privilege", note: "Least privilege means giving the guest access only to their authorized rooms." },
] as const;

function Item({ x, y, title, sub, ok }: { x: number; y: number; title: string; sub: string; ok: boolean }) {
  const tone: Tone = ok ? "mint" : "red";
  return (
    <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + (ok ? 0 : 0.25) }}>
      <rect x={x} y={y} width="84" height="70" rx="10" className={T[tone].ink} strokeWidth="2" />
      <text x={x + 42} y={y + 35} textAnchor="middle" className="fill-foreground font-mono text-[10.5px] font-bold">{title}</text>
      <text x={x + 42} y={y + 52} textAnchor="middle" className={`${T[tone].text} font-mono text-[9.5px] font-bold`}>{sub}</text>
      <Tick cx={x + 72} cy={y + 12} bad={!ok} delay={0.8} />
    </motion.g>
  );
}

function HotelScene({ s }: { s: number }) {
  const L = 160;
  const R = 480;
  const leftChip = ["Hotel guest", "Key card rules", "Open a door", "Authorized rooms"];
  const rightChip = ["IAM user", "IAM policy", "Action on resource", "Least privilege"];
  const pills = ["The guest is the IAM user", "The key card rules are the IAM policy", "An action is taken on a specific resource", "Access only to what is authorized"];
  const side = (cx: number, tone: Tone, aws: boolean) => (
    <g>
      {s === 0 ? (
        <>
          <Person x={cx} y={148} tone={tone} scale={3} delay={0.1} />
          <Tag x={cx} y={184} text={aws ? "Alice" : "Guest"} tone={tone} delay={0.6} />
        </>
      ) : null}
      {s === 1 ? (
        <>
          <Person x={cx - 74} y={150} tone={tone} scale={2.6} delay={0.1} />
          <Line d={`M${cx - 50} 138 H${cx + 6}`} tone={tone} delay={0.5} />
          {aws ? <Doc x={cx + 52} y={138} tone="mint" delay={0.4} /> : <KeyCard x={cx + 50} y={138} delay={0.4} />}
          <Tag x={cx + 50} y={180} text={aws ? "policy" : "key card"} tone={tone} delay={0.9} />
        </>
      ) : null}
      {s === 2 ? (
        <>
          <Person x={cx - 92} y={152} tone={tone} scale={2.4} delay={0.1} />
          <Line d={`M${cx - 68} 140 H${cx + 12}`} tone={tone} delay={0.4} />
          <Flow d={`M${cx - 68} 140 H${cx + 12}`} tone={tone} count={2} dur={1.6} delay={1} />
          {aws ? <Resource x={cx + 42} y={140} delay={0.5} /> : <Door x={cx + 42} y={140} delay={0.5} />}
          <Tag x={cx - 26} y={98} text={aws ? "Action: Describe" : "Action: open door"} tone={tone} delay={0.8} />
          <text x={cx + 20} y={184} textAnchor="middle" className="fill-foreground/70 font-mono text-[10px]">{aws ? "Resource: EC2 instances" : "Resource: Room 204"}</text>
        </>
      ) : null}
      {s === 3 ? (
        <>
          <Item x={cx - 136} y={96} title={aws ? "Describe" : "Room 204"} sub="allowed" ok />
          <Item x={cx - 42} y={96} title={aws ? "Terminate" : "Room 205"} sub="denied" ok={false} />
          <Item x={cx + 52} y={96} title={aws ? "Launch" : "Room 206"} sub="denied" ok={false} />
        </>
      ) : null}
    </g>
  );
  return (
    <g>
      <Panel x={12} title="Hotel" tone="amber" />
      <Panel x={332} title="AWS IAM" tone="mint" />
      <Equals k={s} />
      {side(L, "amber", false)}
      {side(R, "mint", true)}
      <LabelChip cx={L} y={208} text={leftChip[s]} tone="amber" />
      <LabelChip cx={R} y={208} text={rightChip[s]} tone="mint" />
      <Pill x={320} y={262} w={470} text={pills[s]} tone="mint" delay={1.2} />
    </g>
  );
}

export function HotelKeyCardVisual({ caption }: { caption: string }) {
  return <StoryPlayer caption={caption} scenes={HOTEL_SCENES} viewBox="0 0 640 302" sceneMs={8500} render={(s) => <HotelScene s={s} />} />;
}

/* ======================================================================
   2. HOW: policy fields and the evaluation flow
   ====================================================================== */

const HOW_SCENES = [
  { label: "1. Policy document", note: "A policy is a JSON document with a Version and one or more Statements." },
  { label: "2. Inside a statement", note: "Each statement sets an Effect, the Actions, the Resources, and optionally a Condition." },
  { label: "3. Evaluation", note: "AWS checks for an applicable explicit Deny first. Then it looks for an applicable Allow." },
  { label: "4. Three outcomes", note: "An explicit Deny overrides an Allow. With no applicable Allow, access is denied." },
] as const;

function JsonCard({ lines, hl, lineH }: { lines: string[]; hl: number[]; lineH: number }) {
  return (
    <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
      <rect x="20" y="14" width="300" height={lines.length * lineH + 30} rx="10" className="fill-background/70 stroke-amber/70" strokeWidth="2" />
      {lines.map((t, i) => (
        <g key={t + i}>
          {hl.includes(i) ? <rect x="26" y={44 + i * lineH - 16} width="288" height="22" rx="5" className="fill-amber/15" /> : null}
          <text x="34" y={44 + i * lineH} className={`${hl.includes(i) ? "fill-amber font-bold" : "fill-muted-foreground"} font-mono text-[10.5px]`} style={{ whiteSpace: "pre" }}>{t}</text>
        </g>
      ))}
    </motion.g>
  );
}

function FieldCard({ y, title, text, tone = "mint", delay }: { y: number; title: string; text: string; tone?: Tone; delay: number }) {
  return (
    <motion.g initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}>
      <rect x="372" y={y} width="252" height="46" rx="10" className={T[tone].ink} strokeWidth="2" />
      <text x="388" y={y + 20} className={`${T[tone].text} font-mono text-[11.5px] font-bold`}>{title}</text>
      <text x="388" y={y + 36} className="fill-foreground/80 font-mono text-[10px]">{text}</text>
    </motion.g>
  );
}

function FieldsScene({ s }: { s: number }) {
  if (s === 0) {
    const lines = ["{", '  "Version": "2012-10-17",', '  "Statement": [', "    { first rule },", "    { second rule }", "  ]", "}"];
    return (
      <g>
        <JsonCard lines={lines} hl={[1, 2]} lineH={28} />
        <Line d="M320 68 L372 82" tone="mint" delay={0.5} />
        <Line d="M320 96 L372 140" tone="mint" delay={0.7} />
        <FieldCard y={59} title="Version" text="Policy language version" delay={0.6} />
        <FieldCard y={117} title="Statement" text="One or more permission rules" delay={0.8} />
        <Pill x={320} y={270} w={470} text="A policy is a JSON document of permission rules" tone="mint" delay={1.2} />
      </g>
    );
  }
  const lines = ["{", '  "Effect": "Allow",', '  "Action": "ec2:DescribeInstances",', '  "Resource": "*",', '  "Condition": { ... }', "}"];
  const cards = [
    { title: "Effect", text: "Allow or Deny", tone: "mint" as Tone },
    { title: "Action", text: "AWS API operations", tone: "mint" as Tone },
    { title: "Resource", text: "Resources the rules apply to", tone: "mint" as Tone },
    { title: "Condition", text: "Optional restrictions", tone: "muted" as Tone },
  ];
  return (
    <g>
      <JsonCard lines={lines} hl={[1, 2, 3, 4]} lineH={34} />
      {cards.map((c, i) => (
        <g key={c.title}>
          <Line d={`M320 ${78 + i * 34 - 4} L372 ${20 + i * 58 + 23}`} tone={c.tone} delay={0.4 + i * 0.2} />
          <FieldCard y={20 + i * 58} title={c.title} text={c.text} tone={c.tone} delay={0.5 + i * 0.2} />
        </g>
      ))}
      <Pill x={320} y={270} w={470} text="Each statement says what is allowed or denied, and where" tone="mint" delay={1.4} />
    </g>
  );
}

function Node({ x, y, w, h, tone, title, sub, delay, dashed = false }: { x: number; y: number; w: number; h: number; tone: Tone; title: string; sub?: string; delay: number; dashed?: boolean }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ delay, type: "spring", stiffness: 200, damping: 15 }}>
      <rect x={x} y={y} width={w} height={h} rx="10" className={T[tone].ink} strokeWidth="2" strokeDasharray={dashed ? "6 4" : undefined} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -1 : 4)} textAnchor="middle" className={`${T[tone].text} font-mono text-[11px] font-bold`}>{title}</text>
      {sub ? <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" className="fill-foreground/70 font-mono text-[9.5px]">{sub}</text> : null}
    </motion.g>
  );
}

function FlowScene() {
  return (
    <g>
      <Line d="M106 125 H150" tone="amber" delay={0.4} dashed={false} />
      <Line d="M280 125 H330" tone="amber" delay={0.9} dashed={false} />
      <Line d="M460 125 H510" tone="mint" delay={1.4} dashed={false} />
      <Line d="M215 155 V200" tone="red" delay={1.0} dashed={false} />
      <Line d="M395 155 V200" tone="red" delay={1.6} dashed={false} />
      <Flow d="M106 125 H510" tone="mint" count={2} dur={3.4} delay={2} />

      <Node x={14} y={100} w={92} h={50} tone="muted" title="API request" delay={0.1} />
      <Node x={150} y={95} w={130} h={60} tone="amber" title="Explicit Deny?" sub="applicable to it" delay={0.3} />
      <Node x={330} y={95} w={130} h={60} tone="amber" title="Allow applies?" sub="applicable policies" delay={0.8} />
      <Node x={510} y={100} w={110} h={50} tone="mint" title="Allowed" delay={1.3} />
      <Node x={150} y={200} w={130} h={46} tone="red" title="Denied" delay={0.9} />
      <Node x={330} y={200} w={130} h={46} tone="red" title="Implicit deny" delay={1.5} />

      <Tag x={305} y={127} text="No" tone="muted" delay={1.0} />
      <Tag x={485} y={127} text="Yes" tone="mint" delay={1.5} />
      <Tag x={215} y={179} text="Yes" tone="red" delay={1.1} />
      <Tag x={395} y={179} text="No" tone="red" delay={1.7} />
      <Pill x={320} y={270} w={470} text="Explicit Deny is checked first, then the Allows" tone="mint" delay={2} />
    </g>
  );
}

function OutcomeCard({ x, title, chips, result, ok, line1, line2, delay }: { x: number; title: string; chips: { text: string; tone: Tone }[]; result: string; ok: boolean; line1: string; line2: string; delay: number }) {
  const tone: Tone = ok ? "mint" : "red";
  return (
    <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <rect x={x} y="24" width="190" height="220" rx="12" className="fill-background/40 stroke-hairline" strokeWidth="1.6" />
      <text x={x + 95} y="48" textAnchor="middle" className="fill-foreground font-mono text-[11px] font-bold">{title}</text>
      {chips.map((c, i) => (
        <Mini key={c.text} x={x + 30} y={62 + i * 34} w={130} h={26} tone={c.tone} text={c.text} delay={delay + 0.2 + i * 0.2} size={10.5} />
      ))}
      <Line d={`M${x + 95} 132 V152`} tone={tone} delay={delay + 0.7} dashed={false} />
      <Mini x={x + 30} y={154} w={130} h={34} tone={tone} text={result} delay={delay + 0.9} size={12} />
      <Tick cx={x + 172} cy={160} bad={!ok} delay={delay + 1.2} />
      <text x={x + 95} y="212" textAnchor="middle" className="fill-foreground/80 font-mono text-[10px]">{line1}</text>
      <text x={x + 95} y="227" textAnchor="middle" className="fill-foreground/80 font-mono text-[10px]">{line2}</text>
    </motion.g>
  );
}

function OutcomesScene() {
  return (
    <g>
      <OutcomeCard x={10} title="1. Allow and Deny" chips={[{ text: "Allow", tone: "mint" }, { text: "explicit Deny", tone: "red" }]} result="Denied" ok={false} line1="Explicit Deny wins" line2="over any Allow" delay={0.1} />
      <OutcomeCard x={225} title="2. Only an Allow" chips={[{ text: "Allow", tone: "mint" }]} result="Allowed" ok line1="An applicable Allow" line2="permits the request" delay={0.5} />
      <OutcomeCard x={440} title="3. Nothing applies" chips={[{ text: "No Allow matches", tone: "muted" }]} result="Denied" ok={false} line1="Implicit deny: no Allow" line2="means no access" delay={0.9} />
      <Pill x={320} y={270} w={470} text="Default deny. An explicit Deny overrides an Allow" tone="mint" delay={1.8} />
    </g>
  );
}

function HowScene({ s }: { s: number }) {
  if (s <= 1) return <FieldsScene s={s} />;
  return s === 2 ? <FlowScene /> : <OutcomesScene />;
}

export function PolicyHowVisual({ caption }: { caption: string }) {
  return <StoryPlayer caption={caption} scenes={HOW_SCENES} viewBox="0 0 640 306" sceneMs={8500} render={(s) => <HowScene s={s} />} />;
}

/* ======================================================================
   3. EXAMPLE: Terraform builds and attaches a least-privilege policy
   ====================================================================== */

const TF_SCENES = [
  { label: "1. Policy document", note: "The aws_iam_policy_document data source builds the JSON policy. Nothing is created in AWS yet." },
  { label: "2. aws_iam_policy", note: "The aws_iam_policy resource creates the actual policy in AWS." },
  { label: "3. aws_iam_group", note: "The aws_iam_group resource creates the group." },
  { label: "4. Attachment", note: "The aws_iam_group_policy_attachment resource attaches the policy to the group. The group has no members yet." },
] as const;

function TfScene({ s }: { s: number }) {
  const blocks = [
    { y: 74, head: 'data "aws_iam_policy_document"', note: "# builds the JSON policy" },
    { y: 116, head: 'resource "aws_iam_policy"', note: "# creates the policy in AWS" },
    { y: 158, head: 'resource "aws_iam_group"', note: "# creates the group" },
    { y: 200, head: 'resource "aws_iam_group_policy_attachment"', note: "# attaches policy to group" },
  ];
  const pills = ["Only a JSON document so far", "A real policy now exists in the account", "A group now exists, with no permissions yet", "Policy attached. No members, so no one receives it yet"];
  const card = (key: string, x: number, w: number, children: ReactNode, delay: number, dashed = false) => (
    <motion.g key={key} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ delay, type: "spring", stiffness: 180, damping: 14 }}>
      <rect x={x} y="100" width={w} height="92" rx="10" className={dashed ? "fill-none stroke-muted-foreground/60" : T.mint.ink} strokeWidth="2" strokeDasharray={dashed ? "6 4" : undefined} />
      {children}
    </motion.g>
  );
  return (
    <g>
      <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <rect x="14" y="40" width="288" height="196" rx="10" className="fill-background/70 stroke-amber/70" strokeWidth="2" />
        <rect x="14" y="40" width="288" height="24" rx="10" className="fill-amber/15" />
        <circle cx="28" cy="52" r="3" className="fill-amber/70" />
        <circle cx="40" cy="52" r="3" className="fill-amber/50" />
        <circle cx="52" cy="52" r="3" className="fill-amber/30" />
        <text x="290" y="56" textAnchor="end" className="fill-amber font-mono text-[10.5px] font-bold">main.tf</text>
        {blocks.map((b, i) => (
          <g key={b.head} opacity={s === i ? 1 : 0.55}>
            {s === i ? <rect x="20" y={b.y - 13} width="276" height="34" rx="6" className="fill-amber/15" /> : null}
            <text x="26" y={b.y} className="fill-foreground font-mono text-[9.5px] font-bold">{b.head}</text>
            <text x="26" y={b.y + 15} className="fill-muted-foreground font-mono text-[9.5px]">{b.note}</text>
          </g>
        ))}
      </motion.g>

      <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <rect x="316" y="40" width="310" height="196" rx="12" className={`${T.mint.box} fill-background/40`} strokeWidth="2" />
        <text x="471" y="62" textAnchor="middle" className="fill-mint font-mono text-[11px] font-bold uppercase tracking-[0.18em]">AWS account</text>
      </motion.g>

      <Line d="M302 138 H316" tone="amber" delay={0.2} />

      {s === 0 ? (
        <>
          {card("doc", 340, 130, (
            <>
              <Doc x={405} y={136} tone="muted" delay={0.7} />
              <text x="405" y="174" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px] font-bold">JSON only</text>
            </>
          ), 0.6, true)}
          {["ec2:DescribeInstances", "ec2:DescribeVpcs"].map((t, i) => (
            <Mini key={t} x={486} y={106 + i * 42} w={128} h={32} tone="mint" text={t} delay={0.9 + i * 0.25} size={9} />
          ))}
        </>
      ) : null}

      {s >= 1 ? (
        <>
          {card("policy", 330, 128, (
            <>
              <Doc x={394} y={134} tone="mint" delay={s === 1 ? 0.8 : 0.1} />
              <text x="394" y="172" textAnchor="middle" className="fill-mint font-mono text-[9px] font-bold">aws-learning-ec2-read</text>
              <text x="394" y="184" textAnchor="middle" className="fill-foreground/60 font-mono text-[8.5px]">IAM policy</text>
            </>
          ), s === 1 ? 0.6 : 0.1)}
        </>
      ) : null}

      {s >= 2 ? (
        <>
          {card("group", 494, 120, (
            <>
              <Person x={524} y={140} tone="muted" scale={1.4} />
              <Person x={554} y={140} tone="muted" scale={1.4} />
              <Person x={584} y={140} tone="muted" scale={1.4} />
              <text x="554" y="166" textAnchor="middle" className="fill-mint font-mono text-[9px] font-bold">aws-learning-</text>
              <text x="554" y="178" textAnchor="middle" className="fill-mint font-mono text-[9px] font-bold">policy-demo</text>
            </>
          ), s === 2 ? 0.6 : 0.1)}
        </>
      ) : null}

      {s === 3 ? (
        <>
          <Line d="M458 146 H494" tone="mint" delay={0.4} dashed={false} />
          <Flow d="M458 146 H494" tone="mint" count={2} dur={1.2} delay={1} />
          <Tag x={476} y={86} text="attached" tone="mint" delay={0.9} />
          <Tag x={554} y={212} text="no members yet" tone="amber" delay={1.2} />
        </>
      ) : null}

      <Pill x={320} y={250} w={560} text={pills[s]} tone={s === 3 ? "amber" : "mint"} delay={1.2} />
    </g>
  );
}

export function PolicyTerraformVisual({ caption }: { caption: string }) {
  return <StoryPlayer caption={caption} scenes={TF_SCENES} viewBox="0 0 640 286" sceneMs={8500} render={(s) => <TfScene s={s} />} />;
}
