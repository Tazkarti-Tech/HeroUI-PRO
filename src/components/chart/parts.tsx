"use client";

import type {ReactNode} from "react";
import type {ChartTooltipContentProps} from "../chart-tooltip/chart-tooltip.tsx";
import type {
  AreaProps,
  BarProps,
  CartesianGridProps,
  LineProps,
  PieProps,
  PolarAngleAxisProps,
  PolarGridProps,
  PolarRadiusAxisProps,
  RadarProps,
  RadialBarProps,
  TextProps,
  TooltipProps,
  XAxisProps,
  YAxisProps,
} from "recharts";

import {isValidElement} from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  Label,
  Line,
  Pie,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadialBar,
  Text,
  Tooltip,
  useCartesianChartLayout,
  XAxis,
  YAxis,
} from "recharts";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {ChartTooltipContent} from "../chart-tooltip/index.ts";
import {FADE} from "./theme.ts";

// The Recharts components with defaults that fit HeroUI. All of their props still work.

export {Cell as ChartCell, Label as ChartLabel};

// Recharts leaves the type of the rows open in the same way.
type Any = any;

/** The dot under the pointer, with a ring that sets it apart from the line. */
const ACTIVE_DOT = {r: 4, stroke: "var(--surface)", strokeWidth: 2};

export function ChartArea<Row = Any, Value = Any>({fill, ...props}: AreaProps<Row, Value>) {
  const {stroke} = props;

  return (
    <Area
      activeDot={ACTIVE_DOT}
      fill={fill ?? (stroke ? {color: stroke, definition: FADE} : undefined)}
      {...props}
    />
  );
}
ChartArea.displayName = "Area";

/** The series of a composed chart share their defaults with bars, so an area is a plain tint. */
export function ChartTintedArea<Row = Any, Value = Any>(props: AreaProps<Row, Value>) {
  const isPlain = !props.fill && !props.stroke;

  return <ChartArea fillOpacity={isPlain ? 0.15 : undefined} {...props} />;
}
ChartTintedArea.displayName = "Area";

export const ChartLine = <Row = Any, Value = Any>(props: LineProps<Row, Value>) => (
  <Line activeDot={ACTIVE_DOT} {...props} />
);
ChartLine.displayName = "Line";

export function ChartBar<Row = Any, Value = Any>({
  barSize,
  maxBarSize,
  radius,
  stackId,
  ...props
}: BarProps<Row, Value>) {
  const isVertical = useCartesianChartLayout() === "vertical";
  // Rounds the end of the value. Only the last bar of a stack has one, which its owner knows.
  const end: [number, number, number, number] = isVertical ? [0, 4, 4, 0] : [4, 4, 0, 0];

  return (
    <Bar
      barSize={barSize}
      // An explicit size is not limited by the default of the chart.
      maxBarSize={maxBarSize ?? (barSize === undefined ? undefined : Infinity)}
      radius={radius ?? (stackId === undefined ? end : 0)}
      stackId={stackId}
      strokeWidth={props.stroke ? undefined : 0}
      {...props}
    />
  );
}
ChartBar.displayName = "Bar";

const PLAIN_AXIS = {axisLine: false, tickLine: false, tickMargin: 8} as const;

export function ChartXAxis<Row = Any, Value = Any>(props: XAxisProps<Row, Value>) {
  const isVertical = useCartesianChartLayout() === "vertical";

  return <XAxis {...PLAIN_AXIS} type={isVertical ? "number" : "category"} {...props} />;
}
ChartXAxis.displayName = "XAxis";

export function ChartYAxis<Row = Any, Value = Any>(props: YAxisProps<Row, Value>) {
  const isVertical = useCartesianChartLayout() === "vertical";

  return (
    <YAxis {...PLAIN_AXIS} type={isVertical ? "category" : "number"} width="auto" {...props} />
  );
}
ChartYAxis.displayName = "YAxis";

/** Draws the lines that belong to the values, and leaves out those of the categories. */
export function ChartGrid(props: CartesianGridProps) {
  const isVertical = useCartesianChartLayout() === "vertical";

  return <CartesianGrid horizontal={!isVertical} vertical={isVertical} {...props} />;
}
ChartGrid.displayName = "CartesianGrid";

