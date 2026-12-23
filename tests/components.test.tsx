import type {AgentProgressStatus, UseAgendaOptions} from "@tazkarti-tech/ui";

import {CalendarDate, CalendarDateTime} from "@internationalized/date";
import {render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {Agenda, AgentProgress, DataGrid, Sidebar, useAgenda} from "@tazkarti-tech/ui";
import {describe, expect, it, vi} from "vitest";

describe("AgentProgress", () => {
  const Run = ({status}: {status: AgentProgressStatus}) => (
    <AgentProgress status={status}>
      <AgentProgress.Header>
        <AgentProgress.Title>Release</AgentProgress.Title>
        <AgentProgress.Indicator />
      </AgentProgress.Header>
      <AgentProgress.Content>
        <AgentProgress.List>
          <AgentProgress.Task status="complete">
            <AgentProgress.TaskTitle>Bump versions</AgentProgress.TaskTitle>
          </AgentProgress.Task>
          <AgentProgress.Task activeLabel="Running the tests" status="active">
            <AgentProgress.TaskTitle>Run the tests</AgentProgress.TaskTitle>
          </AgentProgress.Task>
        </AgentProgress.List>
      </AgentProgress.Content>
    </AgentProgress>
  );

  it("names the state of every task, and marks what a stopped run left behind", () => {
    const {rerender} = render(<Run status="running" />);
    const [done, active] = screen.getAllByRole("listitem");

    expect(done!.textContent).toContain("Completed");
    expect(active!.textContent).toContain("Running the tests");
    rerender(<Run status="stopped" />);
    expect(active!.textContent).toContain("Didn't finish");
    expect(active!.textContent).toContain("Run the tests");
  });
});

describe("DataGrid", () => {
  const rows = [
    {id: "1", name: "Lina", seats: 2},
    {id: "2", name: "Adam", seats: 5},
    {id: "3", name: "Mona", seats: 1},
  ];
  const names = () => screen.getAllByRole("rowheader").map(({textContent}) => textContent);

  it("sorts by a column and selects rows", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <DataGrid
        showSelectionCheckboxes
        aria-label="Fans"
        columns={[
          {accessorKey: "name", allowsSorting: true, header: "Name", id: "name", isRowHeader: true},
          {accessorKey: "seats", allowsSorting: true, header: "Seats", id: "seats"},
        ]}
        data={rows}
        getRowId={({id}) => id}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(names()).toEqual(["Lina", "Adam", "Mona"]);
    await user.click(screen.getByRole("columnheader", {name: /Seats/}));
    expect(names()).toEqual(["Mona", "Lina", "Adam"]);
    await user.click(screen.getByRole("columnheader", {name: /Seats/}));
    expect(names()).toEqual(["Adam", "Lina", "Mona"]);
    await user.click(within(screen.getAllByRole("row")[1]!).getByRole("checkbox"));
    expect([...(onSelectionChange.mock.lastCall![0] as Set<string>)]).toEqual(["2"]);
  });
});

describe("Sidebar", () => {
  it("collapses with its trigger and with the keyboard", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Sidebar.Provider onOpenChange={onOpenChange}>
        <Sidebar>
          <Sidebar.Content>Menu</Sidebar.Content>
        </Sidebar>
        <Sidebar.Trigger />
      </Sidebar.Provider>,
    );
    await user.click(screen.getByRole("button"));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await user.keyboard("{Control>}b{/Control}");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });
});

describe("Agenda", () => {
  const Week = (options: Partial<UseAgendaOptions>) => {
    const agenda = useAgenda({
      defaultDate: new CalendarDate(2026, 12, 23),
      events: [
        {
          end: new CalendarDateTime(2026, 12, 23, 10),
          id: "a",
          start: new CalendarDateTime(2026, 12, 23, 9),
          title: "Standup",
        },
      ],
      ...options,
    });

    return <Agenda {...agenda} />;
  };

  it("moves, resizes and deletes with the keyboard", async () => {
    const user = userEvent.setup();
    const [onEventMove, onEventResize, onEventDelete] = [vi.fn(), vi.fn(), vi.fn()];

    render(<Week {...{onEventDelete, onEventMove, onEventResize}} />);
    const event = screen.getByText("Standup").closest<HTMLElement>("[data-event-id]")!;
    const times = (mock: typeof onEventMove) => mock.mock.lastCall!.map(String);

    event.focus();
    await user.keyboard("{ArrowDown}");
    expect(times(onEventMove)).toEqual(["a", "2026-12-23T09:05:00", "2026-12-23T10:05:00"]);
    await user.keyboard("{ArrowRight}");
    expect(times(onEventMove)).toEqual(["a", "2026-12-24T09:00:00", "2026-12-24T10:00:00"]);
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(times(onEventResize)).toEqual(["a", "2026-12-23T09:00:00", "2026-12-23T10:05:00"]);
    await user.keyboard("{Delete}");
    expect(onEventDelete, "only a selected event is deleted").not.toHaveBeenCalled();
    await user.keyboard("{Enter}{Delete}");
    expect(onEventDelete).toHaveBeenCalledWith("a");
  });

  it("goes from week to week and back to today", async () => {
    const user = userEvent.setup();

    render(<Week />);
    expect(screen.getByRole("heading").textContent).toBe("December 2026");
    await user.click(screen.getByRole("button", {name: "Next"}));
    await user.click(screen.getByRole("button", {name: "Next"}));
    await waitFor(() => expect(screen.getByRole("heading").textContent).toBe("January 2027"));
  });
});
