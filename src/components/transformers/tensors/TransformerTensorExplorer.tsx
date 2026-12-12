import { useState } from "react";

const TONES = ["bg-violet", "bg-sky-500", "bg-mint", "bg-amber"];

function Slider({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-xs">
        <span className="font-semibold">{label}</span>
        <span className="font-mono text-sm text-violet">{value}</span>
      </span>
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full cursor-pointer accent-violet"
      />
    </label>
  );
}

/** Interactive (B, T, C) tensor: one block per sequence, one row per token, one cell per feature. */
export function TransformerTensorExplorer({ caption }: { caption?: string }) {
  const [b, setB] = useState(2);
  const [t, setT] = useState(3);
  const [c, setC] = useState(4);

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      {caption ? (
        <figcaption className="border-b border-hairline bg-surface/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
      <div className="p-3 sm:p-4">
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          <span className="rounded-full border border-mint/40 bg-mint/10 px-2.5 py-0.5 text-mint">
            Tensor shape ({b}, {t}, {c})
          </span>
          <span className="rounded-full border border-hairline px-2.5 py-0.5">
            Total elements {b * t * c}
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Slider label="Batch size (B)" value={b} max={4} onChange={setB} />
          <Slider label="Sequence length (T)" value={t} max={5} onChange={setT} />
          <Slider label="Embedding dimension (C)" value={c} max={8} onChange={setC} />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Array.from({ length: b }, (_, s) => (
            <div key={s} className="rounded-lg border border-hairline p-2">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Sequence {s + 1}
              </p>
              <div className="space-y-1">
                {Array.from({ length: t }, (_, row) => (
                  <div key={row} className="flex items-center gap-1">
                    <span className="w-14 shrink-0 font-mono text-[10px] text-muted-foreground">
                      token {row + 1}
                    </span>
                    {Array.from({ length: c }, (_, col) => (
                      <span
                        key={col}
                        className={`h-5 min-w-0 flex-1 rounded ${TONES[s]}`}
                        style={{ opacity: 0.3 + (((row * 5 + col * 3 + s) % 7) / 7) * 0.7 }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-foreground/85">
          Each row represents a token. Each colored cell represents one numerical feature.
        </p>
      </div>
    </figure>
  );
}
