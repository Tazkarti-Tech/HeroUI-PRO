import {
  NumberStepperDecrementButton,
  NumberStepperGroup,
  NumberStepperIncrementButton,
  NumberStepperRoot,
  NumberStepperValue,
} from "./number-stepper.tsx";

export * from "./number-stepper.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const NumberStepper = Object.assign(NumberStepperRoot, {
  DecrementButton: NumberStepperDecrementButton,
  Group: NumberStepperGroup,
  IncrementButton: NumberStepperIncrementButton,
  Root: NumberStepperRoot,
  Value: NumberStepperValue,
});
