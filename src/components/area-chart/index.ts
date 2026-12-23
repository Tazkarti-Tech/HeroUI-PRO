import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartArea,
  ChartGrid,
  ChartTooltipLayer,
  ChartXAxis,
  ChartYAxis,
} from "../chart/parts.tsx";
import {AreaChartRoot} from "./area-chart.tsx";

export * from "./area-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const AreaChart = Object.assign(AreaChartRoot, {
  Area: ChartArea,
  Grid: ChartGrid,
  Root: AreaChartRoot,
  Tooltip: ChartTooltipLayer,
  TooltipContent: ChartTooltipContent,
  XAxis: ChartXAxis,
  YAxis: ChartYAxis,
});
