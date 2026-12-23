import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartCell,
  ChartLabel,
  ChartPie,
  ChartPolarTooltip,
} from "../chart/parts.tsx";
import {PieChartRoot} from "./pie-chart.tsx";

export * from "./pie-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const PieChart = Object.assign(PieChartRoot, {
  Cell: ChartCell,
  Label: ChartLabel,
  Pie: ChartPie,
  Root: PieChartRoot,
  Tooltip: ChartPolarTooltip,
  TooltipContent: ChartTooltipContent,
});
