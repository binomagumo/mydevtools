"use client";

import { useState } from "react";
import { CodeXml } from "lucide-react";
import xmlFormat from "xml-formatter";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

export default function XmlFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function format() {
    if (!input.trim()) {
      setOutput("");
      setError("Enter XML to format.");
      return;
    }
    if (/<!DOCTYPE/i.test(input)) {
      setOutput("");
      setError("XML document types and external entities are not supported.");
      return;
    }

    try {
      const document = new DOMParser().parseFromString(input, "application/xml");
      const parserError = document.getElementsByTagName("parsererror")[0];
      if (parserError) {
        throw new Error(parserError.textContent?.trim() || "Invalid XML.");
      }
      setOutput(xmlFormat(input, { indentation: "  ", lineSeparator: "\n", collapseContent: true }));
      setError(null);
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : "Invalid XML.");
    }
  }

  return (
    <ToolLayout>
      <ToolHeader icon={CodeXml} title="XML Formatter" description="Check XML syntax and format documents." />
      <ToolWorkspace>
        <DualPanelWorkspace
          input={<ToolPanel label="XML input"><ToolEditor value={input} onChange={setInput} aria-label="XML input" placeholder="<root><item>value</item></root>" /></ToolPanel>}
          output={<ToolPanel label="Formatted XML"><ToolOutput value={output} emptyDescription="Format XML to see the result." /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="XML validation failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={format}>Format XML</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
