"use client";

import { CodeXml } from "lucide-react";
import { XMLBuilder, XMLParser, XMLValidator } from "fast-xml-parser";
import { ConversionTool } from "@/components/conversion-tool";

const options = { ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text", trimValues: false };

export default function XmlJsonPage() {
  return <ConversionTool
    icon={CodeXml}
    title="XML ↔ JSON"
    description="Convert elements and attributes. Attributes use @_; mixed content may not round-trip exactly."
    directions={[
      {
        label: "XML to JSON", inputLabel: "XML input", outputLabel: "JSON output", placeholder: '<person id="1"><name>Ada</name></person>',
        convert: (input) => {
          if (/<!DOCTYPE/i.test(input)) throw new Error("Document types and external entities are not supported.");
          const validation = XMLValidator.validate(input);
          if (validation !== true) throw new Error(validation.err.msg);
          return JSON.stringify(new XMLParser(options).parse(input), null, 2);
        },
      },
      {
        label: "JSON to XML", inputLabel: "JSON input", outputLabel: "XML output", placeholder: '{"person":{"@_id":"1","name":"Ada"}}',
        convert: (input) => {
          let value: unknown;
          try { value = JSON.parse(input); }
          catch { throw new Error("Enter valid JSON."); }
          if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== 1) {
            throw new Error("Enter an object with exactly one root element.");
          }
          const output = new XMLBuilder({ ...options, format: true }).build(value);
          const validation = XMLValidator.validate(output);
          if (validation !== true) throw new Error(validation.err.msg);
          return output;
        },
      },
    ]}
  />;
}
