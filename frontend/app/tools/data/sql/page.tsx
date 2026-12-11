"use client";

import { useState } from "react";
import { Database } from "lucide-react";
import { format } from "sql-formatter";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

const dialects = [
  { value: "sql", label: "Standard SQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "transactsql", label: "SQL Server" },
] as const;

type Dialect = (typeof dialects)[number]["value"];

export default function SqlFormatterPage() {
  const [input, setInput] = useState("");
  const [dialect, setDialect] = useState<Dialect>("sql");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function formatSql() {
    if (!input.trim()) {
      setOutput("");
      setError("Enter SQL to format.");
      return;
    }
    try {
      setOutput(format(input, { language: dialect, keywordCase: "upper" }));
      setError(null);
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : "SQL could not be formatted.");
    }
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Database} title="SQL Formatter" description="Format SQL using the syntax of your database." />
      <ToolWorkspace>
        <label className="mb-4 flex flex-wrap items-center gap-2 text-sm text-secondary">
          SQL dialect
          <select
            value={dialect}
            onChange={(event) => { setDialect(event.target.value as Dialect); setOutput(""); setError(null); }}
            className="rounded-md border border-border bg-panel px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {dialects.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <DualPanelWorkspace
          input={<ToolPanel label="SQL input"><ToolEditor value={input} onChange={setInput} aria-label="SQL input" placeholder="select id, name from users where active = true;" /></ToolPanel>}
          output={<ToolPanel label="Formatted SQL"><ToolOutput value={output} emptyDescription="Format SQL to see the result." /></ToolPanel>}
        />
      </ToolWorkspace>
      {error ? <ToolAlert title="SQL formatting failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={formatSql}>Format SQL</Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={() => { setInput(""); setOutput(""); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
