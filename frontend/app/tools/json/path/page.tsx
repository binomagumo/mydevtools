"use client";

import { useState } from "react";
import { ScanSearch } from "lucide-react";
import { JSONPath } from "jsonpath-plus";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

export default function JsonPathPage() {
  const [input, setInput] = useState("");
  const [path, setPath] = useState("$.items[*].name");
  const [output, setOutput] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function run() {
    setOutput("");
    setCount(null);
    setError(null);
    if (!input.trim() || !path.trim()) {
      setError("Enter JSON and a JSONPath expression.");
      return;
    }
    if (input.length > 200_000 || path.length > 500) {
      setError("Keep JSON under 200 KB and the expression under 500 characters.");
      return;
    }
    try {
      const json = JSON.parse(input);
      const matches = JSONPath({ path, json, resultType: "all", eval: "safe" }) as Array<{ path: string; value: unknown }>;
      setCount(matches.length);
      setOutput(JSON.stringify(matches.slice(0, 200).map(({ path: location, value }) => ({ path: location, value })), null, 2));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not evaluate JSONPath.");
    }
  }

  return (
    <ToolLayout>
      <ToolHeader icon={ScanSearch} title="JSONPath Tester" description="Find values in JSON with paths, wildcards, and filters." />
      <ToolWorkspace>
        <label className="mb-4 block text-sm text-secondary">JSONPath expression
          <input aria-label="JSONPath expression" value={path} onChange={(event) => { setPath(event.target.value); setOutput(""); setCount(null); }} className="mt-1 block w-full rounded-md border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent" />
        </label>
        <DualPanelWorkspace
          input={<ToolPanel label="JSON input"><ToolEditor value={input} onChange={(value) => { setInput(value); setOutput(""); setCount(null); }} aria-label="JSON input" placeholder='{"items":[{"name":"Ada"}]}' /></ToolPanel>}
          output={<ToolPanel label="Matches"><ToolOutput value={output} emptyDescription="Run a JSONPath expression to see matches and their locations." /></ToolPanel>}
        />
        {count !== null ? <p className="mt-3 text-sm text-secondary" role="status">{count} match{count === 1 ? "" : "es"}{count > 200 ? "; showing first 200" : ""}</p> : null}
      </ToolWorkspace>
      {error ? <ToolAlert title="JSONPath failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={run}>Run JSONPath</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setCount(null); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
