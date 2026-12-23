import type {CalendarDate} from "@internationalized/date";
import type {AgendaEvent, AgendaTimeRange, AgendaWeekday} from "./types.ts";

import {
  CalendarDateTime,
  getDayOfWeek,
  isSameDay,
  startOfMonth,
  startOfWeek,
  toCalendarDate,
} from "@internationalized/date";

export const MINUTES_IN_DAY = 24 * 60;

const range = (count: number) => Array.from({length: count}, (_, index) => index);

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

/** Days since a fixed date. */
export const toDayNumber = (day: CalendarDate) => day.calendar.toJulianDay(day);

export const getDays = (start: CalendarDate, count: number) =>
  range(count).map((days) => start.add({days}));

/** Six weeks, so that the grid keeps its height from month to month. */
export function getMonthWeeks(
  date: CalendarDate,
  locale: string,
  firstDayOfWeek?: AgendaWeekday,
): CalendarDate[][] {
  const start = startOfWeek(startOfMonth(date), locale, firstDayOfWeek);

  return range(6).map((week) => getDays(start.add({weeks: week}), 7));
}

/** The first day of a week view that nobody has slid to another day. */
export function getWeekStart(
  date: CalendarDate,
  weekDays: number,
  locale: string,
  firstDayOfWeek?: AgendaWeekday,
): CalendarDate {
  return weekDays < 7
    ? date.subtract({days: Math.floor(weekDays / 2)})
    : startOfWeek(date, locale, firstDayOfWeek);
}

/** Saturday and Sunday everywhere, not the weekend of the locale. */
export function isWeekendDay(day: CalendarDate): boolean {
  const weekday = getDayOfWeek(day, "en-US");

  return weekday === 0 || weekday === 6;
}

export const getMinutes = ({hour, minute}: {hour: number; minute: number}) => hour * 60 + minute;

/** A time on `day`. `minutes` may be 24 hours, for the midnight that ends it. */
export function atMinutes(day: CalendarDate, minutes: number): CalendarDateTime {
  const date = minutes >= MINUTES_IN_DAY ? day.add({days: 1}) : day;
  const rest = minutes % MINUTES_IN_DAY;

  return new CalendarDateTime(
    date.calendar,
    date.era,
    date.year,
    date.month,
    date.day,
    Math.floor(rest / 60),
    rest % 60,
  );
}

/** Length in minutes. Wall-clock times have no daylight saving, so UTC gives plain differences. */
export const getDuration = ({end, start}: AgendaTimeRange) =>
  Math.round((end.toDate("UTC").getTime() - start.toDate("UTC").getTime()) / 60_000);

/** The minutes of its first day that a timed event takes up. */
export function getDrawnMinutes(
  event: AgendaTimeRange,
  minDuration: number,
): {start: number; end: number} {
  const start = getMinutes(event.start);
  const end = isSameDay(event.start, event.end)
    ? getMinutes(event.end)
    : event.end.compare(event.start) > 0
      ? MINUTES_IN_DAY
      : start;

  return {end: Math.max(end, start + minDuration), start};
}

/** The last day that an all-day event covers. */
export function getLastDay({end, start}: AgendaTimeRange): CalendarDate {
  const [first, last] = [toCalendarDate(start), toCalendarDate(end)];

  if (last.compare(first) <= 0) return first;

  return getMinutes(end) === 0 && end.second === 0 ? last.subtract({days: 1}) : last;
}

export function isPast(event: AgendaEvent, now: CalendarDateTime | null): boolean {
  if (!now) return false;
  if (event.isAllDay) return getLastDay(event).compare(toCalendarDate(now)) < 0;

  return event.end.compare(now) <= 0 && event.start.compare(now) < 0;
}

/** The same length at another start. */
export function moveTo(event: AgendaTimeRange, start: CalendarDateTime): AgendaTimeRange {
  return {end: start.add({minutes: getDuration(event)}), start};
}

/** Where an event may start, in steps of `snap`, so that it stays between the hours on screen. */
export function clampStart(
  minutes: number,
  duration: number,
  startHour: number,
  endHour: number,
): number {
  return clamp(minutes, startHour * 60, Math.max(startHour * 60, endHour * 60 - duration));
}
