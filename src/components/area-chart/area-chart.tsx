"use client";

import type {CartesianRootProps} from "../chart/chart-root.tsx";

import {AreaChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {areaTheme} from "../chart/theme.ts";

const MARGIN = {bottom: 0, left: 12, right: 12, top: 8};

export type AreaChartProps<Row = unknown> = CartesianRootProps<Row>;

/** Trends with gradient fills, one or more series, stacked or as a sparkline. */
export const AreaChartRoot = <Row,>(props: AreaChartProps<Row>) => (
  <ChartRoot chart={AreaChart} margin={MARGIN} name="area-chart" theme={areaTheme} {...props} />
);
AreaChartRoot.displayName = "AreaChart";
