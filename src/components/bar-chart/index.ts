import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartBar,
  ChartGrid,
  ChartTooltipLayer,
  ChartXAxis,
  ChartYAxis,
} from "../chart/parts.tsx";
import {BarChartRoot} from "./bar-chart.tsx";

export * from "./bar-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const BarChart = Object.assign(BarChartRoot, {
  Bar: ChartBar,
  Grid: ChartGrid,
  Root: BarChartRoot,
  Tooltip: ChartTooltipLayer,
  TooltipContent: ChartTooltipContent,
  XAxis: ChartXAxis,
  YAxis: ChartYAxis,
});
