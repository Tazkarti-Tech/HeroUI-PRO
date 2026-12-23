import {
  RadioButtonGroupIndicator,
  RadioButtonGroupItem,
  RadioButtonGroupItemContent,
  RadioButtonGroupItemIcon,
  RadioButtonGroupRoot,
} from "./radio-button-group.tsx";

export * from "./radio-button-group.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const RadioButtonGroup = Object.assign(RadioButtonGroupRoot, {
  Indicator: RadioButtonGroupIndicator,
  Item: RadioButtonGroupItem,
  ItemContent: RadioButtonGroupItemContent,
  ItemIcon: RadioButtonGroupItemIcon,
  Root: RadioButtonGroupRoot,
});
