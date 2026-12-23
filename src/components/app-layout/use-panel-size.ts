"use client";

import type {KeyboardEvent, PointerEvent, RefObject} from "react";

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";

export type PanelSize = number | string;
export type PanelResizeBehavior = "preserve-pixel-size" | "preserve-relative-size";

interface PanelSizeOptions {
  behavior: PanelResizeBehavior;
  canCollapse: boolean;
  defaultSize: PanelSize;
  isEnabled: boolean;
  isOpen: boolean;
  /** 1 when dragging towards the inline end grows the panel, -1 when it shrinks it. */
  growsTowards: 1 | -1;
  layoutRef: RefObject<HTMLElement | null>;
  maxSize: PanelSize;
  minSize: PanelSize;
  setOpen: (open: boolean) => void;
  storageKey: string | undefined;
}

/** Percentages are of the layout, not of whichever element ends up using the length. */
export function toLength(size: PanelSize): string {
  if (typeof size === "number") return `calc(var(--app-layout-width, 100vw) * ${size / 100})`;
  const percentage = /^\s*([\d.]+)%\s*$/.exec(size);

  return percentage ? toLength(Number(percentage[1])) : size;
}

const STEP = 2;

/** Pointer and keyboard resizing for one side panel. CSS does the clamping. */
export function usePanelSize({
  behavior,
  canCollapse,
  defaultSize,
  growsTowards,
  isEnabled,
  isOpen,
  layoutRef,
  maxSize,
  minSize,
  setOpen,
  storageKey,
}: PanelSizeOptions) {
  const [size, setSize] = useState<PanelSize>(defaultSize);
  const [isDragging, setDragging] = useState(false);
  const [percentages, setPercentages] = useState({max: 100, min: 0, now: 0});
  const drag = useRef<{start: number; width: number} | null>(null);
  const latest = useRef(size);

  latest.current = size;

  // Restored after hydration, because the server cannot read localStorage.
  useLayoutEffect(() => {
    if (!isEnabled || !storageKey) return;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");

      if (typeof saved === "number" || typeof saved === "string") setSize(saved);
    } catch {
      // Storage can be blocked or hold something else. The default size still works.
    }
  }, [isEnabled, storageKey]);

  const resolve = useCallback(
    (length: PanelSize) => {
      const layout = layoutRef.current;

      if (!layout) return 0;
      const probe = document.createElement("div");

      probe.style.cssText = `position:absolute;visibility:hidden;width:${toLength(length)}`;
      layout.append(probe);
      const {width} = probe.getBoundingClientRect();

      probe.remove();

      return width;
    },
    [layoutRef],
  );

  const measure = useCallback(() => {
    const total = layoutRef.current?.getBoundingClientRect().width || 1;
    const min = resolve(minSize);
    const max = Math.max(min, resolve(maxSize));
    const now = Math.min(max, Math.max(min, resolve(latest.current)));

    return {max, min, now, total};
  }, [layoutRef, maxSize, minSize, resolve]);

  // Not a layout effect: those of children run before the layout's own ref is attached.
  useEffect(() => {
    if (!isEnabled) return;
    const {max, min, now, total} = measure();
    const next = {
      max: Math.round((max / total) * 100),
      min: Math.round((min / total) * 100),
      now: isOpen ? Math.round((now / total) * 100) : 0,
    };

    setPercentages((current) =>
      current.now === next.now && current.min === next.min && current.max === next.max
        ? current
        : next,
    );
  }, [isEnabled, isOpen, measure, size]);

  const resizeTo = (width: number) => {
    const {max, min, total} = measure();

    if (canCollapse) {
      const shouldOpen = width >= min / 2;

      if (shouldOpen !== isOpen) setOpen(shouldOpen);
      if (!shouldOpen) return;
    }
    const clamped = Math.min(max, Math.max(min, width));
    const next =
      behavior === "preserve-pixel-size"
        ? `${Math.round(clamped)}px`
        : Math.round((clamped / total) * 10000) / 100;

    setSize(next);

    return next;
  };

  const save = (next: PanelSize) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Not remembering the size is fine.
    }
  };

  /** 1 or -1, turned around in right-to-left layouts. */
  const direction = () =>
    growsTowards * (getComputedStyle(layoutRef.current!).direction === "rtl" ? -1 : 1);

  const handleProps = {
    "aria-valuemax": percentages.max,
    "aria-valuemin": isOpen ? percentages.min : 0,
    "aria-valuenow": percentages.now,
    onDoubleClick: () => {
      setSize(defaultSize);
      save(defaultSize);
    },
    onKeyDown: (event: KeyboardEvent) => {
      const {max, min, now, total} = measure();
      const step = (total * STEP * (event.shiftKey ? 5 : 1)) / 100;
      let width: number | null = null;

      if (event.key === "ArrowRight") width = now + step * direction();
      else if (event.key === "ArrowLeft") width = now - step * direction();
      else if (event.key === "Home") width = min;
      else if (event.key === "End") width = max;
      else if (event.key === "Enter" && canCollapse) {
        event.preventDefault();
        setOpen(!isOpen);

        return;
      }
      if (width === null) return;
      event.preventDefault();
      if (!isOpen) {
        // The first step out of the closed state brings the panel back as it was.
        if (canCollapse && width > now) setOpen(true);

        return;
      }
      const next = resizeTo(Math.max(min, width));

      if (next !== undefined) save(next);
    },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.focus({preventScroll: true});
      drag.current = {start: event.clientX, width: isOpen ? measure().now : 0};
      setDragging(true);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!drag.current) return;
      resizeTo(drag.current.width + (event.clientX - drag.current.start) * direction());
    },
    onLostPointerCapture: () => {
      if (!drag.current) return;
      drag.current = null;
      setDragging(false);
      save(latest.current);
    },
  };

  return {
    handleProps,
    isDragging,
    length: `clamp(${toLength(minSize)}, ${toLength(size)}, max(${toLength(minSize)}, ${toLength(maxSize)}))`,
  };
}
