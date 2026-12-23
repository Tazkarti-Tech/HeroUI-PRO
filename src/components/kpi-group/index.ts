import {KPIGroupRoot, KPIGroupSeparator} from "./kpi-group.tsx";

export * from "./kpi-group.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const KPIGroup = Object.assign(KPIGroupRoot, {
  Root: KPIGroupRoot,
  Separator: KPIGroupSeparator,
});
