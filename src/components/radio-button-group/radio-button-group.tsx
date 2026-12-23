"use client";

import type {RadioContentProps, RadioGroupProps, RadioRootProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {Radio, RadioGroup} from "@heroui/react";

import {composeClass, cx} from "../../utils/cx.ts";

export interface RadioButtonGroupProps extends RadioGroupProps {
  /** @default "flex" */
  layout?: "flex" | "grid";
}

export function RadioButtonGroupRoot({className, layout = "flex", ...props}: RadioButtonGroupProps) {
  return (
    <RadioGroup
      className={composeClass(
        className,
        "radio-button-group",
        layout === "grid" && "radio-button-group--grid",
      )}
      data-slot="radio-button-group"
      {...props}
    />
  );
}
RadioButtonGroupRoot.displayName = "RadioButtonGroup";

export type RadioButtonGroupItemProps = RadioRootProps;

export function RadioButtonGroupItem({className, ...props}: RadioButtonGroupItemProps) {
  return (
    <Radio
      className={composeClass(className, "radio-button-group__item")}
      data-slot="radio-button-group-item"
      {...props}
    />
  );
}
RadioButtonGroupItem.displayName = "RadioButtonGroup.Item";

export type RadioButtonGroupIndicatorProps = ComponentPropsWithRef<"span">;

/** The radio dot in the corner. An icon as `children` takes its place and only shows when selected. */
export function RadioButtonGroupIndicator({
  children,
  className,
  ...props
}: RadioButtonGroupIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("radio-button-group__indicator", className)}
      data-custom={children ? "true" : undefined}
      data-slot="radio-button-group-indicator"
      {...props}
    >
      {children ?? (
        <Radio.Control>
          <Radio.Indicator />
        </Radio.Control>
      )}
    </span>
  );
}
RadioButtonGroupIndicator.displayName = "RadioButtonGroup.Indicator";

export type RadioButtonGroupItemContentProps = RadioContentProps;

/** Text of the item. It is the real label, and its click area covers the whole item. */
export function RadioButtonGroupItemContent({className, ...props}: RadioButtonGroupItemContentProps) {
  return (
    <Radio.Content
      className={composeClass(className, "radio-button-group__item-content")}
      {...props}
    />
  );
}
RadioButtonGroupItemContent.displayName = "RadioButtonGroup.ItemContent";

export type RadioButtonGroupItemIconProps = ComponentPropsWithRef<"div">;

export function RadioButtonGroupItemIcon({className, ...props}: RadioButtonGroupItemIconProps) {
  return (
    <div
      className={cx("radio-button-group__item-icon", className)}
      data-slot="radio-button-group-item-icon"
      {...props}
    />
  );
}
RadioButtonGroupItemIcon.displayName = "RadioButtonGroup.ItemIcon";
