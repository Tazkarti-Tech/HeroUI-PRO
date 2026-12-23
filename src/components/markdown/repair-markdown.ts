interface Mark {
  char: string;
  length: number;
}

/** Hides or closes a link or picture that has not arrived completely. */
function repairLink(text: string) {
  const match = /(^|[^\\])(!?)\[([^[\]]*)(?:\]\([^()]*(?:\([^()]*\)[^()]*)*)?$/.exec(text);

  if (!match) return text;
  const [whole, before, bang, label] = match as unknown as string[];
  const start = text.slice(0, text.length - whole!.length) + before;

  // The box of a task has only arrived in part.
  if (/^[ xX]?$/.test(label!) && /(?:^|\n)\s*(?:[-*+]|\d+[.)])\s$/.test(start)) return start;

  return bang ? start : start + label;
}

/**
 * Completes the end of Markdown that is still being written, so that it already looks as it will
 * look later: bold text is bold before its last stars arrive, and half a link is not shown as code.
 */
export function repairMarkdown(source: string) {
  // One dash below a text would turn the text into a heading.
  let text = source.replace(/([^\n])\n[ \t]*(?:-{1,2}|=+)[ \t]*$/, "$1");

  // A table cannot be drawn before the line below its header.
  text = text.replace(/(^|\n)\|[^\n]*(?:\n[|:\- \t]*)?$/, "$1");

  const marks: Mark[] = [];
  let codeStart = -1;

  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;

    if (char === "\\") {
      i++;
      continue;
    }
    if (!"`*_~".includes(char)) continue;
    let end = i;

    while (text[end] === char) end++;
    const run = text.slice(i, end);

    if (char === "`") {
      const close = new RegExp(`(?<!\`)${run}(?!\`)`).exec(text.slice(end));

      if (!close) {
        codeStart = i;
        break;
      }
      i = end + close.index + run.length - 1;
      continue;
    }
    const before = text[i - 1] ?? " ";
    const after = text[end] ?? "";
    const touchesTextBefore = !/\s/.test(before);
    const touchesTextAfter = after !== "" && !/\s/.test(after);
    const isInWord = /[\p{L}\p{N}]/u.test(before) && /[\p{L}\p{N}]/u.test(after);
    let length = run.length;

    i = end - 1;
    // Names such as `seat_plan` and sums such as 2*3, and single tildes for "about".
    if ((isInWord && (char === "_" || length === 1)) || (char === "~" && length === 1)) continue;
    while (touchesTextBefore && length > 0) {
      const mark = marks.at(-1);

      if (mark?.char !== char) break;
      const used = Math.min(length, mark.length);

      // Half of the closing mark has arrived.
      if (used < mark.length && after === "") break;
      length -= used;
      mark.length -= used;
      if (mark.length === 0) marks.pop();
    }
    if (length > 0 && touchesTextAfter) marks.push({char, length});
    // A mark at the very end, before its text.
    if (length > 0 && after === "" && (marks.length > 0 || !touchesTextBefore || length > 1)) {
      const isRule = /(?:^|\n)[ \t]*$/.test(text.slice(0, end - run.length));

      if (!isRule) text = text.slice(0, end - length);
    }
  }

  let closing = "";

  if (codeStart >= 0) {
    const run = /^`+/.exec(text.slice(codeStart))![0];

    if (text.length === codeStart + run.length) text = text.slice(0, codeStart);
    else closing = run;
  } else {
    text = repairLink(text);
  }
  if (marks.length > 0 && !closing) text = text.trimEnd();

  return text + closing + marks.reverse().map(({char, length}) => char.repeat(length)).join("");
}