export const ChartTooltipLayer = (props: TooltipProps) => (
  <Tooltip content={<ChartTooltipContent />} {...props} />
);
ChartTooltipLayer.displayName = "Tooltip";

/** Polar charts mark the hovered part itself, so they have no cursor. */
export const ChartPolarTooltip = (props: TooltipProps) => (
  <ChartTooltipLayer cursor={false} {...props} />
);
ChartPolarTooltip.displayName = "Tooltip";

/** A ring is a row of the data, so it is named after its row instead of the series. */
export function ChartRingTooltipContent({payload = [], ...props}: ChartTooltipContentProps) {
  const name = (payload[0]?.payload as {name?: string} | undefined)?.name;

  if (!name) return <ChartTooltipContent payload={payload} {...props} />;
  if (payload.length > 1) return <ChartTooltipContent payload={payload} {...props} label={name} />;

  return <ChartTooltipContent hideHeader payload={[{...payload[0], name}]} {...props} />;
}
ChartRingTooltipContent.displayName = "RadialChart.TooltipContent";

export const ChartRingTooltip = (props: TooltipProps) => (
  <ChartPolarTooltip content={<ChartRingTooltipContent />} {...props} />
);
ChartRingTooltip.displayName = "Tooltip";

/** Recharts looks for cells by name, which it cannot read from the elements of a server component. */
const withCells = (children: ReactNode) =>
  flattenChildren(children).map((child) =>
    isElementOf<object>(child, Cell) ? <Cell {...child.props} key={child.key} /> : child,
  );

type PieLabel = PieProps["label"];

/** Recharts writes a label in the colour of its slice, which is hard to read for some of them. */
function toReadableLabel(label: PieLabel): PieLabel {
  const fill = "var(--muted)";

  if (typeof label === "function") {
    return (props) => {
      const content = label(props);

      return isValidElement(content) ? (
        content
      ) : (
        <Text
          {...(props as TextProps)}
          alignmentBaseline="middle"
          className="recharts-pie-label-text"
          fill={fill}
        >
          {content as TextProps["children"]}
        </Text>
      );
    };
  }
  if (label === true) return {fill};
  if (!label || isValidElement(label) || "position" in label) return label;

  return {fill, ...label} as PieLabel;
}

export const ChartPie = <Row = Any, Value = Any>({
  children,
  label,
  ...props
}: PieProps<Row, Value>) => (
  <Pie label={toReadableLabel(label)} paddingAngle={2} {...props}>
    {withCells(children)}
  </Pie>
);
ChartPie.displayName = "Pie";

export const ChartRadialBar = <Row = Any, Value = Any>({
  children,
  ...props
}: RadialBarProps<Row, Value>) => (
  <RadialBar background cornerRadius={999} {...props}>
    {withCells(children)}
  </RadialBar>
);
ChartRadialBar.displayName = "RadialBar";

export const ChartRadar = <Row = Any, Value = Any>({fill, ...props}: RadarProps<Row, Value>) => (
  <Radar activeDot={ACTIVE_DOT} fill={fill ?? props.stroke} {...props} />
);
ChartRadar.displayName = "Radar";

export const ChartPolarGrid = (props: PolarGridProps) => <PolarGrid {...props} />;
ChartPolarGrid.displayName = "PolarGrid";

export const ChartAngleAxis = <Row = Any, Value = Any>(props: PolarAngleAxisProps<Row, Value>) => (
  <PolarAngleAxis axisLine={false} tickLine={false} {...props} />
);
ChartAngleAxis.displayName = "PolarAngleAxis";

/** The scale of a radial chart, which has values instead of categories and needs no labels. */
export const ChartValueAngleAxis = <Row = Any, Value = Any>(
  props: PolarAngleAxisProps<Row, Value>,
) => <ChartAngleAxis tick={false} type="number" {...props} />;
ChartValueAngleAxis.displayName = "PolarAngleAxis";

export const ChartRadiusAxis = <Row = Any, Value = Any>(
  props: PolarRadiusAxisProps<Row, Value>,
) => <PolarRadiusAxis axisLine={false} tickLine={false} {...props} />;
ChartRadiusAxis.displayName = "PolarRadiusAxis";
