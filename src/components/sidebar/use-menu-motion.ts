"use client";

import type {RefObject} from "react";

import {useCallback, useLayoutEffect, useRef} from "react";

interface Snapshot {
  height: number;
  rows: Map<string, number>;
}

const TIMING: KeyframeAnimationOptions = {duration: 200, easing: "cubic-bezier(0.32, 0.72, 0, 1)"};

function measure(menu: HTMLElement): Snapshot {
  const rows = new Map<string, number>();

  for (const row of menu.querySelectorAll<HTMLElement>("[role=row][data-key]")) {
    rows.set(row.dataset.key!, row.offsetTop);
  }

  return {height: menu.offsetHeight, rows};
}

/**
 * Tree rows are flat siblings, so a submenu has no box of its own to animate. This compares the
 * rows before and after a toggle instead: new rows fade in, later rows slide, the menu resizes.
 */
export function useMenuMotion(ref: RefObject<HTMLElement | null>, isEnabled: boolean) {
  const before = useRef<Snapshot | null>(null);

  const capture = useCallback(() => {
    const menu = ref.current;

    if (!menu || !isEnabled || typeof menu.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    before.current = measure(menu);
  }, [isEnabled, ref]);

  useLayoutEffect(() => {
    const previous = before.current;
    const menu = ref.current;

    before.current = null;
    if (!previous || !menu) return;
    const next = measure(menu);

    if (next.height === previous.height) return;
    menu.animate(
      [
        {height: `${previous.height}px`, overflow: "clip"},
        {height: `${next.height}px`, overflow: "clip"},
      ],
      TIMING,
    );

    for (const row of menu.querySelectorAll<HTMLElement>("[role=row][data-key]")) {
      const from = previous.rows.get(row.dataset.key!);
      const to = next.rows.get(row.dataset.key!)!;

      if (from === undefined) {
        row.animate([{opacity: 0, transform: "translateY(-4px)"}, {}], TIMING);
      } else if (from !== to) {
        row.animate([{transform: `translateY(${from - to}px)`}, {}], TIMING);
      }
    }
  });

  return capture;
}
