import type {CalendarDate, CalendarDateTime} from "@internationalized/date";

export type AgendaView = "day" | "week" | "month";
export type AgendaWeekday = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
export type AgendaEventStatus = "confirmed" | "unconfirmed" | "declined";

export interface AgendaEvent {
  id: string;
  title: string;
  /** Wall-clock time in the time zone of the agenda. */
  start: CalendarDateTime;
  /** An all-day event that ends at midnight does not include the day that starts then. */
  end: CalendarDateTime;
  /** Any CSS color. */
  color?: string;
  isAllDay?: boolean;
  /** Can be selected, but not moved, resized or deleted. */
  isReadOnly?: boolean;
  status?: AgendaEventStatus;
}

export interface AgendaTimeRange {
  start: CalendarDateTime;
  end: CalendarDateTime;
}

/** An event placed in a row of day columns. */
export interface AgendaBar<E extends AgendaEvent = AgendaEvent> {
  event: E;
  colStart: number;
  colSpan: number;
  row: number;
}

export interface AgendaMonthRowLayout<E extends AgendaEvent = AgendaEvent> {
  items: AgendaBar<E>[];
  rowCount: number;
}

export interface UseAgendaOptions<E extends AgendaEvent = AgendaEvent> {
  events: readonly E[];
  view?: AgendaView;
  /** @default "week" */
  defaultView?: AgendaView;
  onViewChange?: (view: AgendaView) => void;
  date?: CalendarDate;
  /** @default today */
  defaultDate?: CalendarDate;
  onDateChange?: (date: CalendarDate) => void;
  /** @default 0 */
  startHour?: number;
  /** @default 24 */
  endHour?: number;
  /** Minutes between the lines of the time grid. @default 60 */
  slotDuration?: number;
  /** Days in the week view. Fewer than 7 are centered on the date. @default 7 */
  weekDays?: number;
  /** Slides through the days with a sideways swipe on a trackpad or touch screen. */
  allowsSwipe?: boolean;
  /** @default the local time zone */
  timeZone?: string;
  /** @default the first day in the locale */
  firstDayOfWeek?: AgendaWeekday;
  /** @default the clock of the locale */
  hourCycle?: 12 | 24;
  /** Step for creating, moving and resizing. @default 5 */
  snapMinutes?: number;
  /** Minutes of an event that is created with a click or with Enter. @default 60 */
  defaultEventDuration?: number;
  selectedEventId?: string | null;
  onEventSelect?: (id: string | null) => void;
  onEventCreate?: (event: AgendaTimeRange) => void;
  onEventMove?: (id: string, start: CalendarDateTime, end: CalendarDateTime) => void;
  onEventResize?: (id: string, start: CalendarDateTime, end: CalendarDateTime) => void;
  onEventDelete?: (id: string) => void;
}

export interface UseAgendaReturn<E extends AgendaEvent = AgendaEvent> {
  events: readonly E[];
  view: AgendaView;
  setView: (view: AgendaView) => void;
  date: CalendarDate;
  setDate: (date: CalendarDate) => void;
  today: CalendarDate;
  /** Wall-clock time, updated every minute. `null` until mounted. */
  currentTime: CalendarDateTime | null;
  /** The days on screen. */
  visibleDays: CalendarDate[];
  /** The days on screen, and those drawn on each side for `allowsSwipe`. */
  renderedDays: CalendarDate[];
  /** The weeks of the month view. */
  visibleWeeks: CalendarDate[][];
  /** Moves the days so that `day` is the first on screen. */
  setVisibleStart: (day: CalendarDate) => void;
  goToPrevious: () => void;
  goToNext: () => void;
  goToToday: () => void;
  /** All-day events, in columns of `renderedDays`. */
  allDayLayout: AgendaBar<E>[];
  /** Timed events that start on a day, in order. */
  getEventsForDay: (day: CalendarDate) => E[];
  /** Events that span several days of a week in the month view. */
  getMonthRowLayout: (week: readonly CalendarDate[]) => AgendaMonthRowLayout<E>;
  /** The other events of a day in the month view. */
  getPerCellEvents: (day: CalendarDate, week: readonly CalendarDate[]) => E[];
  selectedEventId: string | null;
  selectEvent: (id: string | null) => void;
  timeZone: string;
  startHour: number;
  endHour: number;
  slotDuration: number;
  snapMinutes: number;
  defaultEventDuration: number;
  hourCycle: 12 | 24 | undefined;
  allowsSwipe: boolean;
  onEventCreate: UseAgendaOptions<E>["onEventCreate"];
  onEventMove: UseAgendaOptions<E>["onEventMove"];
  onEventResize: UseAgendaOptions<E>["onEventResize"];
  onEventDelete: UseAgendaOptions<E>["onEventDelete"];
}
