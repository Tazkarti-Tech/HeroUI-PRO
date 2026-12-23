import {
  TimelineConnector,
  TimelineContent,
  TimelineItem,
  TimelineMarker,
  TimelineRail,
  TimelineRoot,
} from "./timeline.tsx";

export * from "./timeline.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Timeline = Object.assign(TimelineRoot, {
  Connector: TimelineConnector,
  Content: TimelineContent,
  Item: TimelineItem,
  Marker: TimelineMarker,
  Rail: TimelineRail,
  Root: TimelineRoot,
});
