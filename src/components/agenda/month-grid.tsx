"use client";

import type {CalendarDate} from "@internationalized/date";
import type {ComponentPropsWithRef, CSSProperties} from "react";
import type {AgendaEvent} from "./types.ts";

import {isSameDay, isSameMonth} from "@internationalized/date";
import {use, useMemo} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {Button} from "react-aria-components";

import {flattenChildren} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";

import {AgendaDragContext, useAgendaContext} from "./context.ts";
import {isWeekendDay} from "./time.ts";
import {useEventProps} from "./use-event-props.ts";

export interface AgendaMonthGridProps extends ComponentPropsWithRef<"div"> {}

export function AgendaMonthGrid({children, className, ref, ...props}: AgendaMonthGridProps) {
  const {format, gridRef, today, visibleWeeks} = useAgendaContext();

  return (
    <div
      ref={mergeRefs(gridRef, ref)}
      aria-label={format.view("month")}
      className={cx("agenda__month-grid", className)}
      data-slot="agenda-month-grid"
      role="group"
      tabIndex={-1}
      {...props}
    >
      <div aria-hidden="true" className="agenda__month-weekday-header">
        {visibleWeeks[0]!.map((day, index) => (
          <span
            key={day.toString()}
            className="agenda__month-weekday"
            data-today={
              visibleWeeks.some((week) => isSameDay(week[index]!, today)) || undefined
            }
          >
            {format.weekday(day)}
          </span>
        ))}
      </div>
      {children ??
        visibleWeeks.map((week) => <AgendaMonthWeek key={week[0]!.toString()} week={week} />)}
    </div>
  );
}
AgendaMonthGrid.displayName = "Agenda.MonthGrid";

/** A row with all of its events, for grids without children. */
function AgendaMonthWeek({week}: {week: readonly CalendarDate[]}) {
  const {getMonthRowLayout} = useAgendaContext();
  const {items, rowCount} = useMemo(() => getMonthRowLayout(week), [getMonthRowLayout, week]);

  return (
    <AgendaMonthRow spanningRowCount={rowCount}>
      {items.map((bar) => (
        <AgendaMonthSpanningEvent key={bar.event.id} {...bar} />
      ))}
      {week.map((day) => (
        <AgendaMonthCell key={day.toString()} date={day} />
      ))}
    </AgendaMonthRow>
  );
}

export interface AgendaMonthRowProps extends ComponentPropsWithRef<"div"> {
  /** Rows of spanning events. The row grows to fit them. @default 0 */
  spanningRowCount?: number;
}

export function AgendaMonthRow({
  className,
  spanningRowCount = 0,
  style,
  ...props
}: AgendaMonthRowProps) {
  return (
    <div
      className={cx("agenda__month-row", className)}
      data-slot="agenda-month-row"
      style={{"--agenda-month-spanning-rows": spanningRowCount, ...style} as CSSProperties}
      {...props}
    />
  );
}
AgendaMonthRow.displayName = "Agenda.MonthRow";

export interface AgendaMonthCellProps extends ComponentPropsWithRef<"div"> {
  date: CalendarDate;
  /** Events to list before the rest is summed up. @default 2 */
  maxEvents?: number;
  /** @default "N more" */
  moreLabel?: (count: number) => string;
  /** Rows of spanning events above this cell's own. Worked out from the events when left out. */
  spanningRowCount?: number;
}

export function AgendaMonthCell({
  children,
  className,
  date,
  maxEvents = 2,
  moreLabel = (count) => `${count} more`,
  spanningRowCount,
  style,
  ...props
}: AgendaMonthCellProps) {
  const agenda = useAgendaContext();
  const {format, getMonthRowLayout, getPerCellEvents, setDate, setView, today, visibleWeeks} =
    agenda;
  const drag = use(AgendaDragContext);
  const week = visibleWeeks.find((days) => days.some((day) => isSameDay(day, date)));

  const rows = useMemo(() => {
    if (spanningRowCount !== undefined) return spanningRowCount;
    const column = week?.findIndex((day) => isSameDay(day, date)) ?? -1;
    const above = week
      ? getMonthRowLayout(week).items.filter(
          ({colSpan, colStart}) => column >= colStart && column < colStart + colSpan,
        )
      : [];

    return Math.max(0, ...above.map(({row}) => row + 1));
  }, [date, getMonthRowLayout, spanningRowCount, week]);
  const events = children
    ? flattenChildren(children)
    : getPerCellEvents(date, week ?? []).map((event) => (
        <AgendaMonthEvent key={event.id} event={event} />
      ));
  const hiddenCount = events.length - maxEvents;
  const openDay = () => {
    setDate(date);
    setView("day");
  };

  return (
    <div
      aria-label={format.fullDate(date)}
      className={cx("agenda__month-cell", className)}
      data-date={date.toString()}
      data-drop-target={(drag?.type === "move" && isSameDay(drag.start, date)) || undefined}
      data-outside-month={!isSameMonth(date, agenda.date) || undefined}
      data-slot="agenda-month-cell"
      data-today={isSameDay(date, today) || undefined}
      data-weekend={isWeekendDay(date) || undefined}
      role="group"
      style={{"--agenda-month-cell-rows": rows, ...style} as CSSProperties}
      {...props}
    >
      <Button
        aria-label={format.fullDate(date)}
        className="agenda__month-cell-date"
        onPress={openDay}
      >
        {date.day === 1 ? format.monthDay(date) : format.dayNumber(date)}
      </Button>
      <div className="agenda__month-cell-events">
        {events.slice(0, maxEvents)}
        {hiddenCount > 0 ? (
          <Button className="agenda__month-cell-more" onPress={openDay}>
            {moreLabel(hiddenCount)}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
AgendaMonthCell.displayName = "Agenda.MonthCell";

export interface AgendaMonthEventProps extends ComponentPropsWithRef<"div"> {
  event: AgendaEvent;
}

export function AgendaMonthEvent({children, className, event, ...props}: AgendaMonthEventProps) {
  return (
    <div
      {...useEventProps(event, "month", props)}
      className={cx("agenda__month-event", className)}
      data-slot="agenda-month-event"
    >
      <span className="agenda__event-title" dir="auto">{children ?? event.title}</span>
    </div>
  );
}
AgendaMonthEvent.displayName = "Agenda.MonthEvent";

export interface AgendaMonthSpanningEventProps extends ComponentPropsWithRef<"div"> {
  event: AgendaEvent;
  /** First column of the week, from 0. */
  colStart: number;
  colSpan: number;
  row: number;
}

export function AgendaMonthSpanningEvent({
  children,
  className,
  colSpan,
  colStart,
  event,
  row,
  style,
  ...props
}: AgendaMonthSpanningEventProps) {
  const eventProps = useEventProps(event, "bar", props);

  return (
    <div
      {...eventProps}
      className={cx("agenda__month-spanning-event", className)}
      data-slot="agenda-month-spanning-event"
      style={
        {
          ...eventProps.style,
          "--agenda-event-column": colStart,
          "--agenda-event-columns": colSpan,
          "--agenda-event-row": row,
          ...style,
        } as CSSProperties
      }
    >
      <span className="agenda__event-title" dir="auto">{children ?? event.title}</span>
    </div>
  );
}
AgendaMonthSpanningEvent.displayName = "Agenda.MonthSpanningEvent";
