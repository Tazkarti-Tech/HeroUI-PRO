"use client";

import {useEffect, useRef} from "react";

const isApple = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

interface KeyLike {
  altKey: boolean;
  code?: string;
  ctrlKey: boolean;
  key: string;
  metaKey: boolean;
  shiftKey: boolean;
}

/** Matches combos such as `mod+b`, `ctrl+alt+k` or `shift+?`. `mod` is Cmd on Apple, else Ctrl. */
export function matchesShortcut(event: KeyLike, combo: string, apple = isApple()): boolean {
  // A trailing "+" is the plus key itself, as in "mod++".
  const parts = combo.toLowerCase().replace(/\+\+$/, "+plus").split("+");
  const key = parts.pop() === "plus" ? "+" : combo.toLowerCase().split("+").pop();
  const wants = {alt: false, ctrl: false, meta: false, shift: false};

  for (const part of parts) {
    if (part === "mod") wants[apple ? "meta" : "ctrl"] = true;
    else if (part === "cmd" || part === "meta") wants.meta = true;
    else if (part === "ctrl") wants.ctrl = true;
    else if (part === "alt") wants.alt = true;
    else if (part === "shift") wants.shift = true;
  }

  if (!key || event.ctrlKey !== wants.ctrl || event.metaKey !== wants.meta) return false;
  if (event.altKey !== wants.alt) return false;
  // Symbols such as "?" already need Shift on many layouts, so it only has to match for letters.
  const isLetter = /^[a-z]$/.test(key);

  if ((isLetter || wants.shift) && event.shiftKey !== wants.shift) return false;

  return (
    event.key.toLowerCase() === key ||
    // Keeps letter shortcuts working on non-Latin layouts, such as Arabic.
    (isLetter && event.code === `Key${key.toUpperCase()}`)
  );
}

export function useShortcut(combo: string | false | null | undefined, handler: () => void) {
  const latest = useRef(handler);

  latest.current = handler;

  useEffect(() => {
    if (!combo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !matchesShortcut(event, combo)) return;
      event.preventDefault();
      latest.current();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo]);
}
