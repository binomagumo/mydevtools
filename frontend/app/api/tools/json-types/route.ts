import { NextResponse } from "next/server";
import { InputData, jsonInputForTargetLanguage, quicktype } from "quicktype-core";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Enter a valid request." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter a JSON sample." }, { status: 400 });
  const { sample, language, typeName } = body as { sample?: unknown; language?: unknown; typeName?: unknown };
  if (typeof sample !== "string" || !sample.trim() || sample.length > 100_000 || (language !== "typescript" && language !== "csharp") || typeof typeName !== "string" || !/^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(typeName)) {
    return NextResponse.json({ error: "Enter a JSON sample under 100 KB, a supported language, and a valid type name." }, { status: 400 });
  }
  try { JSON.parse(sample); }
  catch { return NextResponse.json({ error: "Enter valid JSON." }, { status: 400 }); }

  try {
    const jsonInput = jsonInputForTargetLanguage(language);
    await jsonInput.addSource({ name: typeName, samples: [sample] });
    const inputData = new InputData();
    inputData.addInput(jsonInput);
    const result = await quicktype({ inputData, lang: language, rendererOptions: { "just-types": "true" } });
    return NextResponse.json({ code: result.lines.join("\n") });
  } catch (cause) {
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Could not generate types." }, { status: 400 });
  }
}
