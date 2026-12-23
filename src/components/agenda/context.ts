"use client";

import type {CalendarDate} from "@internationalized/date";
import type {PointerEvent as ReactPointerEvent, RefObject} from "react";
import type {AgendaFormat} from "./use-format.ts";
import type {TimedPlacement} from "./layout.ts";
import type {AgendaEvent, AgendaTimeRange, UseAgendaReturn} from "./types.ts";

import {createContext, use} from "react";

/** A drag that is under way, at the place where it would end. */
export interface AgendaDrag extends AgendaTimeRange {
  type: "create" | "move" | "resize";
  event?: AgendaEvent;
}

export interface AgendaContextValue extends UseAgendaReturn {
  format: AgendaFormat;
  isRTL: boolean;
  /** Pixels of a minute in the time grid. */
  pixelsPerMinute: number;
  setPixelsPerMinute: (value: number) => void;
  gridRef: RefObject<HTMLDivElement | null>;
  startCreate: (event: ReactPointerEvent) => void;
  startMove: (event: ReactPointerEvent, item: AgendaEvent) => void;
  startResize: (event: ReactPointerEvent, item: AgendaEvent) => void;
  /** Reports a move from the keyboard, and keeps the focus on the event. */
  moveByKeyboard: (item: AgendaEvent, range: AgendaTimeRange) => void;
  createByKeyboard: (range: AgendaTimeRange) => void;
  deleteEvent: (item: AgendaEvent) => void;
}

export const AgendaContext = createContext<AgendaContextValue | null>(null);

/** Apart from the rest, as it changes with every step of a drag. */
export const AgendaDragContext = createContext<AgendaDrag | null>(null);

export interface DayColumnContextValue {
  day: CalendarDate;
  isOffScreen: boolean;
  placements: Map<string, TimedPlacement>;
}

export const DayColumnContext = createContext<DayColumnContextValue | null>(null);

export function useAgendaContext(): AgendaContextValue {
  const context = use(AgendaContext);

  if (!context) throw new Error("Agenda parts must be rendered inside <Agenda>.");

  return context;
}
