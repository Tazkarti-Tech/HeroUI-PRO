"use client";

import type {CalendarDate} from "@internationalized/date";
import type {RefObject} from "react";

import {useCallback, useEffect, useLayoutEffect, useRef} from "react";

import {clamp, toDayNumber} from "./time.ts";

const SLIDE_MS = 320;
/** A wheel gesture has ended when no event came for this long. */
const WHEEL_END_MS = 110;
/** Sideways travel before a finger moves the days. */
const TOUCH_THRESHOLD = 8;
/** Days per millisecond from which letting go counts as a flick. */
const FLICK_SPEED = 0.0012;

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

interface UseSwipeOptions {
  isBlocked: () => boolean;
  isEnabled: boolean;
  isRTL: boolean;
  renderedCount: number;
  rootRef: RefObject<HTMLElement | null>;
  setVisibleStart: (day: CalendarDate) => void;
  visibleCount: number;
  visibleStart: CalendarDate;
}

/**
 * Slides the tracks of day columns through `--agenda-slide`, a percentage of their width.
 *
 * The position is kept as a day number with a fraction. When it moves half a day away from the first
 * day on screen, the days are rendered around the nearest one, and the slide is worked out again.
 */
export function useSwipe(options: UseSwipeOptions) {
  const {isEnabled, renderedCount, rootRef, visibleStart} = options;
  const latest = useRef(options);
  const position = useRef(toDayNumber(visibleStart));
  const isHeld = useRef(false);
  const frame = useRef(0);
  const start = toDayNumber(visibleStart);

  latest.current = options;

  const apply = useCallback(() => {
    const {isRTL, renderedCount: count, rootRef: root, visibleStart: first} = latest.current;
    const slide = ((toDayNumber(first) - position.current) / count) * (isRTL ? -100 : 100);

    root.current?.style.setProperty("--agenda-slide", `${slide}%`);
  }, []);

  const slideTo = useCallback(
    (target: number) => {
      cancelAnimationFrame(frame.current);
      const from = position.current;
      const startTime = performance.now();

      if (matchMedia("(prefers-reduced-motion: reduce)").matches || from === target) {
        position.current = target;
        apply();

        return;
      }
      const step = (time: number) => {
        const progress = clamp((time - startTime) / SLIDE_MS, 0, 1);

        position.current = progress === 1 ? target : from + (target - from) * easeOut(progress);
        apply();
        if (progress < 1) frame.current = requestAnimationFrame(step);
      };

      frame.current = requestAnimationFrame(step);
    },
    [apply],
  );

  // The days changed: slide there from where they are, unless a finger is moving them.
  useLayoutEffect(() => {
    if (!isEnabled) {
      cancelAnimationFrame(frame.current);
      position.current = start;
      rootRef.current?.style.removeProperty("--agenda-slide");

      return;
    }
    const extra = (renderedCount - latest.current.visibleCount) / 2;

    if (isHeld.current) {
      apply();

      return;
    }
    // Only days that are rendered can be seen on the way.
    if (Math.abs(position.current - start) > extra) position.current = start;
    apply();
    slideTo(start);
  }, [apply, isEnabled, renderedCount, rootRef, slideTo, start]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const root = rootRef.current;

    if (!isEnabled || !root) return;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    let touch: {
      id: number;
      isSwiping: boolean;
      samples: {position: number; time: number}[];
      startPosition: number;
      x: number;
      y: number;
    } | null = null;

    const getDayWidth = () => {
      const days = root.querySelector<HTMLElement>(".agenda__day-columns, .agenda__days");

      return (days?.clientWidth ?? 0) / latest.current.visibleCount;
    };
    const showNearest = (day: number) => {
      const {setVisibleStart, visibleStart: first} = latest.current;
      const days = day - toDayNumber(first);

      if (days) setVisibleStart(first.add({days}));
    };
    const moveTo = (next: number) => {
      cancelAnimationFrame(frame.current);
      isHeld.current = true;
      position.current = next;
      apply();
      showNearest(Math.round(next));
    };
    const letGo = (target: number) => {
      isHeld.current = false;
      if (target === toDayNumber(latest.current.visibleStart)) slideTo(target);
      else showNearest(target);
    };

    const onWheel = (event: WheelEvent) => {
      const {isBlocked, isRTL} = latest.current;
      const width = getDayWidth();

      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || event.ctrlKey || !width) return;
      event.preventDefault();
      if (isBlocked()) return;
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaX * 16 : event.deltaX;

      moveTo(position.current + ((isRTL ? -1 : 1) * pixels) / width);
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => letGo(Math.round(position.current)), WHEEL_END_MS);
    };

    const onPointerDown = (event: PointerEvent) => {
      const isOnDays = (event.target as Element).closest(".agenda__days-track, .agenda__day-columns");

      if (event.pointerType !== "touch" || !event.isPrimary || !isOnDays) return;
      touch = {
        id: event.pointerId,
        isSwiping: false,
        samples: [],
        startPosition: position.current,
        x: event.clientX,
        y: event.clientY,
      };
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!touch || event.pointerId !== touch.id || latest.current.isBlocked()) return;
      const x = event.clientX - touch.x;

      if (!touch.isSwiping) {
        if (Math.abs(event.clientY - touch.y) > Math.abs(x)) return;
        if (Math.abs(x) < TOUCH_THRESHOLD) return;
        touch.isSwiping = true;
        // Takes hold of the days where they are, in case they were still sliding.
        touch.startPosition = position.current;
        touch.x = event.clientX;
        root.setPointerCapture(touch.id);

        return;
      }
      moveTo(touch.startPosition - ((latest.current.isRTL ? -1 : 1) * x) / getDayWidth());
      touch.samples.push({position: position.current, time: event.timeStamp});
      touch.samples = touch.samples.filter(({time}) => event.timeStamp - time < 100);
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (!touch || event.pointerId !== touch.id) return;
      const {isSwiping, samples} = touch;

      touch = null;
      if (!isSwiping) return;
      const [first, last] = [samples[0], samples.at(-1)];
      const elapsed = first && last ? last.time - first.time : 0;
      const speed = elapsed > 0 ? (last!.position - first!.position) / elapsed : 0;
      const current = position.current;

      if (Math.abs(speed) < FLICK_SPEED) letGo(Math.round(current));
      else letGo(speed > 0 ? Math.ceil(current + speed * 60) : Math.floor(current + speed * 60));
    };

    root.addEventListener("wheel", onWheel, {passive: false});
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerEnd);
    root.addEventListener("pointercancel", onPointerEnd);

    return () => {
      clearTimeout(wheelTimer);
      isHeld.current = false;
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", onPointerEnd);
      root.removeEventListener("pointercancel", onPointerEnd);
    };
  }, [apply, isEnabled, rootRef, slideTo]);
}
