import {
  ChartTooltipContent,
  ChartTooltipHeader,
  ChartTooltipIndicator,
  ChartTooltipItem,
  ChartTooltipLabel,
  ChartTooltipRoot,
  ChartTooltipValue,
} from "./chart-tooltip.tsx";

export * from "./chart-tooltip.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChartTooltip = Object.assign(ChartTooltipRoot, {
  Content: ChartTooltipContent,
  Header: ChartTooltipHeader,
  Indicator: ChartTooltipIndicator,
  Item: ChartTooltipItem,
  Label: ChartTooltipLabel,
  Root: ChartTooltipRoot,
  Value: ChartTooltipValue,
});
