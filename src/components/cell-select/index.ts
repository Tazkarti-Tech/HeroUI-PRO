import {
  CellSelectIndicator,
  CellSelectLabel,
  CellSelectPopover,
  CellSelectRoot,
  CellSelectTrigger,
  CellSelectValue,
} from "./cell-select.tsx";

export * from "./cell-select.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CellSelect = Object.assign(CellSelectRoot, {
  Indicator: CellSelectIndicator,
  Label: CellSelectLabel,
  Popover: CellSelectPopover,
  Root: CellSelectRoot,
  Trigger: CellSelectTrigger,
  Value: CellSelectValue,
});
