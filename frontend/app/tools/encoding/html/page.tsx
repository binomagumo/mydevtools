"use client";

import { CodeXml } from "lucide-react";
import { decode, encode } from "html-entities";
import { ConversionTool } from "@/components/conversion-tool";

export default function HtmlEntitiesPage() {
  return <ConversionTool
    icon={CodeXml}
    title="HTML Entities"
    description="Encode special characters or decode HTML entities in text."
    directions={[
      { label: "Encode", inputLabel: "Text input", outputLabel: "HTML entity output", placeholder: "<p>Ada & Bob</p>", convert: (input) => encode(input, { mode: "nonAscii" }) },
      { label: "Decode", inputLabel: "HTML entity input", outputLabel: "Text output", placeholder: "&lt;p&gt;Ada &amp; Bob&lt;/p&gt;", convert: (input) => decode(input, { level: "html5" }) },
    ]}
  />;
}
