"use client";

import type {CartesianRootProps} from "../chart/chart-root.tsx";

import {BarChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {barTheme} from "../chart/theme.ts";

const MARGIN = {bottom: 0, left: 0, right: 8, top: 8};

export type BarChartProps<Row = unknown> = CartesianRootProps<Row>;

/** Categories next to each other: grouped, stacked, or horizontal with `layout="vertical"`. */
export const BarChartRoot = <Row,>({barSize, ...props}: BarChartProps<Row>) => (
  <ChartRoot
    barSize={barSize}
    chart={BarChart}
    margin={MARGIN}
    // Few categories would otherwise give very wide bars.
    maxBarSize={barSize === undefined ? 24 : undefined}
    name="bar-chart"
    theme={barTheme}
    {...props}
  />
);
BarChartRoot.displayName = "BarChart";
