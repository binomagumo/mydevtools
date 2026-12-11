"use client";

import { useState } from "react";
import ZSchema, { type JsonSchema, ValidateError } from "z-schema";
import { ScanSearch } from "lucide-react";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

export default function JsonSchemaPage() {
  const [schemaText, setSchemaText] = useState("");
  const [dataText, setDataText] = useState("");
  const [valid, setValid] = useState<boolean | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function validate() {
    setValid(null);
    setIssues([]);
    setError(null);
    if (!schemaText.trim() || !dataText.trim()) {
      setError("Enter both a JSON Schema and JSON data.");
      return;
    }

    let schema: unknown;
    let data: unknown;
    try {
      schema = JSON.parse(schemaText);
    } catch {
      setError("Schema input is not valid JSON.");
      return;
    }
    try {
      data = JSON.parse(dataText);
    } catch {
      setError("Data input is not valid JSON.");
      return;
    }

    if (typeof schema !== "boolean" && (typeof schema !== "object" || schema === null || Array.isArray(schema))) {
      setError("A JSON Schema must be an object or boolean.");
      return;
    }

    const version = typeof schema === "object" && schema !== null && "$schema" in schema
      ? schema.$schema
      : undefined;
    if (version !== undefined && (typeof version !== "string" || (!version.includes("draft-07") && !version.includes("2020-12")))) {
      setError("Supported schema versions are draft-07 and 2020-12.");
      return;
    }

    if (typeof schema === "boolean") {
      setValid(schema);
      setIssues(schema ? [] : ["/: Schema is false, so no value can match."]);
      return;
    }

    try {
      const validator = ZSchema.create({ safe: true, version: version?.includes("2020-12") ? "draft2020-12" : "draft-07" });
      validator.validateSchema(schema as JsonSchema);
      const result = validator.validate(data, schema as JsonSchema);
      setValid(result.valid);
      setIssues((result.err?.details ?? []).map((issue) => `${issue.path || "/"}: ${issue.message}`));
    } catch (err) {
      setError(err instanceof ValidateError ? `Invalid schema: ${err.message}` : "Invalid schema.");
    }
  }

  function clear() {
    setSchemaText("");
    setDataText("");
    setValid(null);
    setIssues([]);
    setError(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={ScanSearch} title="JSON Schema Validator" description="Validate JSON data against draft-07 or 2020-12 schemas." />
      <ToolWorkspace>
        <DualPanelWorkspace
          input={<ToolPanel label="JSON Schema"><ToolEditor value={schemaText} onChange={setSchemaText} aria-label="JSON Schema" placeholder='{"type":"object","required":["name"]}' /></ToolPanel>}
          output={<ToolPanel label="JSON data"><ToolEditor value={dataText} onChange={setDataText} aria-label="JSON data" placeholder='{"name":"Ada"}' /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="Validation failed" message={error} /> : null}
      {valid === true ? <ToolAlert variant="success" title="Valid against schema" /> : null}
      {valid === false ? (
        <section className="mt-4 rounded-lg border border-error/20 bg-error/10 px-4 py-3" aria-live="polite">
          <h2 className="text-sm font-medium text-error">Schema validation errors</h2>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-error">
            {issues.map((issue, index) => <li key={`${issue}-${index}`} className="break-words font-mono">{issue}</li>)}
          </ul>
        </section>
      ) : null}
      <ToolActions>
        <Button onClick={validate}>Validate schema</Button>
        <Button variant="secondary" onClick={clear}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
