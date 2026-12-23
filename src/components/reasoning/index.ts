import {
  ReasoningContent,
  ReasoningDuration,
  ReasoningIndicator,
  ReasoningLabel,
  ReasoningLoader,
  ReasoningRoot,
  ReasoningText,
  ReasoningTrigger,
} from "./reasoning.tsx";

export * from "./reasoning.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Reasoning = Object.assign(ReasoningRoot, {
  Content: ReasoningContent,
  Duration: ReasoningDuration,
  Indicator: ReasoningIndicator,
  Label: ReasoningLabel,
  Loader: ReasoningLoader,
  Root: ReasoningRoot,
  Text: ReasoningText,
  Trigger: ReasoningTrigger,
});
