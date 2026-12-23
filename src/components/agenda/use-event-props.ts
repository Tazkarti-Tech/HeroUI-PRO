"use client";

import type {ComponentPropsWithRef, CSSProperties, KeyboardEvent, PointerEvent} from "react";
import type {AgendaEvent} from "./types.ts";

import {isSameDay, toCalendarDate} from "@internationalized/date";
import {use} from "react";
import {mergeProps} from "react-aria/mergeProps";

import {AgendaDragContext, useAgendaContext} from "./context.ts";
import {
  atMinutes,
  clamp,
  clampStart,
  getDuration,
  getLastDay,
  getMinutes,
  isPast,
  moveTo,
} from "./time.ts";

type DivProps = ComponentPropsWithRef<"div">;

/** How an event reacts to dragging and to the arrow keys. */
type EventKind = "timed" | "month" | "bar";

/** Props that every kind of event has in common, merged with those of the caller. */
export function useEventProps(
  item: AgendaEvent,
  kind: EventKind,
  props: DivProps,
  isOffScreen = false,
): DivProps {
  const agenda = useAgendaContext();
  const drag = use(AgendaDragContext);
  const {format, isRTL, selectEvent, selectedEventId} = agenda;
  const isSelected = selectedEventId === item.id;
  const canMove = kind !== "bar" && !item.isReadOnly && agenda.onEventMove !== undefined;

  const moveInTime = (key: string, isResize: boolean) => {
    const {endHour, moveByKeyboard, onEventResize, snapMinutes, startHour, visibleDays} = agenda;
    const start = getMinutes(item.start);
    const duration = getDuration(item);
    const vertical = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;

    if (isResize) {
      if (!vertical || !onEventResize || item.isReadOnly) return;
      const end = clamp(
        start + duration + vertical * snapMinutes,
        start + snapMinutes,
        Math.max(endHour * 60, start + snapMinutes),
      );

      if (end !== start + duration) {
        onEventResize(item.id, item.start, item.start.add({minutes: end - start}));
      }

      return;
    }
    if (!canMove) return;
    const day = toCalendarDate(item.start);

    if (vertical) {
      const next = clampStart(start + vertical * snapMinutes, duration, startHour, endHour);

      if (next !== start) moveByKeyboard(item, moveTo(item, atMinutes(day, next)));

      return;
    }
    const step = (key === "ArrowRight" ? 1 : -1) * (isRTL ? -1 : 1);
    const next = visibleDays[visibleDays.findIndex((other) => isSameDay(other, day)) + step];

    if (next) moveByKeyboard(item, moveTo(item, atMinutes(next, start)));
  };

  const moveInMonth = (key: string) => {
    if (!canMove) return;
    const days = {
      ArrowDown: 7,
      ArrowLeft: isRTL ? 1 : -1,
      ArrowRight: isRTL ? -1 : 1,
      ArrowUp: -7,
    }[key]!;
    const start = item.start.add({days});
    const day = toCalendarDate(start);
    const {visibleWeeks} = agenda;

    if (day.compare(visibleWeeks[0]![0]!) < 0 || day.compare(visibleWeeks.at(-1)!.at(-1)!) > 0) {
      return;
    }
    agenda.moveByKeyboard(item, moveTo(item, start));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        selectEvent(item.id);
        break;
      case "Escape":
        if (isSelected) selectEvent(null);
        break;
      case "Delete":
      case "Backspace":
        if (!isSelected || item.isReadOnly || !agenda.onEventDelete) return;
        event.preventDefault();
        agenda.deleteEvent(item);
        break;
      case "ArrowUp":
      case "ArrowDown":
      case "ArrowLeft":
      case "ArrowRight":
        if (kind === "bar") return;
        event.preventDefault();
        if (kind === "timed") moveInTime(event.key, event.shiftKey);
        else moveInMonth(event.key);
        break;
      default:
        return;
    }
    event.stopPropagation();
  };

  const when = item.isAllDay
    ? [toCalendarDate(item.start), getLastDay(item)]
        .filter((day, index, [first]) => !index || !isSameDay(day, first!))
        .map(format.fullDate)
        .join(" – ")
    : `${format.fullDate(item.start)}, ${format.range(item)}`;

  return mergeProps(
    {
      "aria-hidden": isOffScreen || undefined,
      "aria-label": `${item.title}, ${when}`,
      "aria-pressed": isSelected,
      "data-dragging": (drag?.type === "move" && drag.event?.id === item.id) || undefined,
      "data-event-id": item.id,
      "data-movable": canMove || undefined,
      "data-past": isPast(item, agenda.currentTime) || undefined,
      "data-readonly": item.isReadOnly || undefined,
      "data-resizing": (drag?.type === "resize" && drag.event?.id === item.id) || undefined,
      "data-selected": isSelected || undefined,
      "data-status": item.status,
      onClick: () => selectEvent(item.id),
      onKeyDown,
      onPointerDown: (event: PointerEvent) => {
        // Otherwise the day below would start a new event.
        event.stopPropagation();
        if (canMove) agenda.startMove(event, item);
      },
      role: "button",
      tabIndex: isOffScreen ? -1 : 0,
    },
    props,
    {
      style: {
        ...(item.color
          ? {"--agenda-event-color": item.color, "--agenda-event-on-color": "white"}
          : undefined),
        ...props.style,
      } as CSSProperties,
    },
  ) as DivProps;
}
