import {
  CellColorPickerLabel,
  CellColorPickerPopover,
  CellColorPickerRoot,
  CellColorPickerSwatch,
  CellColorPickerTrigger,
  CellColorPickerValueDisplay,
} from "./cell-color-picker.tsx";

export * from "./cell-color-picker.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CellColorPicker = Object.assign(CellColorPickerRoot, {
  Label: CellColorPickerLabel,
  Popover: CellColorPickerPopover,
  Root: CellColorPickerRoot,
  Swatch: CellColorPickerSwatch,
  Trigger: CellColorPickerTrigger,
  ValueDisplay: CellColorPickerValueDisplay,
});
