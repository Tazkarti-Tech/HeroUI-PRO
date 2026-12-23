"use client";

import type {CSSProperties, ReactNode, Ref} from "react";
import type {RadioGroupProps, RadioProps} from "react-aria-components";

import {createContext, use} from "react";
import {Radio, RadioGroup} from "react-aria-components";

import {composeClass} from "../../utils/cx.ts";
import {StarIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

export type RatingSize = "sm" | "md" | "lg";

interface RatingValue {
  icon: ReactNode;
  isReadOnly: boolean;
  size: RatingSize;
  value: number;
}

const RatingContext = createContext<RatingValue>({
  icon: null,
  isReadOnly: false,
  size: "md",
  value: 0,
});

export interface RatingProps extends Omit<
  RadioGroupProps,
  "defaultValue" | "onChange" | "orientation" | "value"
> {
  ref?: Ref<HTMLDivElement>;
  /** @default "md" */
  size?: RatingSize;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Icon of every item. A star when left out. */
  icon?: ReactNode;
}

export function RatingRoot({
  children,
  className,
  defaultValue = 0,
  icon,
  isReadOnly = false,
  onValueChange,
  size = "md",
  value: valueProp,
  ...props
}: RatingProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);

  return (
    <RatingContext value={{icon: icon ?? <StarIcon />, isReadOnly, size, value}}>
      <RadioGroup
        className={composeClass(className, "rating", `rating--${size}`)}
        data-slot="rating"
        isReadOnly={isReadOnly}
        {...props}
        orientation="horizontal"
        // 3.7 belongs to the fourth item, which is the one that is partly filled.
        value={value > 0 ? String(Math.ceil(value)) : null}
        onChange={(next) => setValue(Number(next))}
      >
        {children ?? [1, 2, 3, 4, 5].map((item) => <RatingItem key={item} value={item} />)}
      </RadioGroup>
    </RatingContext>
  );
}
RatingRoot.displayName = "Rating";

export interface RatingItemRenderProps {
  /** At or below the current rating. */
  isActive: boolean;
  /** Partly filled, which only happens in a read-only rating. */
  isPartial: boolean;
  /** How much of a partial item is filled, from 0 to 100. */
  partialPercent: number;
}

export interface RatingItemProps extends Omit<RadioProps, "children" | "value"> {
  ref?: Ref<HTMLLabelElement>;
  value: number;
  children?: ReactNode | ((values: RatingItemRenderProps) => ReactNode);
}

export function RatingItem({children, className, value, ...props}: RatingItemProps) {
  const rating = use(RatingContext);
  const isActive = value <= rating.value;
  const isPartial = rating.isReadOnly && !isActive && value - 1 < rating.value;
  const partialPercent = isPartial ? Math.round((rating.value - value + 1) * 100) : 0;
  const icon = (typeof children === "function" ? null : children) ?? rating.icon;

  return (
    <Radio
      aria-label={String(isPartial ? rating.value : value)}
      className={composeClass(className, "rating__item", `rating__item--${rating.size}`)}
      data-active={isActive ? "true" : undefined}
      data-readonly={rating.isReadOnly ? "true" : undefined}
      data-slot="rating-item"
      {...props}
      value={String(value)}
    >
      {typeof children === "function" ? (
        children({isActive, isPartial, partialPercent})
      ) : (
        <span className="rating__icon" data-slot="rating-icon">
          {icon}
          {isPartial && (
            <span
              className="rating__icon-partial"
              data-slot="rating-icon-partial"
              style={{"--rating-partial": `${partialPercent}%`} as CSSProperties}
            >
              {icon}
            </span>
          )}
        </span>
      )}
    </Radio>
  );
}
RatingItem.displayName = "Rating.Item";
