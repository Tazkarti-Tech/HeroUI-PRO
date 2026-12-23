"use client";

import type {ButtonProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties} from "react";
import type {SegmentProps} from "../segment/index.ts";
import type {AgendaContextValue} from "./context.ts";
import type {AgendaEvent, AgendaTimeRange, AgendaView, UseAgendaReturn} from "./types.ts";

import {Button} from "@heroui/react";
import {useCallback, useLayoutEffect, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {useLocale} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronLeftIcon, ChevronRightIcon} from "../../utils/icons.tsx";
import {Segment} from "../segment/index.ts";

import {AgendaContext, AgendaDragContext, useAgendaContext} from "./context.ts";
import {
  AgendaMonthCell,
  AgendaMonthEvent,
  AgendaMonthGrid,
  AgendaMonthRow,
  AgendaMonthSpanningEvent,
} from "./month-grid.tsx";
import {
  AgendaAllDayEvent,
  AgendaAllDayLabel,
  AgendaAllDaySection,
  AgendaCurrentTimeIndicator,
  AgendaDayColumn,
  AgendaDayColumns,
  AgendaTimedEvent,
  AgendaTimeGrid,
  AgendaWeekHeader,
} from "./time-grid.tsx";
import {useDrag} from "./use-drag.ts";
import {useFormat} from "./use-format.ts";
import {useSwipe} from "./use-swipe.ts";

const VIEWS: AgendaView[] = ["day", "week", "month"];

type DivProps = ComponentPropsWithRef<"div">;

/** The result of `useAgenda`, and props of the root element. */
export interface AgendaProps<E extends AgendaEvent = AgendaEvent>
  extends UseAgendaReturn<E>, DivProps {}

/** Takes the props that come from `useAgenda` apart from those of the element. */
function splitProps({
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
  setDate,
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
  ...divProps
}: AgendaProps): [UseAgendaReturn, DivProps] {
  return [
    {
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
      setDate,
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
    },
    divProps,
  ];
}

/** The event to focus once the caller has applied a change from the keyboard. */
type PendingFocus = {id: string} | (AgendaTimeRange & {known: Set<string>});

function AgendaRoot<E extends AgendaEvent>(props: AgendaProps<E>) {
  const [agenda, {children, className, ref, style, ...divProps}] = splitProps(
    props as unknown as AgendaProps,
  );
  const {events, renderedDays, view, visibleDays} = agenda;
  const {direction} = useLocale();
  const isRTL = direction === "rtl";
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<PendingFocus | null>(null);
  const [pixelsPerMinute, setPixelsPerMinute] = useState(1);
  const format = useFormat(agenda.hourCycle);
  const {drag, isDragging, startCreate, startMove, startResize} = useDrag(agenda, rootRef);

  useSwipe({
    isBlocked: isDragging,
    isEnabled: agenda.allowsSwipe && view !== "month",
    isRTL,
    renderedCount: renderedDays.length,
    rootRef,
    setVisibleStart: agenda.setVisibleStart,
    visibleCount: visibleDays.length,
    visibleStart: visibleDays[0]!,
  });

  useLayoutEffect(() => {
    const pending = pendingFocus.current;

    if (!pending) return;
    const id =
      "id" in pending
        ? pending.id
        : events.find(
            ({end, id: eventId, start}) =>
              !pending.known.has(eventId) &&
              start.compare(pending.start) === 0 &&
              end.compare(pending.end) === 0,
          )?.id;

    if (id === undefined) return;
    pendingFocus.current = null;
    const active = document.activeElement;

    // The user has moved on in the meantime.
    if (active && active !== document.body && !rootRef.current?.contains(active)) return;
    rootRef.current?.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(id)}"]`)?.focus();
  }, [events]);

  const {onEventCreate, onEventDelete, onEventMove, selectEvent} = agenda;
  const moveByKeyboard = useCallback<AgendaContextValue["moveByKeyboard"]>(
    ({id}, {end, start}) => {
      pendingFocus.current = {id};
      onEventMove?.(id, start, end);
    },
    [onEventMove],
  );
  const createByKeyboard = useCallback<AgendaContextValue["createByKeyboard"]>(
    (range) => {
      pendingFocus.current = {...range, known: new Set(events.map(({id}) => id))};
      onEventCreate?.(range);
    },
    [events, onEventCreate],
  );
  const deleteEvent = useCallback<AgendaContextValue["deleteEvent"]>(
    ({id}) => {
      onEventDelete?.(id);
      selectEvent(null);
      gridRef.current?.focus();
    },
    [onEventDelete, selectEvent],
  );
  const extraDays = (renderedDays.length - visibleDays.length) / 2;

  return (
    <AgendaContext
      value={{
        ...agenda,
        createByKeyboard,
        deleteEvent,
        format,
        gridRef,
        isRTL,
        moveByKeyboard,
        pixelsPerMinute,
        setPixelsPerMinute,
        startCreate,
        startMove,
        startResize,
      }}
    >
      <AgendaDragContext value={drag}>
        <div
          ref={mergeRefs(rootRef, ref)}
          className={cx("agenda", `agenda--${view}`, className)}
          data-dragging={drag?.type}
          data-slot="agenda"
          data-swipe={agenda.allowsSwipe || undefined}
          style={
            {
              "--agenda-extra-days": extraDays,
              "--agenda-hours": agenda.endHour - agenda.startHour,
              "--agenda-rendered-days": renderedDays.length,
              "--agenda-visible-days": visibleDays.length,
              ...style,
            } as CSSProperties
          }
          {...divProps}
        >
          {children ?? (
            <>
              <AgendaHeader />
              <AgendaBody />
            </>
          )}
        </div>
      </AgendaDragContext>
    </AgendaContext>
  );
}
AgendaRoot.displayName = "Agenda";

