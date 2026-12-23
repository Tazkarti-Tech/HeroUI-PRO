"use client";

import {composeRenderProps} from "react-aria-components";

export type ClassValue = string | false | null | undefined;

export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

/** Adds base classes to a React Aria `className`, which may be a string or a render function. */
export function composeClass<T>(
  className: string | ((values: T & {defaultClassName: string | undefined}) => string) | undefined,
  ...base: ClassValue[]
) {
  return composeRenderProps(className, (resolved) => cx(...base, resolved));
}
