import {
  ApprovalCardActions,
  ApprovalCardContent,
  ApprovalCardContinue,
  ApprovalCardCustomInput,
  ApprovalCardDismiss,
  ApprovalCardFooter,
  ApprovalCardHeader,
  ApprovalCardOption,
  ApprovalCardOptions,
  ApprovalCardRoot,
  ApprovalCardSkip,
  ApprovalCardSkippedCount,
  ApprovalCardStep,
  ApprovalCardStepCount,
  ApprovalCardSteps,
  ApprovalCardTitle,
} from "./approval-card.tsx";

export * from "./approval-card.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ApprovalCard = Object.assign(ApprovalCardRoot, {
  Actions: ApprovalCardActions,
  Content: ApprovalCardContent,
  Continue: ApprovalCardContinue,
  CustomInput: ApprovalCardCustomInput,
  Dismiss: ApprovalCardDismiss,
  Footer: ApprovalCardFooter,
  Header: ApprovalCardHeader,
  Option: ApprovalCardOption,
  Options: ApprovalCardOptions,
  Root: ApprovalCardRoot,
  Skip: ApprovalCardSkip,
  SkippedCount: ApprovalCardSkippedCount,
  Step: ApprovalCardStep,
  StepCount: ApprovalCardStepCount,
  Steps: ApprovalCardSteps,
  Title: ApprovalCardTitle,
});
