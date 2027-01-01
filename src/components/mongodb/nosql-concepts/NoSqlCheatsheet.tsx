import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  FileText,
  KeyRound,
  Network,
  Server,
  Table2,
  X,
} from "lucide-react";

import { Card, Chip, MONO, ROW, Snippet, TEXT } from "@/components/cheatsheet/primitives";
import { cn } from "@/lib/utils";

import { highlight } from "../highlight";

/** One page reference for lessons 1.1 to 1.8. */

const BOX = {
  violet: "rounded-lg border border-violet/70 bg-violet/5 p-2",
  amber: "rounded-lg border border-amber/70 bg-amber/5 p-2",
  mint: "rounded-lg border border-mint/70 bg-mint/5 p-2",
  rose: "rounded-lg border border-rose-500/70 bg-rose-500/5 p-2",
};
const LABEL = "text-[13px] font-semibold text-foreground";
const NOTE = "text-xs leading-snug text-muted-foreground";

function Down() {
  return <ArrowDown aria-hidden="true" className="mx-auto my-1 size-4 text-muted-foreground/70" />;
}

/** The level, then the name of this one, kept apart so they do not read as one phrase. */
function Level({ kind, name }: { kind: string; name?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
        {kind}
      </span>
      {name && <Chip tone="violet">{name}</Chip>}
    </p>
  );
}

const DOCUMENTS = [
  ["_id: 1", 'name: "Laptop"', 'ram: "16GB"'],
  ["_id: 2", 'name: "T shirt"', 'size: "L"'],
];

