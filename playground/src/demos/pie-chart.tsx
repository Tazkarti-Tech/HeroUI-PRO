import type {Demo} from "../demo.ts";

import {PieChart} from "@tazkarti-tech/ui/pie-chart";

import {ChartCard, pounds} from "../chart-card.tsx";

const PLANS = [
  {name: "Standard", value: 5200},
  {name: "Family", value: 3400},
  {name: "Student", value: 2800},
  {name: "VIP", value: 1100},
];
const total = PLANS.reduce((sum, {value}) => sum + value, 0);
// Neighbours are as far apart as the shades allow.
const COLORS = ["var(--chart-3)", "var(--chart-5)", "var(--chart-1)", "var(--chart-4)"];
const LEGEND = PLANS.map(({name}, i) => [name, COLORS[i]!] as const);
const cells = PLANS.map(({name}, i) => <PieChart.Cell key={name} fill={COLORS[i]} />);
const quarters = (values: number[]) => values.map((value, i) => ({name: `Q${i + 1}`, value}));

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard className="max-w-md" legend={LEGEND} title="Tickets by type">
        <PieChart aria-label="Tickets by type" height={260}>
          <PieChart.Pie data={PLANS}>{cells}</PieChart.Pie>
          <PieChart.Tooltip />
        </PieChart>
      </ChartCard>
    ),
    id: "pie",
    title: "Pie",
  },
  {
    component: () => (
      <ChartCard className="max-w-lg" title="Tickets by type">
        <div className="grid items-center gap-6 sm:grid-cols-2">
          <PieChart aria-label="Tickets by type" height={220}>
            <PieChart.Pie cornerRadius={4} data={PLANS} innerRadius="66%" outerRadius="92%">
              {cells}
              <PieChart.Label
                className="text-2xl font-semibold"
                dy={-8}
                position="center"
                value={total.toLocaleString("en")}
              />
              <PieChart.Label
                className="fill-muted text-xs"
                dy={14}
                position="center"
                value="Tickets"
              />
            </PieChart.Pie>
            <PieChart.Tooltip />
          </PieChart>
          <ul className="flex flex-col gap-3 text-sm">
            {PLANS.map(({name, value}, i) => (
              <li key={name} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{background: COLORS[i]}} />
                {name}
                <span className="ms-auto font-medium tabular-nums">
                  {value.toLocaleString("en")}
                </span>
                <span className="w-10 text-end text-xs text-muted tabular-nums">
                  {Math.round((value / total) * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </ChartCard>
    ),
    id: "donut",
    title: "Donut with a breakdown",
  },
  {
    component: () => (
      <ChartCard className="max-w-md" title="Revenue: this year outside, last year inside">
        <PieChart aria-label="Revenue of this year and last year" height={280}>
          <PieChart.Pie
            label={({name}) => name}
            cornerRadius={4}
            data={quarters([310000, 420000, 380000, 510000])}
            innerRadius="58%"
            labelLine={false}
            outerRadius="74%"
          />
          <PieChart.Pie
            cornerRadius={4}
            data={quarters([280000, 350000, 390000, 440000])}
            innerRadius="36%"
            opacity={0.55}
            outerRadius="52%"
          />
          <PieChart.Tooltip content={<PieChart.TooltipContent valueFormatter={pounds} />} />
        </PieChart>
      </ChartCard>
    ),
    id: "nested",
    title: "Nested donut",
  },
];
