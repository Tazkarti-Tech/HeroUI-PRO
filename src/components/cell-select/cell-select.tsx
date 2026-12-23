"use client";

import type {
  SelectIndicatorProps,
  SelectPopoverProps,
  SelectRootProps,
  SelectTriggerProps,
  SelectValueProps,
} from "@heroui/react";
import type {Ref} from "react";
import type {LabelProps} from "react-aria-components";

import {Select} from "@heroui/react";
import {createContext, use} from "react";
import {Label} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronsUpDownIcon} from "../../utils/icons.tsx";

export type CellSelectVariant = "default" | "secondary";

const VariantContext = createContext<CellSelectVariant>("default");

export type CellSelectProps<
  T extends object = object,
  M extends "single" | "multiple" = "single",
> = Omit<SelectRootProps<T, M>, "variant"> & {
  /** @default "default" */
  variant?: CellSelectVariant;
};

export function CellSelectRoot<
  T extends object = object,
  M extends "single" | "multiple" = "single",
>({className, variant = "default", ...props}: CellSelectProps<T, M>) {
  return (
    <VariantContext value={variant}>
      <Select<T, M>
        className={composeClass(className, "cell-select")}
        data-slot="cell-select"
        {...(props as SelectRootProps<T, M>)}
      />
    </VariantContext>
  );
}
CellSelectRoot.displayName = "CellSelect";

export type CellSelectTriggerProps = SelectTriggerProps;

export function CellSelectTrigger({className, ...props}: CellSelectTriggerProps) {
  const variant = use(VariantContext);

  return (
    <Select.Trigger
      className={composeClass(
        className,
        "cell-select__trigger",
        `cell-select__trigger--${variant}`,
      )}
      data-slot="cell-select-trigger"
      {...props}
    />
  );
}
CellSelectTrigger.displayName = "CellSelect.Trigger";

export type CellSelectLabelProps = Omit<LabelProps, "elementType"> & {ref?: Ref<HTMLLabelElement>};

export function CellSelectLabel({className, ...props}: CellSelectLabelProps) {
  return (
    // Names the select. A `span`, because a button cannot contain a real label.
    <Label
      className={cx("cell-select__label", className)}
      data-slot="cell-select-label"
      elementType="span"
      {...props}
    />
  );
}
CellSelectLabel.displayName = "CellSelect.Label";

export type CellSelectValueProps = SelectValueProps;

export function CellSelectValue({className, ...props}: CellSelectValueProps) {
  return (
    <Select.Value
      className={composeClass(className, "cell-select__value")}
      data-slot="cell-select-value"
      {...props}
    />
  );
}
CellSelectValue.displayName = "CellSelect.Value";

export type CellSelectIndicatorProps = SelectIndicatorProps;

export function CellSelectIndicator({children, className, ...props}: CellSelectIndicatorProps) {
  return (
    <Select.Indicator className={cx("cell-select__indicator", className)} {...props}>
      {children ?? <ChevronsUpDownIcon />}
    </Select.Indicator>
  );
}
CellSelectIndicator.displayName = "CellSelect.Indicator";

export type CellSelectPopoverProps = SelectPopoverProps;

export function CellSelectPopover({
  className,
  placement = "bottom end",
  ...props
}: CellSelectPopoverProps) {
  return (
    <Select.Popover
      className={composeClass(className, "cell-select__popover")}
      data-slot="cell-select-popover"
      placement={placement}
      {...props}
    />
  );
}
CellSelectPopover.displayName = "CellSelect.Popover";
