"use client";

import type {PointerEvent as ReactPointerEvent, RefObject} from "react";
import type {AgendaDrag} from "./context.ts";
import type {AgendaEvent, AgendaTimeRange, UseAgendaReturn} from "./types.ts";

import {parseDate} from "@internationalized/date";
import {useCallback, useEffect, useRef, useState} from "react";

import {atMinutes, clamp, clampStart, getDuration, getMinutes, moveTo} from "./time.ts";

/** Pixels before a press turns into a drag. */
const DRAG_THRESHOLD = 4;
/** Distance from the edge of the time grid where it starts to scroll. */
const SCROLL_EDGE = 36;

interface Point {
  x: number;
  y: number;
}

const isWithin = (value: number, from: number, to: number) => value >= from && value < to;

/** A drag that ends over the element where it began is followed by a click. */
function ignoreNextClick() {
  const ignore = (event: MouseEvent) => event.stopPropagation();

  window.addEventListener("click", ignore, {capture: true, once: true});
  setTimeout(() => window.removeEventListener("click", ignore, true));
}

/** The day column or month cell under a point, or the nearest one. */
function findDay(root: HTMLElement, selector: string, {x, y}: Point): HTMLElement | null {
  const elements = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => !element.inert,
  );
  let nearest: HTMLElement | null = null;
  let distance = Infinity;

  for (const element of elements) {
    const rect = element.getBoundingClientRect();
    const gapX = isWithin(x, rect.left, rect.right)
      ? 0
      : Math.min(Math.abs(x - rect.left), Math.abs(x - rect.right));
    const gapY = isWithin(y, rect.top, rect.bottom)
      ? 0
      : Math.min(Math.abs(y - rect.top), Math.abs(y - rect.bottom));

    if (gapX + gapY < distance) {
      distance = gapX + gapY;
      nearest = element;
    }
  }

  return nearest;
}

