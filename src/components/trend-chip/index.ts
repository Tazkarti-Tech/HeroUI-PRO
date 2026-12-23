import {
  TrendChipIndicator,
  TrendChipPrefix,
  TrendChipRoot,
  TrendChipSuffix,
} from "./trend-chip.tsx";

export * from "./trend-chip.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const TrendChip = Object.assign(TrendChipRoot, {
  Indicator: TrendChipIndicator,
  Prefix: TrendChipPrefix,
  Root: TrendChipRoot,
  Suffix: TrendChipSuffix,
});
