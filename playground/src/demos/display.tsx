import type {TimelineProps, TimelineStatus} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {Bell, Check, CreditCard, Globe, Lock, Rocket, Ticket, TriangleExclamation} from "@gravity-ui/icons";
import {Button, Chip, Switch} from "@heroui/react";
import {
  ItemCard,
  ItemCardGroup,
  NumberValue,
  Segment,
  Timeline,
  TrendChip,
  Widget,
} from "@tazkarti-tech/ui";
import {useState} from "react";

const SETTINGS = [
  {description: "Goals, refunds and gate changes", icon: Bell, title: "Match alerts"},
  {description: "Visa ending in 4242", icon: CreditCard, title: "Payment method"},
  {description: "English (Egypt)", icon: Globe, title: "Language"},
  {description: "Two-step verification is on", icon: Lock, title: "Security"},
];

const Items = () =>
  SETTINGS.map(({description, icon: Icon, title}, index) => (
    <ItemCard key={title}>
      <ItemCard.Icon>
        <Icon />
      </ItemCard.Icon>
      <ItemCard.Content>
        <ItemCard.Title>{title}</ItemCard.Title>
        <ItemCard.Description>{description}</ItemCard.Description>
      </ItemCard.Content>
      <ItemCard.Action>
        {index === 0 ? (
          <Switch defaultSelected aria-label={title}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
            </Switch.Content>
          </Switch>
        ) : (
          <Button size="sm" variant="tertiary">
            Edit
          </Button>
        )}
      </ItemCard.Action>
    </ItemCard>
  ));

const ItemCards = () => (
  <div className="flex w-full max-w-3xl flex-col gap-8">
    <ItemCardGroup>
      <ItemCardGroup.Header>
        <ItemCardGroup.Title>Preferences</ItemCardGroup.Title>
        <ItemCardGroup.Description>For your Tazkarti account</ItemCardGroup.Description>
      </ItemCardGroup.Header>
      <Items />
    </ItemCardGroup>
    <ItemCardGroup columns={2} layout="grid" variant="outline">
      <Items />
    </ItemCardGroup>
    <div className="grid gap-3 sm:grid-cols-2">
      {(["default", "secondary", "tertiary", "outline", "transparent"] as const).map((variant) => (
        <ItemCard key={variant} variant={variant}>
          <ItemCard.Content>
            <ItemCard.Title>{variant}</ItemCard.Title>
          </ItemCard.Content>
        </ItemCard>
      ))}
    </div>
  </div>
);

const STEPS: {icon: typeof Check; status: TimelineStatus; text: string; title: string}[] = [
  {icon: Check, status: "success", text: "Paid with Visa, EGP 500", title: "Order placed"},
  {icon: Ticket, status: "current", text: "Two seats in block 104", title: "Seats reserved"},
  {icon: TriangleExclamation, status: "warning", text: "Gate moved from C to D", title: "Gate change"},
  {icon: Rocket, status: "muted", text: "Doors open at 5 PM", title: "Kick-off"},
];

const Steps = (props: TimelineProps) => (
  <Timeline {...props}>
    {STEPS.map(({icon: Icon, status, text, title}, index) => (
      <Timeline.Item key={title} status={status}>
        <Timeline.Rail>
          <Timeline.Marker>{index % 2 === 0 ? <Icon /> : null}</Timeline.Marker>
          <Timeline.Connector />
        </Timeline.Rail>
        <Timeline.Content>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-sm text-muted">{text}</p>
        </Timeline.Content>
      </Timeline.Item>
    ))}
  </Timeline>
);

const Timelines = () => (
  <div className="grid w-full max-w-4xl items-start gap-12 sm:grid-cols-2">
    <Steps />
    <Steps axis="center" placement="alternate" size="lg" />
    <Steps density="compact" size="sm" />
    <Steps itemAlign="center" placement="start" />
  </div>
);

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
  {component: ItemCards, id: "item-cards", title: "Item cards and groups"},
  {component: Timelines, id: "timeline", title: "Timeline"},
  {component: Widgets, id: "widget", title: "Widget, trend chip, number value and segment"},
];
