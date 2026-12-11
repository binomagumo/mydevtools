"use client";

import { useState } from "react";
import { FileDiff } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { diffLines, type DiffLine } from "@/lib/compare";

export default function CodeDiffPage() {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [lines, setLines] = useState<DiffLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function compare() {
    if (!before && !after) {
      setError("Enter code on at least one side.");
      setLines(null);
      return;
    }
    try {
      setLines(diffLines(before, after));
      setError(null);
    } catch (err) {
      setLines(null);
      setError(err instanceof Error ? err.message : "Unable to compare these files.");
    }
  }

  function clear() {
    setBefore("");
    setAfter("");
    setLines(null);
    setError(null);
  }

  const changed = lines?.filter((line) => line.kind !== "same").length ?? 0;
  const copyValue = lines?.map((line) => `${line.kind === "added" ? "+" : line.kind === "removed" ? "-" : " "}${line.text}`).join("\n") ?? "";

  return (
    <ToolLayout>
      <ToolHeader icon={FileDiff} title="Code Diff" description="Compare two versions of a file line by line." />
      <ToolWorkspace>
        <DualPanelWorkspace
          input={<ToolPanel label="Original"><ToolEditor value={before} onChange={setBefore} aria-label="Original code" placeholder="Paste the original code" /></ToolPanel>}
          output={<ToolPanel label="Updated"><ToolEditor value={after} onChange={setAfter} aria-label="Updated code" placeholder="Paste the updated code" /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="Comparison failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={compare}>Compare</Button>
        <CopyButton value={copyValue} disabled={!lines} />
        <Button variant="secondary" onClick={clear}>Clear</Button>
      </ToolActions>
      {lines ? (
        <section className="mt-5 min-w-0 overflow-hidden rounded-lg border border-border bg-panel" aria-live="polite">
          <div className="border-b border-border px-4 py-3 text-sm font-medium text-foreground">
            {changed === 0 ? "No differences" : `${changed} changed line${changed === 1 ? "" : "s"}`}
          </div>
          <div className="max-h-[560px] overflow-auto">
            <div className="w-max min-w-full py-2 font-mono text-[13px] leading-6 text-foreground whitespace-pre">
              {lines.map((line, index) => (
                <div key={index} className={line.kind === "added" ? "bg-success/10 text-success" : line.kind === "removed" ? "bg-error/10 text-error" : "text-secondary"}>
                  <span className="inline-block w-10 select-none px-2 text-right text-muted">{line.beforeLine ?? ""}</span>
                  <span className="inline-block w-10 select-none border-r border-border px-2 text-right text-muted">{line.afterLine ?? ""}</span>
                  <span className="inline-block w-6 select-none text-center">{line.kind === "added" ? "+" : line.kind === "removed" ? "−" : " "}</span>
                  <span className="pr-4">{line.text || " "}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </ToolLayout>
  );
}
