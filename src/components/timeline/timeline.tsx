"use client";

import type {ComponentPropsWithRef} from "react";

import {createContext, use, useMemo} from "react";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";

export type TimelineStatus = "default" | "current" | "success" | "warning" | "danger" | "muted";
export type TimelineSide = "start" | "end";
export type TimelineAlign = "start" | "center";

interface TimelineContextValue {
  align: TimelineAlign;
  axis: "start" | "center";
  placement: "start" | "end" | "alternate";
  size: "sm" | "md" | "lg";
}

const TimelineContext = createContext<TimelineContextValue>({
  align: "start",
  axis: "start",
  placement: "end",
  size: "md",
});

const PositionContext = createContext({index: 0, isLast: true});

export interface TimelineItemContextValue {
  align: TimelineAlign;
  /** Zero-based position in the timeline. */
  index: number;
  isLast: boolean;
  side: TimelineSide;
  status: TimelineStatus;
}

const TimelineItemContext = createContext<TimelineItemContextValue | null>(null);

/** Reads the state of the closest `Timeline.Item`. */
export function useTimelineItem(): TimelineItemContextValue {
  const context = use(TimelineItemContext);

  if (!context) throw new Error("useTimelineItem must be used inside Timeline.Item");

  return context;
}

export interface TimelineProps extends ComponentPropsWithRef<"ol"> {
  /** Position of the rail. @default "start" */
  axis?: "start" | "center";
  /** Side of the content on a centred timeline. @default "end" */
  placement?: "start" | "end" | "alternate";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Space between events. @default "comfortable" */
  density?: "compact" | "comfortable";
  /** @default "start" */
  itemAlign?: TimelineAlign;
}

function TimelineRoot({
  axis = "start",
  children,
  className,
  density = "comfortable",
  itemAlign = "start",
  placement = "end",
  size = "md",
  ...props
}: TimelineProps) {
  const items = flattenChildren(children);
  const context = useMemo(
    () => ({align: itemAlign, axis, placement, size}),
    [axis, itemAlign, placement, size],
  );

  return (
    <TimelineContext value={context}>
      <ol
        className={cx(
          "timeline",
          `timeline--${size}`,
          `timeline--axis-${axis}`,
          `timeline--${density}`,
          className,
        )}
        data-slot="timeline"
        {...props}
      >
        {items.map((item, index) => (
          <PositionContext
            key={(item as {key?: string | null})?.key ?? index}
            value={{index, isLast: index === items.length - 1}}
          >
            {item}
          </PositionContext>
        ))}
      </ol>
    </TimelineContext>
  );
}
TimelineRoot.displayName = "Timeline";

export interface TimelineItemProps extends ComponentPropsWithRef<"li"> {
  /** Tone of the marker. @default "default" */
  status?: TimelineStatus;
  align?: TimelineAlign;
  /** Content side on a centred timeline. */
  side?: TimelineSide;
}

function TimelineItem({
  align: alignProp,
  children,
  className,
  side: sideProp,
  status = "default",
  ...props
}: TimelineItemProps) {
  const timeline = use(TimelineContext);
  const {index, isLast} = use(PositionContext);
  const align = alignProp ?? timeline.align;
  const side =
    sideProp ??
    (timeline.placement === "alternate" ? (index % 2 === 0 ? "end" : "start") : timeline.placement);
  const parts = flattenChildren(children);
  const hasRail = parts.some((part) => isElementOf(part, TimelineRail));
  const context = useMemo(
    () => ({align, index, isLast, side, status}),
    [align, index, isLast, side, status],
  );

  return (
    <TimelineItemContext value={context}>
      <li
        aria-current={status === "current" ? "true" : undefined}
        className={cx("timeline__item", `timeline__item--align-${align}`, className)}
        data-side={side}
        data-slot="timeline-item"
        data-status={status}
        {...props}
      >
        {hasRail ? null : <TimelineRail />}
        {children}
      </li>
    </TimelineItemContext>
  );
}
TimelineItem.displayName = "Timeline.Item";

function TimelineRail({children, className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span className={cx("timeline__rail", className)} data-slot="timeline-rail" {...props}>
      {children ?? (
        <>
          <TimelineMarker />
          <TimelineConnector />
        </>
      )}
    </span>
  );
}
TimelineRail.displayName = "Timeline.Rail";

export interface TimelineMarkerProps extends ComponentPropsWithRef<"span"> {
  /** Overrides the item status. */
  status?: TimelineStatus;
}

function TimelineMarker({children, className, status, ...props}: TimelineMarkerProps) {
  const {size} = use(TimelineContext);
  const item = use(TimelineItemContext);

  return (
    <span
      aria-hidden={children == null ? true : undefined}
      className={cx("timeline__marker", `timeline__marker--${size}`, className)}
      data-empty={children == null ? "true" : undefined}
      data-slot="timeline-marker"
      data-status={status ?? item?.status ?? "default"}
      {...props}
    >
      {children}
    </span>
  );
}
TimelineMarker.displayName = "Timeline.Marker";

export interface TimelineConnectorProps extends ComponentPropsWithRef<"span"> {
  /** Draws the line on the last item too. @default false */
  force?: boolean;
}

function TimelineConnector({className, force = false, ...props}: TimelineConnectorProps) {
  const item = use(TimelineItemContext);

  if (item?.isLast && !force) return null;

  return (
    <span
      aria-hidden="true"
      className={cx("timeline__connector", className)}
      data-slot="timeline-connector"
      {...props}
    />
  );
}
TimelineConnector.displayName = "Timeline.Connector";

export interface TimelineContentProps extends ComponentPropsWithRef<"div"> {
  side?: TimelineSide;
}

function TimelineContent({className, side, ...props}: TimelineContentProps) {
  const item = use(TimelineItemContext);

  return (
    <div
      className={cx("timeline__content", className)}
      data-side={side ?? item?.side ?? "end"}
      data-slot="timeline-content"
      {...props}
    />
  );
}
TimelineContent.displayName = "Timeline.Content";

export const Timeline = Object.assign(TimelineRoot, {
  Connector: TimelineConnector,
  Content: TimelineContent,
  Item: TimelineItem,
  Marker: TimelineMarker,
  Rail: TimelineRail,
  Root: TimelineRoot,
});
