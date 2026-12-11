"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CopyButton } from "@/components/copy-button";
import { ToolActions } from "@/components/tool-actions";
import { ToolEditor } from "@/components/tool-editor";
import { ToolHeader } from "@/components/tool-header";
import { ToolLayout } from "@/components/tool-layout";
import { DualPanelWorkspace, ToolPanel, ToolWorkspace } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";

export default function MarkdownPreviewPage() {
  const [input, setInput] = useState("");

  return (
    <ToolLayout>
      <ToolHeader icon={FileText} title="Markdown Preview" description="Preview Markdown, tables, and task lists as you type." />
      <ToolWorkspace>
        <DualPanelWorkspace
          input={<ToolPanel label="Markdown"><ToolEditor value={input} onChange={setInput} aria-label="Markdown input" placeholder={"# Heading\n\nWrite some Markdown..."} /></ToolPanel>}
          output={
            <ToolPanel label="Preview">
              {input ? (
                <div className="markdown-preview h-full min-h-[240px] overflow-auto px-5 py-4 sm:min-h-[360px]" aria-live="polite">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
                  }}>{input}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-muted sm:min-h-[360px]">Your preview will appear here.</div>
              )}
            </ToolPanel>
          }
        />
      </ToolWorkspace>
      <ToolActions>
        <CopyButton value={input} disabled={!input} />
        <Button variant="secondary" onClick={() => setInput("")}>Clear</Button>
      </ToolActions>
    </ToolLayout>
  );
}
