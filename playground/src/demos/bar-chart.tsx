import type {Demo} from "../demo.ts";

import {KPI} from "@tazkarti-tech/ui";
import {BarChart} from "@tazkarti-tech/ui/bar-chart";

import {ChartCard, compact, MONTHS, pounds} from "../chart-card.tsx";

const tickets = [18, 32, 28, 45, 38, 52, 42, 55, 48, 60, 53, 58].map((sold, i) => ({
  month: MONTHS[i],
  sold: sold * 100,
}));
const channels = [
  [42, 28, 32],
  [58, 34, 41],
  [49, 31, 38],
  [72, 42, 52],
  [61, 38, 46],
  [84, 45, 58],
].map(([app, web, office], i) => ({app: app! * 1000, month: MONTHS[i], office: office! * 1000, web: web! * 1000}));
const gates = [
  {gate: "Gate A", visitors: 18400},
  {gate: "Gate B", visitors: 15700},
  {gate: "Gate C", visitors: 12300},
  {gate: "Gate D", visitors: 9800},
  {gate: "VIP entrance", visitors: 7400},
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
  day,
  early: [12, 15, 18, 16, 14, 13, 17][i],
  late: [18, 22, 15, 18, 19, 21, 24][i],
  main: [28, 32, 25, 29, 27, 24, 30][i],
}));
const CHANNELS = [
  ["app", "App", 5],
  ["web", "Web", 3],
  ["office", "Box office", 1],
] as const;
const SLOTS = [
  ["early", "Early", 5],
  ["main", "Main", 3],
  ["late", "Late", 1],
] as const;
/** A gap in the colour of the card keeps neighbouring segments apart. */
const GAP = {stroke: "var(--surface)", strokeWidth: 2};

const legendOf = (series: readonly (readonly [string, string, number])[]) =>
  series.map(([, name, shade]) => [name, `var(--chart-${shade})`] as const);

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard title="Tickets sold">
        <BarChart aria-label="Tickets sold per month" data={tickets}>
          <BarChart.Grid />
          <BarChart.XAxis dataKey="month" />
          <BarChart.YAxis tickFormatter={compact} />
          <BarChart.Bar dataKey="sold" name="Tickets" />
          <BarChart.Tooltip />
        </BarChart>
      </ChartCard>
    ),
    id: "default",
    title: "One series",
  },
  {
    component: () => (
      <ChartCard legend={legendOf(CHANNELS)} title="Revenue by channel">
        <BarChart aria-label="Revenue by channel" data={channels}>
          <BarChart.Grid />
          <BarChart.XAxis dataKey="month" />
          <BarChart.YAxis tickFormatter={compact} />
          {CHANNELS.map(([key, name, shade]) => (
            <BarChart.Bar key={key} dataKey={key} fill={`var(--chart-${shade})`} name={name} />
          ))}
          <BarChart.Tooltip content={<BarChart.TooltipContent valueFormatter={pounds} />} />
        </BarChart>
      </ChartCard>
    ),
    id: "grouped",
    title: "Grouped",
  },
  {
    component: () => (
      <ChartCard legend={legendOf(CHANNELS)} title="Revenue by channel">
        <BarChart aria-label="Revenue by channel, stacked" data={channels}>
          <BarChart.Grid />
          <BarChart.XAxis dataKey="month" />
          <BarChart.YAxis tickFormatter={compact} />
          {CHANNELS.map(([key, name, shade], i) => (
            <BarChart.Bar
              key={key}
              dataKey={key}
              fill={`var(--chart-${shade})`}
              name={name}
              radius={i === CHANNELS.length - 1 ? [5, 5, 0, 0] : 0}
              stackId="revenue"
              {...GAP}
            />
          ))}
          <BarChart.Tooltip content={<BarChart.TooltipContent valueFormatter={pounds} />} />
        </BarChart>
      </ChartCard>
    ),
    id: "stacked",
    title: "Stacked",
  },
  {
    component: () => (
      <ChartCard title="Visitors by gate">
        <BarChart
          aria-label="Visitors by gate"
          barSize={14}
          data={gates}
          height={240}
          layout="vertical"
        >
          <BarChart.XAxis tickFormatter={compact} />
          <BarChart.YAxis dataKey="gate" />
          <BarChart.Bar dataKey="visitors" name="Visitors" />
          <BarChart.Tooltip />
        </BarChart>
      </ChartCard>
    ),
    id: "horizontal",
    title: "Horizontal",
  },
  {
    component: () => (
      <ChartCard legend={legendOf(SLOTS)} title="Check-ins by time slot">
        <BarChart
          aria-label="Check-ins by time slot"
          barSize={16}
          data={days}
          height={280}
          layout="vertical"
        >
          <BarChart.XAxis hide />
          <BarChart.YAxis dataKey="day" />
          {SLOTS.map(([key, name, shade], i) => (
            <BarChart.Bar
              key={key}
              dataKey={key}
              fill={`var(--chart-${shade})`}
              name={name}
              radius={i === SLOTS.length - 1 ? [0, 5, 5, 0] : 0}
              stackId="slot"
              unit="k"
              {...GAP}
            />
          ))}
          <BarChart.Tooltip content={<BarChart.TooltipContent indicator="line" />} />
        </BarChart>
      </ChartCard>
    ),
    id: "horizontal-stacked",
    title: "Horizontal and stacked",
  },
  {
    component: () => (
      <KPI className="w-full max-w-sm">
        <KPI.Header>
          <KPI.Title>Tickets this year</KPI.Title>
        </KPI.Header>
        <KPI.Content>
          <KPI.Value value={52900} />
          <KPI.Trend trend="up">12.5%</KPI.Trend>
        </KPI.Content>
        <BarChart aria-label="Tickets per month" barSize={10} data={tickets} height={140}>
          <BarChart.XAxis dataKey="month" />
          <BarChart.Bar dataKey="sold" name="Tickets" radius={5} />
          <BarChart.Tooltip />
        </BarChart>
      </KPI>
    ),
    id: "kpi",
    title: "In a KPI card",
  },
];
