import type {Demo} from "../demo.ts";

import {RadarChart} from "@tazkarti-tech/ui/radar-chart";

import {ChartCard} from "../chart-card.tsx";

const ratings = [
  {area: "Entry", away: 62, home: 84},
  {area: "Seats", away: 78, home: 72},
  {area: "Sound", away: 70, home: 88},
  {area: "Food", away: 82, home: 58},
  {area: "Staff", away: 66, home: 91},
  {area: "Parking", away: 54, home: 64},
];

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard className="max-w-md" title="Visitor ratings">
        <RadarChart aria-label="Visitor ratings" data={ratings}>
          <RadarChart.Grid />
          <RadarChart.AngleAxis dataKey="area" />
          <RadarChart.Radar
            dataKey="home"
            dot={{fill: "var(--chart-3)", r: 3.5}}
            fillOpacity={0}
            name="Rating"
          />
          <RadarChart.Tooltip />
        </RadarChart>
      </ChartCard>
    ),
    id: "dots",
    title: "Dots only",
  },
  {
    component: () => (
      <ChartCard
        className="max-w-md"
        legend={[
          ["Cairo", "var(--chart-2)"],
          ["Alexandria", "var(--chart-5)"],
        ]}
        title="Venues compared"
      >
        <RadarChart aria-label="Ratings of two venues" data={ratings}>
          <RadarChart.Grid />
          <RadarChart.AngleAxis dataKey="area" />
          <RadarChart.RadiusAxis
            angle={90}
            domain={[0, 100]}
            // The outermost number would touch the name of the first corner.
            tickFormatter={(value: number) => (value < 100 ? String(value) : "")}
          />
          <RadarChart.Radar dataKey="home" name="Cairo" stroke="var(--chart-2)" />
          <RadarChart.Radar dataKey="away" name="Alexandria" stroke="var(--chart-5)" />
          <RadarChart.Tooltip />
        </RadarChart>
      </ChartCard>
    ),
    id: "comparison",
    title: "Comparison with a radius axis",
  },
];
