"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

type Direction = {
  label: string;
  inputLabel: string;
  outputLabel: string;
  placeholder: string;
  convert: (input: string) => string;
};

export function ConversionTool({ title, description, icon, directions }: {
  title: string;
  description: string;
  icon: LucideIcon;
  directions: readonly [Direction, Direction];
}) {
  const [mode, setMode] = useState(0);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const direction = directions[mode];

  function convert() {
    if (!input.trim()) {
      setOutput("");
      setError(`Enter ${direction.inputLabel.toLowerCase()} to convert.`);
      return;
    }
    try {
      setOutput(direction.convert(input));
      setError(null);
    } catch (cause) {
      setOutput("");
      setError(cause instanceof Error ? cause.message : "Conversion failed.");
    }
  }

  function select(nextMode: number, nextInput = "") {
    setMode(nextMode);
    setInput(nextInput);
    setOutput("");
    setError(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={icon} title={title} description={description} />
      <ToolWorkspace>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion direction">
          {directions.map((item, index) => <Button key={item.label} variant={mode === index ? "default" : "secondary"} aria-pressed={mode === index} onClick={() => select(index)}>{item.label}</Button>)}
        </div>
        <DualPanelWorkspace
          input={<ToolPanel label={direction.inputLabel}><ToolEditor value={input} onChange={(value) => { setInput(value); setOutput(""); setError(null); }} aria-label={direction.inputLabel} placeholder={direction.placeholder} /></ToolPanel>}
          output={<ToolPanel label={direction.outputLabel}><ToolOutput value={output} emptyDescription="Convert your input to see the result." /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="Conversion failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={convert}>Convert</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" disabled={!output} onClick={() => select(1 - mode, output)}>Use output as input</Button>
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
