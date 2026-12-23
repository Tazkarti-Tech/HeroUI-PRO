"use client";

import type {PolarRootProps} from "../chart/chart-root.tsx";

import {PieChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {barTheme} from "../chart/theme.ts";

export type PieChartProps = Omit<PolarRootProps<unknown>, "data">;

/** Shares of a whole, as a pie, or as a donut with an `innerRadius`. */
export const PieChartRoot = (props: PieChartProps) => (
  <ChartRoot chart={PieChart} name="pie-chart" theme={barTheme} {...props} />
);
PieChartRoot.displayName = "PieChart";
