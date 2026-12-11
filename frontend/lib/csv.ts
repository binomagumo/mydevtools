export function csvToJson(input: string): string {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
        closedQuote = true;
      } else {
        field += char;
      }
    } else if (char === '"') {
      if (field || closedQuote) throw new Error(`Unexpected quote on row ${rows.length + 1}.`);
      quoted = true;
    } else if (char === "," || char === "\n" || char === "\r") {
      row.push(field);
      field = "";
      closedQuote = false;
      if (char !== ",") {
        rows.push(row);
        row = [];
        if (char === "\r" && input[i + 1] === "\n") i++;
      }
    } else {
      if (closedQuote) throw new Error(`Unexpected text after a quote on row ${rows.length + 1}.`);
      field += char;
    }
  }

  if (quoted) throw new Error("A quoted field is not closed.");
  if (field || row.length || closedQuote) rows.push([...row, field]);
  if (!rows.length) throw new Error("Enter CSV with a header row.");

  const [headers, ...data] = rows;
  if (headers.some((header) => !header.trim()) || new Set(headers).size !== headers.length) {
    throw new Error("CSV headers must be nonempty and unique.");
  }
  const objects = data.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(`Row ${index + 2} has ${values.length} columns; expected ${headers.length}.`);
    }
    return Object.fromEntries(headers.map((header, column) => [header, values[column]]));
  });
  return JSON.stringify(objects, null, 2);
}

export function jsonToCsv(input: string): string {
  const parsed: unknown = JSON.parse(input);
  if (!Array.isArray(parsed) || !parsed.every((item) => item !== null && typeof item === "object" && !Array.isArray(item))) {
    throw new Error("Enter a JSON array of objects.");
  }
  if (!parsed.length) throw new Error("The JSON array has no rows to convert.");

  const records = parsed as Record<string, unknown>[];
  const headers = [...new Set(records.flatMap((record) => Object.keys(record)))];
  if (!headers.length) throw new Error("The JSON objects have no fields to convert.");

  function cell(value: unknown): string {
    const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  return [
    headers.map(cell).join(","),
    ...records.map((record) => headers.map((header) => cell(record[header])).join(",")),
  ].join("\r\n");
}
