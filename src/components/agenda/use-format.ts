"use client";

import type {CalendarDate, CalendarDateTime} from "@internationalized/date";
import type {AgendaTimeRange, AgendaView} from "./types.ts";

import {useMemo} from "react";
import {useLocale} from "react-aria-components";

import {atMinutes} from "./time.ts";

const FIELDS = {day: "day", month: "month", week: "weekOfYear"} as const;

function createFormat(locale: string, hourCycle: 12 | 24 | undefined) {
  const date = (options: Intl.DateTimeFormatOptions) => {
    // Dates and wall-clock times are formatted as UTC, where no hour is skipped or repeated.
    const formatter = new Intl.DateTimeFormat(locale, {...options, timeZone: "UTC"});

    return (value: CalendarDate | CalendarDateTime) => formatter.format(value.toDate("UTC"));
  };
  const localCycle = new Intl.DateTimeFormat(locale, {hour: "numeric"}).resolvedOptions().hourCycle;
  const is24Hour = hourCycle ? hourCycle === 24 : localCycle === "h23" || localCycle === "h24";
  const clock = {hourCycle: is24Hour ? "h23" : "h12", minute: "2-digit"} as const;
  const time = date({...clock, hour: is24Hour ? "2-digit" : "numeric"});
  const hour = is24Hour ? time : date({hour: "numeric", hourCycle: "h12"});
  const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  const fieldNames = new Intl.DisplayNames(locale, {type: "dateTimeField"});

  return {
    dayNumber: date({day: "numeric"}),
    fullDate: date({day: "numeric", month: "long", weekday: "long", year: "numeric"}),
    hour: (day: CalendarDate, value: number) => hour(atMinutes(day, value * 60)),
    month: date({month: "long", year: "numeric"}),
    monthDay: date({day: "numeric", month: "short"}),
    range: ({end, start}: AgendaTimeRange) => `${time(start)} – ${time(end)}`,
    time,
    today: capitalize(new Intl.RelativeTimeFormat(locale, {numeric: "auto"}).format(0, "day")),
    view: (view: AgendaView) => capitalize(fieldNames.of(FIELDS[view]) ?? view),
    weekday: date({weekday: "short"}),
  };
}

export type AgendaFormat = ReturnType<typeof createFormat>;

/** Text in the user's language, from the browser's own data. */
export function useFormat(hourCycle: 12 | 24 | undefined): AgendaFormat {
  const {locale} = useLocale();

  return useMemo(() => createFormat(locale, hourCycle), [hourCycle, locale]);
}
