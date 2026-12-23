"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";

import {createContext, use, useId, useLayoutEffect, useMemo, useState} from "react";
import {FieldErrorContext, LabelContext, TextContext} from "react-aria-components";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";
import {ChevronDownIcon} from "../../utils/icons.tsx";

interface FieldValue {
  describedBy: string | undefined;
  id: string | undefined;
  isFullWidth: boolean;
  isInvalid: boolean;
}

const FieldContext = createContext<FieldValue>({
  describedBy: undefined,
  id: undefined,
  isFullWidth: false,
  isInvalid: false,
});

const NO_ERRORS: string[] = [];
const VALID = {
  badInput: false,
  customError: false,
  patternMismatch: false,
  rangeOverflow: false,
  rangeUnderflow: false,
  stepMismatch: false,
  tooLong: false,
  tooShort: false,
  typeMismatch: false,
  valid: true,
  valueMissing: false,
} satisfies ValidityState;

/** Joins the ids that are on the page right now, so `aria-describedby` never points at nothing. */
function usePresentIds(...ids: string[]) {
  const [present, setPresent] = useState("");

  useLayoutEffect(() => {
    setPresent(ids.filter((id) => document.getElementById(id)).join(" "));
  });

  return present || undefined;
}

export interface NativeSelectProps extends ComponentPropsWithRef<"div"> {
  /** @default "primary" */
  variant?: "primary" | "secondary";
  /** @default false */
  fullWidth?: boolean;
  /**
   * Shows the `FieldError` in place of the `Description`.
   * @default false
   */
  isInvalid?: boolean;
  /** Messages for a `FieldError` without children. */
  validationErrors?: string[];
  /** Passed on to the render function of `FieldError`. */
  validationDetails?: ValidityState;
}

export function NativeSelectRoot({
  children,
  className,
  fullWidth = false,
  isInvalid = false,
  validationDetails,
  validationErrors = NO_ERRORS,
  variant = "primary",
  ...props
}: NativeSelectProps) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const describedBy = usePresentIds(descriptionId, errorId);
  const text = useMemo(
    () => ({slots: {description: {id: descriptionId}, errorMessage: {id: errorId}}}),
    [descriptionId, errorId],
  );
  const error = useMemo(
    () => ({
      isInvalid,
      validationDetails: validationDetails ?? {
        ...VALID,
        customError: isInvalid,
        valid: !isInvalid,
      },
      validationErrors,
    }),
    [isInvalid, validationDetails, validationErrors],
  );
  const field = useMemo(
    () => ({describedBy, id, isFullWidth: fullWidth, isInvalid}),
    [describedBy, fullWidth, id, isInvalid],
  );

  return (
    <FieldContext value={field}>
      <LabelContext value={{htmlFor: id}}>
        <TextContext value={text}>
          <FieldErrorContext value={error}>
            <div
              className={cx(
                "native-select",
                `native-select--${variant}`,
                fullWidth && "native-select--full-width",
                className,
              )}
              data-invalid={isInvalid ? "true" : undefined}
              data-slot="native-select"
              {...props}
            >
              {children}
            </div>
          </FieldErrorContext>
        </TextContext>
      </LabelContext>
    </FieldContext>
  );
}
NativeSelectRoot.displayName = "NativeSelect";

export interface NativeSelectTriggerProps extends ComponentPropsWithRef<"select"> {
  /** For the `div` around the select. `className` goes to the select itself. */
  wrapperClassName?: string;
}

export function NativeSelectTrigger({
  children,
  className,
  wrapperClassName,
  ...props
}: NativeSelectTriggerProps) {
  const {describedBy, id, isFullWidth, isInvalid} = use(FieldContext);
  const options: ReactNode[] = [];
  const indicators: ReactNode[] = [];

  // Written together, but a select may only contain options.
  for (const child of flattenChildren(children)) {
    (isElementOf(child, NativeSelectIndicator) ? indicators : options).push(child);
  }

  return (
    <div
      className={cx(
        "native-select__trigger",
        isFullWidth && "native-select__trigger--full-width",
        wrapperClassName,
      )}
      data-slot="native-select-trigger"
    >
      <select
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
        className={cx("native-select__select", className)}
        data-slot="native-select-select"
        id={id}
        {...props}
      >
        {options}
      </select>
      {indicators}
    </div>
  );
}
NativeSelectTrigger.displayName = "NativeSelect.Trigger";

export type NativeSelectIndicatorProps = ComponentPropsWithRef<"span">;

export function NativeSelectIndicator({children, className, ...props}: NativeSelectIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("native-select__indicator", className)}
      data-slot="native-select-indicator"
      {...props}
    >
      {children ?? <ChevronDownIcon />}
    </span>
  );
}
NativeSelectIndicator.displayName = "NativeSelect.Indicator";

export type NativeSelectOptionProps = ComponentPropsWithRef<"option">;

export function NativeSelectOption(props: NativeSelectOptionProps) {
  return <option data-slot="native-select-option" {...props} />;
}
NativeSelectOption.displayName = "NativeSelect.Option";

export type NativeSelectOptGroupProps = ComponentPropsWithRef<"optgroup">;

export function NativeSelectOptGroup(props: NativeSelectOptGroupProps) {
  return <optgroup data-slot="native-select-opt-group" {...props} />;
}
NativeSelectOptGroup.displayName = "NativeSelect.OptGroup";
