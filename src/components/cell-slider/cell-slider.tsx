"use client";

import type {ComponentPropsWithRef, CSSProperties} from "react";
import type {
  LabelProps,
  SliderOutputProps,
  SliderProps,
  SliderThumbProps,
  SliderTrackProps,
} from "react-aria-components";

import {createContext, use} from "react";
import {
  Label,
  Slider,
  SliderOutput,
  SliderStateContext,
  SliderThumb,
  SliderTrack,
  useLocale,
} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";

export type CellSliderVariant = "default" | "secondary";

const VariantContext = createContext<CellSliderVariant>("default");

export type CellSliderProps<T extends number | number[] = number> = Omit<
  SliderProps<T>,
  "orientation"
> & {
  ref?: React.Ref<HTMLDivElement>;
  /** @default "default" */
  variant?: CellSliderVariant;
};

export function CellSliderRoot<T extends number | number[] = number>({
  className,
  variant = "default",
  ...props
}: CellSliderProps<T>) {
  return (
    <VariantContext value={variant}>
      <Slider<T>
        className={composeClass(className, "cell-slider")}
        data-slot="cell-slider"
        {...props}
        orientation="horizontal"
      />
    </VariantContext>
  );
}
CellSliderRoot.displayName = "CellSlider";

export type CellSliderTrackProps = SliderTrackProps & {ref?: React.Ref<HTMLDivElement>};

export function CellSliderTrack({className, ...props}: CellSliderTrackProps) {
  const variant = use(VariantContext);

  return (
    <SliderTrack
      className={composeClass(className, "cell-slider__track", `cell-slider__track--${variant}`)}
      data-slot="cell-slider-track"
      {...props}
    />
  );
}
CellSliderTrack.displayName = "CellSlider.Track";

export type CellSliderFillProps = ComponentPropsWithRef<"div">;

export function CellSliderFill({className, style, ...props}: CellSliderFillProps) {
  const state = use(SliderStateContext);
  const {direction} = useLocale();
  const last = state ? state.values.length - 1 : 0;
  // One thumb fills from the start, several fill the range between them.
  const start = state && last > 0 ? state.getThumbPercent(0) : 0;
  const end = state?.getThumbPercent(last) ?? 0;

  return (
    <div
      className={cx("cell-slider__fill", className)}
      data-slot="cell-slider-fill"
      style={{
        // React Aria places the thumbs by locale direction, so the fill does too.
        [direction === "rtl" ? "right" : "left"]: `${start * 100}%`,
        width: `${(end - start) * 100}%`,
        ...style,
      }}
      {...props}
    />
  );
}
CellSliderFill.displayName = "CellSlider.Fill";

export type CellSliderThumbProps = SliderThumbProps & {ref?: React.Ref<HTMLDivElement>};

export function CellSliderThumb({className, index = 0, style, ...props}: CellSliderThumbProps) {
  const state = use(SliderStateContext);
  const {direction} = useLocale();
  const percent = state?.getThumbPercent(index) ?? 0;
  // Keeps the pill inside the cell at both ends: 0.5 at the start, -0.5 at the end.
  const inset = (0.5 - percent) * (direction === "rtl" ? -1 : 1);

  return (
    <SliderThumb
      className={composeClass(className, "cell-slider__thumb")}
      data-slot="cell-slider-thumb"
      index={index}
      style={(values) => ({
        "--cell-slider-inset": inset,
        ...(typeof style === "function" ? style(values) : style),
      }) as CSSProperties}
      {...props}
    />
  );
}
CellSliderThumb.displayName = "CellSlider.Thumb";

export type CellSliderLabelProps = Omit<LabelProps, "elementType"> & {
  ref?: React.Ref<HTMLLabelElement>;
};

export function CellSliderLabel({className, ...props}: CellSliderLabelProps) {
  return (
    <Label
      className={cx("cell-slider__label", className)}
      data-slot="cell-slider-label"
      elementType="span"
      {...props}
    />
  );
}
CellSliderLabel.displayName = "CellSlider.Label";

export type CellSliderOutputProps = SliderOutputProps & {ref?: React.Ref<HTMLOutputElement>};

export function CellSliderOutput({children, className, ...props}: CellSliderOutputProps) {
  return (
    <SliderOutput
      className={composeClass(className, "cell-slider__output")}
      data-slot="cell-slider-output"
      {...props}
    >
      {children ??
        (({state}) => state.values.map((_, index) => state.getThumbValueLabel(index)).join(" – "))}
    </SliderOutput>
  );
}
CellSliderOutput.displayName = "CellSlider.Output";
