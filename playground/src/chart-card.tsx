import type {ReactNode} from "react";

import {Widget} from "@tazkarti-tech/ui";

interface ChartCardProps {
  children: ReactNode;
  className?: string;
  /** Name and colour of each series, for charts with more than one. */
  legend?: readonly (readonly [name: string, color: string])[];
  title: string;
}

export const ChartCard = ({
  children,
  className = "max-w-2xl",
  legend,
  title,
}: ChartCardProps) => (
  <Widget className={className}>
    <Widget.Header className="flex-wrap gap-y-1">
      <Widget.Title>{title}</Widget.Title>
      {legend ? (
        <Widget.Legend>
          {legend.map(([name, color]) => (
            <Widget.LegendItem key={name} color={color}>
              {name}
            </Widget.LegendItem>
          ))}
        </Widget.Legend>
      ) : null}
    </Widget.Header>
    <Widget.Content>{children}</Widget.Content>
  </Widget>
);

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const compactNumber = new Intl.NumberFormat("en", {maximumFractionDigits: 1, notation: "compact"});

export const compact = (value: number | string) => compactNumber.format(Number(value));
export const pounds = (value: number | string) => `EGP ${Number(value).toLocaleString("en")}`;
