"use client";

import type {PolarRootProps} from "../chart/chart-root.tsx";

import {RadarChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {radarTheme} from "../chart/theme.ts";

export type RadarChartProps<Row = unknown> = PolarRootProps<Row>;

/** Several measures of the same subject around a centre. */
export const RadarChartRoot = <Row,>(props: RadarChartProps<Row>) => (
  <ChartRoot chart={RadarChart} name="radar-chart" theme={radarTheme} {...props} />
);
RadarChartRoot.displayName = "RadarChart";
