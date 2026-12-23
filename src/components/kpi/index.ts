import {
  KPIActions,
  KPIChart,
  KPIContent,
  KPIFooter,
  KPIHeader,
  KPIIcon,
  KPIProgress,
  KPIRoot,
  KPISeparator,
  KPITitle,
  KPITrend,
  KPIValue,
} from "./kpi.tsx";

export * from "./kpi.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const KPI = Object.assign(KPIRoot, {
  Actions: KPIActions,
  Chart: KPIChart,
  Content: KPIContent,
  Footer: KPIFooter,
  Header: KPIHeader,
  Icon: KPIIcon,
  Progress: KPIProgress,
  Root: KPIRoot,
  Separator: KPISeparator,
  Title: KPITitle,
  Trend: KPITrend,
  Value: KPIValue,
});
