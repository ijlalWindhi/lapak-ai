function stripFence(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function extractObject(text: string) {
  const clean = stripFence(text);
  const start = clean.indexOf("{");
  if (start < 0) return clean;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < clean.length; index += 1) {
    const char = clean[index];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === "\"") {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;

    if (depth === 0) {
      return clean.slice(start, index + 1);
    }
  }

  return clean;
}

export function parseJsonObject<T>(raw: string): T {
  return JSON.parse(extractObject(raw)) as T;
}

export function maybeParseJsonObject<T>(raw: string, fallback: T): T {
  try {
    return parseJsonObject<T>(raw);
  } catch {
    return fallback;
  }
}
