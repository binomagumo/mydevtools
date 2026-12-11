"use client";

import { useEffect, useRef, useState } from "react";
import { Regex } from "lucide-react";
import { ToolActions, ToolAlert } from "@/components/tool-actions";
import { ToolEditor, ToolOutput } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

type Match = { index: number; value: string; captures: (string | undefined)[]; groups: Record<string, string | undefined> };
type Result = { matches: Match[]; truncated: boolean; replacement: string | null };
const flags = ["g", "i", "m", "s", "u"] as const;

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState("");
  const [selectedFlags, setSelectedFlags] = useState("g");
  const [input, setInput] = useState("");
  const [showReplacement, setShowReplacement] = useState(false);
  const [replacement, setReplacement] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    workerRef.current?.terminate();
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
  }, []);

  function stopWorker() {
    workerRef.current?.terminate();
    workerRef.current = null;
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setLoading(false);
  }

  function run() {
    if (!pattern) {
      setResult(null);
      setError("Enter a regular expression.");
      return;
    }
    stopWorker();
    setResult(null);
    setError(null);
    setLoading(true);

    const worker = new Worker("/regex-worker.js");
    workerRef.current = worker;
    timeoutRef.current = window.setTimeout(() => {
      stopWorker();
      setError("The expression took too long. Try a simpler pattern or shorter text.");
    }, 1000);
    worker.onmessage = (event: MessageEvent<Result & { error?: string }>) => {
      stopWorker();
      if (event.data.error) setError(event.data.error);
      else setResult(event.data);
    };
    worker.onerror = () => {
      stopWorker();
      setError("The regular expression could not be tested.");
    };
    worker.postMessage({ pattern, flags: selectedFlags, input, replacement, showReplacement });
  }

  function toggleFlag(flag: string) {
    setSelectedFlags(flags.filter((item) => item === flag ? !selectedFlags.includes(item) : selectedFlags.includes(item)).join(""));
    setResult(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Regex} title="Regex Tester" description="Test JavaScript regular expressions, capture groups, and replacements." />
      <ToolWorkspace>
        <div className="mb-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <label className="min-w-0 text-sm text-secondary">Pattern
            <input aria-label="Regex pattern" value={pattern} onChange={(event) => { setPattern(event.target.value); setResult(null); }} placeholder="(\\w+)@(\\w+)" className="mt-1 block w-full rounded-md border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent" />
          </label>
          <fieldset className="flex flex-wrap gap-3 text-sm text-secondary">
            <legend className="mb-1">Flags</legend>
            {flags.map((flag) => <label key={flag} className="flex items-center gap-1"><input type="checkbox" checked={selectedFlags.includes(flag)} onChange={() => toggleFlag(flag)} className="accent-accent" />{flag}</label>)}
          </fieldset>
        </div>
        <ToolPanel label="Test text"><ToolEditor value={input} onChange={(value) => { setInput(value); setResult(null); }} aria-label="Regex test text" placeholder="Paste text to search" /></ToolPanel>
        <label className="mt-4 flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" checked={showReplacement} onChange={(event) => { setShowReplacement(event.target.checked); setResult(null); }} className="accent-accent" />Preview replacement
        </label>
        {showReplacement ? <label className="mt-3 block text-sm text-secondary">Replacement text
          <input aria-label="Replacement text" value={replacement} onChange={(event) => { setReplacement(event.target.value); setResult(null); }} placeholder="Leave empty to remove matches" className="mt-1 block w-full rounded-md border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent" />
        </label> : null}
        {result ? (
          <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-2">
            <ToolPanel label={`${result.matches.length} match${result.matches.length === 1 ? "" : "es"}`} panelClassName="min-h-0">
              {result.matches.length === 0 ? <p className="px-4 py-5 text-sm text-muted">No matches.</p> : (
                <ol className="max-h-[360px] list-decimal space-y-3 overflow-auto px-8 py-4 text-sm text-secondary">
                  {result.matches.map((match, index) => (
                    <li key={`${match.index}-${index}`} className="break-all">
                      <code className="text-foreground">{match.value || "(empty match)"}</code> <span>at index {match.index}</span>
                      {match.captures.length > 0 ? <div className="mt-1 text-xs">Groups: {match.captures.map((capture, group) => `${group + 1}=${capture === undefined ? "unmatched" : JSON.stringify(capture)}`).join(", ")}</div> : null}
                      {Object.keys(match.groups).length > 0 ? <div className="mt-1 text-xs">Named: {Object.entries(match.groups).map(([name, value]) => `${name}=${value === undefined ? "unmatched" : JSON.stringify(value)}`).join(", ")}</div> : null}
                    </li>
                  ))}
                </ol>
              )}
              {result.truncated ? <p className="px-4 pb-3 text-xs text-warning">Showing the first 200 matches.</p> : null}
            </ToolPanel>
            {showReplacement ? <ToolPanel label="Replacement preview"><ToolOutput value={result.replacement ?? ""} emptyTitle="Empty result" emptyDescription="Replacing the matches produced empty text." /></ToolPanel> : null}
          </div>
        ) : null}
      </ToolWorkspace>
      {error ? <ToolAlert title="Regex test failed" message={error} /> : null}
      <ToolActions>
        <Button onClick={run} disabled={loading}>{loading ? "Testing..." : "Test regex"}</Button>
        <Button variant="secondary" onClick={() => { stopWorker(); setPattern(""); setInput(""); setReplacement(""); setResult(null); setError(null); }}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
