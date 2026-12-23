"use client";

import type {
  SelectIndicatorProps,
  SelectPopoverProps,
  SelectRootProps,
  SelectTriggerProps,
  SelectValueProps,
} from "@heroui/react";

import {Select} from "@heroui/react";

import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronsUpDownIcon} from "../../utils/icons.tsx";

export type InlineSelectProps<
  T extends object = object,
  M extends "single" | "multiple" = "single",
> = SelectRootProps<T, M>;

export function InlineSelectRoot<
  T extends object = object,
  M extends "single" | "multiple" = "single",
>({className, ...props}: InlineSelectProps<T, M>) {
  return (
    <Select<T, M>
      className={composeClass(className, "inline-select")}
      data-slot="inline-select"
      {...(props as SelectRootProps<T, M>)}
    />
  );
}
InlineSelectRoot.displayName = "InlineSelect";

export type InlineSelectTriggerProps = SelectTriggerProps;

export function InlineSelectTrigger({className, ...props}: InlineSelectTriggerProps) {
  return (
    <Select.Trigger
      className={composeClass(className, "inline-select__trigger")}
      data-slot="inline-select-trigger"
      {...props}
    />
  );
}
InlineSelectTrigger.displayName = "InlineSelect.Trigger";

export type InlineSelectValueProps = SelectValueProps;

export function InlineSelectValue({className, ...props}: InlineSelectValueProps) {
  return (
    <Select.Value
      className={composeClass(className, "inline-select__value")}
      data-slot="inline-select-value"
      {...props}
    />
  );
}
InlineSelectValue.displayName = "InlineSelect.Value";

export type InlineSelectIndicatorProps = SelectIndicatorProps;

export function InlineSelectIndicator({
  children,
  className,
  ...props
}: InlineSelectIndicatorProps) {
  return (
    <Select.Indicator className={cx("inline-select__indicator", className)} {...props}>
      {children ?? <ChevronsUpDownIcon />}
    </Select.Indicator>
  );
}
InlineSelectIndicator.displayName = "InlineSelect.Indicator";

export type InlineSelectPopoverProps = SelectPopoverProps;

export function InlineSelectPopover({
  className,
  placement = "bottom end",
  ...props
}: InlineSelectPopoverProps) {
  return (
    <Select.Popover
      className={composeClass(className, "inline-select__popover")}
      data-slot="inline-select-popover"
      placement={placement}
      {...props}
    />
  );
}
InlineSelectPopover.displayName = "InlineSelect.Popover";
