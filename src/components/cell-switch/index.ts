import {
  CellSwitchControl,
  CellSwitchLabel,
  CellSwitchRoot,
  CellSwitchTrigger,
} from "./cell-switch.tsx";

export * from "./cell-switch.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CellSwitch = Object.assign(CellSwitchRoot, {
  Control: CellSwitchControl,
  Label: CellSwitchLabel,
  Root: CellSwitchRoot,
  Trigger: CellSwitchTrigger,
});
