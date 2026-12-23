import type {Demo} from "../demo.ts";

import {ChartTooltip, KPI} from "@tazkarti-tech/ui";
import {AreaChart} from "@tazkarti-tech/ui/area-chart";

import {ChartCard, compact, MONTHS, pounds} from "../chart-card.tsx";

const APP = [2000, 5000, 8000, 7000, 9600, 8100, 12000, 11200, 14100, 13000, 16200, 15100];
const WEB = [1000, 3100, 5000, 6100, 4100, 5600, 7100, 6500, 8000, 9100, 10100, 9500];
const OFFICE = [500, 1200, 2100, 2900, 3300, 2700, 4200, 3900, 4500, 5200, 5900, 5100];
const visits = MONTHS.map((month, i) => ({app: APP[i], month, office: OFFICE[i], web: WEB[i]}));
const trend = [18, 24, 21, 30, 28, 36, 33, 42, 39, 48].map((value) => ({value}));

const Spark = ({color, data}: {color: string; data: {value: number}[]}) => (
  <AreaChart
    aria-hidden="true"
    accessibilityLayer={false}
    data={data}
    height={56}
    margin={{bottom: 0, left: 0, right: 0, top: 4}}
  >
    <AreaChart.Area dataKey="value" stroke={color} type="monotone" />
  </AreaChart>
);

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard
        legend={[
          ["App", "var(--chart-3)"],
          ["Web", "var(--chart-5)"],
        ]}
        title="Visits"
      >
        <AreaChart aria-label="Visits per month" data={visits}>
          <AreaChart.Grid />
          <AreaChart.XAxis dataKey="month" />
          <AreaChart.YAxis tickFormatter={compact} />
          <AreaChart.Area dataKey="app" name="App" stroke="var(--chart-3)" type="monotone" />
          <AreaChart.Area dataKey="web" name="Web" stroke="var(--chart-5)" type="monotone" />
          <AreaChart.Tooltip />
        </AreaChart>
      </ChartCard>
    ),
    id: "series",
    title: "Two series",
  },
  {
    component: () => (
      <ChartCard
        legend={[
          ["Box office", "var(--chart-1)"],
          ["Web", "var(--chart-3)"],
          ["App", "var(--chart-5)"],
        ]}
        title="Visits by channel"
      >
        <AreaChart aria-label="Visits by channel" data={visits}>
          <AreaChart.Grid />
          <AreaChart.XAxis dataKey="month" />
          <AreaChart.YAxis tickFormatter={compact} />
          {(
            [
              ["app", "App", 5],
              ["web", "Web", 3],
              ["office", "Box office", 1],
            ] as const
          ).map(([key, name, shade]) => (
            <AreaChart.Area
              key={key}
              dataKey={key}
              name={name}
              stackId="visits"
              stroke={`var(--chart-${shade})`}
              type="monotone"
            />
          ))}
          <AreaChart.Tooltip content={<AreaChart.TooltipContent indicator="line" />} />
        </AreaChart>
      </ChartCard>
    ),
    id: "stacked",
    title: "Stacked",
  },
  {
    component: () => (
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
        <KPI>
          <KPI.Header>
            <KPI.Title>Revenue</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value maximumFractionDigits={1} notation="compact" value={228451} />
            <KPI.Trend trend="up">3.3%</KPI.Trend>
          </KPI.Content>
          <Spark color="var(--success)" data={trend} />
        </KPI>
        <KPI>
          <KPI.Header>
            <KPI.Title>Refunds</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value value={312} />
            <KPI.Trend trend="down">5.9%</KPI.Trend>
          </KPI.Content>
          <Spark color="var(--danger)" data={trend.toReversed()} />
        </KPI>
        <KPI>
          <KPI.Header>
            <KPI.Title>Fans</KPI.Title>
          </KPI.Header>
          <KPI.Content>
            <KPI.Value notation="compact" value={98000} />
            <KPI.Trend trend="up">10.9%</KPI.Trend>
          </KPI.Content>
          <Spark color="var(--accent)" data={trend} />
        </KPI>
      </div>
    ),
    id: "kpi",
    title: "Sparklines in KPI cards",
  },
  {
    component: () => (
      <ChartCard title="Revenue">
        <AreaChart
          aria-label="Revenue per month"
          data={visits.map(({app, month}) => ({month, revenue: app! * 12}))}
          height={240}
        >
          <AreaChart.Grid />
          <AreaChart.XAxis dataKey="month" />
          <AreaChart.YAxis tickFormatter={compact} />
          <AreaChart.Area dataKey="revenue" type="monotone" />
          <AreaChart.Tooltip
            content={({active, label, payload}) => (
              <ChartTooltip active={active}>
                <ChartTooltip.Header>{label} 2026</ChartTooltip.Header>
                <ChartTooltip.Item>
                  <ChartTooltip.Label>Revenue</ChartTooltip.Label>
                  <ChartTooltip.Value>{pounds(Number(payload[0]?.value))}</ChartTooltip.Value>
                </ChartTooltip.Item>
                <ChartTooltip.Item>
                  <ChartTooltip.Label>Per day</ChartTooltip.Label>
                  <ChartTooltip.Value>
                    {pounds(Math.round(Number(payload[0]?.value) / 30))}
                  </ChartTooltip.Value>
                </ChartTooltip.Item>
              </ChartTooltip>
            )}
          />
        </AreaChart>
      </ChartCard>
    ),
    id: "tooltip",
    title: "Custom tooltip",
  },
];
