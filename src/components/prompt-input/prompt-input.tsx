"use client";

import type {TooltipButtonProps} from "../../utils/tooltip-button.tsx";
import type {
  PromptInputLayout,
  PromptInputSize,
  PromptInputStatus,
  PromptInputVariant,
} from "./context.ts";
import type {ButtonProps, TextAreaProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, KeyboardEvent, MouseEvent, Ref} from "react";

import {Button, Spinner, TextArea} from "@heroui/react";
import {useCallback, useLayoutEffect, useMemo, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {textOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {ArrowUpIcon, RetryIcon, StopIcon} from "../../utils/icons.tsx";
import {TooltipButton} from "../../utils/tooltip-button.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

import {PromptInputContext, usePromptInput} from "./context.ts";

export type {PromptInputLayout, PromptInputSize, PromptInputStatus, PromptInputVariant};

export interface PromptInputProps extends Omit<
  ComponentPropsWithRef<"div">,
  "defaultValue" | "onSubmit"
> {
  value?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: () => void;
  /** Called by the send button while an answer runs. */
  onStop?: () => void;
  /** @default "ready" */
  status?: PromptInputStatus;
  /** @default false */
  isDisabled?: boolean;
  /** Whether the field is off while an answer runs. @default true */
  lockInputOnRun?: boolean;
  /** The height at which the field starts to scroll. @default 240 */
  maxHeight?: number | string;
  /** @default "md" */
  size?: PromptInputSize;
  /** @default "primary" */
  variant?: PromptInputVariant;
  /** @default "stacked" */
  layout?: PromptInputLayout;
}

export function PromptInputRoot({
  children,
  className,
  isDisabled = false,
  layout = "stacked",
  lockInputOnRun = true,
  maxHeight = 240,
  onStop,
  onSubmit,
  onValueChange,
  size = "md",
  status = "ready",
  style,
  value: valueProp,
  variant = "primary",
  ...props
}: PromptInputProps) {
  const [value, setValue] = useControllable(valueProp, "", onValueChange);
  const [attachments, setAttachments] = useState(0);
  // The length at which the text of a compact composer ran out of its line.
  const [wrapLength, setWrapLength] = useState<number>();
  const isRunning = status === "submitted" || status === "streaming";
  const canSubmit = !isDisabled && value.trim() !== "";
  const latest = useRef({canSubmit, onSubmit, value});

  latest.current = {canSubmit, onSubmit, value};

  // The stacked field is wider, so text that just wrapped would fit there. It only goes back to one
  // line when it is shorter than it was then.
  if (wrapLength !== undefined && value.length < wrapLength && !value.includes("\n")) {
    setWrapLength(undefined);
  }

  const registerAttachments = useCallback(() => {
    setAttachments((count) => count + 1);

    return () => setAttachments((count) => count - 1);
  }, []);

  const reportWrap = useCallback((hasWrapped: boolean) => {
    if (hasWrapped) setWrapLength((current) => current ?? latest.current.value.length);
  }, []);

  const submit = useCallback(() => {
    if (!latest.current.canSubmit) return;
    latest.current.onSubmit?.();
  }, []);

  const isExpanded = layout === "stacked" || attachments > 0 || wrapLength !== undefined;
  const context = useMemo(
    () => ({
      canSubmit,
      isDisabled,
      isExpanded,
      isInputDisabled: isDisabled || (isRunning && lockInputOnRun),
      isRunning,
      layout,
      maxHeight,
      onStop,
      registerAttachments,
      reportWrap,
      setValue,
      size,
      status,
      submit,
      value,
      variant,
    }),
    [
      canSubmit,
      isDisabled,
      isExpanded,
      isRunning,
      layout,
      lockInputOnRun,
      maxHeight,
      onStop,
      registerAttachments,
      reportWrap,
      setValue,
      size,
      status,
      submit,
      value,
      variant,
    ],
  );

  return (
    <PromptInputContext value={context}>
      <div
        className={cx("prompt-input", size !== "md" && `prompt-input--${size}`, className)}
        data-disabled={isDisabled || undefined}
        data-slot="prompt-input"
        data-status={status}
        style={
          {
            "--prompt-input-max-height":
              typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </PromptInputContext>
  );
}
PromptInputRoot.displayName = "PromptInput";

type DivProps = ComponentPropsWithRef<"div">;

export type PromptInputShellProps = DivProps;

const FIELD = "textarea, [contenteditable='true']";

/** The surface. A press on its empty space goes to the field. */
export function PromptInputShell({className, onMouseDown, ...props}: PromptInputShellProps) {
  const {isExpanded, layout, variant} = usePromptInput();

  const focusField = (event: MouseEvent<HTMLDivElement>) => {
    onMouseDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    const target = event.target as Element;

    // Popovers are React children of the shell without being inside it.
    if (!event.currentTarget.contains(target)) return;
    if (target.closest(`a, button, input, label, [tabindex], ${FIELD}`)) return;
    const field = event.currentTarget.querySelector<HTMLElement>(FIELD);

    if (!field) return;
    event.preventDefault();
    field.focus();
  };

  return (
    <div
      className={cx(
        "prompt-input__shell",
        `prompt-input__shell--${variant}`,
        layout !== "stacked" && `prompt-input__shell--${layout}`,
        className,
      )}
      data-expanded={(layout === "compact" && isExpanded) || undefined}
      data-slot="prompt-input-shell"
      onMouseDown={focusField}
      {...props}
    />
  );
}
PromptInputShell.displayName = "PromptInput.Shell";

export type PromptInputContentProps = DivProps;

export function PromptInputContent({className, ...props}: PromptInputContentProps) {
  return (
    <div
      className={cx("prompt-input__content", className)}
      data-slot="prompt-input-content"
      {...props}
    />
  );
}
PromptInputContent.displayName = "PromptInput.Content";

export type PromptInputAttachmentsProps = DivProps;

/** Leave it out without attachments, because it makes a compact composer grow. */
export function PromptInputAttachments({className, ...props}: PromptInputAttachmentsProps) {
  const {registerAttachments} = usePromptInput();

  useLayoutEffect(() => registerAttachments(), [registerAttachments]);

  return (
    <div
      className={cx("prompt-input__attachments", className)}
      data-slot="prompt-input-attachments"
      {...props}
    />
  );
}
PromptInputAttachments.displayName = "PromptInput.Attachments";

export interface PromptInputTextAreaProps extends TextAreaProps {
  /** Lets Enter send while an answer runs, such as to put the prompt in a queue. @default false */
  allowSubmitWhileRunning?: boolean;
  /** @default false */
  disableAutosize?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

/** Enter sends, Shift+Enter starts a new line. */
export function PromptInputTextArea({
  allowSubmitWhileRunning = false,
  className,
  disableAutosize = false,
  onChange,
  onKeyDown,
  placeholder = "What do you want to know?",
  ref,
  rows = 1,
  ...props
}: PromptInputTextAreaProps) {
  const {isExpanded, isInputDisabled, isRunning, layout, reportWrap, setValue, submit, value} =
    usePromptInput();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isLine = layout === "compact" && !isExpanded;

  const resize = useCallback(() => {
    const input = inputRef.current;

    if (!input) return;
    if (!disableAutosize) {
      // Without this, the field would never get smaller again.
      input.style.height = "auto";
      input.style.height = `${input.scrollHeight}px`;
    }
    if (isLine) reportWrap(input.scrollHeight > 1.75 * parseFloat(getComputedStyle(input).lineHeight));
  }, [disableAutosize, isLine, reportWrap]);

  useLayoutEffect(resize, [resize, value]);

  // A narrower field needs more lines for the same text.
  useLayoutEffect(() => {
    let width = inputRef.current!.offsetWidth;
    const observer = new ResizeObserver(() => {
      const next = inputRef.current?.offsetWidth ?? width;

      if (next === width) return;
      width = next;
      resize();
    });

    observer.observe(inputRef.current!);

    return () => observer.disconnect();
  }, [resize]);

  const send = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey) return;
    // Enter also picks a word in the input methods of many languages.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!isRunning || allowSubmitWhileRunning) submit();
  };

  return (
    <TextArea
      ref={mergeRefs(inputRef, ref)}
      aria-label={typeof placeholder === "string" ? placeholder : "Message"}
      className={composeClass(className, "prompt-input__textarea")}
      data-slot="prompt-input-textarea"
      disabled={isInputDisabled}
      enterKeyHint="send"
      placeholder={placeholder}
      rows={rows}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        onChange?.(event);
      }}
      onKeyDown={send}
      {...props}
    />
  );
}
PromptInputTextArea.displayName = "PromptInput.TextArea";

export type PromptInputToolbarProps = DivProps;

export function PromptInputToolbar({className, ...props}: PromptInputToolbarProps) {
  return (
    <div
      className={cx("prompt-input__toolbar", className)}
      data-slot="prompt-input-toolbar"
      {...props}
    />
  );
}
PromptInputToolbar.displayName = "PromptInput.Toolbar";

export type PromptInputToolbarStartProps = DivProps;

export function PromptInputToolbarStart({className, ...props}: PromptInputToolbarStartProps) {
  return (
    <div
      className={cx("prompt-input__toolbar-start", className)}
      data-slot="prompt-input-toolbar-start"
      {...props}
    />
  );
}
PromptInputToolbarStart.displayName = "PromptInput.ToolbarStart";

export type PromptInputToolbarEndProps = DivProps;

export function PromptInputToolbarEnd({className, ...props}: PromptInputToolbarEndProps) {
  return (
    <div
      className={cx("prompt-input__toolbar-end", className)}
      data-slot="prompt-input-toolbar-end"
      {...props}
    />
  );
}
PromptInputToolbarEnd.displayName = "PromptInput.ToolbarEnd";

export type PromptInputActionProps = TooltipButtonProps;

export function PromptInputAction({children, className, ...props}: PromptInputActionProps) {
  const {isDisabled, layout, size} = usePromptInput();

  return (
    <TooltipButton
      className={composeClass(className, "prompt-input__action")}
      data-slot="prompt-input-action"
      isDisabled={isDisabled}
      isIconOnly={typeof children !== "function" && textOf(children) === ""}
      size={layout === "stacked" ? size : "sm"}
      variant="tertiary"
      {...props}
    >
      {children}
    </TooltipButton>
  );
}
PromptInputAction.displayName = "PromptInput.Action";

export type PromptInputSendProps = ButtonProps & {ref?: Ref<HTMLButtonElement>};

const SEND_LABELS: Record<PromptInputStatus, string> = {
  error: "Try again",
  ready: "Send message",
  streaming: "Stop",
  submitted: "Stop",
};

/** Sends the text, or stops the running answer. */
export function PromptInputSend({children, className, onPress, ...props}: PromptInputSendProps) {
  const {canSubmit, isDisabled, isRunning, layout, onStop, size, status, submit} = usePromptInput();
  const icon = {
    error: <RetryIcon className="prompt-input__send-icon" />,
    ready: <ArrowUpIcon className="prompt-input__send-icon" />,
    streaming: <StopIcon className="prompt-input__send-icon" />,
    submitted: <Spinner className="prompt-input__send-icon" color="current" size="sm" />,
  }[status];

  return (
    <Button
      isIconOnly
      aria-label={isRunning && !onStop ? "Sending" : SEND_LABELS[status]}
      className={composeClass(className, "prompt-input__send")}
      data-slot="prompt-input-send"
      data-status={status}
      isDisabled={isRunning ? isDisabled || !onStop : !canSubmit}
      size={layout === "stacked" ? size : "sm"}
      {...props}
      onPress={(event) => {
        onPress?.(event);
        if (isRunning) onStop?.();
        else submit();
      }}
    >
      {children ?? icon}
    </Button>
  );
}
PromptInputSend.displayName = "PromptInput.Send";

export type PromptInputFooterProps = DivProps;

export function PromptInputFooter({className, ...props}: PromptInputFooterProps) {
  return (
    <div
      className={cx("prompt-input__footer", className)}
      data-slot="prompt-input-footer"
      {...props}
    />
  );
}
PromptInputFooter.displayName = "PromptInput.Footer";
