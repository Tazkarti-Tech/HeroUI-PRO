"use client";

import type {ComponentPropsWithRef} from "react";

import {cx} from "../../utils/cx.ts";

export interface KPIGroupProps extends ComponentPropsWithRef<"div"> {
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

function KPIGroupRoot({className, orientation = "horizontal", ...props}: KPIGroupProps) {
  return (
    <div
      className={cx("kpi-group", `kpi-group--${orientation}`, className)}
      data-orientation={orientation}
      data-slot="kpi-group"
      role="group"
      {...props}
    />
  );
}
KPIGroupRoot.displayName = "KPIGroup";

function KPIGroupSeparator({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cx("kpi-group__separator", className)}
      data-slot="kpi-group-separator"
      {...props}
    />
  );
}
KPIGroupSeparator.displayName = "KPIGroup.Separator";

export const KPIGroup = Object.assign(KPIGroupRoot, {
  Root: KPIGroupRoot,
  Separator: KPIGroupSeparator,
});
