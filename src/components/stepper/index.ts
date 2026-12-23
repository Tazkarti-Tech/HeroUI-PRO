import {
  StepperContent,
  StepperDescription,
  StepperIcon,
  StepperIndicator,
  StepperRoot,
  StepperSeparator,
  StepperStep,
  StepperTitle,
} from "./stepper.tsx";

export * from "./stepper.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Stepper = Object.assign(StepperRoot, {
  Content: StepperContent,
  Description: StepperDescription,
  Icon: StepperIcon,
  Indicator: StepperIndicator,
  Root: StepperRoot,
  Separator: StepperSeparator,
  Step: StepperStep,
  Title: StepperTitle,
});
