// @vitest-environment node
import {CalendarDateTime} from "@internationalized/date";
import {
  ActionBar,
  Agenda,
  AgentProgress,
  AppLayout,
  DataGrid,
  FloatingToc,
  HoverCard,
  ItemCard,
  ItemCardGroup,
  KPI,
  KPIGroup,
  Loader,
  Navbar,
  Sidebar,
  Timeline,
  useAgenda,
  Widget,
} from "@tazkarti-tech/ui";
import {Map} from "@tazkarti-tech/ui/map";
import {renderToString} from "react-dom/server";
import {expect, it} from "vitest";

function Week() {
  const agenda = useAgenda({
    events: [
      {
        end: new CalendarDateTime(2026, 12, 23, 10),
        id: "a",
        start: new CalendarDateTime(2026, 12, 23, 9),
        title: "Standup",
      },
    ],
  });

  return <Agenda {...agenda} />;
}

const CASES = {
  ActionBar: <ActionBar isOpen>Actions</ActionBar>,
  Agenda: <Week />,
  AgentProgress: (
    <AgentProgress status="running">
      <AgentProgress.Header>
        <AgentProgress.Title>Release</AgentProgress.Title>
      </AgentProgress.Header>
    </AgentProgress>
  ),
  AppLayout: (
    <AppLayout
      navbar={<Navbar>Top</Navbar>}
      sidebar={
        <Sidebar>
          <Sidebar.Content>Menu</Sidebar.Content>
        </Sidebar>
      }
    >
      Page
    </AppLayout>
  ),
  DataGrid: (
    <DataGrid
      aria-label="Orders"
      columns={[{accessorKey: "id", header: "Order", id: "id", isRowHeader: true}]}
      data={[{id: "1"}]}
      getRowId={(row) => row.id}
    />
  ),
  FloatingToc: (
    <FloatingToc>
      <FloatingToc.Trigger>
        <FloatingToc.Bar />
      </FloatingToc.Trigger>
    </FloatingToc>
  ),
  HoverCard: (
    <HoverCard>
      <HoverCard.Trigger>Profile</HoverCard.Trigger>
      <HoverCard.Content>Card</HoverCard.Content>
    </HoverCard>
  ),
  ItemCardGroup: (
    <ItemCardGroup>
      <ItemCard>One</ItemCard>
    </ItemCardGroup>
  ),
  KPI: (
    <KPIGroup>
      <KPI>
        <KPI.Title>Sales</KPI.Title>
      </KPI>
    </KPIGroup>
  ),
  Loader: <Loader />,
  Map: (
    <Map center={[31.2, 30]} zoom={10}>
      <Map.Marker latitude={30} longitude={31.2} />
      <Map.Route coordinates={[[31.2, 30], [31.3, 30.1]]} />
      <Map.Controls>
        <Map.ZoomControl />
        <Map.FullscreenControl />
      </Map.Controls>
    </Map>
  ),
  Timeline: (
    <Timeline>
      <Timeline.Item>One</Timeline.Item>
    </Timeline>
  ),
  Widget: <Widget>Content</Widget>,
};

it.each(Object.entries(CASES))("%s renders on a server", (_, element) => {
  expect(renderToString(element)).toContain("data-slot");
});