function Hierarchy() {
  return (
    <Card title="Where data lives">
      <figure aria-label="A deployment holds databases, a database holds collections, a collection holds documents and a document holds fields.">
        <div className={BOX.violet}>
          <Level kind="Deployment" />
          <div className={cn(BOX.violet, "mt-2")}>
            <Level kind="Database" name="retail" />
            <div className={cn(BOX.violet, "mt-2")}>
              <Level kind="Collection" name="products" />
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {DOCUMENTS.map((fields) => (
                  <div key={fields[0]} className="rounded-lg border border-mint/70 bg-surface p-2">
                    <Level kind="Document" />
                    <div className="mt-1.5 border-t border-mint/40 pt-1.5">
                      {fields.map((field) => (
                        <p key={field} className={MONO}>
                          {field}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <figcaption className={cn(TEXT, "mt-3")}>
          The namespace is <span className={MONO}>retail.products</span>. Documents in one
          collection can have different fields.
        </figcaption>
      </figure>
    </Card>
  );
}

const MODELS = [
  { icon: KeyRound, name: "Key value", shape: "session:101 → active", use: "Lookup by one key" },
  {
    icon: FileText,
    name: "Document",
    shape: "{ name, specs: { } }",
    use: "Nested, varied records",
  },
  {
    icon: Table2,
    name: "Wide column",
    shape: "device 7 → t1, t2, t3",
    use: "Heavy writes, known reads",
  },
  { icon: Network, name: "Graph", shape: "Carol → bought → Laptop", use: "Follow relationships" },
];

function Models() {
  return (
    <Card title="Four NoSQL models">
      <div className="grid grid-cols-2 gap-2">
        {MODELS.map(({ icon: Icon, name, shape, use }) => (
          <div key={name} className={BOX.violet}>
            <p className={cn(LABEL, "flex items-center gap-1.5")}>
              <Icon aria-hidden="true" className="size-4 text-violet" />
              {name}
            </p>
            <p className={cn(MONO, "my-1 break-words")}>{shape}</p>
            <p className={NOTE}>{use}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

const CHOICES = [
  ["Fields differ per record", "MongoDB"],
  ["Data is read together", "MongoDB"],
  ["Foreign keys must hold", "Relational"],
  ["Many table reports", "Relational"],
] as const;

function Choose() {
  return (
    <Card title="Pick the database">
      {CHOICES.map(([need, tool]) => (
        <div key={need} className="flex items-center justify-between gap-2 py-1">
          <span className={TEXT}>{need}</span>
          <Chip tone={tool === "MongoDB" ? "mint" : "violet"}>{tool}</Chip>
        </div>
      ))}
      <p className={cn(NOTE, "mt-2 border-t border-hairline pt-2")}>
        Both support ACID transactions. Embedding copies data. Your application must update the
        copies.
      </p>
    </Card>
  );
}

const TYPES = [
  ['"Laptop"', "String"],
  ["20", "Int32"],
  ['Long("9000000000")', "Int64"],
  ['Decimal128("49.99")', "Exact money"],
  ["0.1", "Double"],
  ["ObjectId()", "Identifier"],
  ["ISODate()", "Date"],
  ["null", "Null"],
] as const;

const ORDER = ["null", "numbers", "strings", "objects", "ObjectId", "boolean", "date"];

function Types() {
  return (
    <Card title="BSON types">
      <div className="grid grid-cols-2 gap-x-3">
        {TYPES.map(([value, type]) => (
          <div key={type} className="border-t border-hairline/60 py-1.5">
            <p className={cn(MONO, "break-words")}>{value}</p>
            <p className={NOTE}>{type}</p>
          </div>
        ))}
      </div>
      <p className={cn(LABEL, "mb-1.5 mt-3")}>Ascending sort, common types</p>
      <div className="flex flex-wrap items-center gap-1">
        {ORDER.map((type, i) => (
          <span key={type} className="flex items-center gap-1">
            {i > 0 && <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground/70" />}
            <Chip tone="violet">{type}</Chip>
          </span>
        ))}
      </div>
      <p className={cn(NOTE, "mt-2")}>
        <span className={MONO}>$gt: 10</span> compares numbers only. It skips the string "30". An
        array sorts by its elements.
      </p>
    </Card>
  );
}

const ADDRESSES = [
  { type: "Home", city: "BluePort" },
  { type: "Work", city: "DataPort" },
];

function ElemMatch() {
  const [same, setSame] = useState(false);
  const typeHit = (a: (typeof ADDRESSES)[number]) => a.type === "Home";
  const cityHit = (a: (typeof ADDRESSES)[number]) => a.city === "DataPort";
  const found = same
    ? ADDRESSES.some((a) => typeHit(a) && cityHit(a))
    : ADDRESSES.some(typeHit) && ADDRESSES.some(cityHit);

  return (
    <Card title="Try it: match inside arrays">
      <p className={cn(TEXT, "mb-2")}>
        Find a <span className={MONO}>Home</span> address in <span className={MONO}>DataPort</span>.
      </p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {[
          [false, "Dot notation"],
          [true, "$elemMatch"],
        ].map(([value, label]) => (
          <button
            key={String(label)}
            type="button"
            aria-pressed={same === value}
            onClick={() => setSame(value as boolean)}
            className={cn(
              "rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors",
              same === value
                ? "border-mint/50 bg-mint/10 text-mint"
                : "border-hairline text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ADDRESSES.map((a, i) => (
          <div key={a.type} className={BOX.violet}>
            <p className={NOTE}>addresses[{i}]</p>
            <p className={cn(MONO, typeHit(a) && "text-mint")}>
              {a.type} {typeHit(a) && "✓"}
            </p>
            <p className={cn(MONO, cityHit(a) && "text-mint")}>
              {a.city} {cityHit(a) && "✓"}
            </p>
          </div>
        ))}
      </div>
      <p className={cn(found ? BOX.rose : BOX.mint, TEXT, "mt-2")} aria-live="polite">
        {found
          ? "Returns the customer. Two different elements passed one test each."
          : "Returns nothing. No single element passes both tests."}
      </p>
    </Card>
  );
}

function ReplicaSet() {
  return (
    <Card title="Replica set: copies">
      <figure aria-label="The application writes to the primary. Two secondaries copy its oplog.">
        <div className={cn(BOX.amber, "mx-auto max-w-44 text-center")}>
          <p className={LABEL}>Application</p>
        </div>
        <Down />
        <div className={cn(BOX.amber, "mx-auto max-w-44 text-center")}>
          <p className={LABEL}>Primary</p>
          <p className={NOTE}>writes, default reads</p>
        </div>
        <p className={cn(NOTE, "my-1 text-center")}>oplog copied asynchronously ↓</p>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className={BOX.amber}>
            <p className={LABEL}>Secondary</p>
          </div>
          <div className={BOX.amber}>
            <p className={LABEL}>Secondary</p>
          </div>
        </div>
        <figcaption className={cn(NOTE, "mt-2")}>
          Primary fails: a voting majority elects a new one. Writes wait until then.
        </figcaption>
      </figure>
    </Card>
  );
}

function Sharding() {
  return (
    <Card title="Sharded cluster: parts">
      <figure aria-label="mongos reads metadata from config servers and routes requests to shards. Each shard is a replica set.">
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className={BOX.amber}>
            <p className={LABEL}>mongos</p>
            <p className={NOTE}>routes</p>
          </div>
          <div className={BOX.amber}>
            <p className={LABEL}>Config servers</p>
            <p className={NOTE}>metadata</p>
          </div>
        </div>
        <Down />
        <div className="grid grid-cols-3 gap-2 text-center">
          {["A", "B", "C"].map((shard) => (
            <div key={shard} className={BOX.amber}>
              <Server aria-hidden="true" className="mx-auto mb-1 size-4 text-amber" />
              <p className={LABEL}>Shard {shard}</p>
              <p className={NOTE}>replica set</p>
            </div>
          ))}
        </div>
        <figcaption className={cn(NOTE, "mt-2")}>
          The shard key decides where data goes. A poor key overloads one shard.
        </figcaption>
      </figure>
    </Card>
  );
}

const SETTINGS = [
  ["Read preference", "Which member serves the read", "primary"],
  ["Read concern", "Which data the read may return", "local"],
  ["Write concern", "When a write is acknowledged", "majority"],
] as const;

function Settings() {
  return (
    <Card title="Three settings">
      {SETTINGS.map(([name, meaning, value]) => (
        <div key={name} className="flex items-center justify-between gap-2 py-1.5">
          <div className="min-w-0">
            <p className={LABEL}>{name}</p>
            <p className={NOTE}>{meaning}</p>
          </div>
          <Chip tone="amber">{value}</Chip>
        </div>
      ))}
      <p className={cn(NOTE, "mt-2 border-t border-hairline pt-2")}>
        These are the usual defaults. Some sets with arbiters use write concern 1.
      </p>
      <p className={cn(NOTE, "mt-1")}>
        CAP: during a network split, you cannot keep both full consistency and full availability.
      </p>
    </Card>
  );
}

const INSERT = `use stackblueprint_practice
db.customers.drop() // reset
db.customers.insertOne({
  name: "StackBlueprint",
  skills: ["SQL", "MongoDB"],
  addresses: [
    { type: "Home", city: "BluePort" },
    { type: "Work", city: "DataPort" }
  ]
})`;

const QUERY = `db.customers.find({ "addresses.city": "BluePort" })
db.customers.find({ "skills.0": "SQL" })
db.customers.find({
  addresses: { $elemMatch: { type: "Work", city: "DataPort" } }
})`;

const INSPECT = `db.runCommand({ ping: 1 })
db.hello()`;

const colour = (line: string) => highlight(line, "javascript");

function Patterns() {
  return (
    <Card title="Patterns to copy">
      <Snippet title="Insert one document" code={INSERT} highlight={colour} />
      <Snippet title="Query inside it" code={QUERY} highlight={colour} />
      <Snippet title="Check the deployment" code={INSPECT} highlight={colour} />
    </Card>
  );
}

const MISTAKES = [
  ["Flexible means no rules", "Add schema validation"],
  ["use creates a database", "The first write creates it"],
  ["A typo will raise an error", "A write creates the new collection"],
  ["Arrays can grow forever", "A document stops at 16 MiB"],
  ["Secondaries add write capacity", "Shard to spread writes"],
  ["Money fits a Double", "Use Decimal128"],
] as const;

function Mistakes() {
  return (
    <Card title="Common mistakes">
      <div className={ROW}>
        <Chip tone="rose">No</Chip>
        <Chip tone="mint">Yes</Chip>
      </div>
      {MISTAKES.map(([wrong, right]) => (
        <div key={wrong} className={ROW}>
          <span className={cn(NOTE, "flex items-start gap-1.5")}>
            <X aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-rose-500" />
            {wrong}
          </span>
          <span className={cn(TEXT, "flex items-start gap-1.5")}>
            <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-mint" />
            {right}
          </span>
        </div>
      ))}
    </Card>
  );
}

export default function NoSqlCheatsheet() {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface/40 px-3 py-2">
        <Chip tone="violet">Data model</Chip>
        <Chip tone="amber">Architecture</Chip>
        <Chip tone="mint">Do this</Chip>
        <Chip tone="rose">Watch out</Chip>
      </div>
      <Hierarchy />
      <div className="gap-4 lg:columns-2">
        <Models />
        <Choose />
        <Types />
        <ElemMatch />
        <ReplicaSet />
        <Sharding />
        <Settings />
        <Patterns />
        <Mistakes />
      </div>
    </div>
  );
}
