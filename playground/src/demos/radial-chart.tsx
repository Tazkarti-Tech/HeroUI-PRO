import type {Demo} from "../demo.ts";

import {KPI} from "@tazkarti-tech/ui";
import {RadialChart} from "@tazkarti-tech/ui/radial-chart";

import {ChartCard} from "../chart-card.tsx";

const SECTIONS = [
  {fill: "var(--chart-1)", name: "East stand", value: 42},
  {fill: "var(--chart-3)", name: "West stand", value: 68},
  {fill: "var(--chart-5)", name: "Main stand", value: 91},
];
const GAUGES = [
  {color: "var(--chart-3)", name: "Seats sold", value: 75},
  {color: "var(--success)", name: "Checked in", value: 62},
  {color: "var(--warning)", name: "Parking", value: 84},
  {color: "var(--danger)", name: "Gate C queue", value: 95},
];

interface GaugeProps {
  className?: string;
  color?: string;
  height: number;
  name: string;
  value: number;
}

const Gauge = ({className, color, height, name, value}: GaugeProps) => (
  <RadialChart
    aria-label={`${name}: ${value}%`}
    data={[{name, value}]}
    endAngle={-45}
    height={height}
    innerRadius="82%"
    outerRadius="100%"
    startAngle={225}
  >
    <RadialChart.AngleAxis domain={[0, 100]} />
    <RadialChart.Bar dataKey="value" fill={color} />
    <RadialChart.Label
      className={className ?? "text-lg font-semibold"}
      position="center"
      value={`${value}%`}
    />
  </RadialChart>
);

export const demos: Demo[] = [
  {
    component: () => (
      <ChartCard
        className="max-w-md"
        legend={SECTIONS.toReversed().map(({fill, name}) => [name, fill])}
        title="Seats sold"
      >
        <RadialChart
          aria-label="Seats sold by stand"
          data={SECTIONS}
          height={260}
          innerRadius="40%"
          outerRadius="100%"
        >
          <RadialChart.AngleAxis domain={[0, 100]} />
          <RadialChart.Bar dataKey="value" />
          <RadialChart.Tooltip
            content={<RadialChart.TooltipContent valueFormatter={(value) => `${value}%`} />}
          />
        </RadialChart>
      </ChartCard>
    ),
    id: "rings",
    title: "Rings",
  },
  {
    component: () => (
      <div className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
        {GAUGES.map(({name, ...gauge}) => (
          <KPI key={name}>
            <KPI.Header>
              <KPI.Title>{name}</KPI.Title>
            </KPI.Header>
            <Gauge height={110} name={name} {...gauge} />
          </KPI>
        ))}
      </div>
    ),
    id: "gauges",
    title: "Gauges",
  },
  {
    component: () => (
      <ChartCard className="max-w-xs" title="Daily goal">
        <RadialChart
          aria-label="7,452 of 10,000 tickets"
          barSize={14}
          data={[{name: "Tickets", value: 7452}]}
          height={220}
          innerRadius="84%"
          outerRadius="100%"
        >
          <RadialChart.AngleAxis domain={[0, 10000]} />
          <RadialChart.Bar dataKey="value" />
          <RadialChart.Label className="text-3xl font-semibold" dy={-10} position="center" value="75%" />
          <RadialChart.Label
            className="fill-muted text-xs"
            dy={18}
            position="center"
            value="7,452 of 10,000"
          />
        </RadialChart>
      </ChartCard>
    ),
    id: "progress",
    title: "Progress ring",
  },
];
