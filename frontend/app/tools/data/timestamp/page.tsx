"use client";

import { useState } from "react";
import { Clock3 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

type Result = { seconds: string; milliseconds: string; iso: string; local: string };

export default function TimestampPage() {
  const [input, setInput] = useState("");
  const [unit, setUnit] = useState<"seconds" | "milliseconds">("seconds");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  function convert(value = input, numericUnit = unit) {
    if (!value.trim()) {
      setResult(null);
      setError("Enter a Unix timestamp or ISO 8601 date.");
      return;
    }

    const trimmed = value.trim();
    const numeric = /^-?\d+(?:\.\d+)?$/.test(trimmed);
    const milliseconds = numeric
      ? Number(trimmed) * (numericUnit === "seconds" ? 1000 : 1)
      : Date.parse(trimmed);
    const date = new Date(milliseconds);

    if (!Number.isFinite(milliseconds) || Number.isNaN(date.getTime())) {
      setResult(null);
      setError("Enter a valid timestamp or ISO 8601 date within the supported date range.");
      return;
    }

    setResult({
      seconds: String(milliseconds / 1000),
      milliseconds: String(milliseconds),
      iso: date.toISOString(),
      local: date.toLocaleString(undefined, { timeZoneName: "short" }),
    });
    setError(null);
  }

  function useNow() {
    const now = String(Date.now());
    setInput(now);
    setUnit("milliseconds");
    convert(now, "milliseconds");
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Clock3} title="Timestamp Converter" description="Convert Unix seconds, milliseconds, and ISO 8601 dates." />
      <ToolWorkspace>
        <ToolPanel label="Timestamp or ISO date">
          <div className="space-y-4 px-4 py-4">
            <input
              aria-label="Timestamp or ISO date"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") convert(); }}
              placeholder="1700000000 or 2023-11-14T22:13:20Z"
              className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent"
            />
            <label className="flex flex-wrap items-center gap-2 text-sm text-secondary">
              Numeric input is in
              <select
                value={unit}
                onChange={(event) => setUnit(event.target.value as "seconds" | "milliseconds")}
                className="rounded-md border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="seconds">seconds</option>
                <option value="milliseconds">milliseconds</option>
              </select>
            </label>
          </div>
        </ToolPanel>
        {result ? (
          <ToolPanel label="Converted date" panelClassName="mt-4 min-h-0">
            <dl className="grid gap-4 px-4 py-4 sm:grid-cols-2">
              {(["seconds", "milliseconds", "iso", "local"] as const).map((key) => (
                <div key={key} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted">{key === "iso" ? "ISO 8601 (UTC)" : key === "local" ? "Local time" : `Unix ${key}`}</dt>
                  <dd className="mt-1 flex min-w-0 items-start gap-2">
                    <code className="min-w-0 flex-1 break-all text-sm text-foreground">{result[key]}</code>
                    <CopyButton value={result[key]} />
                  </dd>
                </div>
              ))}
            </dl>
          </ToolPanel>
        ) : null}
      </ToolWorkspace>
      {error ? <ToolAlert title="Conversion failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={() => convert()}>Convert</Button>
        <Button variant="secondary" onClick={useNow}>Use current time</Button>
        <Button variant="secondary" onClick={() => { setInput(""); setResult(null); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
