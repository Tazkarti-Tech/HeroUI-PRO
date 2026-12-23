import type {Demo} from "../demo.ts";

import {ComposedChart} from "@tazkarti-tech/ui/composed-chart";

import {ChartCard, compact, MONTHS, pounds} from "../chart-card.tsx";

const ACTUAL = [42, 58, 49, 72, 61, 84, 78, 92, 86, 102, 98, 115];
const APP = [24, 33, 27, 41, 35, 49, 46, 55, 50, 61, 58, 70];
const sales = MONTHS.map((month, i) => ({
  app: APP[i]! * 1000,
  month,
  office: (ACTUAL[i]! - APP[i]!) * 1000,
  revenue: ACTUAL[i]! * 1000,
  target: 50000 + i * 5000,
}));

const Frame = () => (
  <>
    <ComposedChart.Grid />
    <ComposedChart.XAxis dataKey="month" />
    <ComposedChart.YAxis tickFormatter={compact} />
    <ComposedChart.Tooltip content={<ComposedChart.TooltipContent valueFormatter={pounds} />} />
  </>
);

const Target = () => (
  <ComposedChart.Line
    dataKey="target"
    dot={false}
    name="Target"
    stroke="var(--foreground)"
    strokeDasharray="6 4"
    strokeWidth={1.5}
  />
);

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard
        legend={[
          ["Revenue", "var(--chart-3)"],
          ["Target", "var(--foreground)"],
        ]}
        title="Revenue and target"
      >
        <ComposedChart aria-label="Revenue and target" data={sales}>
          <Frame />
          <ComposedChart.Bar dataKey="revenue" fill="var(--chart-3)" name="Revenue" />
          <Target />
        </ComposedChart>
      </ChartCard>
    ),
    id: "bar-line",
    title: "Bars with a line",
  },
  {
    component: () => (
      <ChartCard
        legend={[
          ["App", "var(--chart-4)"],
          ["Box office", "var(--chart-1)"],
          ["Target", "var(--foreground)"],
        ]}
        title="Revenue by channel"
      >
        <ComposedChart aria-label="Revenue by channel, with the target" data={sales}>
          <Frame />
          <ComposedChart.Bar
            dataKey="app"
            fill="var(--chart-4)"
            name="App"
            stackId="revenue"
            stroke="var(--surface)"
            strokeWidth={2}
          />
          <ComposedChart.Bar
            dataKey="office"
            fill="var(--chart-1)"
            name="Box office"
            radius={[5, 5, 0, 0]}
            stackId="revenue"
            stroke="var(--surface)"
            strokeWidth={2}
          />
          <Target />
        </ComposedChart>
      </ChartCard>
    ),
    id: "stacked",
    title: "Stacked bars with a line",
  },
  {
    component: () => (
      <ChartCard
        legend={[
          ["All channels", "var(--chart-2)"],
          ["App", "var(--chart-4)"],
          ["Target", "var(--foreground)"],
        ]}
        title="App share of revenue"
      >
        <ComposedChart aria-label="App revenue next to all revenue" data={sales}>
          <Frame />
          <ComposedChart.Area
            dataKey="revenue"
            name="All channels"
            stroke="var(--chart-2)"
            type="monotone"
          />
          <ComposedChart.Bar barSize={12} dataKey="app" fill="var(--chart-4)" name="App" />
          <Target />
        </ComposedChart>
      </ChartCard>
    ),
    id: "all",
    title: "Area, bars and a line",
  },
];
