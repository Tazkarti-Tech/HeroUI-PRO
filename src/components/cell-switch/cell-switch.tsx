"use client";

import type {SwitchContentProps, SwitchControlProps, SwitchRootProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {Switch} from "@heroui/react";
import {createContext, use} from "react";

import {composeClass, cx} from "../../utils/cx.ts";

export type CellSwitchVariant = "default" | "secondary";

const VariantContext = createContext<CellSwitchVariant>("default");

export interface CellSwitchProps extends Omit<SwitchRootProps, "variant"> {
  /** @default "default" */
  variant?: CellSwitchVariant;
}

export function CellSwitchRoot({className, variant = "default", ...props}: CellSwitchProps) {
  return (
    <VariantContext value={variant}>
      <Switch
        className={composeClass(
          className,
          "cell-switch",
          variant === "secondary" && "cell-switch--secondary",
        )}
        {...props}
      />
    </VariantContext>
  );
}
CellSwitchRoot.displayName = "CellSwitch";

export type CellSwitchTriggerProps = SwitchContentProps;

export function CellSwitchTrigger({className, ...props}: CellSwitchTriggerProps) {
  const variant = use(VariantContext);

  return (
    <Switch.Content
      className={composeClass(
        className,
        "cell-switch__trigger",
        `cell-switch__trigger--${variant}`,
      )}
      {...props}
    />
  );
}
CellSwitchTrigger.displayName = "CellSwitch.Trigger";

export type CellSwitchLabelProps = ComponentPropsWithRef<"span">;

export function CellSwitchLabel({className, ...props}: CellSwitchLabelProps) {
  return (
    <span className={cx("cell-switch__label", className)} data-slot="cell-switch-label" {...props} />
  );
}
CellSwitchLabel.displayName = "CellSwitch.Label";

export type CellSwitchControlProps = SwitchControlProps;

export function CellSwitchControl({children, className, ...props}: CellSwitchControlProps) {
  const variant = use(VariantContext);

  return (
    <Switch.Control
      className={cx(
        "cell-switch__control",
        variant === "secondary" && "cell-switch__control--secondary",
        className,
      )}
      {...props}
    >
      {children ?? <Switch.Thumb />}
    </Switch.Control>
  );
}
CellSwitchControl.displayName = "CellSwitch.Control";