/** Creating, moving and resizing with a mouse or pen. Touch is left to scrolling and swiping. */
export function useDrag(agenda: UseAgendaReturn, rootRef: RefObject<HTMLElement | null>) {
  const [drag, setDrag] = useState<AgendaDrag | null>(null);
  const latest = useRef(agenda);
  const cleanup = useRef<(() => void) | null>(null);
  const isActive = useRef(false);

  latest.current = agenda;
  useEffect(() => () => cleanup.current?.(), []);

  const follow = useCallback(
    (
      down: ReactPointerEvent,
      update: (point: Point) => AgendaDrag | null,
      onEnd: (result: AgendaDrag) => void,
      onClick?: () => void,
    ) => {
      cleanup.current?.();
      const root = rootRef.current;
      const scroller = root?.querySelector<HTMLElement>(".agenda__time-grid, .agenda__month-grid");
      const origin = {x: down.clientX, y: down.clientY};
      let point = origin;
      let result: AgendaDrag | null = null;
      let hasMoved = false;
      let frame = 0;

      const refresh = () => {
        const next = update(point);

        if (!next) return;
        const isSame =
          result?.start.compare(next.start) === 0 && result.end.compare(next.end) === 0;

        result = next;
        if (!isSame) setDrag(next);
      };
      const autoScroll = () => {
        if (scroller) {
          const {bottom, top} = scroller.getBoundingClientRect();
          const above = top + SCROLL_EDGE - point.y;
          const below = point.y - (bottom - SCROLL_EDGE);
          const speed = above > 0 ? -above : below > 0 ? below : 0;

          if (speed) {
            scroller.scrollTop += clamp(speed / 3, -14, 14);
            refresh();
          }
        }
        frame = requestAnimationFrame(autoScroll);
      };
      const stop = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("keydown", onKeyDown, true);
        cancelAnimationFrame(frame);
        cleanup.current = null;
        isActive.current = false;
        setDrag(null);
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerId !== down.pointerId) return;
        point = {x: event.clientX, y: event.clientY};
        if (!hasMoved) {
          if (Math.hypot(point.x - origin.x, point.y - origin.y) < DRAG_THRESHOLD) return;
          hasMoved = true;
          frame = requestAnimationFrame(autoScroll);
        }
        refresh();
      };
      const onUp = (event: PointerEvent) => {
        if (event.pointerId !== down.pointerId) return;
        const finalResult = result;

        stop();
        if (!hasMoved) {
          onClick?.();

          return;
        }
        ignoreNextClick();
        if (finalResult) onEnd(finalResult);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        stop();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", stop);
      window.addEventListener("keydown", onKeyDown, true);
      cleanup.current = stop;
      isActive.current = true;
    },
    [rootRef],
  );

  /** The day and the minute of the day under a point. */
  const locate = useCallback(
    (point: Point) => {
      const column = rootRef.current && findDay(rootRef.current, ".agenda__day-column", point);

      if (!column?.dataset.date) return null;
      const {endHour, startHour} = latest.current;
      const {height, top} = column.getBoundingClientRect();
      const share = clamp((point.y - top) / height, 0, 1);

      return {
        day: parseDate(column.dataset.date),
        minutes: startHour * 60 + share * (endHour - startHour) * 60,
      };
    },
    [rootRef],
  );

  const isMouse = (event: ReactPointerEvent) =>
    event.pointerType !== "touch" && event.button === 0 && !event.ctrlKey;

  const startCreate = useCallback(
    (event: ReactPointerEvent) => {
      const {defaultEventDuration, onEventCreate, selectEvent, slotDuration, snapMinutes} =
        latest.current;

      if (event.button !== 0) return;
      const origin = locate({x: event.clientX, y: event.clientY});

      if (!origin) return;
      if (!onEventCreate || !isMouse(event)) {
        selectEvent(null);

        return;
      }
      follow(
        event,
        (point) => {
          const current = locate(point);

          if (!current) return null;
          const [first, last] = [
            Math.min(origin.minutes, current.minutes),
            Math.max(origin.minutes, current.minutes),
          ];
          const start = Math.floor(first / snapMinutes) * snapMinutes;
          const end = Math.max(Math.ceil(last / snapMinutes) * snapMinutes, start + snapMinutes);

          return {
            end: atMinutes(origin.day, Math.min(end, latest.current.endHour * 60)),
            start: atMinutes(origin.day, start),
            type: "create",
          };
        },
        ({end, start}) => {
          selectEvent(null);
          onEventCreate({end, start});
        },
        () => {
          const {endHour, startHour} = latest.current;
          const slot =
            startHour * 60 +
            Math.floor((origin.minutes - startHour * 60) / slotDuration) * slotDuration;
          const start = Math.min(slot, endHour * 60 - snapMinutes);

          selectEvent(null);
          onEventCreate({
            end: atMinutes(origin.day, Math.min(start + defaultEventDuration, endHour * 60)),
            start: atMinutes(origin.day, start),
          });
        },
      );
    },
    [follow, locate],
  );

  const startMove = useCallback(
    (event: ReactPointerEvent, item: AgendaEvent) => {
      const {onEventMove, view} = latest.current;

      if (!onEventMove || item.isReadOnly || !isMouse(event)) return;
      const report = ({end, start}: AgendaTimeRange) => {
        if (start.compare(item.start) !== 0) onEventMove(item.id, start, end);
      };

      if (view === "month") {
        follow(
          event,
          (point) => {
            const cell = rootRef.current && findDay(rootRef.current, ".agenda__month-cell", point);

            if (!cell?.dataset.date) return null;
            const day = parseDate(cell.dataset.date);
            const start = item.start.set({day: day.day, month: day.month, year: day.year});

            return {...moveTo(item, start), event: item, type: "move"};
          },
          report,
        );

        return;
      }
      const origin = locate({x: event.clientX, y: event.clientY});

      if (!origin) return;
      const grabbed = origin.minutes - getMinutes(item.start);

      follow(
        event,
        (point) => {
          const current = locate(point);

          if (!current) return null;
          const {endHour, snapMinutes, startHour} = latest.current;
          const minutes = Math.round((current.minutes - grabbed) / snapMinutes) * snapMinutes;
          const start = clampStart(minutes, getDuration(item), startHour, endHour);

          return {...moveTo(item, atMinutes(current.day, start)), event: item, type: "move"};
        },
        report,
      );
    },
    [follow, locate, rootRef],
  );

  const startResize = useCallback(
    (event: ReactPointerEvent, item: AgendaEvent) => {
      const {onEventResize} = latest.current;

      if (!onEventResize || item.isReadOnly || !isMouse(event)) return;
      event.stopPropagation();
      const origin = locate({x: event.clientX, y: event.clientY});

      if (!origin) return;
      const first = getMinutes(item.start);
      const grabbed = origin.minutes - (first + getDuration(item));

      follow(
        event,
        (point) => {
          const current = locate(point);

          if (!current) return null;
          const {endHour, snapMinutes} = latest.current;
          const minutes = Math.round((current.minutes - grabbed) / snapMinutes) * snapMinutes;
          const end = clamp(minutes, first + snapMinutes, endHour * 60);

          return {
            end: item.start.add({minutes: end - first}),
            event: item,
            start: item.start,
            type: "resize",
          };
        },
        ({end, start}) => {
          if (end.compare(item.end) !== 0) onEventResize(item.id, start, end);
        },
      );
    },
    [follow, locate],
  );

  const isDragging = useCallback(() => isActive.current, []);

  return {drag, isDragging, startCreate, startMove, startResize};
}
