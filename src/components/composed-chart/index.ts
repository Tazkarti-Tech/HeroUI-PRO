import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartBar,
  ChartGrid,
  ChartLine,
  ChartTintedArea,
  ChartTooltipLayer,
  ChartXAxis,
  ChartYAxis,
} from "../chart/parts.tsx";
import {ComposedChartRoot} from "./composed-chart.tsx";

export * from "./composed-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ComposedChart = Object.assign(ComposedChartRoot, {
  Area: ChartTintedArea,
  Bar: ChartBar,
  Grid: ChartGrid,
  Line: ChartLine,
  Root: ComposedChartRoot,
  Tooltip: ChartTooltipLayer,
  TooltipContent: ChartTooltipContent,
  XAxis: ChartXAxis,
  YAxis: ChartYAxis,
});
