import type {AgendaEvent, UseAgendaOptions} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {getLocalTimeZone, toCalendarDateTime, today, Time} from "@internationalized/date";
import {Agenda, useAgenda} from "@tazkarti-tech/ui";
import {useState} from "react";

const day = today(getLocalTimeZone());
const at = (days: number, hour: number, minute = 0) =>
  toCalendarDateTime(day.add({days}), new Time(hour, minute));

const timed = (
  id: string,
  title: string,
  days: number,
  from: [number, number?],
  to: [number, number?],
  rest?: Partial<AgendaEvent>,
): AgendaEvent => ({end: at(days, ...to), id, start: at(days, ...from), title, ...rest});

export const EVENTS: AgendaEvent[] = [
  {color: "#10b981", end: at(3, 0), id: "league", isAllDay: true, start: at(0, 0), title: "League weekend"},
  {color: "#3b82f6", end: at(1, 0), id: "sale", isAllDay: true, start: at(0, 0), title: "Sale opens"},
  timed("standup", "Team standup", 0, [9], [9, 30]),
  timed("sync", "Partner sync", 0, [9], [10], {color: "#f59e0b"}),
  timed("huddle", "Gate huddle", 0, [9, 15], [10, 15], {color: "#8b5cf6"}),
  timed("plan", "Seat planning", 0, [10, 15], [11, 15], {color: "#3b82f6", status: "unconfirmed"}),
  timed("lunch", "Lunch", 0, [12], [13], {color: "#d946ef"}),
  timed("check", "Quick check-in", 0, [14], [14, 20], {color: "#06b6d4"}),
  timed("review", "Design review", 0, [14], [15, 30], {color: "#3b82f6"}),
  timed("sprint", "Sprint planning", -1, [10], [11, 30], {color: "#f59e0b"}),
  timed("all", "All hands", 1, [9], [10], {color: "#64748b", isReadOnly: true}),
  timed("vendor", "Vendor demo", 1, [13], [14], {color: "#f59e0b", status: "declined"}),
  timed("code", "Code review", 2, [11], [12], {color: "#10b981"}),
  timed("match", "Match day", 2, [22, 30], [23, 45], {color: "#ef4444"}),
  timed("retro", "Retro", 6, [15], [16], {color: "#8b5cf6"}),
  timed("board", "Board meeting", 8, [11], [12], {color: "#3b82f6"}),
];

function Editable(options: Partial<UseAgendaOptions>) {
  const [events, setEvents] = useState(EVENTS);
  const change = (id: string, next: Partial<AgendaEvent>) =>
    setEvents((current) => current.map((event) => (event.id === id ? {...event, ...next} : event)));
  const agenda = useAgenda({
    events,
    onEventCreate: (range) =>
      setEvents((current) => [
        ...current,
        {...range, id: crypto.randomUUID(), title: "New event"},
      ]),
    onEventDelete: (id) => setEvents((current) => current.filter((event) => event.id !== id)),
    onEventMove: (id, start, end) => change(id, {end, start}),
    onEventResize: (id, start, end) => change(id, {end, start}),
    ...options,
  });

  return <Agenda {...agenda} className="h-[600px]" />;
}

function Composed() {
  const agenda = useAgenda({events: EVENTS, defaultView: "month"});

  return (
    <Agenda {...agenda} className="h-[600px]">
      <Agenda.Header>
        <Agenda.Heading />
        <Agenda.ViewSelector />
        <Agenda.Navigation>
          <Agenda.NavButton slot="previous" />
          <Agenda.TodayButton />
          <Agenda.NavButton slot="next" />
        </Agenda.Navigation>
      </Agenda.Header>
      <Agenda.Body>
        {agenda.view === "month" ? (
          <Agenda.MonthGrid>
            {agenda.visibleWeeks.map((week) => {
              const {items, rowCount} = agenda.getMonthRowLayout(week);

              return (
                <Agenda.MonthRow key={week[0]!.toString()} spanningRowCount={rowCount}>
                  {items.map((item) => (
                    <Agenda.MonthSpanningEvent key={item.event.id} {...item} />
                  ))}
                  {week.map((date) => (
                    <Agenda.MonthCell key={date.toString()} date={date} maxEvents={3}>
                      {agenda.getPerCellEvents(date, week).map((event) => (
                        <Agenda.MonthEvent key={event.id} event={event} />
                      ))}
                    </Agenda.MonthCell>
                  ))}
                </Agenda.MonthRow>
              );
            })}
          </Agenda.MonthGrid>
        ) : (
          <>
            <Agenda.WeekHeader />
            <Agenda.AllDaySection>
              <Agenda.AllDayLabel>all-day</Agenda.AllDayLabel>
              {agenda.allDayLayout.map((item) => (
                <Agenda.AllDayEvent key={item.event.id} {...item} />
              ))}
            </Agenda.AllDaySection>
            <Agenda.TimeGrid>
              <Agenda.CurrentTimeIndicator />
              <Agenda.DayColumns>
                {agenda.renderedDays.map((date) => (
                  <Agenda.DayColumn key={date.toString()} date={date}>
                    {agenda.getEventsForDay(date).map((event) => (
                      <Agenda.Event key={event.id} event={event} />
                    ))}
                  </Agenda.DayColumn>
                ))}
              </Agenda.DayColumns>
            </Agenda.TimeGrid>
          </>
        )}
      </Agenda.Body>
    </Agenda>
  );
}

export const demos: Demo[] = [
  {component: () => <Editable allowsSwipe />, id: "week", title: "Week, with swiping"},
  {component: () => <Editable defaultView="day" />, id: "day", title: "Day"},
  {component: () => <Editable defaultView="month" />, id: "month", title: "Month"},
  {
    component: () => (
      <Editable
        endHour={20}
        firstDayOfWeek="sat"
        hourCycle={24}
        slotDuration={30}
        snapMinutes={15}
        startHour={8}
        weekDays={3}
      />
    ),
    id: "options",
    title: "Three days, 24-hour clock, office hours",
  },
  {component: Composed, id: "composed", title: "Composed from parts"},
];
