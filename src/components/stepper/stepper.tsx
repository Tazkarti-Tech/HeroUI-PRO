"use client";

import type {ComponentPropsWithRef, CSSProperties, ReactNode} from "react";

import {createContext, use, useMemo} from "react";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";
import {CheckIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

export type StepperOrientation = "horizontal" | "vertical";
export type StepperSize = "sm" | "md" | "lg";
export type StepperStatus = "inactive" | "active" | "complete";

interface StepperContextValue {
  currentStep: number;
  /** Is missing when the steps are for display only. */
  onSelect: ((step: number) => void) | undefined;
  orientation: StepperOrientation;
  size: StepperSize;
}

const StepperContext = createContext<StepperContextValue>({
  currentStep: 0,
  onSelect: undefined,
  orientation: "horizontal",
  size: "md",
});

const PositionContext = createContext({index: 0, isLast: true});

export interface StepperStepState {
  /** Zero-based position of the step. */
  index: number;
  isLast: boolean;
  status: StepperStatus;
}

const StepContext = createContext<StepperStepState | null>(null);

/** Reads the state of the closest `Stepper.Step`. */
export function useStepperStep(): StepperStepState {
  const step = use(StepContext);

  if (!step) throw new Error("useStepperStep must be used inside Stepper.Step");

  return step;
}

export interface StepperProps extends ComponentPropsWithRef<"ol"> {
  /** Index of the active step. A value past the last step completes all of them. */
  currentStep?: number;
  /** @default 0 */
  defaultStep?: number;
  /** Is called with the index of a clicked step. The steps are buttons only when it is set. */
  onStepChange?: (step: number) => void;
  /** @default "horizontal" */
  orientation?: StepperOrientation;
  /** @default "md" */
  size?: StepperSize;
}

export function StepperRoot({
  children,
  className,
  currentStep,
  defaultStep = 0,
  onStepChange,
  orientation = "horizontal",
  size = "md",
  ...props
}: StepperProps) {
  const [current, setCurrent] = useControllable(currentStep, defaultStep, onStepChange);
  const isInteractive = onStepChange !== undefined;
  const steps = flattenChildren(children);
  const context = useMemo(
    () => ({
      currentStep: current,
      onSelect: isInteractive ? setCurrent : undefined,
      orientation,
      size,
    }),
    [current, isInteractive, orientation, setCurrent, size],
  );

  return (
    <StepperContext value={context}>
      <ol
        className={cx("stepper", `stepper--${size}`, `stepper--${orientation}`, className)}
        data-slot="stepper"
        {...props}
      >
        {steps.map((step, index) => (
          <PositionContext
            key={(step as {key?: string | null}).key ?? index}
            value={{index, isLast: index === steps.length - 1}}
          >
            {step}
          </PositionContext>
        ))}
      </ol>
    </StepperContext>
  );
}
StepperRoot.displayName = "Stepper";

export function StepperStep({children, className, ...props}: ComponentPropsWithRef<"li">) {
  const {currentStep, onSelect, orientation} = use(StepperContext);
  const {index, isLast} = use(PositionContext);
  const status: StepperStatus =
    index < currentStep ? "complete" : index === currentStep ? "active" : "inactive";
  const step = useMemo(() => ({index, isLast, status}), [index, isLast, status]);
  const parts = flattenChildren(children);
  // The line is not part of what is clicked.
  const isLine = (part: ReactNode) => isElementOf(part, StepperSeparator);
  const button = {
    "aria-current": status === "active" ? ("step" as const) : undefined,
    children: parts.filter((part) => !isLine(part)),
    className: cx("stepper__step-button", `stepper__step-button--${orientation}`),
    "data-slot": "stepper-step-button",
  };

  return (
    <StepContext value={step}>
      <li
        className={cx("stepper__step", `stepper__step--${orientation}`, className)}
        data-slot="stepper-step"
        data-status={status}
        {...props}
      >
        {onSelect ? (
          <button data-clickable="true" type="button" onClick={() => onSelect(index)} {...button} />
        ) : (
          <div {...button} />
        )}
        {parts.filter(isLine)}
      </li>
    </StepContext>
  );
}
StepperStep.displayName = "Stepper.Step";

export interface StepperIndicatorProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
  /** Replaces the number and the checkmark. A function receives the state of the step. */
  children?: ReactNode | ((step: StepperStepState) => ReactNode);
}

export function StepperIndicator({children, className, ...props}: StepperIndicatorProps) {
  const {size} = use(StepperContext);
  const step = useStepperStep();
  const content = typeof children === "function" ? children(step) : children;

  return (
    <span
      className={cx("stepper__indicator", `stepper__indicator--${size}`, className)}
      data-slot="stepper-indicator"
      data-status={step.status}
      {...props}
    >
      {content ?? (step.status === "complete" ? <Checkmark /> : step.index + 1)}
    </span>
  );
}
StepperIndicator.displayName = "Stepper.Indicator";

const Checkmark = () => (
  <CheckIcon
    aria-hidden={undefined}
    aria-label="Completed"
    className="stepper__checkmark"
    role="img"
    strokeWidth="2"
  />
);

export function StepperIcon({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cx("stepper__icon", className)}
      data-slot="stepper-icon"
      {...props}
    />
  );
}
StepperIcon.displayName = "Stepper.Icon";

export function StepperContent({className, ...props}: ComponentPropsWithRef<"span">) {
  const {orientation} = use(StepperContext);

  return (
    <span
      className={cx("stepper__content", `stepper__content--${orientation}`, className)}
      data-slot="stepper-content"
      {...props}
    />
  );
}
StepperContent.displayName = "Stepper.Content";

export function StepperTitle({className, ...props}: ComponentPropsWithRef<"span">) {
  const {size} = use(StepperContext);

  return (
    <span
      className={cx("stepper__title", `stepper__title--${size}`, className)}
      data-slot="stepper-title"
      {...props}
    />
  );
}
StepperTitle.displayName = "Stepper.Title";

export function StepperDescription({className, ...props}: ComponentPropsWithRef<"span">) {
  const {size} = use(StepperContext);

  return (
    <span
      className={cx("stepper__description", `stepper__description--${size}`, className)}
      data-slot="stepper-description"
      {...props}
    />
  );
}
StepperDescription.displayName = "Stepper.Description";

export interface StepperSeparatorProps extends ComponentPropsWithRef<"div"> {
  /** Also draws the line after the last step. @default false */
  force?: boolean;
  /** Filled part, from 0 to 1. Follows `currentStep` by default. */
  progress?: number;
}

export function StepperSeparator({
  className,
  force = false,
  progress,
  style,
  ...props
}: StepperSeparatorProps) {
  const {orientation} = use(StepperContext);
  const {isLast, status} = useStepperStep();

  if (isLast && !force) return null;
  const filled = Math.min(1, Math.max(0, progress ?? (status === "complete" ? 1 : 0)));

  return (
    <div
      aria-hidden="true"
      className={cx("stepper__separator", `stepper__separator--${orientation}`, className)}
      data-slot="stepper-separator"
      style={{"--stepper-separator-progress": filled, ...style} as CSSProperties}
      {...props}
    >
      <div
        className={cx("stepper__separator-track", `stepper__separator-track--${orientation}`)}
        data-complete={filled === 1 || undefined}
      >
        <div className={cx("stepper__separator-fill", `stepper__separator-fill--${orientation}`)} />
      </div>
    </div>
  );
}
StepperSeparator.displayName = "Stepper.Separator";
