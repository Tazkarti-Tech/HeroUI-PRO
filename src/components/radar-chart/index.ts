import {ChartTooltipContent} from "../chart-tooltip/chart-tooltip.tsx";
import {
  ChartAngleAxis,
  ChartPolarGrid,
  ChartPolarTooltip,
  ChartRadar,
  ChartRadiusAxis,
} from "../chart/parts.tsx";
import {RadarChartRoot} from "./radar-chart.tsx";

export * from "./radar-chart.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const RadarChart = Object.assign(RadarChartRoot, {
  AngleAxis: ChartAngleAxis,
  Grid: ChartPolarGrid,
  Radar: ChartRadar,
  RadiusAxis: ChartRadiusAxis,
  Root: RadarChartRoot,
  Tooltip: ChartPolarTooltip,
  TooltipContent: ChartTooltipContent,
});
