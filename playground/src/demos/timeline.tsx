import type {TimelineProps, TimelineStatus} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {Check, Rocket, Ticket, TriangleExclamation} from "@gravity-ui/icons";
import {Timeline} from "@tazkarti-tech/ui";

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

export const demos: Demo[] = [
  {component: Timelines, id: "layouts", title: "Axis, sizes and density"},
];
