"use client";

import { useCallback, useState } from "react";
import { FileJson2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import {
  DualPanelWorkspace,
  ToolPanel,
  ToolWorkspace,
} from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useSubmitShortcut } from "@/lib/hooks";
import { ApiError } from "@/lib/types";

function JsonTreeNode({ name, value, open = false }: { name: string; value: unknown; open?: boolean }) {
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    const array = Array.isArray(value);
    return (
      <details open={open} className="min-w-0 text-sm">
        <summary className="cursor-pointer break-all py-1 text-foreground">
          <code>{name}</code> <span className="text-muted">{array ? `Array (${entries.length})` : `Object (${entries.length})`}</span>
        </summary>
        <div className="ml-3 border-l border-border pl-3">
          {entries.map(([key, item]) => <JsonTreeNode key={key} name={array ? `[${key}]` : key} value={item} />)}
        </div>
      </details>
    );
  }
  return <div className="break-all py-1 font-mono text-sm"><span className="text-secondary">{name}: </span><span className="text-foreground">{JSON.stringify(value)}</span></div>;
}

export default function JsonFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"text" | "tree">("text");

  const handleFormat = useCallback(async () => {
    if (!input.trim()) {
      setError("Enter JSON to format.");
      setOutput("");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.json.format(input);
      setOutput(response.result ?? "");
    } catch (err) {
      setOutput("");
      setError(
        err instanceof ApiError
          ? err.message
          : "Invalid JSON. Check the input and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [input]);

  useSubmitShortcut(() => {
    void handleFormat();
  });

  function handleClear() {
    setInput("");
    setOutput("");
    setError(null);
    setView("text");
  }

  const parsedOutput: unknown = output ? JSON.parse(output) : null;

  return (
    <ToolLayout className="lg:flex lg:h-full lg:min-h-[600px] lg:flex-col">
      <ToolHeader
        icon={FileJson2}
        title="JSON Formatter"
        description="Format and validate JSON instantly."
      />

      <ToolWorkspace className="lg:min-h-0 lg:flex-1">
        <DualPanelWorkspace
          input={
            <ToolPanel label="Input" panelClassName="lg:min-h-0">
              <ToolEditor
                value={input}
                onChange={setInput}
                aria-label="JSON input"
                placeholder='{"name":"devstoolbox.online"}'
                className="lg:min-h-0"
              />
            </ToolPanel>
          }
          output={
            <ToolPanel label="Output" className="flex flex-col" panelClassName="lg:min-h-0">
              {output ? (
                <div className="flex shrink-0 gap-2 border-b border-border px-4 py-2" role="group" aria-label="Output view">
                  <Button variant={view === "text" ? "default" : "secondary"} onClick={() => setView("text")} aria-pressed={view === "text"}>Text</Button>
                  <Button variant={view === "tree" ? "default" : "secondary"} onClick={() => setView("tree")} aria-pressed={view === "tree"}>Tree</Button>
                </div>
              ) : null}
              {view === "tree" && output ? (
                <div className="min-h-[240px] overflow-auto px-4 py-3 sm:min-h-[360px] lg:min-h-0 lg:flex-1">
                  <JsonTreeNode name="root" value={parsedOutput} open />
                </div>
              ) : <ToolOutput value={output} emptyDescription="Paste or type your JSON to get started." className="lg:h-auto lg:min-h-0 lg:flex-1" />}
            </ToolPanel>
          }
        />
      </ToolWorkspace>

      {error ? <ToolAlert title="Formatting failed" message={error} /> : null}

      <ToolActions>
        <Button onClick={() => void handleFormat()} disabled={loading}>
          {loading ? "Formatting..." : "Format"}
        </Button>
        <CopyButton value={output} disabled={!output} />
        <Button variant="secondary" onClick={handleClear}>
          Clear
        </Button>
      </ToolActions>
    </ToolLayout>
  );
}
