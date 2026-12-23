import {
  AgendaBody,
  AgendaHeader,
  AgendaHeading,
  AgendaNavButton,
  AgendaNavigation,
  AgendaRoot,
  AgendaTodayButton,
  AgendaViewSelector,
} from "./agenda.tsx";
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

export {useAgenda} from "./use-agenda.ts";
export type {
  AgendaBodyProps,
  AgendaHeaderProps,
  AgendaHeadingProps,
  AgendaNavButtonProps,
  AgendaNavigationProps,
  AgendaProps,
  AgendaTodayButtonProps,
  AgendaViewSelectorProps,
} from "./agenda.tsx";
export type {
  AgendaMonthCellProps,
  AgendaMonthEventProps,
  AgendaMonthGridProps,
  AgendaMonthRowProps,
  AgendaMonthSpanningEventProps,
} from "./month-grid.tsx";
export type {
  AgendaAllDayEventProps,
  AgendaAllDayLabelProps,
  AgendaAllDaySectionProps,
  AgendaCurrentTimeIndicatorProps,
  AgendaDayColumnProps,
  AgendaDayColumnsProps,
  AgendaTimedEventProps as AgendaEventProps,
  AgendaTimeGridProps,
  AgendaWeekHeaderProps,
} from "./time-grid.tsx";
export type * from "./types.ts";

// Put together outside the client files, so that the parts also work in server components.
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
