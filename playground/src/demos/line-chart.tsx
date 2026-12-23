import type {Demo} from "../demo.ts";

import {KPI} from "@tazkarti-tech/ui";
import {LineChart} from "@tazkarti-tech/ui/line-chart";

import {ChartCard, compact, MONTHS, pounds} from "../chart-card.tsx";

const SOURCES = [
  {key: "social", name: "Social", shade: 1, values: [2, 5, 8, 7, 9.6, 8.1, 12, 11.2, 14.1, 13, 16.2, 15.1]},
  {key: "search", name: "Search", shade: 2, values: [1, 3.1, 5, 6.1, 4.1, 5.6, 7.1, 6.5, 8, 9.1, 10.1, 9.5]},
  {key: "email", name: "Email", shade: 4, values: [0.5, 1.2, 2.1, 2.9, 3.3, 2.7, 4.2, 3.9, 4.6, 5.2, 5.9, 5.1]},
  {key: "direct", name: "Direct", shade: 5, values: [0.8, 1.5, 2.2, 1.8, 2.6, 2, 3.1, 2.8, 3.5, 3.2, 4, 3.7]},
];
const visits = MONTHS.map((month, i) => ({
  month,
  ...Object.fromEntries(SOURCES.map(({key, values}) => [key, values[i]! * 1000])),
}));
const REVENUE = [42, 58, 49, 72, 61, 84, 78, 92, 86, 102, 98, 115];
const revenue = MONTHS.map((month, i) => ({
  actual: REVENUE[i]! * 1000,
  month,
  target: 50000 + i * 5000,
}));
const trend = [18, 24, 21, 30, 28, 36, 33, 42, 39, 48].map((value) => ({value}));

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard
        legend={SOURCES.map(({name, shade}) => [name, `var(--chart-${shade})`])}
        title="Traffic sources"
      >
        <LineChart aria-label="Traffic sources per month" data={visits}>
          <LineChart.Grid />
          <LineChart.XAxis dataKey="month" />
          <LineChart.YAxis tickFormatter={compact} />
          {SOURCES.map(({key, name, shade}) => (
            <LineChart.Line
              key={key}
              dataKey={key}
              dot={false}
              name={name}
              stroke={`var(--chart-${shade})`}
              type="monotone"
            />
          ))}
          <LineChart.Tooltip content={<LineChart.TooltipContent indicator="line" />} />
        </LineChart>
      </ChartCard>
    ),
    id: "series",
    title: "Four series",
  },
  {
    component: () => (
      <ChartCard title="Monthly revenue">
        <LineChart aria-label="Monthly revenue" data={revenue} height={240}>
          <LineChart.Grid />
          <LineChart.XAxis dataKey="month" />
          <LineChart.YAxis tickFormatter={compact} />
          <LineChart.Line
            dataKey="actual"
            dot={{fill: "var(--chart-3)", r: 3, strokeWidth: 0}}
            name="Revenue"
            type="monotone"
          />
          <LineChart.Tooltip content={<LineChart.TooltipContent valueFormatter={pounds} />} />
        </LineChart>
      </ChartCard>
    ),
    id: "dots",
    title: "With dots",
  },
  {
    component: () => (
      <ChartCard
        legend={[
          ["Actual", "var(--chart-3)"],
          ["Target", "var(--muted)"],
        ]}
        title="Actual and target"
      >
        <LineChart aria-label="Revenue compared to the target" data={revenue} height={240}>
          <LineChart.Grid />
          <LineChart.XAxis dataKey="month" />
          <LineChart.YAxis tickFormatter={compact} />
          <LineChart.Line
            dataKey="target"
            dot={false}
            name="Target"
            stroke="var(--muted)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
          <LineChart.Line
            dataKey="actual"
            dot={false}
            name="Actual"
            stroke="var(--chart-3)"
            type="monotone"
          />
          <LineChart.Tooltip content={<LineChart.TooltipContent valueFormatter={pounds} />} />
        </LineChart>
      </ChartCard>
    ),
    id: "comparison",
    title: "Dashed comparison",
  },
  {
    component: () => (
      <KPI className="w-full max-w-sm">
        <KPI.Header>
          <KPI.Title>New fans</KPI.Title>
        </KPI.Header>
        <KPI.Content>
          <KPI.Value value={1234} />
          <LineChart
            aria-hidden="true"
            accessibilityLayer={false}
            data={trend}
            height={40}
            margin={{bottom: 4, left: 4, right: 4, top: 4}}
            width={120}
          >
            <LineChart.Line dataKey="value" dot={false} stroke="var(--success)" type="monotone" />
          </LineChart>
        </KPI.Content>
      </KPI>
    ),
    id: "sparkline",
    title: "Sparkline in a KPI card",
  },
];
