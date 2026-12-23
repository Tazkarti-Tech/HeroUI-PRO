import type {Demo} from "../demo.ts";

import {ChartTooltip} from "@tazkarti-tech/ui";

import {pounds} from "../chart-card.tsx";

const payload = [
  {color: "var(--chart-1)", name: "Box office", value: 15200},
  {color: "var(--chart-3)", name: "Web", value: 8400},
  {color: "var(--chart-5)", name: "App", value: 3100},
];

export const demos: Demo[] = [
  {
    component: () => (
      <div className="flex flex-wrap items-start justify-center gap-6">
        <ChartTooltip>
          <ChartTooltip.Header>January</ChartTooltip.Header>
          <ChartTooltip.Item>
            <ChartTooltip.Indicator color="var(--chart-3)" />
            <ChartTooltip.Label>Revenue</ChartTooltip.Label>
            <ChartTooltip.Value>EGP 12,400</ChartTooltip.Value>
          </ChartTooltip.Item>
          <ChartTooltip.Item>
            <ChartTooltip.Indicator color="var(--chart-5)" />
            <ChartTooltip.Label>Expenses</ChartTooltip.Label>
            <ChartTooltip.Value>EGP 8,200</ChartTooltip.Value>
          </ChartTooltip.Item>
        </ChartTooltip>
        <ChartTooltip.Content active indicator="line" label="March" payload={payload} />
        <ChartTooltip.Content
          active
          labelFormatter={(label) => `${label} 2026`}
          label="March"
          payload={payload}
          valueFormatter={pounds}
        />
        <ChartTooltip.Content active hideHeader payload={payload.slice(0, 1)} />
      </div>
    ),
    id: "variants",
    title: "By hand, line marks, formatters and no header",
  },
];
