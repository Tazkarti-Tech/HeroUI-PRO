import type {CalendarDate} from "@internationalized/date";
import type {AgendaBar, AgendaEvent} from "./types.ts";

import {isSameDay, toCalendarDate} from "@internationalized/date";

import {getDrawnMinutes, getLastDay} from "./time.ts";

export interface TimedPlacement {
  /** Position among the events drawn side by side. */
  column: number;
  columnCount: number;
}

/** Events that start together keep the order of the caller. */
const byStart = (a: AgendaEvent, b: AgendaEvent) => a.start.compare(b.start);

/** Timed events that start on `day`, earliest first. */
export function getTimedEvents<E extends AgendaEvent>(events: readonly E[], day: CalendarDate) {
  return events.filter(({isAllDay, start}) => !isAllDay && isSameDay(start, day)).sort(byStart);
}

/**
 * Puts events that overlap side by side. Every event goes in the first column that is free, and a
 * run of events that touch each other in time shares the same number of columns.
 */
export function placeTimedEvents(
  events: readonly AgendaEvent[],
  minDuration: number,
): Map<string, TimedPlacement> {
  const placements = new Map<string, TimedPlacement>();
  let group: TimedPlacement[] = [];
  let columnEnds: number[] = [];
  let groupEnd = -1;

  const closeGroup = () => {
    for (const placement of group) placement.columnCount = columnEnds.length;
    group = [];
    columnEnds = [];
  };

  for (const event of events) {
    const {end, start} = getDrawnMinutes(event, minDuration);

    if (start >= groupEnd) closeGroup();
    const free = columnEnds.findIndex((columnEnd) => columnEnd <= start);
    const column = free === -1 ? columnEnds.length : free;
    const placement = {column, columnCount: 1};

    columnEnds[column] = end;
    group.push(placement);
    placements.set(event.id, placement);
    groupEnd = Math.max(groupEnd, end);
  }
  closeGroup();

  return placements;
}

/** Packs events into rows over `days`, earliest first, then longest first. */
export function placeBars<E extends AgendaEvent>(
  events: readonly E[],
  days: readonly CalendarDate[],
): AgendaBar<E>[] {
  const first = days[0];
  const last = days.at(-1);

  if (!first || !last) return [];
  const rowEnds: number[] = [];

  return events
    .map((event) => ({event, from: toCalendarDate(event.start), to: getLastDay(event)}))
    .filter(({from, to}) => from.compare(last) <= 0 && to.compare(first) >= 0)
    .sort((a, b) => a.from.compare(b.from) || b.to.compare(a.to))
    .map(({event, from, to}) => {
      const colStart = Math.max(0, from.compare(first));
      const colEnd = Math.min(days.length - 1, to.compare(first));
      const free = rowEnds.findIndex((rowEnd) => rowEnd < colStart);
      const row = free === -1 ? rowEnds.length : free;

      rowEnds[row] = colEnd;

      return {colSpan: colEnd - colStart + 1, colStart, event, row};
    });
}

/** All-day events over more than one day, which the month view draws across its cells. */
export const isSpanning = (event: AgendaEvent) =>
  Boolean(event.isAllDay) && getLastDay(event).compare(toCalendarDate(event.start)) > 0;

/** What a cell of the month view lists: all-day events first, then timed ones in order. */
export function getCellEvents<E extends AgendaEvent>(events: readonly E[], day: CalendarDate) {
  return events
    .filter((event) => isSameDay(event.start, day) && !isSpanning(event))
    .sort((a, b) => Number(b.isAllDay ?? false) - Number(a.isAllDay ?? false) || byStart(a, b));
}
