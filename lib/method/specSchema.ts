export type SpecNode = {
  type: string;
  children?: SpecNode[];
  cols?: number;
  title?: string;
  label?: string;
  value?: string | number;
  delta?: string;
  tone?: string;
  labels?: string[];
  values?: number[];
  series?: number[];
  unit?: string;
  segments?: { label?: string; value?: number }[];
  rows?: { label?: string; value?: string; tag?: string }[];
  text?: string;
  gap?: number;
};

export type SpecError = { path: string; message: string };

export type SpecResult =
  | { ok: true; warnings: string[] }
  | { ok: false; errors: SpecError[]; warnings: string[] };

const TYPES = new Set(["stack", "grid", "card", "stat", "bar", "line", "donut", "list", "tag"]);

const ALLOWED: Record<string, Set<string>> = {
  stack: new Set(["type", "children", "gap"]),
  grid: new Set(["type", "children", "cols"]),
  card: new Set(["type", "title", "children"]),
  stat: new Set(["type", "label", "value", "delta", "tone"]),
  bar: new Set(["type", "labels", "values", "unit"]),
  line: new Set(["type", "labels", "series", "unit"]),
  donut: new Set(["type", "segments"]),
  list: new Set(["type", "rows"]),
  tag: new Set(["type", "label", "text"]),
};

function lineOf(source: string, needle: string) {
  const idx = source.indexOf(needle);
  if (idx < 0) return 1;
  return source.slice(0, idx).split("\n").length;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateSpec(spec: unknown, source = ""): SpecResult {
  const errors: SpecError[] = [];
  const warnings: string[] = [];

  const walk = (node: unknown, depth: number, path: string) => {
    if (depth > 6) {
      errors.push({ path, message: "Nesting is deeper than 6." });
      return;
    }
    if (!isRecord(node)) {
      errors.push({ path, message: "Each component must be an object." });
      return;
    }
    const type = node.type;
    if (typeof type !== "string" || !TYPES.has(type)) {
      const name = typeof type === "string" ? type : "unknown";
      const line = source ? lineOf(source, `"${name}"`) : 1;
      errors.push({
        path,
        message: `Line ${line}: unknown component "${name}"`,
      });
      return;
    }
    for (const key of Object.keys(node)) {
      if (!ALLOWED[type].has(key)) {
        warnings.push(`Ignored unknown field "${key}".`);
      }
    }
    for (const value of Object.values(node)) {
      if (typeof value === "string" && value.length > 200) {
        errors.push({ path, message: "A string is longer than 200 characters." });
        return;
      }
    }
    if (type === "grid" && node.cols !== undefined && typeof node.cols !== "number") {
      errors.push({ path, message: "Grid columns must be a number from 1 to 3." });
    }
    if (type === "bar" || type === "line") {
      const nums = (type === "bar" ? node.values : node.series) as unknown;
      if (nums !== undefined && !Array.isArray(nums)) {
        errors.push({ path, message: "Chart values must be a list of numbers." });
      } else if (Array.isArray(nums)) {
        if (nums.length > 60) {
          errors.push({ path, message: "A number list is longer than 60." });
          return;
        }
        if (nums.some((n) => typeof n !== "number" || !Number.isFinite(n))) {
          errors.push({ path, message: "Chart values must be a list of numbers." });
        }
      }
      if (Array.isArray(node.labels) && node.labels.length > 60) {
        errors.push({ path, message: "A number list is longer than 60." });
        return;
      }
    }
    if (type === "donut" && Array.isArray(node.segments) && node.segments.length > 60) {
      errors.push({ path, message: "A number list is longer than 60." });
      return;
    }
    if (type === "list" && Array.isArray(node.rows) && node.rows.length > 40) {
      errors.push({ path, message: "A node has more than 40 children." });
      return;
    }
    const children = node.children;
    if (children === undefined) return;
    if (!Array.isArray(children)) {
      errors.push({ path, message: "Children must be a list." });
      return;
    }
    if (children.length > 40) {
      errors.push({ path, message: "A node has more than 40 children." });
      return;
    }
    for (let i = 0; i < children.length; i++) {
      walk(children[i], depth + 1, `${path}.children.${i}`);
      if (errors.length > 8) return;
    }
  };

  walk(spec, 1, "root");
  if (errors.length) return { ok: false, errors, warnings };
  return { ok: true, warnings };
}

export function jsonErrorLine(text: string, error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const match = message.match(/position\s+(\d+)/i);
  const pos = match ? Number(match[1]) : 0;
  return text.slice(0, pos).split("\n").length || 1;
}
