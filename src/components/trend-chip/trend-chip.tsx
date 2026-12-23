"use client";

import type {ChipProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {Chip} from "@heroui/react";
import {Children, createContext, isValidElement, use} from "react";

import {isElementOf} from "../../utils/children.ts";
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

export function TrendChipRoot({
  children,
  className,
  size = "sm",
  trend = "up",
  variant = "soft",
  ...props
}: TrendChipProps) {
  const parts = Children.toArray(children);
  const isPart = (child: ReactNode) =>
    [TrendChipIndicator, TrendChipPrefix, TrendChipSuffix].some((type) => isElementOf(child, type));
  const find = (type: unknown) => parts.filter((part) => isElementOf(part, type));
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

export function TrendChipIndicator({children, className, ...props}: TrendChipIndicatorProps) {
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

export function TrendChipPrefix({className, ...props}: TrendChipAffixProps) {
  return (
    <span
      className={cx("trend-chip__prefix", className)}
      data-slot="trend-chip-prefix"
      {...props}
    />
  );
}
TrendChipPrefix.displayName = "TrendChip.Prefix";

export function TrendChipSuffix({className, ...props}: TrendChipAffixProps) {
  return (
    <span
      className={cx("trend-chip__suffix", className)}
      data-slot="trend-chip-suffix"
      {...props}
    />
  );
}
TrendChipSuffix.displayName = "TrendChip.Suffix";
