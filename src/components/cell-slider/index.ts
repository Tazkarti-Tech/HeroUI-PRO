import {
  CellSliderFill,
  CellSliderLabel,
  CellSliderOutput,
  CellSliderRoot,
  CellSliderThumb,
  CellSliderTrack,
} from "./cell-slider.tsx";

export * from "./cell-slider.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CellSlider = Object.assign(CellSliderRoot, {
  Fill: CellSliderFill,
  Label: CellSliderLabel,
  Output: CellSliderOutput,
  Root: CellSliderRoot,
  Thumb: CellSliderThumb,
  Track: CellSliderTrack,
});
