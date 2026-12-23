import {
  NativeSelectIndicator,
  NativeSelectOptGroup,
  NativeSelectOption,
  NativeSelectRoot,
  NativeSelectTrigger,
} from "./native-select.tsx";

export * from "./native-select.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const NativeSelect = Object.assign(NativeSelectRoot, {
  Indicator: NativeSelectIndicator,
  OptGroup: NativeSelectOptGroup,
  Option: NativeSelectOption,
  Root: NativeSelectRoot,
  Trigger: NativeSelectTrigger,
});
