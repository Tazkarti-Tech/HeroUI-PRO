// @vitest-environment node
import type {Demo} from "../playground/src/demo.ts";

import {CalendarDateTime} from "@internationalized/date";
import {
  ActionBar,
  Agenda,
  AgentProgress,
  AppLayout,
  CellSlider,
  CellSwitch,
  DataGrid,
  DropZone,
  EmojiPicker,
  EmptyState,
  FileTree,
  FloatingToc,
  HoloCard,
  HoverCard,
  ItemCard,
  ItemCardGroup,
  KPI,
  Kanban,
  KPIGroup,
  ListView,
  Loader,
  Navbar,
  NumberStepper,
  Rating,
  Sidebar,
  Stepper,
  TextShimmer,
  Timeline,
  useAgenda,
  Widget,
} from "@tazkarti-tech/ui";
import {BarChart} from "@tazkarti-tech/ui/bar-chart";
import {Carousel} from "@tazkarti-tech/ui/carousel";
import {Map} from "@tazkarti-tech/ui/map";
import {PieChart} from "@tazkarti-tech/ui/pie-chart";
import {Resizable} from "@tazkarti-tech/ui/resizable";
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

const rows = [
  {month: "Jan", sales: 4},
  {month: "Feb", sales: 7},
];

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
  CellSlider: (
    <CellSlider defaultValue={3}>
      <CellSlider.Track>
        <CellSlider.Fill />
        <CellSlider.Thumb />
        <CellSlider.Label>Volume</CellSlider.Label>
        <CellSlider.Output />
      </CellSlider.Track>
    </CellSlider>
  ),
  CellSwitch: (
    <CellSwitch>
      <CellSwitch.Trigger>
        <CellSwitch.Label>Sound</CellSwitch.Label>
        <CellSwitch.Control />
      </CellSwitch.Trigger>
    </CellSwitch>
  ),
  DataGrid: (
    <DataGrid
      aria-label="Orders"
      columns={[{accessorKey: "id", header: "Order", id: "id", isRowHeader: true}]}
      data={[{id: "1"}]}
      getRowId={(row) => row.id}
    />
  ),
  DropZone: (
    <DropZone>
      <DropZone.Area>
        <DropZone.Label>Drop files</DropZone.Label>
        <DropZone.Trigger />
      </DropZone.Area>
      <DropZone.Input />
      <DropZone.FileList>
        <DropZone.FileItem status="complete">
          <DropZone.FileFormatIcon format="PDF" />
          <DropZone.FileName>Plan.pdf</DropZone.FileName>
          <DropZone.FileRemoveTrigger />
        </DropZone.FileItem>
      </DropZone.FileList>
    </DropZone>
  ),
  EmptyState: (
    <EmptyState>
      <EmptyState.Title>Nothing yet</EmptyState.Title>
    </EmptyState>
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
  Carousel: (
    <Carousel opts={{loop: true}}>
      <Carousel.Content>
        <Carousel.Item>One</Carousel.Item>
      </Carousel.Content>
      <Carousel.Next />
    </Carousel>
  ),
  EmojiPicker: (
    <EmojiPicker>
      <EmojiPicker.Trigger>
        <EmojiPicker.Value />
      </EmojiPicker.Trigger>
      <EmojiPicker.Popover>
        <EmojiPicker.Content>
          <EmojiPicker.Grid>
            <EmojiPicker.Item id="⚽">⚽</EmojiPicker.Item>
          </EmojiPicker.Grid>
        </EmojiPicker.Content>
      </EmojiPicker.Popover>
    </EmojiPicker>
  ),
  FileTree: (
    <FileTree aria-label="Files">
      <FileTree.Item id="a" title="a.ts" />
    </FileTree>
  ),
  HoloCard: <HoloCard>Card</HoloCard>,
  Kanban: (
    <Kanban>
      <Kanban.CardList aria-label="Planned">
        <Kanban.Card id="a">A</Kanban.Card>
      </Kanban.CardList>
    </Kanban>
  ),
  ListView: (
    <ListView aria-label="Files" selectionMode="multiple">
      <ListView.Item id="a">A</ListView.Item>
    </ListView>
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
  PieChart: (
    <PieChart>
      <PieChart.Pie data={rows} dataKey="sales" nameKey="month" />
    </PieChart>
  ),
  NumberStepper: (
    <NumberStepper aria-label="Tickets" defaultValue={2}>
      <NumberStepper.Group>
        <NumberStepper.DecrementButton />
        <NumberStepper.Value />
        <NumberStepper.IncrementButton />
      </NumberStepper.Group>
    </NumberStepper>
  ),
  Resizable: (
    <Resizable autoSaveId="app">
      <Resizable.Panel>A</Resizable.Panel>
      <Resizable.Handle />
      <Resizable.Panel>B</Resizable.Panel>
    </Resizable>
  ),
  Rating: <Rating aria-label="Match" defaultValue={3} />,
  Stepper: (
    <Stepper>
      <Stepper.Step>
        <Stepper.Indicator />
        <Stepper.Title>Seats</Stepper.Title>
        <Stepper.Separator />
      </Stepper.Step>
    </Stepper>
  ),
  TextShimmer: <TextShimmer>Thinking</TextShimmer>,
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

// Recharts draws in the browser, so the page must not jump when it does.
it("keeps the space of a chart free on the server", () => {
  const chart = (
    <BarChart data={rows} height={200}>
      <BarChart.Bar dataKey="sales" />
    </BarChart>
  );

  expect(renderToString(chart)).toContain('style="height:200px;width:100%"');
});

// One of these has a virtual list of 5000 rows. It would take a minute if all of them were drawn.
const examples = import.meta.glob<{demos: Demo[]}>("../playground/src/demos/*.tsx", {eager: true});

it.each(Object.entries(examples))("renders the examples of %s on a server", (_, {demos}) => {
  for (const {component: Example} of demos) {
    expect(renderToString(<Example />)).not.toBe("");
  }
});
