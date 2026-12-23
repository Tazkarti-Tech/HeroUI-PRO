"use client";

import type {CSSProperties, ReactNode} from "react";

import {useMemo} from "react";
import {useLocale} from "react-aria-components";

const TEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface RollingNumberProps {
  format?: Intl.NumberFormatOptions;
  value: number;
}

/** A number whose digits roll to their next value. */
export function RollingNumber({format, value}: RollingNumberProps) {
  const {locale} = useLocale();
  const {digits, formatter} = useMemo(() => {
    const formatter = new Intl.NumberFormat(locale, format);
    const {numberingSystem} = formatter.resolvedOptions();
    const plain = new Intl.NumberFormat(locale, {numberingSystem, useGrouping: false});

    return {digits: TEN.map((digit) => plain.format(digit)), formatter};
  }, [format, locale]);
  const parts = formatter.formatToParts(value);
  const before: ReactNode[] = [];
  const number: ReactNode[] = [];
  const after: ReactNode[] = [];
  // Counted from the decimal point, so that a digit keeps its key when 99 becomes 100.
  let place = parts.reduce(
    (total, part) => (part.type === "integer" ? total + [...part.value].length : total),
    0,
  );

  parts.forEach((part, index) => {
    if (part.type === "integer" || part.type === "fraction") {
      for (const character of part.value) {
        place -= 1;
        number.push(<Digit key={place} digits={digits} value={digits.indexOf(character)} />);
      }
    } else if (part.type === "group" || part.type === "decimal") {
      number.push(<span key={`${part.type}${place}`}>{part.value}</span>);
    } else {
      (number.length > 0 ? after : before).push(
        // "US$" keeps its order in right-to-left text.
        <bdi key={`${part.type}${index}`}>{part.value}</bdi>,
      );
    }
  });

  return (
    <span aria-hidden="true" className="number-stepper__number">
      {before}
      {/* Digits run from left to right in every language. */}
      <span className="number-stepper__digits" dir="ltr">
        {number}
      </span>
      {after}
    </span>
  );
}

function Digit({digits, value}: {digits: string[]; value: number}) {
  return (
    <span className="number-stepper__digit" style={{"--digit": value} as CSSProperties}>
      <span className="number-stepper__digit-strip">
        {digits.map((digit, index) => (
          <span key={digit} data-current={index === value ? "true" : undefined}>
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}
