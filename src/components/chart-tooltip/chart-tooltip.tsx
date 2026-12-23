"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";

import {createContext, use} from "react";

import {cx} from "../../utils/cx.ts";

export type ChartTooltipIndicatorShape = "dot" | "line";

const IndicatorContext = createContext<ChartTooltipIndicatorShape>("dot");

export interface ChartTooltipProps extends ComponentPropsWithRef<"div"> {
  /** Renders nothing when `false`. @default true */
  active?: boolean;
  /** Shape of the colour marks. @default "dot" */
  indicator?: ChartTooltipIndicatorShape;
}

export function ChartTooltipRoot({
  active = true,
  className,
  indicator = "dot",
  ...props
}: ChartTooltipProps) {
  if (!active) return null;

  return (
    <IndicatorContext value={indicator}>
      <div className={cx("chart-tooltip", className)} data-slot="chart-tooltip" {...props} />
    </IndicatorContext>
  );
}
ChartTooltipRoot.displayName = "ChartTooltip";

export function ChartTooltipHeader({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("chart-tooltip__header", className)}
      data-slot="chart-tooltip-header"
      {...props}
    />
  );
}
ChartTooltipHeader.displayName = "ChartTooltip.Header";

export function ChartTooltipItem({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div className={cx("chart-tooltip__item", className)} data-slot="chart-tooltip-item" {...props} />
  );
}
ChartTooltipItem.displayName = "ChartTooltip.Item";

export interface ChartTooltipIndicatorProps extends ComponentPropsWithRef<"span"> {
  /** CSS colour of the series. */
  color?: string;
}

export function ChartTooltipIndicator({
  className,
  color,
  style,
  ...props
}: ChartTooltipIndicatorProps) {
  const shape = use(IndicatorContext);

  return (
    <span
      aria-hidden="true"
      className={cx("chart-tooltip__indicator", `chart-tooltip__indicator--${shape}`, className)}
      data-slot="chart-tooltip-indicator"
      style={{backgroundColor: color, ...style}}
      {...props}
    />
  );
}
ChartTooltipIndicator.displayName = "ChartTooltip.Indicator";

export function ChartTooltipLabel({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("chart-tooltip__label", className)}
      data-slot="chart-tooltip-label"
      {...props}
    />
  );
}
ChartTooltipLabel.displayName = "ChartTooltip.Label";

export function ChartTooltipValue({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("chart-tooltip__value", className)}
      data-slot="chart-tooltip-value"
      {...props}
    />
  );
}
ChartTooltipValue.displayName = "ChartTooltip.Value";

/** What Recharts passes for each series of the hovered point. */
export interface ChartTooltipEntry {
  color?: string;
  dataKey?: unknown;
  fill?: unknown;
  hide?: boolean;
  name?: number | string;
  payload?: unknown;
  stroke?: string;
  type?: string;
  unit?: ReactNode;
  value?: number | string | readonly (number | string)[];
}

/** A gradient or pattern cannot colour an HTML element, so the next plain colour is used. */
const colorOf = ({color, fill, stroke}: ChartTooltipEntry) =>
  [color, stroke, fill].find(
    (value): value is string =>
      typeof value === "string" && value !== "none" && !value.startsWith("url("),
  );

export interface ChartTooltipContentProps {
  /** Set by Recharts. */
  active?: boolean;
  className?: string;
  /** Leaves out the row with the label of the point. @default false */
  hideHeader?: boolean;
  /** @default "dot" */
  indicator?: ChartTooltipIndicatorShape;
  /** Set by Recharts: the label of the hovered point. */
  label?: number | string;
  labelFormatter?: (label: number | string) => ReactNode;
  /** Set by Recharts: the series of the hovered point. */
  payload?: readonly ChartTooltipEntry[];
  valueFormatter?: (value: number | string) => ReactNode;
}

const localize = (value: number | string) =>
  typeof value === "number" ? value.toLocaleString() : value;

/** Fills a tooltip from Recharts: `<Tooltip content={<ChartTooltip.Content />} />`. */
export function ChartTooltipContent({
  active,
  className,
  hideHeader = false,
  indicator,
  label,
  labelFormatter,
  payload = [],
  valueFormatter = localize,
}: ChartTooltipContentProps) {
  const entries = payload.filter(
    ({hide, type, value}) => !hide && type !== "none" && value !== undefined && value !== null,
  );

  if (!active || entries.length === 0) return null;
  const hasHeader = !hideHeader && label !== undefined && label !== "";

  return (
    <ChartTooltipRoot aria-live="polite" className={className} indicator={indicator} role="status">
      {hasHeader ? (
        <ChartTooltipHeader>{labelFormatter ? labelFormatter(label) : label}</ChartTooltipHeader>
      ) : null}
      {entries.map((entry, index) => {
        const values = [entry.value!].flat() as (number | string)[];

        return (
          <ChartTooltipItem key={`${index}-${entry.name}`}>
            <ChartTooltipIndicator color={colorOf(entry)} />
            <ChartTooltipLabel>
              {entry.name ?? (typeof entry.dataKey === "string" ? entry.dataKey : null)}
            </ChartTooltipLabel>
            <ChartTooltipValue>
              {values.map((value, position) => (
                <span key={position}>
                  {position > 0 ? " – " : null}
                  {valueFormatter(value)}
                </span>
              ))}
              {entry.unit}
            </ChartTooltipValue>
          </ChartTooltipItem>
        );
      })}
    </ChartTooltipRoot>
  );
}
ChartTooltipContent.displayName = "ChartTooltip.Content";
