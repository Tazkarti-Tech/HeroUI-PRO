"use client";

import type {
  ColorPickerPopoverProps,
  ColorPickerRootProps,
  ColorPickerTriggerProps,
  ColorSwatchProps,
} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {ColorPicker, ColorSwatch} from "@heroui/react";
import {createContext, use} from "react";
import {ColorPickerStateContext} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";

export type CellColorPickerVariant = "default" | "secondary";

const VariantContext = createContext<CellColorPickerVariant>("default");

export interface CellColorPickerProps extends ColorPickerRootProps {
  /** @default "default" */
  variant?: CellColorPickerVariant;
}

export function CellColorPickerRoot({
  className,
  variant = "default",
  ...props
}: CellColorPickerProps) {
  return (
    <VariantContext value={variant}>
      <ColorPicker className={cx("cell-color-picker", className)} {...props} />
    </VariantContext>
  );
}
CellColorPickerRoot.displayName = "CellColorPicker";

export type CellColorPickerTriggerProps = ColorPickerTriggerProps;

export function CellColorPickerTrigger({className, ...props}: CellColorPickerTriggerProps) {
  const variant = use(VariantContext);

  return (
    <ColorPicker.Trigger
      className={composeClass(
        className,
        "cell-color-picker__trigger",
        `cell-color-picker__trigger--${variant}`,
      )}
      data-slot="cell-color-picker-trigger"
      {...props}
    />
  );
}
CellColorPickerTrigger.displayName = "CellColorPicker.Trigger";

export type CellColorPickerLabelProps = ComponentPropsWithRef<"span">;

export function CellColorPickerLabel({className, ...props}: CellColorPickerLabelProps) {
  return (
    <span
      className={cx("cell-color-picker__label", className)}
      data-slot="cell-color-picker-label"
      {...props}
    />
  );
}
CellColorPickerLabel.displayName = "CellColorPicker.Label";

export type CellColorPickerValueDisplayProps = ComponentPropsWithRef<"span">;

export function CellColorPickerValueDisplay({
  children,
  className,
  ...props
}: CellColorPickerValueDisplayProps) {
  const color = use(ColorPickerStateContext)?.color;
  const isTranslucent = color !== undefined && color.getChannelValue("alpha") < 1;

  return (
    <span
      className={cx("cell-color-picker__value-display", className)}
      data-slot="cell-color-picker-value-display"
      dir="ltr"
      {...props}
    >
      {children ?? color?.toString(isTranslucent ? "hexa" : "hex").toUpperCase()}
    </span>
  );
}
CellColorPickerValueDisplay.displayName = "CellColorPicker.ValueDisplay";

export type CellColorPickerSwatchProps = ColorSwatchProps;

export function CellColorPickerSwatch({
  className,
  size = "sm",
  ...props
}: CellColorPickerSwatchProps) {
  return (
    <ColorSwatch
      className={composeClass(className, "cell-color-picker__swatch")}
      data-slot="cell-color-picker-swatch"
      size={size}
      {...props}
    />
  );
}
CellColorPickerSwatch.displayName = "CellColorPicker.Swatch";

export type CellColorPickerPopoverProps = ColorPickerPopoverProps;

export function CellColorPickerPopover({
  className,
  placement = "bottom end",
  ...props
}: CellColorPickerPopoverProps) {
  return (
    <ColorPicker.Popover
      className={composeClass(className, "cell-color-picker__popover")}
      data-slot="cell-color-picker-popover"
      placement={placement}
      {...props}
    />
  );
}
CellColorPickerPopover.displayName = "CellColorPicker.Popover";
