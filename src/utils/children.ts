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

export function isElementOf<P>(node: ReactNode, type: unknown): node is ReactElement<P> {
  return isValidElement(node) && node.type === type;
}

/** Reads the plain text of a node, for labels and typeahead. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{children?: ReactNode}>(node)) return textOf(node.props.children);

  return "";
}
