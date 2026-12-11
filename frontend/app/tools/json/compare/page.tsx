"use client";

import { useState } from "react";
import { GitCompareArrows } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { compareJson, type JsonChange } from "@/lib/compare";

export default function JsonComparePage() {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [changes, setChanges] = useState<JsonChange[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function compare() {
    if (!before.trim() || !after.trim()) {
      setError("Enter JSON on both sides.");
      setChanges(null);
      return;
    }
    try {
      setChanges(compareJson(JSON.parse(before), JSON.parse(after)));
      setError(null);
    } catch {
      setChanges(null);
      setError("One or both inputs are not valid JSON.");
    }
  }

  function clear() {
    setBefore("");
    setAfter("");
    setChanges(null);
    setError(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={GitCompareArrows} title="JSON Compare" description="Find changed values in two JSON documents." />
      <ToolWorkspace>
        <DualPanelWorkspace
          input={<ToolPanel label="Original"><ToolEditor value={before} onChange={setBefore} aria-label="Original JSON" placeholder='{"name":"old"}' /></ToolPanel>}
          output={<ToolPanel label="Updated"><ToolEditor value={after} onChange={setAfter} aria-label="Updated JSON" placeholder='{"name":"new"}' /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="Comparison failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={compare}>Compare</Button>
        <CopyButton value={changes ? JSON.stringify(changes, null, 2) : ""} disabled={!changes?.length} />
        <Button variant="secondary" onClick={clear}>Clear</Button>
      </ToolActions>
      {changes !== null ? (
        <section className="mt-5 min-w-0 overflow-hidden rounded-lg border border-border bg-panel" aria-live="polite">
          <div className="border-b border-border px-4 py-3 text-sm font-medium text-foreground">
            {changes.length === 0 ? "No differences" : `${changes.length} difference${changes.length === 1 ? "" : "s"}`}
          </div>
          {changes.length > 0 ? (
            <ul className="divide-y divide-border">
              {changes.map((change, index) => (
                <li key={`${change.path}-${index}`} className="grid gap-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_6rem_minmax(0,2fr)] sm:items-start">
                  <code className="break-all text-foreground">{change.path}</code>
                  <span className={change.kind === "added" ? "text-success" : change.kind === "removed" ? "text-error" : "text-warning"}>{change.kind}</span>
                  <code className="min-w-0 whitespace-pre-wrap break-all text-secondary">
                    {change.kind === "added" ? JSON.stringify(change.after) : change.kind === "removed" ? JSON.stringify(change.before) : `${JSON.stringify(change.before)} → ${JSON.stringify(change.after)}`}
                  </code>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </ToolLayout>
  );
}
