"use client";

import type {CalendarDate, CalendarDateTime} from "@internationalized/date";
import type {AgendaEvent, UseAgendaOptions, UseAgendaReturn} from "./types.ts";

import {
  getLocalTimeZone,
  now,
  toCalendarDate,
  toCalendarDateTime,
} from "@internationalized/date";
import {useCallback, useEffect, useMemo, useState} from "react";
import {useLocale} from "react-aria-components";

import {useControllable} from "../../utils/use-controllable.ts";

import {getCellEvents, getTimedEvents, isSpanning, placeBars} from "./layout.ts";
import {getDays, getMonthWeeks, getWeekStart} from "./time.ts";

/** Days drawn past each side of the screen, for swiping. */
const EXTRA_DAYS = {day: 3, week: 7};

/** The current time, updated as every minute starts. `null` before mounting, for hydration. */
function useCurrentTime(timeZone: string): CalendarDateTime | null {
  const [time, setTime] = useState<CalendarDateTime | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      setTime(toCalendarDateTime(now(timeZone)).set({millisecond: 0, second: 0}));
      timer = setTimeout(update, 60_000 - (Date.now() % 60_000) + 50);
    };
    // Timers are late or paused in background tabs.
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      clearTimeout(timer);
      update();
    };

    update();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timeZone]);

  return time;
}

export function useAgenda<E extends AgendaEvent = AgendaEvent>({
  allowsSwipe = false,
  date: dateProp,
  defaultDate,
  defaultEventDuration = 60,
  defaultView = "week",
  endHour = 24,
  events,
  firstDayOfWeek,
  hourCycle,
  onDateChange,
  onEventCreate,
  onEventDelete,
  onEventMove,
  onEventResize,
  onEventSelect,
  onViewChange,
  selectedEventId: selectedEventIdProp,
  slotDuration = 60,
  snapMinutes = 5,
  startHour = 0,
  timeZone: timeZoneProp,
  view: viewProp,
  weekDays = 7,
}: UseAgendaOptions<E>): UseAgendaReturn<E> {
  const {locale} = useLocale();
  const timeZone = timeZoneProp ?? getLocalTimeZone();
  const currentTime = useCurrentTime(timeZone);
  const [initialToday] = useState(() => toCalendarDate(now(timeZone)));
  const todayKey = (currentTime ? toCalendarDate(currentTime) : initialToday).toString();
  // Kept as the same object through the day, as other values depend on it.
  const today = useMemo(
    () => (currentTime ? toCalendarDate(currentTime) : initialToday),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayKey],
  );

  const [view, setView] = useControllable(viewProp, defaultView, onViewChange);
  const [date, setDate] = useControllable(dateProp, defaultDate ?? today, onDateChange);
  const [selectedEventId, selectEvent] = useControllable<string | null>(
    selectedEventIdProp,
    null,
    onEventSelect,
  );
  // Days from the first one on screen to `date`, once the week has been slid off its usual start.
  const [offset, setOffset] = useState<number | null>(null);

  const dayCount = view === "day" ? 1 : weekDays;
  const visibleStart = useMemo(() => {
    if (view === "day") return date;

    return offset === null
      ? getWeekStart(date, weekDays, locale, firstDayOfWeek)
      : date.subtract({days: offset});
  }, [date, firstDayOfWeek, locale, offset, view, weekDays]);
  const visibleDays = useMemo(() => getDays(visibleStart, dayCount), [dayCount, visibleStart]);
  const renderedDays = useMemo(() => {
    if (!allowsSwipe) return visibleDays;
    const extra = EXTRA_DAYS[view === "day" ? "day" : "week"];

    return getDays(visibleStart.subtract({days: extra}), dayCount + extra * 2);
  }, [allowsSwipe, dayCount, view, visibleDays, visibleStart]);
  const visibleWeeks = useMemo(
    () => getMonthWeeks(date, locale, firstDayOfWeek),
    [date, firstDayOfWeek, locale],
  );

  const setVisibleStart = useCallback(
    (day: CalendarDate) => {
      const distance = date.compare(visibleStart);

      setOffset(view === "week" ? distance : null);
      setDate(day.add({days: distance}));
    },
    [date, setDate, view, visibleStart],
  );
  const changeDate = useCallback(
    (next: CalendarDate) => {
      setOffset(null);
      setDate(next);
    },
    [setDate],
  );
  const step = useCallback(
    (direction: 1 | -1) => {
      if (view === "month") changeDate(date.add({months: direction}));
      else setVisibleStart(visibleStart.add({days: direction * dayCount}));
    },
    [changeDate, date, dayCount, setVisibleStart, view, visibleStart],
  );
  const goToPrevious = useCallback(() => step(-1), [step]);
  const goToNext = useCallback(() => step(1), [step]);
  const goToToday = useCallback(() => changeDate(today), [changeDate, today]);

  const allDayLayout = useMemo(
    () =>
      placeBars(
        events.filter(({isAllDay}) => isAllDay),
        renderedDays,
      ),
    [events, renderedDays],
  );
  const getEventsForDay = useCallback((day: CalendarDate) => getTimedEvents(events, day), [events]);
  const getMonthRowLayout = useCallback(
    (week: readonly CalendarDate[]) => {
      const items = placeBars(events.filter(isSpanning), week);

      return {items, rowCount: Math.max(0, ...items.map(({row}) => row + 1))};
    },
    [events],
  );
  const getPerCellEvents = useCallback(
    (day: CalendarDate) => getCellEvents(events, day),
    [events],
  );

  return {
    allDayLayout,
    allowsSwipe,
    currentTime,
    date,
    defaultEventDuration,
    endHour,
    events,
    getEventsForDay,
    getMonthRowLayout,
    getPerCellEvents,
    goToNext,
    goToPrevious,
    goToToday,
    hourCycle,
    onEventCreate,
    onEventDelete,
    onEventMove,
    onEventResize,
    renderedDays,
    selectEvent,
    selectedEventId,
    setDate: changeDate,
    setView,
    setVisibleStart,
    slotDuration,
    snapMinutes,
    startHour,
    timeZone,
    today,
    view,
    visibleDays,
    visibleWeeks,
  };
}
