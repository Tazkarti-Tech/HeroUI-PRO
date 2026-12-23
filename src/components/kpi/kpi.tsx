"use client";

import type {NumberValueProps} from "../number-value/number-value.tsx";
import type {TrendChipProps} from "../trend-chip/trend-chip.tsx";
import type {SparkPoint} from "./sparkline.ts";
import type {ButtonProps, CardProps, SeparatorProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, PointerEvent, ReactNode} from "react";

import {Button, Card, ProgressBar, Separator} from "@heroui/react";
import {createContext, use, useId, useMemo, useState} from "react";

import {cx} from "../../utils/cx.ts";
import {DotsVerticalIcon} from "../../utils/icons.tsx";
import {splitNumberProps, useFormattedNumber} from "../number-value/number-value.tsx";
import {TrendChip} from "../trend-chip/trend-chip.tsx";
import {buildSparkline} from "./sparkline.ts";

export type KPIStatus = "success" | "warning" | "danger";

const KPIContext = createContext<{titleId?: string}>({});

export type KPIProps = CardProps;

function KPIRoot({className, render, ...props}: KPIProps) {
  const titleId = useId();

  return (
    <KPIContext value={{titleId}}>
      <Card
        className={cx("kpi", className)}
        data-slot="kpi"
        // The title and value are a term and its definition, so the card is their list.
        render={render ?? ((domProps) => <dl {...(domProps as ComponentPropsWithRef<"dl">)} />)}
        {...props}
      />
    </KPIContext>
  );
}
KPIRoot.displayName = "KPI";

function KPIHeader({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("kpi__header", className)} data-slot="kpi-header" {...props} />;
}
KPIHeader.displayName = "KPI.Header";

export interface KPIIconProps extends ComponentPropsWithRef<"div"> {
  status?: KPIStatus;
}

function KPIIcon({className, status, ...props}: KPIIconProps) {
  return (
    <div
      className={cx("kpi__icon", className)}
      data-slot="kpi-icon"
      data-status={status}
      {...props}
    />
  );
}
KPIIcon.displayName = "KPI.Icon";

function KPITitle({className, ...props}: ComponentPropsWithRef<"dt">) {
  const {titleId} = use(KPIContext);

  return (
    <dt className={cx("kpi__title", className)} data-slot="kpi-title" id={titleId} {...props} />
  );
}
KPITitle.displayName = "KPI.Title";

function KPIContent({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("kpi__content", className)} data-slot="kpi-content" {...props} />;
}
KPIContent.displayName = "KPI.Content";

export interface KPIValueProps extends Omit<NumberValueProps, "children" | "ref"> {
  children?: (formatted: string) => ReactNode;
  ref?: React.Ref<HTMLElement>;
}

function KPIValue(props: KPIValueProps) {
  const [format, {children, className, ...rest}] = splitNumberProps(props);
  const formatted = useFormattedNumber(format);

  return (
    <dd className={cx("kpi__value", className)} data-slot="kpi-value" {...rest}>
      {children ? children(formatted) : formatted}
    </dd>
  );
}
KPIValue.displayName = "KPI.Value";

function KPITrend({className, ...props}: TrendChipProps) {
  return (
    <TrendChip
      className={cx("kpi__trend", className as string | undefined)}
      data-slot="kpi-trend"
      {...props}
    />
  );
}
KPITrend.displayName = "KPI.Trend";

export interface KPIProgressProps extends ComponentPropsWithRef<"div"> {
  /** 0 to 100. */
  value: number;
  /** @default "success" */
  status?: KPIStatus;
}

function KPIProgress({
  "aria-label": ariaLabel,
  className,
  status = "success",
  value,
  ...props
}: KPIProgressProps) {
  const {titleId} = use(KPIContext);

  return (
    <div className={cx("kpi__progress", className)} data-slot="kpi-progress" {...props}>
      <ProgressBar
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : titleId}
        color={status}
        value={value}
      >
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
    </div>
  );
}
KPIProgress.displayName = "KPI.Progress";

export interface KPIActionsProps extends ButtonProps {}

function KPIActions({children, className, ...props}: KPIActionsProps) {
  return (
    <div className="kpi__actions" data-slot="kpi-actions">
      <Button
        isIconOnly
        aria-label="More actions"
        className={className}
        size="sm"
        variant="ghost"
        {...props}
      >
        {children ?? <DotsVerticalIcon />}
      </Button>
    </div>
  );
}
KPIActions.displayName = "KPI.Actions";

