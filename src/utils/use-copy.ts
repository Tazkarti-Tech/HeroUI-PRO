"use client";

import {useCallback, useEffect, useRef, useState} from "react";

/** Copies text and tells for two seconds that it did. */
export function useCopy() {
  const [isCopied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The browser refuses without a permission or on an insecure page.
      return false;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);

    return true;
  }, []);

  return {copy, isCopied};
}
