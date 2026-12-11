export type JsonChange = {
  path: string;
  kind: "added" | "removed" | "changed";
  before?: unknown;
  after?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function compareJson(before: unknown, after: unknown): JsonChange[] {
  const changes: JsonChange[] = [];

  function visit(left: unknown, right: unknown, path: string) {
    if (Array.isArray(left) && Array.isArray(right)) {
      for (let index = 0; index < Math.max(left.length, right.length); index++) {
        const nextPath = `${path}[${index}]`;
        if (index >= left.length) changes.push({ path: nextPath, kind: "added", after: right[index] });
        else if (index >= right.length) changes.push({ path: nextPath, kind: "removed", before: left[index] });
        else visit(left[index], right[index], nextPath);
      }
      return;
    }

    if (isRecord(left) && isRecord(right)) {
      for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
        const nextPath = path === "$" ? `$.${key}` : `${path}.${key}`;
        if (!Object.hasOwn(left, key)) changes.push({ path: nextPath, kind: "added", after: right[key] });
        else if (!Object.hasOwn(right, key)) changes.push({ path: nextPath, kind: "removed", before: left[key] });
        else visit(left[key], right[key], nextPath);
      }
      return;
    }

    if (!Object.is(left, right)) {
      changes.push({ path, kind: "changed", before: left, after: right });
    }
  }

  visit(before, after, "$");
  return changes;
}

export type DiffLine = {
  kind: "same" | "added" | "removed";
  text: string;
  beforeLine?: number;
  afterLine?: number;
};

export function diffLines(before: string, after: string): DiffLine[] {
  const left = before === "" ? [] : before.replace(/\r\n/g, "\n").split("\n");
  const right = after === "" ? [] : after.replace(/\r\n/g, "\n").split("\n");
  if (left.length > 500 || right.length > 500) {
    throw new Error("Compare up to 500 lines per side.");
  }

  const lengths = Array.from({ length: left.length + 1 }, () => new Uint16Array(right.length + 1));
  for (let i = left.length - 1; i >= 0; i--) {
    for (let j = right.length - 1; j >= 0; j--) {
      lengths[i][j] = left[i] === right[j]
        ? lengths[i + 1][j + 1] + 1
        : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (i < left.length && j < right.length && left[i] === right[j]) {
      result.push({ kind: "same", text: left[i++] });
      j++;
    } else if (j < right.length && (i === left.length || lengths[i][j + 1] > lengths[i + 1][j])) {
      result.push({ kind: "added", text: right[j++] });
    } else {
      result.push({ kind: "removed", text: left[i++] });
    }
  }
  let beforeLine = 0;
  let afterLine = 0;
  return result.map((line) => ({
    ...line,
    beforeLine: line.kind === "added" ? undefined : ++beforeLine,
    afterLine: line.kind === "removed" ? undefined : ++afterLine,
  }));
}
