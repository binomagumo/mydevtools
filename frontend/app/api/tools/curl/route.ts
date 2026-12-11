import { NextResponse } from "next/server";
import { toCSharpWarn, toJavaScriptWarn, toPythonWarn } from "curlconverter";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Enter a valid request." }, { status: 400 }); }

  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter a cURL command." }, { status: 400 });
  const { command, language } = body as { command?: unknown; language?: unknown };
  if (typeof command !== "string" || !command.trim() || command.length > 100_000 || !["javascript", "python", "csharp"].includes(String(language))) {
    return NextResponse.json({ error: "Enter a cURL command under 100 KB and choose an output language." }, { status: 400 });
  }

  try {
    const [code, warnings] = language === "python"
      ? toPythonWarn(command)
      : language === "csharp"
        ? toCSharpWarn(command)
        : toJavaScriptWarn(command);
    return NextResponse.json({ code, warnings: warnings.map(([, message]) => message) });
  } catch (cause) {
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Could not parse the cURL command." }, { status: 400 });
  }
}
