"use client";

import type {ReactElement, ReactNode} from "react";

import {Children, cloneElement, Fragment, isValidElement} from "react";

/** Like `Children.toArray`, but also looks inside fragments. */
export function flattenChildren(children: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{children?: ReactNode}>(child)) return [child];
    const key = `${prefix}${child.key}`;

    if (child.type === Fragment) return flattenChildren(child.props.children, `${key}/`);

    // Keys are only unique inside their own fragment, so they carry the path to it.
    return [prefix ? cloneElement(child, {key}) : child];
  });
}

interface LazyType {
  $$typeof: symbol;
  _init: (payload: unknown) => unknown;
  _payload: unknown;
}

const LAZY = Symbol.for("react.lazy");

/** Components in elements from a server component arrive as lazy references to themselves. */
function resolveType(type: unknown): unknown {
  const lazy = type as LazyType | null;

  // Suspends like React itself while the component is loading.
  return typeof type === "object" && lazy?.$$typeof === LAZY ? lazy._init(lazy._payload) : type;
}

export function isElementOf<P>(node: ReactNode, type: unknown): node is ReactElement<P> {
  return isValidElement(node) && resolveType(node.type) === type;
}

/** Reads the plain text of a node, for labels and typeahead. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{children?: ReactNode}>(node)) return textOf(node.props.children);

  return "";
}
