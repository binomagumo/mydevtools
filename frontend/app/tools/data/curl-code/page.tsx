"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

type Language = "javascript" | "python" | "csharp";

export default function CurlCodePage() {
  const [command, setCommand] = useState("");
  const [language, setLanguage] = useState<Language>("javascript");
  const [output, setOutput] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function convert() {
    setOutput("");
    setWarnings([]);
    setError(null);
    if (!command.trim()) { setError("Enter a cURL command."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/tools/curl", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command, language }) });
      const result = await response.json() as { code?: string; warnings?: string[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Conversion failed.");
      setOutput(result.code ?? "");
      setWarnings(result.warnings ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Conversion failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ToolLayout>
      <ToolHeader icon={FileText} title="cURL to Code" description="Convert a cURL command to fetch, Python requests, or C# HttpClient code." />
      <ToolWorkspace>
        <label className="mb-4 block text-sm text-secondary">Output language
          <select aria-label="Output language" value={language} onChange={(event) => { setLanguage(event.target.value as Language); setOutput(""); setWarnings([]); }} className="ml-2 rounded-md border border-border bg-panel px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"><option value="javascript">JavaScript fetch</option><option value="python">Python requests</option><option value="csharp">C# HttpClient</option></select>
        </label>
        <DualPanelWorkspace
          input={<ToolPanel label="cURL command"><ToolEditor value={command} onChange={(value) => { setCommand(value); setOutput(""); setWarnings([]); }} aria-label="cURL command" placeholder="curl -X POST https://example.com/api -d 'name=Ada'" /></ToolPanel>}
          output={<ToolPanel label="Generated code"><ToolOutput value={output} emptyDescription="Convert a cURL command to see code." /></ToolPanel>}
        />
        <p className="mt-3 text-xs text-muted">Commands are processed on this site&apos;s server. Remove credentials before pasting.</p>
        {warnings.length > 0 ? <div className="mt-4 rounded-lg border border-warning/20 bg-warning/10 px-4 py-3 text-sm text-warning" role="status"><p className="font-medium">Conversion notes</p><ul className="mt-2 list-disc pl-5">{warnings.map((warning, index) => <li key={`${warning}-${index}`}>{warning}</li>)}</ul></div> : null}
      </ToolWorkspace>
      {error ? <ToolAlert title="Conversion failed" message={error} /> : null}
      <ToolActions>
        <Button disabled={loading} onClick={() => void convert()}>{loading ? "Converting..." : "Convert cURL"}</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={() => { setCommand(""); setOutput(""); setWarnings([]); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
