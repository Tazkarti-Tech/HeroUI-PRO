"use client";

import type {CheckboxContentProps, CheckboxGroupProps, CheckboxRootProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {Checkbox, CheckboxGroup} from "@heroui/react";

import {composeClass, cx} from "../../utils/cx.ts";

export interface CheckboxButtonGroupProps extends CheckboxGroupProps {
  /** @default "flex" */
  layout?: "flex" | "grid";
}

export function CheckboxButtonGroupRoot({className, layout = "flex", ...props}: CheckboxButtonGroupProps) {
  return (
    <CheckboxGroup
      className={composeClass(
        className,
        "checkbox-button-group",
        layout === "grid" && "checkbox-button-group--grid",
      )}
      data-slot="checkbox-button-group"
      {...props}
    />
  );
}
CheckboxButtonGroupRoot.displayName = "CheckboxButtonGroup";

export type CheckboxButtonGroupItemProps = CheckboxRootProps;

export function CheckboxButtonGroupItem({className, ...props}: CheckboxButtonGroupItemProps) {
  return (
    <Checkbox
      className={composeClass(className, "checkbox-button-group__item")}
      data-slot="checkbox-button-group-item"
      {...props}
    />
  );
}
CheckboxButtonGroupItem.displayName = "CheckboxButtonGroup.Item";

export type CheckboxButtonGroupIndicatorProps = ComponentPropsWithRef<"span">;

/** The checkbox in the corner. An icon as `children` takes its place and only shows when selected. */
export function CheckboxButtonGroupIndicator({
  children,
  className,
  ...props
}: CheckboxButtonGroupIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("checkbox-button-group__indicator", className)}
      data-custom={children ? "true" : undefined}
      data-slot="checkbox-button-group-indicator"
      {...props}
    >
      {children ?? (
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      )}
    </span>
  );
}
CheckboxButtonGroupIndicator.displayName = "CheckboxButtonGroup.Indicator";

export type CheckboxButtonGroupItemContentProps = CheckboxContentProps;

/** Text of the item. It is the real label, and its click area covers the whole item. */
export function CheckboxButtonGroupItemContent({className, ...props}: CheckboxButtonGroupItemContentProps) {
  return (
    <Checkbox.Content
      className={composeClass(className, "checkbox-button-group__item-content")}
      {...props}
    />
  );
}
CheckboxButtonGroupItemContent.displayName = "CheckboxButtonGroup.ItemContent";

export type CheckboxButtonGroupItemIconProps = ComponentPropsWithRef<"div">;

export function CheckboxButtonGroupItemIcon({className, ...props}: CheckboxButtonGroupItemIconProps) {
  return (
    <div
      className={cx("checkbox-button-group__item-icon", className)}
      data-slot="checkbox-button-group-item-icon"
      {...props}
    />
  );
}
CheckboxButtonGroupItemIcon.displayName = "CheckboxButtonGroup.ItemIcon";