export type KPIDatum = Record<string, number | string | null>;

export interface KPITooltipPoint {
  datum: KPIDatum;
  index: number;
  value: number;
}

export interface KPIChartProps extends Omit<ComponentPropsWithRef<"div">, "color"> {
  /** `null` draws a gap: a missing value is not a zero. */
  data: readonly KPIDatum[];
  /** Key of the plotted value. @default "value" */
  dataKey?: string;
  /** Line colour. @default "currentColor" */
  color?: string;
  /** Bridges `null` gaps instead of breaking the line. @default false */
  connectNulls?: boolean;
  /** Top colour of the area. Defaults to `color` at 20% opacity. */
  fillColor?: string;
  /** Height in pixels. @default 80 */
  height?: number;
  /** @default 2 */
  strokeWidth?: number;
  /** Shows the nearest point on hover. Pass a function to render the tooltip yourself. */
  tooltip?: boolean | ((point: KPITooltipPoint) => ReactNode);
  /** Value the area is filled down to. Defaults to the bottom of the chart. */
  baseValue?: number;
}

function KPIChart({
  baseValue,
  className,
  color = "currentColor",
  connectNulls = false,
  data,
  dataKey = "value",
  fillColor,
  height = 80,
  onPointerLeave,
  onPointerMove,
  strokeWidth = 2,
  style,
  tooltip,
  ...props
}: KPIChartProps) {
  const gradientId = useId();
  const [active, setActive] = useState<SparkPoint | null>(null);
  const spark = useMemo(
    () =>
      buildSparkline(
        data.map((datum) => {
          const raw = datum[dataKey];

          return raw == null || raw === "" ? null : Number(raw);
        }),
        {baseValue, connectNulls},
      ),
    [baseValue, connectNulls, data, dataKey],
  );
  const isNamed = props["aria-label"] != null || props["aria-labelledby"] != null;

  const track = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!tooltip || spark.points.length === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;

    setActive(
      spark.points.reduce((best, point) =>
        Math.abs(point.x - x) < Math.abs(best.x - x) ? point : best,
      ),
    );
  };

  const point = active && data[active.index] ? active : null;

  return (
    <div
      aria-hidden={isNamed ? undefined : true}
      className={cx("kpi__chart", className)}
      data-slot="kpi-chart"
      role={isNamed ? "img" : undefined}
      style={{color, height, ...style}}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setActive(null);
      }}
      onPointerMove={track}
      {...props}
    >
      <svg className="kpi__chart-plot" preserveAspectRatio="none" viewBox="0 0 100 100">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop
              offset="0%"
              stopColor={fillColor ?? "currentColor"}
              stopOpacity={fillColor ? 1 : 0.2}
            />
            <stop offset="100%" stopColor={fillColor ?? "currentColor"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={spark.area} fill={`url(#${gradientId})`} />
        <path
          d={spark.line}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {tooltip && point ? (
        <div
          className="kpi__chart-cursor"
          style={
            {"--kpi-point-x": `${point.x}%`, "--kpi-point-y": `${point.y}%`} as CSSProperties
          }
        >
          <span className="kpi__chart-dot" />
          <span
            className="kpi__chart-tooltip"
            data-side={point.x > 50 ? "start" : "end"}
            data-slot="kpi-chart-tooltip"
          >
            {typeof tooltip === "function"
              ? tooltip({datum: data[point.index]!, index: point.index, value: point.value})
              : point.value.toLocaleString()}
          </span>
        </div>
      ) : null}
    </div>
  );
}
KPIChart.displayName = "KPI.Chart";

function KPISeparator({className, ...props}: SeparatorProps) {
  return (
    <Separator
      className={cx("kpi__separator", className as string | undefined)}
      data-slot="kpi-separator"
      {...props}
    />
  );
}
KPISeparator.displayName = "KPI.Separator";

function KPIFooter({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("kpi__footer", className)} data-slot="kpi-footer" {...props} />;
}
KPIFooter.displayName = "KPI.Footer";

export const KPI = Object.assign(KPIRoot, {
  Actions: KPIActions,
  Chart: KPIChart,
  Content: KPIContent,
  Footer: KPIFooter,
  Header: KPIHeader,
  Icon: KPIIcon,
  Progress: KPIProgress,
  Root: KPIRoot,
  Separator: KPISeparator,
  Title: KPITitle,
  Trend: KPITrend,
  Value: KPIValue,
});
