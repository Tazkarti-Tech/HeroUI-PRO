"use client";

import type {PolarRootProps} from "../chart/chart-root.tsx";

import {RadialBarChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {barTheme} from "../chart/theme.ts";

export type RadialChartProps<Row = unknown> = PolarRootProps<Row>;

/** Gauges and progress rings. Each row of the data is a ring. */
export const RadialChartRoot = <Row,>(props: RadialChartProps<Row>) => (
  <ChartRoot
    barSize={10}
    chart={RadialBarChart}
    endAngle={-270}
    innerRadius="30%"
    name="radial-chart"
    outerRadius="80%"
    startAngle={90}
    theme={barTheme}
    {...props}
  />
);
RadialChartRoot.displayName = "RadialChart";
