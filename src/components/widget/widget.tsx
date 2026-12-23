"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {dom} from "@heroui/react";

import {cx} from "../../utils/cx.ts";

export interface WidgetProps
  extends ComponentPropsWithRef<"div">, Pick<DOMRenderProps<"div", undefined>, "render"> {}

function WidgetRoot({className, ...props}: WidgetProps) {
  return <dom.div className={cx("widget", className)} data-slot="widget" {...props} />;
}
WidgetRoot.displayName = "Widget";

function WidgetHeader({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("widget__header", className)} data-slot="widget-header" {...props} />;
}
WidgetHeader.displayName = "Widget.Header";

function WidgetTitle({className, ...props}: ComponentPropsWithRef<"span">) {
  return <span className={cx("widget__title", className)} data-slot="widget-title" {...props} />;
}
WidgetTitle.displayName = "Widget.Title";

function WidgetDescription({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("widget__description", className)}
      data-slot="widget-description"
      {...props}
    />
  );
}
WidgetDescription.displayName = "Widget.Description";

function WidgetContent({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("widget__content", className)} data-slot="widget-content" {...props} />;
}
WidgetContent.displayName = "Widget.Content";

function WidgetFooter({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("widget__footer", className)} data-slot="widget-footer" {...props} />;
}
WidgetFooter.displayName = "Widget.Footer";

function WidgetLegend({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("widget__legend", className)} data-slot="widget-legend" {...props} />;
}
WidgetLegend.displayName = "Widget.Legend";

export interface WidgetLegendItemProps extends Omit<ComponentPropsWithRef<"div">, "color"> {
  /** CSS colour of the dot, such as `"var(--accent)"`. */
  color: string;
}

function WidgetLegendItem({children, className, color, ...props}: WidgetLegendItemProps) {
  return (
    <div
      className={cx("widget__legend-item", className)}
      data-slot="widget-legend-item"
      {...props}
    >
      <span
        aria-hidden="true"
        className="widget__legend-item-dot"
        style={{backgroundColor: color}}
      />
      <span className="widget__legend-item-label">{children}</span>
    </div>
  );
}
WidgetLegendItem.displayName = "Widget.LegendItem";

export const Widget = Object.assign(WidgetRoot, {
  Content: WidgetContent,
  Description: WidgetDescription,
  Footer: WidgetFooter,
  Header: WidgetHeader,
  Legend: WidgetLegend,
  LegendItem: WidgetLegendItem,
  Root: WidgetRoot,
  Title: WidgetTitle,
});
