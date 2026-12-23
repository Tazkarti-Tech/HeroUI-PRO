import {
  InlineSelectIndicator,
  InlineSelectPopover,
  InlineSelectRoot,
  InlineSelectTrigger,
  InlineSelectValue,
} from "./inline-select.tsx";

export * from "./inline-select.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const InlineSelect = Object.assign(InlineSelectRoot, {
  Indicator: InlineSelectIndicator,
  Popover: InlineSelectPopover,
  Root: InlineSelectRoot,
  Trigger: InlineSelectTrigger,
  Value: InlineSelectValue,
});
