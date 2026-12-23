"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";

import {useMemo} from "react";
import {useLocale} from "react-aria-components";

import {cx} from "../../utils/cx.ts";

export interface NumberFormatProps {
  value: number;
  /** @default "decimal" */
  style?: "decimal" | "currency" | "percent" | "unit";
  /** ISO code such as `"USD"`. Required when `style` is `"currency"`. */
  currency?: string;
  /** Unit such as `"degree"`. Required when `style` is `"unit"`. */
  unit?: string;
  /** @default "standard" */
  notation?: "standard" | "compact" | "scientific" | "engineering";
  signDisplay?: "auto" | "always" | "exceptZero" | "never";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Overrides the locale of the nearest `I18nProvider`. */
  locale?: string;
  /** Passed to `Intl.NumberFormat`. Wins over the individual props. */
  formatOptions?: Intl.NumberFormatOptions;
}

export function useFormattedNumber({
  currency,
  formatOptions,
  locale,
  maximumFractionDigits,
  minimumFractionDigits,
  notation,
  signDisplay,
  style,
  unit,
  value,
}: NumberFormatProps): string {
  const context = useLocale();
  const resolvedLocale = locale ?? context.locale;
  const optionsKey = JSON.stringify(formatOptions ?? null);

  return useMemo(
    () =>
      new Intl.NumberFormat(resolvedLocale, {
        currency,
        maximumFractionDigits,
        minimumFractionDigits,
        notation,
        signDisplay,
        style,
        unit,
        ...(JSON.parse(optionsKey) as Intl.NumberFormatOptions | null),
      }).format(value),
    [
      currency,
      maximumFractionDigits,
      minimumFractionDigits,
      notation,
      optionsKey,
      resolvedLocale,
      signDisplay,
      style,
      unit,
      value,
    ],
  );
}

export interface NumberValueProps
  extends NumberFormatProps, Omit<ComponentPropsWithRef<"span">, "children" | "style"> {
  children?: ReactNode | ((formatted: string) => ReactNode);
}

/** Splits number formatting props from the DOM props that are left. */
export function splitNumberProps<T extends NumberFormatProps>(props: T) {
  const {
    currency,
    formatOptions,
    locale,
    maximumFractionDigits,
    minimumFractionDigits,
    notation,
    signDisplay,
    style,
    unit,
    value,
    ...rest
  } = props;

  return [
    {
      currency,
      formatOptions,
      locale,
      maximumFractionDigits,
      minimumFractionDigits,
      notation,
      signDisplay,
      style,
      unit,
      value,
    } satisfies NumberFormatProps,
    rest,
  ] as const;
}

function NumberValueRoot(props: NumberValueProps) {
  const [format, {children, className, ...rest}] = splitNumberProps(props);
  const formatted = useFormattedNumber(format);

  if (typeof children === "function") {
    return (
      <span className={cx("number-value", className)} data-slot="number-value" {...rest}>
        {children(formatted)}
      </span>
    );
  }

  return (
    <span className={cx("number-value", className)} data-slot="number-value" {...rest}>
      <span className="number-value__value" data-slot="number-value-value">
        {formatted}
      </span>
      {children}
    </span>
  );
}
NumberValueRoot.displayName = "NumberValue";

export type NumberValueAffixProps = ComponentPropsWithRef<"span">;

const NumberValuePrefix = ({className, ...props}: NumberValueAffixProps) => (
  <span
    className={cx("number-value__prefix", className)}
    data-slot="number-value-prefix"
    {...props}
  />
);

NumberValuePrefix.displayName = "NumberValue.Prefix";

const NumberValueSuffix = ({className, ...props}: NumberValueAffixProps) => (
  <span
    className={cx("number-value__suffix", className)}
    data-slot="number-value-suffix"
    {...props}
  />
);

NumberValueSuffix.displayName = "NumberValue.Suffix";

export const NumberValue = Object.assign(NumberValueRoot, {
  Prefix: NumberValuePrefix,
  Root: NumberValueRoot,
  Suffix: NumberValueSuffix,
});
