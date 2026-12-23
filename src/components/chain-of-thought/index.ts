import {
  ChainOfThoughtRoot,
  ChainOfThoughtStep,
  ChainOfThoughtStepDescription,
  ChainOfThoughtStepTitle,
} from "./chain-of-thought.tsx";

export * from "./chain-of-thought.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChainOfThought = Object.assign(ChainOfThoughtRoot, {
  Root: ChainOfThoughtRoot,
  Step: ChainOfThoughtStep,
  StepDescription: ChainOfThoughtStepDescription,
  StepTitle: ChainOfThoughtStepTitle,
});
