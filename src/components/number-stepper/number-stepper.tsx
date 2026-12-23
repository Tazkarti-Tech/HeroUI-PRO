"use client";

import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {ButtonProps, GroupProps, NumberFieldProps} from "react-aria-components";

import {createContext, use} from "react";
import {Button, Group, Input, NumberField, NumberFieldStateContext} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {MinusIcon, PlusIcon} from "../../utils/icons.tsx";
import {RollingNumber} from "./rolling-number.tsx";

export type NumberStepperSize = "sm" | "md" | "lg";

interface StepperValue {
  formatOptions: Intl.NumberFormatOptions | undefined;
  size: NumberStepperSize;
}

const StepperContext = createContext<StepperValue>({formatOptions: undefined, size: "md"});

export interface NumberStepperProps extends NumberFieldProps {
  ref?: Ref<HTMLDivElement>;
  /** @default "md" */
  size?: NumberStepperSize;
}

export function NumberStepperRoot({
  className,
  formatOptions,
  size = "md",
  ...props
}: NumberStepperProps) {
  return (
    <StepperContext value={{formatOptions, size}}>
      <NumberField
        className={composeClass(className, "number-stepper")}
        data-slot="number-stepper"
        formatOptions={formatOptions}
        {...props}
      />
    </StepperContext>
  );
}
NumberStepperRoot.displayName = "NumberStepper";

export interface NumberStepperGroupProps extends GroupProps {
  ref?: Ref<HTMLDivElement>;
}

export function NumberStepperGroup({children, className, ...props}: NumberStepperGroupProps) {
  const {size} = use(StepperContext);

  return (
    <Group
      className={composeClass(
        className,
        "number-stepper__group",
        `number-stepper__group--${size}`,
      )}
      data-slot="number-stepper-group"
      {...props}
    >
      {(values) => (
        <>
          {typeof children === "function" ? children(values) : children}
          {/* Takes the keyboard focus and is what screen readers announce. */}
          <Input className="number-stepper__input" data-slot="number-stepper-input" />
        </>
      )}
    </Group>
  );
}
NumberStepperGroup.displayName = "NumberStepper.Group";

export interface NumberStepperValueProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
  /** Shown in place of the value of the stepper. */
  value?: number;
  format?: Intl.NumberFormatOptions;
  children?:
    | ReactNode
    | ((values: {formatOptions?: Intl.NumberFormatOptions; value: number}) => ReactNode);
}

export function NumberStepperValue({
  children,
  className,
  format,
  value,
  ...props
}: NumberStepperValueProps) {
  const {formatOptions, size} = use(StepperContext);
  const state = use(NumberFieldStateContext);
  const options = format ?? formatOptions;
  // NaN while the field is empty.
  const current = value ?? (state?.numberValue || 0);

  return (
    <span
      className={cx("number-stepper__value", `number-stepper__value--${size}`, className)}
      data-slot="number-stepper-value"
      {...props}
    >
      {typeof children === "function"
        ? children({formatOptions: options, value: current})
        : (children ?? <RollingNumber format={options} value={current} />)}
    </span>
  );
}
NumberStepperValue.displayName = "NumberStepper.Value";

export interface NumberStepperButtonProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
}

export function NumberStepperDecrementButton({
  children,
  className,
  ...props
}: NumberStepperButtonProps) {
  const {size} = use(StepperContext);

  return (
    <Button
      className={composeClass(
        className,
        "number-stepper__decrement-button",
        `number-stepper__decrement-button--${size}`,
      )}
      data-slot="number-stepper-decrement-button"
      slot="decrement"
      {...props}
    >
      {children ?? <MinusIcon />}
    </Button>
  );
}
NumberStepperDecrementButton.displayName = "NumberStepper.DecrementButton";

export function NumberStepperIncrementButton({
  children,
  className,
  ...props
}: NumberStepperButtonProps) {
  const {size} = use(StepperContext);

  return (
    <Button
      className={composeClass(
        className,
        "number-stepper__increment-button",
        `number-stepper__increment-button--${size}`,
      )}
      data-slot="number-stepper-increment-button"
      slot="increment"
      {...props}
    >
      {children ?? <PlusIcon />}
    </Button>
  );
}
NumberStepperIncrementButton.displayName = "NumberStepper.IncrementButton";
