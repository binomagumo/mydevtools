import {
  Braces,
  CheckCircle2,
  FileDiff,
  FileJson2,
  FileText,
  GitCompareArrows,
  Hash,
  Link2,
  Minimize2,
  Clock3,
  CodeXml,
  Database,
  Regex,
  ScanSearch,
  Shield,
  Sparkles,
  Table2,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "JSON" | "TEXT" | "DATA" | "ENCODING" | "SECURITY" | "GENERATORS";

export type Tool = {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  href: string;
  icon: LucideIcon;
};

export const toolCategories: ToolCategory[] = [
  "JSON",
  "TEXT",
  "DATA",
  "ENCODING",
  "SECURITY",
  "GENERATORS",
];

export const tools: Tool[] = [
  {
    id: "json-formatter",
    name: "Formatter",
    description: "Format and validate JSON instantly.",
    category: "JSON",
    href: "/tools/json/formatter",
    icon: FileJson2,
  },
  {
    id: "json-validator",
    name: "Validator",
    description: "Check whether JSON is valid.",
    category: "JSON",
    href: "/tools/json/validator",
    icon: CheckCircle2,
  },
  {
    id: "json-minifier",
    name: "Minifier",
    description: "Minify JSON by removing whitespace.",
    category: "JSON",
    href: "/tools/json/minifier",
    icon: Minimize2,
  },
  {
    id: "json-compare",
    name: "Compare",
    description: "Find changed values in two JSON documents.",
    category: "JSON",
    href: "/tools/json/compare",
    icon: GitCompareArrows,
  },
  {
    id: "json-schema",
    name: "Schema Validator",
    description: "Validate JSON data against a JSON Schema.",
    category: "JSON",
    href: "/tools/json/schema",
    icon: ScanSearch,
  },
  {
    id: "json-path",
    name: "JSONPath Tester",
    description: "Find values in JSON with paths and filters.",
    category: "JSON",
    href: "/tools/json/path",
    icon: ScanSearch,
  },
  {
    id: "json-types",
    name: "JSON to Types",
    description: "Generate TypeScript or C# types from JSON.",
    category: "JSON",
    href: "/tools/json/types",
    icon: FileJson2,
  },
  {
    id: "text-diff",
    name: "Code Diff",
    description: "Compare two versions of a file line by line.",
    category: "TEXT",
    href: "/tools/text/diff",
    icon: FileDiff,
  },
  {
    id: "text-markdown",
    name: "Markdown Preview",
    description: "Preview Markdown as you type.",
    category: "TEXT",
    href: "/tools/text/markdown",
    icon: FileText,
  },
  {
    id: "text-regex",
    name: "Regex Tester",
    description: "Test JavaScript regular expressions against text.",
    category: "TEXT",
    href: "/tools/text/regex",
    icon: Regex,
  },
  {
    id: "data-csv-json",
    name: "CSV ↔ JSON",
    description: "Convert CSV tables and JSON records.",
    category: "DATA",
    href: "/tools/data/csv-json",
    icon: Table2,
  },
  {
    id: "data-xml",
    name: "XML Formatter",
    description: "Check XML syntax and format documents.",
    category: "DATA",
    href: "/tools/data/xml",
    icon: CodeXml,
  },
  {
    id: "data-sql",
    name: "SQL Formatter",
    description: "Format SQL for common database dialects.",
    category: "DATA",
    href: "/tools/data/sql",
    icon: Database,
  },
  {
    id: "data-timestamp",
    name: "Timestamp Converter",
    description: "Convert Unix timestamps and ISO dates.",
    category: "DATA",
    href: "/tools/data/timestamp",
    icon: Clock3,
  },
  {
    id: "data-json-yaml",
    name: "JSON ↔ YAML",
    description: "Convert JSON and YAML in both directions.",
    category: "DATA",
    href: "/tools/data/json-yaml",
    icon: Braces,
  },
  {
    id: "data-xml-json",
    name: "XML ↔ JSON",
    description: "Convert XML elements and attributes to JSON.",
    category: "DATA",
    href: "/tools/data/xml-json",
    icon: CodeXml,
  },
  {
    id: "data-curl-code",
    name: "cURL to Code",
    description: "Turn cURL commands into fetch, Python, or C# code.",
    category: "DATA",
    href: "/tools/data/curl-code",
    icon: FileText,
  },
  {
    id: "encoding-base64",
    name: "Base64",
    description: "Encode or decode text using Base64.",
    category: "ENCODING",
    href: "/tools/encoding/base64",
    icon: Braces,
  },
  {
    id: "encoding-url",
    name: "URL",
    description: "Encode or decode URL text.",
    category: "ENCODING",
    href: "/tools/encoding/url",
    icon: Link2,
  },
  {
    id: "encoding-html",
    name: "HTML Entities",
    description: "Encode or decode HTML entities.",
    category: "ENCODING",
    href: "/tools/encoding/html",
    icon: CodeXml,
  },
  {
    id: "security-jwt",
    name: "JWT",
    description: "Decode and inspect JWT claims.",
    category: "SECURITY",
    href: "/tools/security/jwt",
    icon: Shield,
  },
  {
    id: "security-hash",
    name: "Hash",
    description: "Generate cryptographic hashes for text.",
    category: "SECURITY",
    href: "/tools/security/hash",
    icon: Hash,
  },
  {
    id: "generators-uuid",
    name: "UUID",
    description: "Generate a new UUID.",
    category: "GENERATORS",
    href: "/tools/generators/uuid",
    icon: Sparkles,
  },
  {
    id: "generators-cron",
    name: "Cron Builder",
    description: "Build and explain cron schedules.",
    category: "GENERATORS",
    href: "/tools/generators/cron",
    icon: Clock3,
  },
];

export const defaultToolHref = "/tools/json/formatter";

export function getToolByHref(href: string): Tool | undefined {
  return tools.find((tool) => tool.href === href);
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((tool) => tool.category === category);
}

export function getToolSearchLabel(tool: Tool): string {
  if (tool.category === "JSON" && !tool.name.startsWith("JSON")) {
    return `JSON ${tool.name}`;
  }

  return tool.name;
}
