import type { Metadata } from "next";
import { tools } from "@/lib/tools";

export const siteUrl = "https://devstoolbox.online";
export const siteName = "devstoolbox.online";
export const homeTitle = `Free Developer Tools Online | ${siteName}`;
export const homeDescription =
  "Free online developer tools for formatting JSON, comparing code, converting data, decoding JWTs, generating UUIDs, and more. Explore the tools.";

export const toolSeo = {
  "json-formatter": {
    title: "JSON Formatter and Beautifier Online",
    description: "Format and validate JSON with readable indentation. Paste JSON, inspect the formatted output, and switch to a tree view for nested data.",
  },
  "json-validator": {
    title: "JSON Validator Online",
    description: "Check whether JSON is valid and find syntax errors before using it in an API, configuration file, or application.",
  },
  "json-minifier": {
    title: "JSON Minifier Online",
    description: "Minify JSON by removing unnecessary whitespace. Paste a JSON document and copy the compact result for requests or storage.",
  },
  "json-compare": {
    title: "JSON Diff and Compare Tool",
    description: "Compare two JSON documents and find changed values, added fields, and removed fields in a readable diff.",
  },
  "json-schema": {
    title: "JSON Schema Validator Online",
    description: "Validate JSON against a draft-07 or 2020-12 JSON Schema and inspect the validation errors in your data.",
  },
  "json-path": {
    title: "JSONPath Tester Online",
    description: "Test JSONPath expressions against JSON data and inspect matching values with paths, wildcards, and filters.",
  },
  "json-types": {
    title: "JSON to TypeScript and C# Types",
    description: "Generate TypeScript interfaces or C# classes from a JSON sample. Review and copy the inferred types for your project.",
  },
  "text-diff": {
    title: "Code Diff Checker Online",
    description: "Compare two versions of code or text line by line to spot additions, removals, and changes.",
  },
  "text-markdown": {
    title: "Markdown Previewer Online",
    description: "Preview Markdown as you type, including tables and task lists, and inspect the rendered result safely.",
  },
  "text-regex": {
    title: "Regex Tester Online",
    description: "Test JavaScript regular expressions against sample text and inspect matches, capture groups, and replacements.",
  },
  "data-csv-json": {
    title: "CSV to JSON and JSON to CSV Converter",
    description: "Convert CSV records to JSON or JSON records to CSV. Paste your data, inspect the result, and copy the converted output.",
  },
  "data-xml": {
    title: "XML Formatter Online",
    description: "Check XML syntax and format documents with readable indentation. Paste XML and copy the formatted result.",
  },
  "data-sql": {
    title: "SQL Formatter Online",
    description: "Format SQL queries using your database dialect. Paste a query and copy readable, consistently indented SQL.",
  },
  "data-timestamp": {
    title: "Unix Timestamp Converter",
    description: "Convert Unix seconds, milliseconds, and ISO 8601 dates. See UTC and local time alongside the timestamp values.",
  },
  "data-json-yaml": {
    title: "JSON to YAML and YAML to JSON Converter",
    description: "Convert JSON to YAML or YAML to JSON while checking syntax. Paste a document and copy the converted result.",
  },
  "data-xml-json": {
    title: "XML to JSON and JSON to XML Converter",
    description: "Convert XML and JSON in both directions, including elements and attributes. Review the output before using it in your project.",
  },
  "data-curl-code": {
    title: "cURL to Code Converter",
    description: "Turn a cURL command into fetch, Python requests, or C# HttpClient code for an API request.",
  },
  "encoding-base64": {
    title: "Base64 Encoder and Decoder",
    description: "Encode text as Base64 or decode Base64 back to text. Paste a value and copy the result.",
  },
  "encoding-url": {
    title: "URL Encoder and Decoder",
    description: "Encode or decode URL text and query values. Paste a string and copy the converted result.",
  },
  "encoding-html": {
    title: "HTML Entity Encoder and Decoder",
    description: "Encode special characters as HTML entities or decode HTML entities back to readable text.",
  },
  "security-jwt": {
    title: "JWT Decoder and Inspector",
    description: "Decode a JWT header and payload to inspect claims. This tool does not verify the token signature.",
  },
  "security-hash": {
    title: "SHA Hash Generator Online",
    description: "Generate SHA-256, SHA-384, or SHA-512 hashes from text and copy the resulting digest.",
  },
  "generators-uuid": {
    title: "UUID Generator Online",
    description: "Generate and copy a random UUID for identifiers, test data, or development workflows.",
  },
  "generators-cron": {
    title: "Cron Expression Builder and Explainer",
    description: "Build a five-field cron expression, read its schedule in plain language, and preview upcoming run times.",
  },
} as const;

export function toolMetadata(id: keyof typeof toolSeo): Metadata {
  const tool = tools.find((item) => item.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);

  const { title, description } = toolSeo[id];
  const fullTitle = `${title} | ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: tool.href },
    openGraph: {
      title: fullTitle,
      description,
      url: tool.href,
      siteName,
      type: "website",
    },
    twitter: { card: "summary", title: fullTitle, description },
  };
}
