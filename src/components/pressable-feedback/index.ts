import {
  PressableFeedbackHighlight,
  PressableFeedbackHoldConfirm,
  PressableFeedbackProgressFeedback,
  PressableFeedbackRipple,
  PressableFeedbackRoot,
} from "./pressable-feedback.tsx";

export * from "./pressable-feedback.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const PressableFeedback = Object.assign(PressableFeedbackRoot, {
  Highlight: PressableFeedbackHighlight,
  HoldConfirm: PressableFeedbackHoldConfirm,
  ProgressFeedback: PressableFeedbackProgressFeedback,
  Ripple: PressableFeedbackRipple,
  Root: PressableFeedbackRoot,
});
