import type {ReactNode} from "react";

/** Text for a value: short data on one line, longer data with a line for each entry. */
export function formatValue(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    const compact = JSON.stringify(value);

    return compact === undefined || compact.length <= 72
      ? String(compact)
      : JSON.stringify(value, null, 2);
  } catch {
    // For example an object that contains itself.
    return String(value);
  }
}

// A string may still miss its closing quote while it streams in.
const TOKENS =
  /("(?:\\.|[^"\\])*"?)(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g;

/** Colours for JSON, also while it is not complete yet. */
export function JsonCode({text}: {text: string}) {
  const isJson = /^\s*[[{]/.test(text);
  const parts: ReactNode[] = [];
  let end = 0;

  if (isJson) {
    for (const match of text.matchAll(TOKENS)) {
      const [token, string, colon] = match;
      const kind = string ? (colon ? "key" : "string") : match[3] ? "literal" : "number";

      parts.push(
        text.slice(end, match.index),
        <span key={match.index} data-token={kind}>
          {string ?? token}
        </span>,
        colon,
      );
      end = match.index + token.length;
    }
  }
  parts.push(text.slice(end));

  return (
    <pre className="chat-tool__code" data-slot="chat-tool-code" dir="ltr">
      <code>{parts}</code>
    </pre>
  );
}
