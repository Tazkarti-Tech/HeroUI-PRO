"use client";

import {createContext, useContext} from "react";

export type PromptInputStatus = "error" | "ready" | "streaming" | "submitted";
export type PromptInputLayout = "compact" | "inline" | "stacked";
export type PromptInputSize = "lg" | "md" | "sm";
export type PromptInputVariant = "primary" | "secondary";

export interface PromptInputContextValue {
  /** Whether the text can be sent now, apart from a running answer. */
  canSubmit: boolean;
  isDisabled: boolean;
  /** Whether the field is off, because of `isDisabled` or a running answer. */
  isInputDisabled: boolean;
  isRunning: boolean;
  isExpanded: boolean;
  layout: PromptInputLayout;
  maxHeight: number | string;
  onStop?: () => void;
  /** Tells the compact layout whether the text fits on one line. */
  reportWrap: (hasWrapped: boolean) => void;
  registerAttachments: () => () => void;
  setValue: (value: string) => void;
  size: PromptInputSize;
  status: PromptInputStatus;
  submit: () => void;
  value: string;
  variant: PromptInputVariant;
}

export const PromptInputContext = createContext<PromptInputContextValue | null>(null);

export function usePromptInput() {
  const context = useContext(PromptInputContext);

  if (!context) throw new Error("PromptInput parts only work inside a PromptInput");

  return context;
}