export interface AgendaHeaderProps extends ComponentPropsWithRef<"header"> {}

function AgendaHeader({children, className, ...props}: AgendaHeaderProps) {
  return (
    <header className={cx("agenda__header", className)} data-slot="agenda-header" {...props}>
      {children ?? (
        <>
          <AgendaHeading />
          <AgendaViewSelector />
          <AgendaNavigation />
        </>
      )}
    </header>
  );
}
AgendaHeader.displayName = "Agenda.Header";

export interface AgendaHeadingProps extends ComponentPropsWithRef<"h1"> {}

function AgendaHeading({children, className, ...props}: AgendaHeadingProps) {
  const {date, format, view, visibleDays} = useAgendaContext();
  // A week across two months is named after the one with more days in it.
  const shown = view === "month" ? date : visibleDays[Math.floor(visibleDays.length / 2)]!;

  return (
    <h1
      aria-live="polite"
      className={cx("agenda__heading", className)}
      data-slot="agenda-heading"
      {...props}
    >
      {children ?? format.month(shown)}
    </h1>
  );
}
AgendaHeading.displayName = "Agenda.Heading";

export interface AgendaViewSelectorProps extends Omit<
  SegmentProps,
  "defaultSelectedKey" | "onSelectionChange" | "selectedKey"
> {}

function AgendaViewSelector({
  children,
  className,
  size = "sm",
  ...props
}: AgendaViewSelectorProps) {
  const {format, setView, view} = useAgendaContext();

  return (
    <Segment
      aria-label={VIEWS.map(format.view).join(", ")}
      className={composeClass(className, "agenda__view-selector")}
      selectedKey={view}
      size={size}
      onSelectionChange={(key) => setView(key as AgendaView)}
      {...props}
    >
      {children ??
        VIEWS.map((name) => (
          <Segment.Item key={name} id={name}>
            {format.view(name)}
          </Segment.Item>
        ))}
    </Segment>
  );
}
AgendaViewSelector.displayName = "Agenda.ViewSelector";

export interface AgendaNavigationProps extends DivProps {}

function AgendaNavigation({children, className, ...props}: AgendaNavigationProps) {
  return (
    <div className={cx("agenda__navigation", className)} data-slot="agenda-navigation" {...props}>
      {children ?? (
        <>
          <AgendaNavButton slot="previous" />
          <AgendaTodayButton />
          <AgendaNavButton slot="next" />
        </>
      )}
    </div>
  );
}
AgendaNavigation.displayName = "Agenda.Navigation";

export interface AgendaNavButtonProps extends Omit<ButtonProps, "slot"> {
  slot: "previous" | "next";
}

function AgendaNavButton({children, className, onPress, slot, ...props}: AgendaNavButtonProps) {
  const {goToNext, goToPrevious} = useAgendaContext();
  const isPrevious = slot === "previous";

  return (
    <Button
      isIconOnly
      aria-label={isPrevious ? "Previous" : "Next"}
      className={composeClass(className, "agenda__nav-button")}
      size="sm"
      variant="ghost"
      {...props}
      onPress={(event) => {
        onPress?.(event);
        (isPrevious ? goToPrevious : goToNext)();
      }}
    >
      {children ?? (isPrevious ? <ChevronLeftIcon /> : <ChevronRightIcon />)}
    </Button>
  );
}
AgendaNavButton.displayName = "Agenda.NavButton";

export interface AgendaTodayButtonProps extends ButtonProps {}

function AgendaTodayButton({children, className, onPress, ...props}: AgendaTodayButtonProps) {
  const {format, goToToday} = useAgendaContext();

  return (
    <Button
      className={composeClass(className, "agenda__today-button")}
      size="sm"
      variant="outline"
      {...props}
      onPress={(event) => {
        onPress?.(event);
        goToToday();
      }}
    >
      {children ?? format.today}
    </Button>
  );
}
AgendaTodayButton.displayName = "Agenda.TodayButton";

export interface AgendaBodyProps extends DivProps {}

function AgendaBody({children, className, ...props}: AgendaBodyProps) {
  const {view} = useAgendaContext();
  const isMonth = view === "month";

  return (
    <div
      className={cx("agenda__body", isMonth && "agenda__body--month", className)}
      data-slot="agenda-body"
      {...props}
    >
      {children ??
        (isMonth ? (
          <AgendaMonthGrid />
        ) : (
          <>
            <AgendaWeekHeader />
            <AgendaAllDaySection />
            <AgendaTimeGrid />
          </>
        ))}
    </div>
  );
}
AgendaBody.displayName = "Agenda.Body";

export const Agenda = Object.assign(AgendaRoot, {
  AllDayEvent: AgendaAllDayEvent,
  AllDayLabel: AgendaAllDayLabel,
  AllDaySection: AgendaAllDaySection,
  Body: AgendaBody,
  CurrentTimeIndicator: AgendaCurrentTimeIndicator,
  DayColumn: AgendaDayColumn,
  DayColumns: AgendaDayColumns,
  Event: AgendaTimedEvent,
  Header: AgendaHeader,
  Heading: AgendaHeading,
  MonthCell: AgendaMonthCell,
  MonthEvent: AgendaMonthEvent,
  MonthGrid: AgendaMonthGrid,
  MonthRow: AgendaMonthRow,
  MonthSpanningEvent: AgendaMonthSpanningEvent,
  NavButton: AgendaNavButton,
  Navigation: AgendaNavigation,
  Root: AgendaRoot,
  TimeGrid: AgendaTimeGrid,
  TodayButton: AgendaTodayButton,
  ViewSelector: AgendaViewSelector,
  WeekHeader: AgendaWeekHeader,
});
