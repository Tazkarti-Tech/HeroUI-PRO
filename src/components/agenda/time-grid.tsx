"use client";

import type {CalendarDate} from "@internationalized/date";
import type {ComponentPropsWithRef, CSSProperties, ReactNode} from "react";
import type {AgendaBar, AgendaEvent, AgendaTimeRange} from "./types.ts";

import {isSameDay, now, toCalendarDate} from "@internationalized/date";
import {use, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {mergeProps} from "react-aria/mergeProps";
import {mergeRefs} from "react-aria/mergeRefs";
import {Button} from "react-aria-components";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";
import {ChevronDownIcon} from "../../utils/icons.tsx";

import {AgendaDragContext, DayColumnContext, useAgendaContext} from "./context.ts";
import {placeTimedEvents} from "./layout.ts";
import {atMinutes, clamp, getDrawnMinutes, getLastDay, getMinutes, isWeekendDay} from "./time.ts";
import {useEventProps} from "./use-event-props.ts";

/** Below this height the title and the time share a line. */
const TWO_LINES = 38;
/** The hour labels that the current time would touch are hidden. */
const LABEL_HEIGHT = 14;
/** The time grid opens here when today is not on screen. */
const FIRST_HOUR = 7;

const percent = (value: number) => `${value * 100}%`;

function useIsOffScreen() {
  const {visibleDays} = useAgendaContext();

  return (day: CalendarDate) => !visibleDays.some((other) => isSameDay(other, day));
}

/* -------------------------------------------------------------------------------------------------
 * Week header
 * -----------------------------------------------------------------------------------------------*/

export interface AgendaWeekHeaderProps extends ComponentPropsWithRef<"div"> {}

export function AgendaWeekHeader({className, ...props}: AgendaWeekHeaderProps) {
  const {format, renderedDays, today} = useAgendaContext();
  const isOffScreen = useIsOffScreen();

  return (
    <div className={cx("agenda__week-header", className)} data-slot="agenda-week-header" {...props}>
      <div className="agenda__days">
        <div className="agenda__days-track">
          {renderedDays.map((day) => (
            <div
              key={day.toString()}
              aria-hidden={isOffScreen(day) || undefined}
              className="agenda__day-header"
              data-today={isSameDay(day, today) || undefined}
              data-weekend={isWeekendDay(day) || undefined}
            >
              <span className="agenda__day-header-name">{format.weekday(day)}</span>
              <span className="agenda__day-header-date">{format.dayNumber(day)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
AgendaWeekHeader.displayName = "Agenda.WeekHeader";

/* -------------------------------------------------------------------------------------------------
 * All-day section
 * -----------------------------------------------------------------------------------------------*/

export interface AgendaAllDayLabelProps extends ComponentPropsWithRef<"span"> {}

export function AgendaAllDayLabel({children, className, ...props}: AgendaAllDayLabelProps) {
  return (
    <span className={cx("agenda__all-day-label", className)} {...props}>
      {children ?? "all-day"}
    </span>
  );
}
AgendaAllDayLabel.displayName = "Agenda.AllDayLabel";

export interface AgendaAllDaySectionProps extends ComponentPropsWithRef<"div"> {
  /** @default "N events" */
  collapsedLabel?: (count: number) => string;
  /** @default "Expand all-day events" */
  expandLabel?: string;
  /** @default "Collapse all-day events" */
  collapseLabel?: string;
}

export function AgendaAllDaySection({
  children,
  className,
  collapseLabel = "Collapse all-day events",
  collapsedLabel = (count) => (count === 1 ? "1 event" : `${count} events`),
  expandLabel = "Expand all-day events",
  ...props
}: AgendaAllDaySectionProps) {
  const {allDayLayout, renderedDays} = useAgendaContext();
  const [isExpanded, setExpanded] = useState(true);
  const isOffScreen = useIsOffScreen();
  const parts = flattenChildren(children);
  const labels = parts.filter((part) => isElementOf(part, AgendaAllDayLabel));
  const events = parts.filter((part) => !isElementOf(part, AgendaAllDayLabel));
  const covers = ({colSpan, colStart}: AgendaBar, column: number) =>
    column >= colStart && column < colStart + colSpan;
  // Rows that only have events of days past the edges take no space.
  const rowCount = Math.max(
    0,
    ...allDayLayout
      .filter((bar) => renderedDays.some((day, index) => covers(bar, index) && !isOffScreen(day)))
      .map(({row}) => row + 1),
  );

  return (
    <div
      className={cx("agenda__all-day-section", className)}
      data-expanded={isExpanded || undefined}
      data-slot="agenda-all-day-section"
      {...props}
    >
      <div className="agenda__all-day-gutter">
        <Button
          aria-expanded={isExpanded}
          aria-label={isExpanded ? collapseLabel : expandLabel}
          className="agenda__all-day-toggle"
          onPress={() => setExpanded(!isExpanded)}
        >
          <ChevronDownIcon className="agenda__all-day-toggle-icon" />
          {labels.length ? labels : <AgendaAllDayLabel />}
        </Button>
      </div>
      <div className="agenda__days">
        <div
          className="agenda__days-track agenda__all-day-grid"
          style={{"--agenda-all-day-rows": isExpanded ? rowCount : 1} as CSSProperties}
        >
          <div aria-hidden="true" className="agenda__all-day-dividers">
            {renderedDays.map((day) => (
              <div
                key={day.toString()}
                className="agenda__all-day-divider"
                data-weekend={isWeekendDay(day) || undefined}
              />
            ))}
          </div>
          {isExpanded
            ? events.length
              ? events
              : allDayLayout.map((bar) => <AgendaAllDayEvent key={bar.event.id} {...bar} />)
            : renderedDays.map((day, index) => {
                const count = allDayLayout.filter((bar) => covers(bar, index)).length;

                return count ? (
                  <span
                    key={day.toString()}
                    aria-hidden={isOffScreen(day) || undefined}
                    className="agenda__all-day-summary"
                    style={{gridColumn: index + 1}}
                  >
                    {collapsedLabel(count)}
                  </span>
                ) : null;
              })}
        </div>
      </div>
    </div>
  );
}
AgendaAllDaySection.displayName = "Agenda.AllDaySection";

export interface AgendaAllDayEventProps extends ComponentPropsWithRef<"div"> {
  event: AgendaEvent;
  /** First column among `renderedDays`, from 0. */
  colStart: number;
  colSpan: number;
  row: number;
}

export function AgendaAllDayEvent({
  children,
  className,
  colSpan,
  colStart,
  event,
  row,
  style,
  ...props
}: AgendaAllDayEventProps) {
  const {renderedDays, visibleDays} = useAgendaContext();
  const firstVisible = renderedDays.findIndex((day) => isSameDay(day, visibleDays[0]!));
  const isOffScreen =
    colStart + colSpan <= firstVisible || colStart >= firstVisible + visibleDays.length;
  // Keeps the title on screen when the event started on a day before the first one.
  const hiddenColumns = isOffScreen ? 0 : Math.max(0, firstVisible - colStart);
  const eventProps = useEventProps(event, "bar", props, isOffScreen);

  return (
    <div
      {...eventProps}
      className={cx("agenda__all-day-event", className)}
      data-continues-after={
        getLastDay(event).compare(renderedDays.at(-1)!) > 0 || undefined
      }
      data-continues-before={
        toCalendarDate(event.start).compare(renderedDays[0]!) < 0 || undefined
      }
      data-slot="agenda-all-day-event"
      style={
        {
          ...eventProps.style,
          "--agenda-hidden-start": percent(hiddenColumns / colSpan),
          gridColumn: `${colStart + 1} / span ${colSpan}`,
          gridRow: row + 1,
          ...style,
        } as CSSProperties
      }
    >
      <span className="agenda__event-title" dir="auto">{children ?? event.title}</span>
    </div>
  );
}
AgendaAllDayEvent.displayName = "Agenda.AllDayEvent";

/* -------------------------------------------------------------------------------------------------
 * Time grid
 * -----------------------------------------------------------------------------------------------*/

export interface AgendaTimeGridProps extends ComponentPropsWithRef<"div"> {}

export function AgendaTimeGrid({children, className, ref, ...props}: AgendaTimeGridProps) {
  const agenda = useAgendaContext();
  const {
    createByKeyboard,
    currentTime,
    date,
    defaultEventDuration,
    endHour,
    format,
    gridRef,
    onEventCreate,
    pixelsPerMinute,
    setPixelsPerMinute,
    slotDuration,
    startHour,
    timeZone,
    today,
    view,
    visibleDays,
  } = agenda;
  const labelsRef = useRef<HTMLDivElement>(null);
  const isTodayVisible = visibleDays.some((day) => isSameDay(day, today));
  const hours = Array.from({length: endHour - startHour}, (_, index) => startHour + index);

  useLayoutEffect(() => {
    const labels = labelsRef.current;
    const grid = gridRef.current;

    if (!labels || !grid) return;
    const total = (endHour - startHour) * 60;
    const measure = () => {
      if (labels.offsetHeight) setPixelsPerMinute(labels.offsetHeight / total);
    };

    measure();
    const observer = new ResizeObserver(measure);

    observer.observe(labels);

    return () => observer.disconnect();
  }, [endHour, gridRef, setPixelsPerMinute, startHour]);

  // Opens an hour before the current time, or in the morning on other days.
  useEffect(() => {
    const [labels, grid] = [labelsRef.current, gridRef.current];

    if (!labels || !grid) return;
    const hour = isTodayVisible ? now(timeZone).hour - 1 : FIRST_HOUR;

    grid.scrollTop = ((hour - startHour) / (endHour - startHour)) * labels.offsetHeight;
    // Only when the grid appears. Later changes leave the scroll position alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createAtFirstSlot = () => {
    const top = startHour * 60 + (gridRef.current?.scrollTop ?? 0) / pixelsPerMinute;
    const slot =
      startHour * 60 + Math.ceil((top - startHour * 60) / slotDuration - 0.01) * slotDuration;
    const start = clamp(slot, startHour * 60, endHour * 60 - slotDuration);
    const day = visibleDays.find((other) => isSameDay(other, date)) ?? visibleDays[0]!;
    const range: AgendaTimeRange = {
      end: atMinutes(day, Math.min(start + defaultEventDuration, endHour * 60)),
      start: atMinutes(day, start),
    };

    createByKeyboard(range);
  };

  return (
    <div
      ref={mergeRefs(gridRef, ref)}
      {...mergeProps(
        {
          "aria-label": format.view(view),
          onKeyDown: (event: React.KeyboardEvent) => {
            if (event.key !== "Enter" || event.target !== event.currentTarget || !onEventCreate) {
              return;
            }
            event.preventDefault();
            createAtFirstSlot();
          },
          role: "group",
          tabIndex: 0,
        },
        props,
      )}
      className={cx("agenda__time-grid", `agenda__time-grid--${view}`, className)}
      data-slot="agenda-time-grid"
    >
      <div ref={labelsRef} aria-hidden="true" className="agenda__time-labels">
        {hours.map((hour, index) => {
          const isNearNow =
            isTodayVisible &&
            currentTime &&
            Math.abs(getMinutes(currentTime) - hour * 60) * pixelsPerMinute < LABEL_HEIGHT;

          return (
            <div key={hour} className="agenda__time-label">
              {index && !isNearNow ? <span>{format.hour(today, hour)}</span> : null}
            </div>
          );
        })}
      </div>
      {children ?? (
        <>
          <AgendaCurrentTimeIndicator />
          <AgendaDayColumns />
        </>
      )}
    </div>
  );
}
AgendaTimeGrid.displayName = "Agenda.TimeGrid";

export interface AgendaCurrentTimeIndicatorProps extends ComponentPropsWithRef<"div"> {}

export function AgendaCurrentTimeIndicator({
  className,
  style,
  ...props
}: AgendaCurrentTimeIndicatorProps) {
  const {currentTime, endHour, format, renderedDays, startHour, today, visibleDays} =
    useAgendaContext();

  if (!currentTime || !visibleDays.some((day) => isSameDay(day, today))) return null;
  const position = (getMinutes(currentTime) - startHour * 60) / ((endHour - startHour) * 60);

  if (position < 0 || position > 1) return null;
  const column = renderedDays.findIndex((day) => isSameDay(day, today));

  return (
    <div
      aria-hidden="true"
      className={cx("agenda__current-time-indicator", className)}
      data-slot="agenda-current-time-indicator"
      style={{
        top: `calc(var(--agenda-slot-height) * ${endHour - startHour} * ${position})`,
        ...style,
      }}
      {...props}
    >
      <div className="agenda__current-time-label-wrap">
        <span className="agenda__current-time-label">{format.time(currentTime)}</span>
      </div>
      <div className="agenda__days agenda__current-time-track">
        <div className="agenda__current-time-line agenda__current-time-line--faded" />
        <div className="agenda__days-track">
          <div
            className="agenda__current-time-line agenda__current-time-line--active"
            style={{gridColumn: column + 1}}
          />
        </div>
      </div>
    </div>
  );
}
AgendaCurrentTimeIndicator.displayName = "Agenda.CurrentTimeIndicator";

/* -------------------------------------------------------------------------------------------------
 * Day columns
 * -----------------------------------------------------------------------------------------------*/

export interface AgendaDayColumnsProps extends ComponentPropsWithRef<"div"> {}

export function AgendaDayColumns({children, className, ...props}: AgendaDayColumnsProps) {
  const {renderedDays} = useAgendaContext();

  return (
    <div className={cx("agenda__day-columns", className)} data-slot="agenda-day-columns" {...props}>
      <div className="agenda__days-track">
        {children ?? renderedDays.map((day) => <AgendaDayColumn key={day.toString()} date={day} />)}
      </div>
    </div>
  );
}
AgendaDayColumns.displayName = "Agenda.DayColumns";

export interface AgendaDayColumnProps extends ComponentPropsWithRef<"div"> {
  date: CalendarDate;
}

export function AgendaDayColumn({children, className, date, ...props}: AgendaDayColumnProps) {
  const {
    endHour,
    format,
    getEventsForDay,
    onEventCreate,
    slotDuration,
    snapMinutes,
    startCreate,
    startHour,
    today,
  } = useAgendaContext();
  const isOffScreen = useIsOffScreen()(date);
  const events = useMemo(() => getEventsForDay(date), [date, getEventsForDay]);
  const placements = useMemo(() => placeTimedEvents(events, snapMinutes), [events, snapMinutes]);
  const context = useMemo(
    () => ({day: date, isOffScreen, placements}),
    [date, isOffScreen, placements],
  );
  const slotCount = Math.ceil(((endHour - startHour) * 60) / slotDuration);

  return (
    <DayColumnContext value={context}>
      <div
        {...mergeProps({onPointerDown: startCreate}, props)}
        aria-label={format.fullDate(date)}
        className={cx("agenda__day-column", className)}
        data-creatable={onEventCreate ? true : undefined}
        data-date={date.toString()}
        data-slot="agenda-day-column"
        data-today={isSameDay(date, today) || undefined}
        data-weekend={isWeekendDay(date) || undefined}
        inert={isOffScreen}
        role="group"
      >
        {Array.from({length: slotCount}, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="agenda__time-slot"
            style={{height: percent(slotDuration / ((endHour - startHour) * 60))}}
          />
        ))}
        {children ?? events.map((event) => <AgendaTimedEvent key={event.id} event={event} />)}
        <DragPreview day={date} />
      </div>
    </DayColumnContext>
  );
}
AgendaDayColumn.displayName = "Agenda.DayColumn";

/** Top and height in a day column, or `null` outside of the hours on screen. */
function usePlacement(range: AgendaTimeRange) {
  const {endHour, pixelsPerMinute, snapMinutes, startHour} = useAgendaContext();
  const drawn = getDrawnMinutes(range, snapMinutes);
  const start = Math.max(drawn.start, startHour * 60);
  const end = Math.min(drawn.end, endHour * 60);

  if (end <= start) return null;
  const total = (endHour - startHour) * 60;

  return {
    isShort: (end - start) * pixelsPerMinute < TWO_LINES,
    style: {
      height: `calc(${percent((end - start) / total)} - var(--agenda-event-gap))`,
      top: percent((start - startHour * 60) / total),
    },
  };
}

function DragPreview({day}: {day: CalendarDate}) {
  const drag = use(AgendaDragContext);

  return drag && drag.type !== "resize" && isSameDay(drag.start, day) ? (
    <DragPreviewBox end={drag.end} event={drag.event} start={drag.start} />
  ) : null;
}

function DragPreviewBox({end, event, start}: AgendaTimeRange & {event: AgendaEvent | undefined}) {
  const {format} = useAgendaContext();
  const placement = usePlacement({end, start});

  if (!placement) return null;

  return (
    <div
      aria-hidden="true"
      className={event ? "agenda__drop-preview" : "agenda__create-preview"}
      data-short={placement.isShort || undefined}
      style={
        {
          ...placement.style,
          ...(event?.color ? {"--agenda-event-color": event.color} : undefined),
        } as CSSProperties
      }
    >
      {event ? <span className="agenda__event-title" dir="auto">{event.title}</span> : null}
      <span className="agenda__event-time">{format.range({end, start})}</span>
    </div>
  );
}

export interface AgendaTimedEventProps extends ComponentPropsWithRef<"div"> {
  event: AgendaEvent;
  children?: ReactNode;
}

export function AgendaTimedEvent({
  children,
  className,
  event,
  style,
  ...props
}: AgendaTimedEventProps) {
  const {format, onEventResize, startResize} = useAgendaContext();
  const drag = use(AgendaDragContext);
  const column = use(DayColumnContext);
  const {column: index, columnCount} = column?.placements.get(event.id) ?? {
    column: 0,
    columnCount: 1,
  };
  const isResizing = drag?.type === "resize" && drag.event?.id === event.id;
  const range = isResizing ? {end: drag.end, start: drag.start} : event;
  const placement = usePlacement(range);
  const eventProps = useEventProps(event, "timed", props, column?.isOffScreen);

  if (!placement) return null;

  return (
    <div
      {...eventProps}
      className={cx("agenda__event", className)}
      data-short={placement.isShort || undefined}
      data-slot="agenda-event"
      style={
        {
          ...eventProps.style,
          ...placement.style,
          "--agenda-event-start": percent(index / columnCount),
          "--agenda-event-width": percent(1 / columnCount),
          ...style,
        } as CSSProperties
      }
    >
      {children ?? (
        <>
          <span className="agenda__event-title" dir="auto">{event.title}</span>
          <span className="agenda__event-time">
            {placement.isShort ? format.time(range.start) : format.range(range)}
          </span>
        </>
      )}
      {onEventResize && !event.isReadOnly ? (
        <div
          aria-hidden="true"
          className="agenda__resize-handle"
          onPointerDown={(pointer) => startResize(pointer, event)}
        />
      ) : null}
    </div>
  );
}
AgendaTimedEvent.displayName = "Agenda.Event";
