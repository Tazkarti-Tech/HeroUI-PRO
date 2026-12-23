"use client";

import type {CSSProperties, RefObject} from "react";
import type {PinnedTableLayout} from "./pinned-table-layout.ts";

import {useLayoutEffect} from "react";

export interface PinnedColumn {
  /** Width assumed until the column has been laid out. */
  size: number;
  side: "start" | "end";
}

type Columns = readonly (PinnedColumn | null)[];

/** Variables for the distance to the edge and the width of the pinned column at `index`. */
export const pinVariables = (index: number) => ({
  offset: `--data-grid-pin-${index}`,
  size: `--data-grid-pin-size-${index}`,
});

function getVariables(columns: Columns, widths: readonly number[]): [string, string][] {
  const variables: [string, string][] = [];
  const place = (side: PinnedColumn["side"], indices: number[]) => {
    let offset = 0;

    for (const index of indices) {
      if (columns[index]?.side !== side) continue;
      const names = pinVariables(index);

      variables.push([names.offset, `${offset}px`], [names.size, `${widths[index]}px`]);
      offset += widths[index]!;
    }
  };
  const indices = columns.map((_, index) => index);

  place("start", indices);
  place("end", indices.toReversed());

  return variables;
}

/** Values from the declared widths, for the first paint and for server rendering. */
export function getPinnedStyle(columns: Columns): CSSProperties {
  return Object.fromEntries(getVariables(columns, columns.map((column) => column?.size ?? 0)));
}

function findScroller(from: Element | null | undefined, root: Element): Element | null {
  for (let element = from; element && element !== root; element = element.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(element).overflowX)) return element;
  }

  return null;
}

/**
 * Follows the real widths of the pinned columns, and marks the root while there is content
 * scrolled under either group.
 */
export function usePinnedColumns(
  rootRef: RefObject<HTMLElement | null>,
  columns: Columns,
  layout: PinnedTableLayout<unknown> | null,
) {
  const signature = columns.map((column) => (column ? column.side + column.size : "")).join();
  const isActive = columns.some(Boolean);

  useLayoutEffect(() => {
    const root = rootRef.current;

    if (!root || !isActive) return;
    const table = root.querySelector("[role=grid], [role=treegrid]");
    const headers = Array.from(root.querySelectorAll<HTMLElement>("[role=columnheader]"));
    // Depends on the options: a container around the table, or the virtualized table itself.
    const scroller = findScroller(table, root);
    let applied = "";

    const updateEdges = () => {
      if (!scroller) return;
      const position = Math.abs(scroller.scrollLeft);
      const distance = scroller.scrollWidth - scroller.clientWidth;

      root.toggleAttribute("data-pinned-start-detached", position > 1);
      root.toggleAttribute("data-pinned-end-detached", distance - position > 1);
    };
    const apply = (widths: number[]) => {
      const next = widths.join();

      if (next === applied || widths.length !== columns.length) return;
      applied = next;
      for (const [name, value] of getVariables(columns, widths)) root.style.setProperty(name, value);
    };
    const observer = new ResizeObserver(() => {
      if (!layout) apply(headers.map((header) => header.getBoundingClientRect().width));
      updateEdges();
    });

    if (layout) {
      layout.onWidthsChange = (widths) => {
        apply(widths);
        updateEdges();
      };
    } else {
      apply(headers.map((header) => header.getBoundingClientRect().width));
      headers.forEach((header) => observer.observe(header));
    }
    if (scroller) observer.observe(scroller);
    if (table) observer.observe(table);
    updateEdges();
    scroller?.addEventListener("scroll", updateEdges, {passive: true});

    return () => {
      if (layout) layout.onWidthsChange = null;
      observer.disconnect();
      scroller?.removeEventListener("scroll", updateEdges);
      root.removeAttribute("data-pinned-start-detached");
      root.removeAttribute("data-pinned-end-detached");
    };
    // `signature` stands for `columns`, which is a new array on every render.
  }, [isActive, layout, rootRef, signature]);
}
