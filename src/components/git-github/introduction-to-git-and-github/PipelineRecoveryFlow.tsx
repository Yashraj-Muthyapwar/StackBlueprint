import {
  FlowPlayer,
  type Fly,
  type Item,
  type Kind,
  type Scene,
} from "@/components/databricks/fundamentals/FlowPlayer";

/* One pipeline.py, three recorded versions, and the recovery of version 2. */

const LINE: Record<string, Kind> = {
  extract: "sky",
  transform: "violet",
  validate: "mint",
  load: "amber",
};
const VERSIONS = [
  "Version 1: Initial pipeline",
  "Version 2: Add data validation",
  "Version 3: Incorrect modification",
];

const file = (names: string[]): Item[] =>
  names.map((name) => ({ id: name, text: `${name}()`, kind: LINE[name] }));

const panels = (names: string[], recorded: number, works: boolean) => [
  { id: "file", title: "pipeline.py", span: 3 as const, items: file(names) },
  {
    id: "run",
    title: "Pipeline run",
    span: 3 as const,
    items: [
      works
        ? { id: "result", text: "Working", kind: "mint" as const }
        : { id: "result", text: "Failed", kind: "rose" as const },
    ],
  },
  {
    id: "history",
    title: "Project history",
    items: VERSIONS.slice(0, recorded).map((text, i) => ({
      id: `v${i + 1}`,
      text,
      kind: i === 2 ? ("rose" as const) : ("plain" as const),
    })),
  },
];

const record = (names: string[], version: number): Fly[] =>
  names.map((name) => ({
    from: name,
    to: `v${version}`,
    text: `${name}()`,
    kind: LINE[name],
  }));

const V1 = ["extract", "transform", "load"];
const V2 = ["extract", "transform", "validate", "load"];
const V3 = ["extract", "validate", "load"];

const scene: Scene = {
  eyebrow: "Watch the history",
  title: "Recover a working pipeline",
  board: "etl-project",
  steps: [
    {
      label: "Version 1",
      note: "The initial pipeline works. You record it as Version 1.",
      panels: panels(V1, 1, true),
      flights: record(V1, 1),
    },
    {
      label: "Version 2",
      note: "You add data validation. The pipeline still works, and you record Version 2.",
      panels: panels(V2, 2, true),
      flights: record(V2, 2),
    },
    {
      label: "Version 3",
      note: "The transformation step was accidentally removed. The run fails, and Version 3 records the mistake.",
      panels: panels(V3, 3, false),
      flights: record(V3, 3),
    },
    {
      label: "Recovery",
      note: "You retrieve the working code from Version 2. There is still only one pipeline.py.",
      panels: panels(V2, 3, true),
      flights: V2.map((name) => ({
        from: "v2",
        to: name,
        text: `${name}()`,
        kind: LINE[name],
      })),
    },
  ],
};

export const PipelineRecoveryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
