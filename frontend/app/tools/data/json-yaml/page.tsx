"use client";

import { Braces } from "lucide-react";
import YAML from "yaml";
import { ConversionTool } from "@/components/conversion-tool";

export default function JsonYamlPage() {
  return <ConversionTool
    icon={Braces}
    title="JSON ↔ YAML"
    description="Convert JSON and YAML, checking syntax as you go."
    directions={[
      {
        label: "JSON to YAML", inputLabel: "JSON input", outputLabel: "YAML output", placeholder: '{"name":"Ada"}',
        convert: (input) => {
          try { return YAML.stringify(JSON.parse(input)); }
          catch { throw new Error("Enter valid JSON."); }
        },
      },
      {
        label: "YAML to JSON", inputLabel: "YAML input", outputLabel: "JSON output", placeholder: "name: Ada",
        convert: (input) => {
          const document = YAML.parseDocument(input, { uniqueKeys: true, strict: true });
          if (document.errors.length) throw new Error(document.errors[0].message);
          const value = document.toJS({ maxAliasCount: 100 });
          const output = JSON.stringify(value, null, 2);
          if (output === undefined) throw new Error("YAML value cannot be represented as JSON.");
          return output;
        },
      },
    ]}
  />;
}
