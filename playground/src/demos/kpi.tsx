import type {Demo} from "../demo.ts";

import {Persons, ShoppingCart} from "@gravity-ui/icons";
import {KPI, KPIGroup} from "@tazkarti-tech/ui";

const revenue = [18, 24, 21, 30, 28, 36, 33, 42, 39, 48].map((value) => ({value}));
const gaps = [18, 24, null, null, 28, 36, 33, 42, 39, 48].map((value) => ({value}));

function Simple({
  status,
  title,
  trend,
  value,
}: {
  status: "up" | "down";
  title: string;
  trend: string;
  value: number;
}) {
  return (
    <KPI>
      <KPI.Header>
        <KPI.Title>{title}</KPI.Title>
      </KPI.Header>
      <KPI.Content>
        <KPI.Value currency="USD" maximumFractionDigits={0} style="currency" value={value} />
        <KPI.Trend trend={status}>{trend}</KPI.Trend>
      </KPI.Content>
    </KPI>
  );
}

export const demos: Demo[] = [
  {
    component: () => (
      <div className="grid w-[640px] grid-cols-2 items-start gap-4">
        <KPI>
          <KPI.Header>
            <KPI.Title>Revenue</KPI.Title>
          </KPI.Header>
          <KPI.Actions />
          <KPI.Content>
            <KPI.Value currency="USD" maximumFractionDigits={0} style="currency" value={48290} />
            <KPI.Trend trend="up">12.4%</KPI.Trend>
          </KPI.Content>
          <KPI.Chart tooltip color="var(--accent)" data={revenue} />
        </KPI>
        <KPI>
          <KPI.Header>
            <KPI.Title>With missing days</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value value={39} />
            <KPI.Trend trend="down">3.1%</KPI.Trend>
          </KPI.Content>
          <KPI.Chart color="var(--danger)" data={gaps} tooltip={({value}) => `${value} tickets`} />
        </KPI>
        <KPI>
          <KPI.Header>
            <KPI.Icon status="success">
              <ShoppingCart />
            </KPI.Icon>
            <KPI.Title>Orders</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value value={1284} />
            <KPI.Trend trend="up">8%</KPI.Trend>
            <KPI.Progress status="success" value={64} />
          </KPI.Content>
        </KPI>
        <KPI>
          <KPI.Header>
            <KPI.Icon status="warning">
              <Persons />
            </KPI.Icon>
            <KPI.Title>Seats left</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value notation="compact" value={12400} />
          </KPI.Content>
          <KPI.Separator />
          <KPI.Footer>
            <span className="text-muted">Updated 2 min ago</span>
            <a className="font-medium text-accent" href="#/kpi">
              View
            </a>
          </KPI.Footer>
        </KPI>
      </div>
    ),
    id: "kpi",
    title: "Chart, icon, progress and footer",
  },
  {
    component: () => (
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <KPIGroup>
          <Simple status="up" title="Revenue" trend="12%" value={48290} />
          <KPIGroup.Separator />
          <Simple status="down" title="Refunds" trend="2%" value={1290} />
          <KPIGroup.Separator />
          <Simple status="up" title="Average order" trend="4%" value={86} />
        </KPIGroup>
        <KPIGroup className="max-w-xs" orientation="vertical">
          <Simple status="up" title="Revenue" trend="12%" value={48290} />
          <KPIGroup.Separator />
          <Simple status="down" title="Refunds" trend="2%" value={1290} />
        </KPIGroup>
      </div>
    ),
    id: "group",
    title: "KPI group",
  },
];
