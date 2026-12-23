"use client";

import type {Key, LayoutInfo} from "react-aria-components";

import {useLayoutEffect} from "react";
import {Rect, TableLayout} from "react-aria-components";

/** The part of a collection node that is used here. */
interface TableNode {
  key: Key;
  props?: Record<string, unknown>;
}

/**
 * Table layout for virtualized grids with pinned columns.
 *
 * Virtualized cells sit in absolutely positioned boxes, where `position: sticky` has nothing to
 * stick within. The box of a pinned cell is stretched over its whole row instead, and CSS makes the
 * cell itself sticky inside it. The layout keeps the real position for everything else.
 */
export class PinnedTableLayout<T> extends TableLayout<T> {
  /** Receives the widths of all columns, in order, whenever one of them changes. */
  onWidthsChange: ((widths: number[]) => void) | null = null;
  #stretched = new WeakMap<LayoutInfo, LayoutInfo>();

  // Keeps the cells of pinned columns rendered when their place in the row is out of view.
  protected isStickyColumn(node: TableNode): boolean {
    return Boolean(node.props?.["data-pinned"]);
  }

  // A row is laid out up to the edge of the view, which leaves out the columns pinned to its end.
  protected buildRow(...args: Parameters<TableLayout<T>["buildRow"]>) {
    const requested = this.requestedRect;

    this.requestedRect = new Rect(0, requested.y, Number.MAX_SAFE_INTEGER, requested.height);
    try {
      return super.buildRow(...args);
    } finally {
      this.requestedRect = requested;
    }
  }

  getVisibleLayoutInfos(rect: Rect): LayoutInfo[] {
    return super.getVisibleLayoutInfos(rect).map((info) => {
      if (info.type !== "cell" && info.type !== "column") {
        info.allowOverflow = true;

        return info;
      }
      if (!info.isSticky || info.parentKey == null) return info;
      const row = this.getLayoutInfo(info.parentKey);

      return row ? this.#stretch(info, row) : info;
    });
  }

  #stretch(info: LayoutInfo, row: LayoutInfo): LayoutInfo {
    const existing = this.#stretched.get(info);

    if (
      existing?.rect.width === row.rect.width &&
      existing.rect.x === row.rect.x &&
      existing.rect.y === info.rect.y
    ) {
      return existing;
    }
    const stretched = info.copy();

    stretched.isSticky = false;
    stretched.allowOverflow = true;
    // Above the other headers, which are stacked in reverse to keep their resize handles on top.
    stretched.zIndex = info.zIndex + 1000;
    stretched.rect.x = row.rect.x;
    stretched.rect.width = row.rect.width;
    this.#stretched.set(info, stretched);

    return stretched;
  }

  // Runs as a hook of the virtualized table, so it sees every layout that is rendered.
  useLayoutOptions() {
    const options = super.useLayoutOptions();

    useLayoutEffect(() => {
      const {columns = []} = (this.virtualizer?.collection ?? {}) as {columns?: TableNode[]};
      const widths = columns.map(({key}) => this.getLayoutInfo(key)?.rect.width ?? 0);

      if (widths.length && widths.every((width) => width > 0)) this.onWidthsChange?.(widths);
    });

    return options;
  }
}
