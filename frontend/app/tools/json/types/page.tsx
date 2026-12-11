"use client";

import { useState } from "react";
import { FileJson2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

type Language = "typescript" | "csharp";

export default function JsonTypesPage() {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<Language>("typescript");
  const [typeName, setTypeName] = useState("Root");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setOutput("");
    setError(null);
    if (!input.trim()) { setError("Enter a JSON sample."); return; }
    if (!/^[A-Za-z_][A-Za-z_0-9]*$/.test(typeName)) { setError("Use a valid type name, such as UserProfile."); return; }
    try { JSON.parse(input); }
    catch { setError("Enter valid JSON."); return; }

    setLoading(true);
    try {
      const response = await fetch("/api/tools/json-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sample: input, language, typeName }) });
      const result = await response.json() as { code?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not generate types.");
      setOutput(result.code ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate types.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ToolLayout>
      <ToolHeader icon={FileJson2} title="JSON to Types" description="Infer TypeScript interfaces or C# classes from a JSON sample. Review types before using them." />
      <ToolWorkspace>
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="text-sm text-secondary">Language
            <select aria-label="Output language" value={language} onChange={(event) => { setLanguage(event.target.value as Language); setOutput(""); }} className="ml-2 rounded-md border border-border bg-panel px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"><option value="typescript">TypeScript</option><option value="csharp">C#</option></select>
          </label>
          <label className="text-sm text-secondary">Root type name
            <input aria-label="Root type name" value={typeName} onChange={(event) => { setTypeName(event.target.value); setOutput(""); }} className="ml-2 rounded-md border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent" />
          </label>
        </div>
        <DualPanelWorkspace
          input={<ToolPanel label="JSON sample"><ToolEditor value={input} onChange={(value) => { setInput(value); setOutput(""); }} aria-label="JSON sample" placeholder='{"id":1,"name":"Ada"}' /></ToolPanel>}
          output={<ToolPanel label="Generated types"><ToolOutput value={output} emptyDescription="Generate types from your JSON sample." /></ToolPanel>}
        />
        <p className="mt-3 text-xs text-muted">JSON samples are processed on this site&apos;s server. Remove sensitive data before pasting.</p>
      </ToolWorkspace>
      {error ? <ToolAlert title="Generation failed" message={error} /> : null}
      <ToolActions>
        <Button disabled={loading} onClick={() => void generate()}>{loading ? "Generating..." : "Generate types"}</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
