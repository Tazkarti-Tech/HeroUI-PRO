import {
  CheckboxButtonGroupIndicator,
  CheckboxButtonGroupItem,
  CheckboxButtonGroupItemContent,
  CheckboxButtonGroupItemIcon,
  CheckboxButtonGroupRoot,
} from "./checkbox-button-group.tsx";

export * from "./checkbox-button-group.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CheckboxButtonGroup = Object.assign(CheckboxButtonGroupRoot, {
  Indicator: CheckboxButtonGroupIndicator,
  Item: CheckboxButtonGroupItem,
  ItemContent: CheckboxButtonGroupItemContent,
  ItemIcon: CheckboxButtonGroupItemIcon,
  Root: CheckboxButtonGroupRoot,
});
