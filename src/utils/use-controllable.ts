"use client";

import {useCallback, useRef, useState} from "react";

/** State that is owned by the component until a `value` is passed. */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T | (() => T),
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;
  const latest = useRef({current, isControlled, onChange});

  latest.current = {current, isControlled, onChange};

  const set = useCallback((next: T) => {
    const state = latest.current;

    if (Object.is(next, state.current)) return;
    if (!state.isControlled) setInternal(next);
    state.onChange?.(next);
  }, []);

  return [current, set];
}
