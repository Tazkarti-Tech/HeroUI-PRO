"use client";

import type {CartesianRootProps} from "../chart/chart-root.tsx";

import {ComposedChart} from "recharts";

import {ChartRoot} from "../chart/chart-root.tsx";
import {lineTheme} from "../chart/theme.ts";

const MARGIN = {bottom: 0, left: 0, right: 8, top: 8};

export type ComposedChartProps<Row = unknown> = CartesianRootProps<Row>;

/** Bars, lines and areas in one plot. */
export const ComposedChartRoot = <Row,>({barSize, ...props}: ComposedChartProps<Row>) => (
  <ChartRoot
    barSize={barSize}
    chart={ComposedChart}
    margin={MARGIN}
    // Few categories would otherwise give very wide bars.
    maxBarSize={barSize === undefined ? 24 : undefined}
    name="composed-chart"
    theme={lineTheme}
    {...props}
  />
);
ComposedChartRoot.displayName = "ComposedChart";
