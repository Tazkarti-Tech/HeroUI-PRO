"use client";

import type {ComponentPropsWithRef, ComponentType} from "react";
import type {BarChart, RadialBarChart, RechartsTheme} from "recharts";

import {RechartsThemeProvider, ResponsiveContainer} from "recharts";

import {cx} from "../../utils/cx.ts";

/** Options that go to Recharts. Everything else is an attribute of the root element. */
const CARTESIAN = [
  "accessibilityLayer",
  "barCategoryGap",
  "barGap",
  "barSize",
  "baseValue",
  "data",
  "layout",
  "margin",
  "maxBarSize",
  "reverseStackOrder",
  "stackOffset",
  "syncId",
  "syncMethod",
] as const;

const POLAR = [
  "accessibilityLayer",
  "barCategoryGap",
  "barGap",
  "barSize",
  "cx",
  "cy",
  "data",
  "endAngle",
  "innerRadius",
  "margin",
  "maxBarSize",
  "outerRadius",
  "startAngle",
  "syncId",
  "syncMethod",
] as const;

// The names go to the drawing, as that is what receives the focus.
const NAMES = ["aria-describedby", "aria-label", "aria-labelledby"] as const;
const OPTIONS: ReadonlySet<string> = new Set([...CARTESIAN, ...POLAR, ...NAMES]);

interface ChartSize {
  /** In pixels. @default 300 */
  height?: number;
  /** In pixels or as a percentage. @default "100%" */
  width?: number | `${number}%`;
}

type Root = Omit<ComponentPropsWithRef<"div">, "height" | "width">;

type CartesianOption = (typeof CARTESIAN)[number];
type PolarOption = (typeof POLAR)[number];

// All cartesian charts of Recharts share their props, and so do the polar ones.
export interface CartesianRootProps<Row>
  extends Root, ChartSize, Pick<Parameters<typeof BarChart<Row>>[0], CartesianOption> {}

export interface PolarRootProps<Row>
  extends Root, ChartSize, Pick<Parameters<typeof RadialBarChart<Row>>[0], PolarOption> {}

interface ChartRootProps
  extends Root, ChartSize, Partial<Record<CartesianOption | PolarOption, unknown>> {
  /** Each chart of Recharts has its own generic props. */
  chart: ComponentType<any>;
  name: string;
  theme: RechartsTheme;
}

export function ChartRoot({
  chart: Chart,
  children,
  className,
  height = 300,
  name,
  style,
  theme,
  width = "100%",
  ...props
}: ChartRootProps) {
  const entries = Object.entries(props);
  const options = Object.fromEntries(entries.filter(([key]) => OPTIONS.has(key)));
  const attributes = Object.fromEntries(entries.filter(([key]) => !OPTIONS.has(key)));

  return (
    <div
      className={cx("chart-base", name, className)}
      data-slot={name}
      style={{height, width, ...style}}
      {...attributes}
    >
      <RechartsThemeProvider value={theme}>
        {/* A width in pixels does not have to be measured first. */}
        <ResponsiveContainer height={height} width={typeof width === "number" ? width : "100%"}>
          <Chart {...options}>{children}</Chart>
        </ResponsiveContainer>
      </RechartsThemeProvider>
    </div>
  );
}
