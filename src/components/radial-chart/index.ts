import {
  ChartCell,
  ChartLabel,
  ChartRadialBar,
  ChartRingTooltip,
  ChartRingTooltipContent,
  ChartValueAngleAxis,
} from "../chart/parts.tsx";
import {RadialChartRoot} from "./radial-chart.tsx";

export * from "./radial-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const RadialChart = Object.assign(RadialChartRoot, {
  AngleAxis: ChartValueAngleAxis,
  Bar: ChartRadialBar,
  Cell: ChartCell,
  Label: ChartLabel,
  Root: RadialChartRoot,
  Tooltip: ChartRingTooltip,
  TooltipContent: ChartRingTooltipContent,
});
