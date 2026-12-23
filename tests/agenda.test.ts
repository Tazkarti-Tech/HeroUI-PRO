import type {AgendaEvent} from "@tazkarti-tech/ui";

import {CalendarDate, CalendarDateTime} from "@internationalized/date";
import {describe, expect, it} from "vitest";

import {
  getCellEvents,
  getTimedEvents,
  isSpanning,
  placeBars,
  placeTimedEvents,
} from "../src/components/agenda/layout.ts";
import {
  atMinutes,
  clampStart,
  getDrawnMinutes,
  getDuration,
  getLastDay,
  getMonthWeeks,
  getWeekStart,
  isPast,
  isWeekendDay,
  moveTo,
} from "../src/components/agenda/time.ts";

const at = (day: number, hour = 0, minute = 0) =>
  new CalendarDateTime(2026, 12, day, hour, minute);
const event = (id: string, start: CalendarDateTime, end: CalendarDateTime, isAllDay = false) =>
  ({end, id, isAllDay, start, title: id}) satisfies AgendaEvent;
const day = new CalendarDate(2026, 12, 23);

describe("time", () => {
  it("starts weeks where the locale or the caller does", () => {
    expect(getWeekStart(day, 7, "en-US").toString()).toBe("2026-12-20");
    expect(getWeekStart(day, 7, "en-GB").toString()).toBe("2026-12-21");
    expect(getWeekStart(day, 7, "ar-EG").toString()).toBe("2026-12-19");
    expect(getWeekStart(day, 7, "en-US", "wed").toString()).toBe("2026-12-23");
    expect(getWeekStart(day, 3, "en-US").toString()).toBe("2026-12-22");
  });

  it("draws six weeks for every month", () => {
    const weeks = getMonthWeeks(day, "en-US");

    expect(weeks).toHaveLength(6);
    expect(weeks[0]![0]!.toString()).toBe("2026-11-29");
    expect(weeks[5]![6]!.toString()).toBe("2027-01-09");
  });

  it("knows weekends", () => {
    expect([25, 26, 27, 28].map((date) => isWeekendDay(day.set({day: date})))).toEqual([
      false, true, true, false,
    ]);
  });

  it("turns minutes into times, including the midnight that ends a day", () => {
    expect(atMinutes(day, 9 * 60 + 5).toString()).toBe("2026-12-23T09:05:00");
    expect(atMinutes(new CalendarDate(2026, 12, 31), 24 * 60).toString()).toBe("2027-01-01T00:00:00");
  });

  it("measures and moves events over midnight", () => {
    const late = {end: at(24, 1), start: at(23, 23)};

    expect(getDuration(late)).toBe(120);
    expect(moveTo(late, at(26, 23, 30)).end.toString()).toBe("2026-12-27T01:30:00");
    expect(getDrawnMinutes(late, 15)).toEqual({end: 1440, start: 1380});
    expect(getDrawnMinutes({end: at(23, 9, 5), start: at(23, 9)}, 15)).toEqual({end: 555, start: 540});
  });

  it("does not count an end at midnight as a day", () => {
    expect(getLastDay({end: at(24), start: at(23)}).toString()).toBe("2026-12-23");
    expect(getLastDay({end: at(24, 12), start: at(23)}).toString()).toBe("2026-12-24");
    expect(getLastDay({end: at(23), start: at(23)}).toString()).toBe("2026-12-23");
  });

  it("knows what is past", () => {
    const now = at(23, 12);

    expect(isPast(event("a", at(23, 10), at(23, 11)), now)).toBe(true);
    expect(isPast(event("a", at(23, 11), at(23, 13)), now)).toBe(false);
    expect(isPast(event("a", at(23), at(24), true), now)).toBe(false);
    expect(isPast(event("a", at(22), at(23), true), now)).toBe(true);
    expect(isPast(event("a", at(1), at(2)), null)).toBe(false);
  });

  it("keeps events between the hours on screen", () => {
    expect(clampStart(5 * 60, 60, 8, 18)).toBe(8 * 60);
    expect(clampStart(17 * 60 + 30, 60, 8, 18)).toBe(17 * 60);
    expect(clampStart(9 * 60, 24 * 60, 8, 18)).toBe(8 * 60);
  });
});

describe("layout", () => {
  const place = (...events: AgendaEvent[]) =>
    Object.fromEntries(
      [...placeTimedEvents(getTimedEvents(events, day), 15)].map(([id, placement]) => [
        id,
        `${placement.column + 1}/${placement.columnCount}`,
      ]),
    );

  it("gives events that do not overlap the whole width", () => {
    expect(place(event("a", at(23, 9), at(23, 10)), event("b", at(23, 10), at(23, 11)))).toEqual({
      a: "1/1", b: "1/1",
    });
  });

  it("puts overlapping events side by side and fills free columns", () => {
    expect(
      place(
        event("a", at(23, 9), at(23, 10)),
        event("b", at(23, 9, 30), at(23, 12)),
        event("c", at(23, 10), at(23, 11)),
        event("d", at(23, 12), at(23, 13)),
      ),
    ).toEqual({a: "1/2", b: "2/2", c: "1/2", d: "1/1"});
  });

  it("packs bars into rows and cuts them at the edges", () => {
    const days = [20, 21, 22, 23, 24, 25, 26].map((date) => day.set({day: date}));
    const bars = placeBars(
      [
        event("short", at(20), at(21), true),
        event("long", at(18), at(22), true),
        event("after", at(22), at(30), true),
        event("elsewhere", at(1), at(2), true),
      ],
      days,
    ).map(({colSpan, colStart, event: {id}, row}) => [id, colStart, colSpan, row]);

    expect(bars).toEqual([["long", 0, 2, 0], ["short", 0, 1, 1], ["after", 2, 5, 0]]);
  });

  it("lists all-day events first in a month cell, without those that span days", () => {
    const span = event("span", at(23), at(25), true);

    expect(isSpanning(span)).toBe(true);
    expect(
      getCellEvents(
        [event("late", at(23, 20), at(23, 21)), span, event("early", at(23, 8), at(23, 9)), event("day", at(23), at(24), true)],
        day,
      ).map(({id}) => id),
    ).toEqual(["day", "early", "late"]);
  });
});
