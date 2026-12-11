"use client";

import { useCallback, useState } from "react";
import { Table2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { csvToJson, jsonToCsv } from "@/lib/csv";
import { useSubmitShortcut } from "@/lib/hooks";

type Mode = "csv-to-json" | "json-to-csv";

export default function CsvJsonPage() {
  const [mode, setMode] = useState<Mode>("csv-to-json");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const convert = useCallback(() => {
    if (!input.trim()) {
      setError(`Enter ${mode === "csv-to-json" ? "CSV" : "JSON"} to convert.`);
      setOutput("");
      return;
    }
    try {
      setOutput(mode === "csv-to-json" ? csvToJson(input) : jsonToCsv(input));
      setError(null);
    } catch (err) {
      setOutput("");
      setError(err instanceof SyntaxError ? "Enter valid JSON." : err instanceof Error ? err.message : "Conversion failed.");
    }
  }, [input, mode]);

  useSubmitShortcut(convert);

  function selectMode(nextMode: Mode) {
    setMode(nextMode);
    setInput("");
    setOutput("");
    setError(null);
  }

  function reverse() {
    if (!output) return;
    setMode(mode === "csv-to-json" ? "json-to-csv" : "csv-to-json");
    setInput(output);
    setOutput("");
    setError(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Table2} title="CSV ↔ JSON" description="Convert CSV and JSON records. CSV values are read as text." />
      <ToolWorkspace>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion direction">
          <Button variant={mode === "csv-to-json" ? "default" : "secondary"} onClick={() => selectMode("csv-to-json")} aria-pressed={mode === "csv-to-json"}>CSV to JSON</Button>
          <Button variant={mode === "json-to-csv" ? "default" : "secondary"} onClick={() => selectMode("json-to-csv")} aria-pressed={mode === "json-to-csv"}>JSON to CSV</Button>
        </div>
        <DualPanelWorkspace
          input={<ToolPanel label={mode === "csv-to-json" ? "CSV input" : "JSON input"}><ToolEditor value={input} onChange={setInput} aria-label={mode === "csv-to-json" ? "CSV input" : "JSON input"} placeholder={mode === "csv-to-json" ? "name,role\nAda,developer" : '[{"name":"Ada","role":"developer"}]'} /></ToolPanel>}
          output={<ToolPanel label={mode === "csv-to-json" ? "JSON output" : "CSV output"}><ToolOutput value={output} emptyDescription="Convert your input to see the result." /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="Conversion failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={convert}>Convert</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={reverse} disabled={!output}>Use output as input</Button>
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
