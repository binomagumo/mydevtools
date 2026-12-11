"use client";

import { useState } from "react";
import { Clock3 } from "lucide-react";
import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

const fields = ["Minute", "Hour", "Day of month", "Month", "Day of week"] as const;
const defaults = ["*/15", "*", "*", "*", "*"];

export default function CronPage() {
  const [expression, setExpression] = useState("*/15 * * * *");
  const [parts, setParts] = useState(defaults);
  const [explanation, setExplanation] = useState("");
  const [nextRuns, setNextRuns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  function explain(value = expression) {
    setError(null);
    setExplanation("");
    setNextRuns([]);
    if (value.trim().split(/\s+/).length !== 5) {
      setError("Enter a five-field cron expression: minute hour day month weekday.");
      return;
    }
    try {
      const interval = CronExpressionParser.parse(value, { currentDate: new Date(), tz: zone });
      const dates = interval.take(5).map((date) => date.toDate().toLocaleString(undefined, { timeZoneName: "short" }));
      setExplanation(cronstrue.toString(value, { use24HourTimeFormat: true }));
      setNextRuns(dates);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invalid cron expression.");
    }
  }

  function build() {
    const value = parts.map((part) => part.trim()).join(" ");
    setExpression(value);
    explain(value);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Clock3} title="Cron Builder" description="Build and explain five-field cron schedules, then preview the next runs." />
      <ToolWorkspace>
        <ToolPanel label="Build expression" panelClassName="min-h-0 sm:min-h-0">
          <div className="grid gap-3 px-4 py-4 grid-cols-2 sm:grid-cols-5">
            {fields.map((field, index) => <label key={field} className="min-w-0 text-xs text-secondary">{field}
              <input aria-label={field} value={parts[index]} onChange={(event) => setParts(parts.map((part, item) => item === index ? event.target.value : part))} className="mt-1 block w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent" />
            </label>)}
          </div>
          <p className="px-4 pb-4 text-xs text-muted">Use *, a number, a range (1-5), a list (1,3), or a step (*/15).</p>
        </ToolPanel>
        <div className="mt-4 flex flex-wrap gap-2"><Button onClick={build}>Build expression</Button></div>
        <label className="mt-5 block text-sm text-secondary">Cron expression
          <input aria-label="Cron expression" value={expression} onChange={(event) => { setExpression(event.target.value); setExplanation(""); setNextRuns([]); }} className="mt-1 block w-full rounded-md border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent" />
        </label>
        {explanation ? <ToolPanel label="Schedule" panelClassName="mt-4 min-h-0 sm:min-h-0">
          <div className="space-y-3 px-4 py-4">
            <p className="text-sm font-medium text-foreground">{explanation}</p>
            <p className="text-xs text-muted">Next runs in {zone}</p>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-secondary">{nextRuns.map((run, index) => <li key={`${run}-${index}`}>{run}</li>)}</ol>
          </div>
        </ToolPanel> : null}
      </ToolWorkspace>
      {error ? <ToolAlert title="Invalid cron expression" message={error} /> : null}
      <ToolActions>
        <Button onClick={() => explain()}>Explain & preview</Button>
        <CopyButton value={expression} />
        <Button variant="secondary" onClick={() => { setParts(defaults); setExpression(""); setExplanation(""); setNextRuns([]); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
