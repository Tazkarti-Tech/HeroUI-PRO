import {SegmentItem, SegmentRoot, SegmentSeparator} from "./segment.tsx";

export * from "./segment.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Segment = Object.assign(SegmentRoot, {
  Item: SegmentItem,
  Root: SegmentRoot,
  Separator: SegmentSeparator,
});
