"use client";

import type {ChipProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {Chip} from "@heroui/react";
import {Children, createContext, isValidElement, use} from "react";

import {cx} from "../../utils/cx.ts";
import {ArrowDownIcon, ArrowUpIcon} from "../../utils/icons.tsx";

export type Trend = "up" | "down" | "neutral";

const TrendContext = createContext<Trend>("up");

const COLORS = {down: "danger", neutral: "default", up: "success"} as const;

export interface TrendChipProps extends Omit<ChipProps, "children" | "color" | "size"> {
  /** Direction of the change. Sets the arrow and the colour. @default "up" */
  trend?: Trend;
  /** @default "sm" */
  size?: "sm" | "md" | "lg";
  children?: ReactNode;
}

function TrendChipRoot({
  children,
  className,
  size = "sm",
  trend = "up",
  variant = "soft",
  ...props
}: TrendChipProps) {
  const parts = Children.toArray(children);
  const isPart = (child: ReactNode) =>
    isValidElement(child) &&
    (child.type === TrendChipIndicator ||
      child.type === TrendChipPrefix ||
      child.type === TrendChipSuffix);
  const find = (type: unknown) => parts.filter((part) => isValidElement(part) && part.type === type);
  const indicator = find(TrendChipIndicator);

  return (
    <TrendContext value={trend}>
      <Chip
        className={cx("trend-chip", `trend-chip--${size}`, className as string | undefined)}
        color={COLORS[trend]}
        data-slot="trend-chip"
        data-trend={trend}
        size={size}
        variant={variant}
        {...props}
      >
        {indicator.length > 0 ? indicator : trend === "neutral" ? null : <TrendChipIndicator />}
        {find(TrendChipPrefix)}
        <span className="trend-chip__value" data-slot="trend-chip-value">
          {parts.filter((part) => !isPart(part))}
        </span>
        {find(TrendChipSuffix)}
      </Chip>
    </TrendContext>
  );
}
TrendChipRoot.displayName = "TrendChip";

export type TrendChipIndicatorProps = ComponentPropsWithRef<"svg">;

function TrendChipIndicator({children, className, ...props}: TrendChipIndicatorProps) {
  const trend = use(TrendContext);
  const shared = {
    "aria-hidden": true,
    className: cx("trend-chip__indicator", className),
    "data-slot": "trend-chip-indicator",
    ...props,
  };

  if (isValidElement<ComponentPropsWithRef<"svg">>(children)) {
    return (
      <span className={shared.className} data-slot="trend-chip-indicator">
        {children}
      </span>
    );
  }

  return trend === "down" ? <ArrowDownIcon {...shared} /> : <ArrowUpIcon {...shared} />;
}
TrendChipIndicator.displayName = "TrendChip.Indicator";

export type TrendChipAffixProps = ComponentPropsWithRef<"span">;

function TrendChipPrefix({className, ...props}: TrendChipAffixProps) {
  return (
    <span
      className={cx("trend-chip__prefix", className)}
      data-slot="trend-chip-prefix"
      {...props}
    />
  );
}
TrendChipPrefix.displayName = "TrendChip.Prefix";

function TrendChipSuffix({className, ...props}: TrendChipAffixProps) {
  return (
    <span
      className={cx("trend-chip__suffix", className)}
      data-slot="trend-chip-suffix"
      {...props}
    />
  );
}
TrendChipSuffix.displayName = "TrendChip.Suffix";

export const TrendChip = Object.assign(TrendChipRoot, {
  Indicator: TrendChipIndicator,
  Prefix: TrendChipPrefix,
  Root: TrendChipRoot,
  Suffix: TrendChipSuffix,
});
