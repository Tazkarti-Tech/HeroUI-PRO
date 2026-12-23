import type {Demo} from "../demo.ts";

import {Chip} from "@heroui/react";
import {NumberValue, Segment, TrendChip, Widget} from "@tazkarti-tech/ui";
import {useState} from "react";

function Widgets() {
  const [range, setRange] = useState("month");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <Widget>
        <Widget.Header>
          <Widget.Title>Ticket sales</Widget.Title>
          <Widget.Description>By channel</Widget.Description>
          <Segment
            aria-label="Range"
            className="ms-auto"
            selectedKey={range}
            size="sm"
            onSelectionChange={(key) => setRange(String(key))}
          >
            <Segment.Item id="week">Week</Segment.Item>
            <Segment.Item id="month">Month</Segment.Item>
            <Segment.Item id="year">Year</Segment.Item>
          </Segment>
        </Widget.Header>
        <Widget.Content>
          <div className="flex items-baseline gap-3 p-4">
            <NumberValue
              className="text-3xl font-semibold"
              currency="EGP"
              maximumFractionDigits={0}
              style="currency"
              value={range === "week" ? 48250 : range === "month" ? 214800 : 2650300}
            />
            <TrendChip trend="up">12.4%</TrendChip>
          </div>
        </Widget.Content>
        <Widget.Footer>
          <Widget.Legend>
            <Widget.LegendItem color="var(--accent)">App</Widget.LegendItem>
            <Widget.LegendItem color="var(--success)">Web</Widget.LegendItem>
            <Widget.LegendItem color="var(--warning)">Box office</Widget.LegendItem>
          </Widget.Legend>
        </Widget.Footer>
      </Widget>
      <div className="flex flex-wrap items-center gap-3">
        <TrendChip trend="up">8%</TrendChip>
        <TrendChip trend="down">3%</TrendChip>
        <TrendChip trend="neutral">0%</TrendChip>
        <TrendChip size="lg" trend="up">
          <TrendChip.Prefix>+</TrendChip.Prefix>
          120
          <TrendChip.Suffix>today</TrendChip.Suffix>
        </TrendChip>
        <NumberValue notation="compact" value={1284000} />
        <NumberValue maximumFractionDigits={1} style="percent" value={0.427} />
        <Chip size="sm">
          <NumberValue value={42}>
            <NumberValue.Suffix> seats</NumberValue.Suffix>
          </NumberValue>
        </Chip>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Segment key={size} aria-label={size} defaultSelectedKey="list" size={size}>
            <Segment.Item id="list">List</Segment.Item>
            <Segment.Separator />
            <Segment.Item id="grid">Grid</Segment.Item>
          </Segment>
        ))}
        <Segment aria-label="Ghost" defaultSelectedKey="a" variant="ghost">
          <Segment.Item id="a">Open</Segment.Item>
          <Segment.Item id="b">Closed</Segment.Item>
        </Segment>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Widgets, id: "widget", title: "Widget, trend chip, number value and segment"},
];
