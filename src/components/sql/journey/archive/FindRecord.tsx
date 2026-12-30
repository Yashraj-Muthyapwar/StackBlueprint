import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SAMPLES } from "../samples";
import { searches } from "./chapters";

export function FindRecord() {
  const [many, choose] = useState(false);
  const [read, count] = useState(0);
  const [run, replay] = useState(0);
  const example = searches[Number(many)]!;
  const shelves = SAMPLES.orders.rows.map((r) => r[0]);
  const paths = [
    shelves,
    ["Root", ...(many ? ["Leaf 1", "Leaf 2"] : ["Leaf"]), ...example.rows.flat()],
  ];
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      count(8);
      return;
    }
    count(0);
    const timer = setInterval(
      () =>
        count((n) => {
          if (n >= 7) clearInterval(timer);
          return n + 1;
        }),
      580,
    );
    return () => clearInterval(timer);
  }, [many, run]);
  return (
    <section className="mt-6 space-y-5 rounded-xl border bg-card p-4 text-sm">
      <h3 className="font-bold text-base">Find one record</h3>
      <p>
        Each shelf holds one order on one page. The catalog has a root page and two leaf pages.
        Count each page once.
      </p>
      <div className="flex gap-2 flex-wrap">
        {searches.map((s, i) => (
          <Button
            key={s.name}
            variant={many === !!i ? "default" : "outline"}
            aria-pressed={many === !!i}
            onClick={() => choose(!!i)}
          >
            {s.name}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Replay search"
          onClick={() => replay((n) => n + 1)}
        >
          <RotateCcw />
        </Button>
      </div>
      <code className="block">{example.sql}</code>
      {paths.map((path, i) => (
        <div key={i}>
          <div className="flex justify-between font-semibold">
            <span>{i ? "Index on " + (many ? "amount" : "id") : "Sequential scan"}</span>
            <span>
              {Math.min(read, path.length)} {read === 1 ? "page" : "pages"}
            </span>
          </div>
          <div className="relative mt-2 flex gap-0.5 pt-10">
            <svg
              aria-hidden
              viewBox="0 0 42 44"
              className="absolute top-0 h-10 -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-300"
              style={{
                left: ((Math.max(1, Math.min(read, path.length)) - 0.5) / path.length) * 100 + "%",
              }}
            >
              <path
                d="M21 26L12 34L3 30M22 25L30 32L27 42"
                stroke="#936039"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M14 15L26 12L29 27L12 29Z" fill={i ? "#098e7b" : "#cc5923"} />
              <circle cx="24" cy="9" r="7" fill="#ecad70" />
              <path d="M16 10Q15 -3 29 3L32 6Z" fill="#8a492a" />
              <path
                d="M5 19L14 15M23 17L31 22L38 16"
                fill="none"
                stroke="#b86c40"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="M33 10H42V19H33Z" fill="#ffd265" />
            </svg>
            {path.map((v, j) => (
              <div key={v} className="min-w-0 flex-1 text-center">
                <div
                  className={
                    "flex h-11 items-center justify-center rounded border-b-4 border-amber-700 text-[11px] font-bold " +
                    (j >= read
                      ? "bg-muted"
                      : example.rows.flat().includes(v)
                        ? "bg-emerald-700 text-white"
                        : "bg-amber-100 text-amber-950")
                  }
                >
                  {v}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p>
        {many
          ? "Five orders match. Reading three catalog pages and five shelves costs more than scanning six shelves."
          : "The catalog points to shelf 4 for order 104, Bell. The scan checks all six shelves."}
      </p>
      <p className="text-muted-foreground">
        These are example page counts. PostgreSQL’s query planner estimates the cost and can choose
        a scan when many rows match.
      </p>
    </section>
  );
}
