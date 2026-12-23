import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartGrid,
  ChartLine,
  ChartTooltipLayer,
  ChartXAxis,
  ChartYAxis,
} from "../chart/parts.tsx";
import {LineChartRoot} from "./line-chart.tsx";

export * from "./line-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const LineChart = Object.assign(LineChartRoot, {
  Grid: ChartGrid,
  Line: ChartLine,
  Root: LineChartRoot,
  Tooltip: ChartTooltipLayer,
  TooltipContent: ChartTooltipContent,
  XAxis: ChartXAxis,
  YAxis: ChartYAxis,
});
