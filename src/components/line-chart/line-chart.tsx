"use client";

import type {CartesianRootProps} from "../chart/chart-root.tsx";

import {LineChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {lineTheme} from "../chart/theme.ts";

const MARGIN = {bottom: 0, left: 12, right: 12, top: 8};

export type LineChartProps<Row = unknown> = CartesianRootProps<Row>;

/** Trends of one or more series. */
export const LineChartRoot = <Row,>(props: LineChartProps<Row>) => (
  <ChartRoot chart={LineChart} margin={MARGIN} name="line-chart" theme={lineTheme} {...props} />
);
LineChartRoot.displayName = "LineChart";
