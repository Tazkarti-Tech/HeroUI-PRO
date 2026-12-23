"use client";

import type {
  DisclosureContentProps,
  DisclosureRootProps,
  DisclosureTriggerProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref} from "react";

import {Button, Disclosure} from "@heroui/react";
import {cloneElement, createContext, isValidElement, useContext, useMemo, useState} from "react";

import {composeClass, cx} from "../../utils/cx.ts";
import {CircleAlertIcon, CircleCheckIcon, CircleCrossIcon, WrenchIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";
import {TextShimmer} from "../text-shimmer/text-shimmer.tsx";
import {JsonCode, formatValue} from "./json-code.tsx";

export type ChatToolState =
  "input-available" | "input-streaming" | "output-available" | "output-error" | "requires-action";

const MODIFIERS: Record<ChatToolState, string> = {
  "input-available": "running",
  "input-streaming": "streaming",
  "output-available": "complete",
  "output-error": "error",
  "requires-action": "requires-action",
};

const PREFIXES: Record<ChatToolState, string> = {
  "input-available": "Running tool:",
  "input-streaming": "Running tool:",
  "output-available": "Used tool:",
  "output-error": "Failed tool:",
  "requires-action": "Approval needed:",
};

interface ToolContextValue {
  isExpandable: boolean;
  onApprove?: () => void;
  onReject?: () => void;
  state: ChatToolState;
}

const ToolContext = createContext<ToolContextValue>({
  isExpandable: true,
  state: "output-available",
});

export interface ChatToolProps extends Omit<DisclosureRootProps, "children"> {
  /** Replaces the preset content. */
  children?: ReactNode;
  toolName?: string;
  /** @default "output-available" */
  state?: ChatToolState;
  /** The words before the name, such as `Used tool:`. */
  triggerPrefix?: ReactNode;
  input?: unknown;
  output?: unknown;
  /** The input as text, for JSON that is still streaming in. */
  argsText?: string;
  errorText?: string;
  toolCallId?: string;
  onApprove?: () => void;
  onReject?: () => void;
}

export function ChatToolRoot({
  argsText,
  children,
  className,
  defaultExpanded,
  errorText,
  input,
  isExpanded: isExpandedProp,
  onApprove,
  onExpandedChange,
  onReject,
  output,
  state = "output-available",
  toolCallId,
  toolName,
  triggerPrefix,
  ...props
}: ChatToolProps) {
  const needsAction = state === "requires-action";
  const [isExpanded, setExpanded] = useControllable(
    isExpandedProp,
    defaultExpanded ?? needsAction,
    onExpandedChange,
  );
  const [previousState, setPreviousState] = useState(state);

  // The buttons must not wait behind a closed card for someone to find them.
  if (state !== previousState) {
    setPreviousState(state);
    if (needsAction && isExpandedProp === undefined) setExpanded(true);
  }
  const hasInput = argsText !== undefined || input !== undefined;
  const hasOutput = state === "output-available" && output !== undefined;
  const hasError = state === "output-error" && !!errorText;
  const hasApproval = needsAction && !!(onApprove || onReject);
  const isExpandable =
    children != null || hasInput || hasOutput || hasError || hasApproval || !!toolCallId;
  const context = useMemo(
    () => ({isExpandable, onApprove, onReject, state}),
    [isExpandable, onApprove, onReject, state],
  );

  return (
    <ToolContext value={context}>
      <Disclosure
        className={composeClass(className, "chat-tool", `chat-tool--${MODIFIERS[state]}`)}
        data-slot="chat-tool"
        data-state={state}
        isExpanded={isExpanded}
        onExpandedChange={setExpanded}
        {...props}
      >
        {children ?? (
          <>
            <ChatToolTrigger>
              <ChatToolStatusIcon />
              <span>{triggerPrefix === undefined ? PREFIXES[state] : triggerPrefix}</span>
              <span className="chat-tool__trigger-name">{toolName}</span>
            </ChatToolTrigger>
            {isExpandable ? (
              <ChatToolContent>
                {hasInput ? <ChatToolArgs argsText={argsText} input={input} /> : null}
                {hasOutput ? <ChatToolResult value={output} /> : null}
                {hasError ? <ChatToolError errorText={errorText} /> : null}
                {hasApproval ? <ChatToolApproval /> : null}
                {toolCallId ? <div className="chat-tool__meta">{toolCallId}</div> : null}
              </ChatToolContent>
            ) : null}
          </>
        )}
      </Disclosure>
    </ToolContext>
  );
}
ChatToolRoot.displayName = "ChatTool";

export interface ChatToolTriggerProps extends Omit<DisclosureTriggerProps, "children"> {
  children?: ReactNode;
  /** @default 3 */
  headingLevel?: number;
  ref?: Ref<HTMLButtonElement>;
}

export function ChatToolTrigger({
  children,
  className,
  headingLevel = 3,
  ...props
}: ChatToolTriggerProps) {
  const {isExpandable, state} = useContext(ToolContext);
  const isRunning = state === "input-streaming" || state === "input-available";
  const label = (
    <span className="chat-tool__trigger-label" data-slot="chat-tool-trigger-label">
      {isRunning ? <TextShimmer>{children}</TextShimmer> : children}
    </span>
  );

  // Nothing to open, so nothing to press.
  if (!isExpandable) return <div className="chat-tool__trigger">{label}</div>;

  return (
    <Disclosure.Heading className="chat-tool__heading" level={headingLevel}>
      <Disclosure.Trigger
        className={composeClass(className, "chat-tool__trigger")}
        data-slot="chat-tool-trigger"
        {...props}
      >
        {label}
        <Disclosure.Indicator className="chat-tool__indicator" />
      </Disclosure.Trigger>
    </Disclosure.Heading>
  );
}
ChatToolTrigger.displayName = "ChatTool.Trigger";

export type ChatToolStatusIconProps = ComponentPropsWithRef<"span">;

/** The words of the trigger say the same, so the icon is hidden from screen readers. */
export function ChatToolStatusIcon({children, className, ...props}: ChatToolStatusIconProps) {
  const {state} = useContext(ToolContext);
  const iconClass = cx("chat-tool__status-icon", `chat-tool__status-icon--${MODIFIERS[state]}`);
  const icon = isValidElement<{className?: string}>(children)
    ? cloneElement(children, {className: cx(iconClass, children.props.className)})
    : children;

  return (
    <span
      aria-hidden="true"
      className={cx("chat-tool__status", className)}
      data-slot="chat-tool-status"
      {...props}
    >
      {icon ??
        (state === "output-available" ? (
          <CircleCheckIcon className={iconClass} />
        ) : state === "output-error" ? (
          <CircleCrossIcon className={iconClass} />
        ) : state === "requires-action" ? (
          <CircleAlertIcon className={iconClass} />
        ) : (
          <WrenchIcon className={iconClass} />
        ))}
    </span>
  );
}
ChatToolStatusIcon.displayName = "ChatTool.StatusIcon";

export interface ChatToolContentProps extends Omit<DisclosureContentProps, "children"> {
  children?: ReactNode;
}

export function ChatToolContent({children, className, ...props}: ChatToolContentProps) {
  return (
    <Disclosure.Content
      className={composeClass(className, "chat-tool__content")}
      data-slot="chat-tool-content"
      {...props}
    >
      <div className="chat-tool__content-body">{children}</div>
    </Disclosure.Content>
  );
}
ChatToolContent.displayName = "ChatTool.Content";

type DivProps = ComponentPropsWithRef<"div">;

export interface ChatToolArgsProps extends DivProps {
  input?: unknown;
  argsText?: string;
  label?: ReactNode;
}

export function ChatToolArgs({
  argsText,
  children,
  className,
  input,
  label,
  ...props
}: ChatToolArgsProps) {
  const text = argsText ?? formatValue(input);

  return (
    <div className={cx("chat-tool__args", className)} data-slot="chat-tool-args" {...props}>
      {label ? <div className="chat-tool__args-label">{label}</div> : null}
      {children ?? <JsonCode text={text} />}
    </div>
  );
}
ChatToolArgs.displayName = "ChatTool.Args";

export interface ChatToolResultProps extends DivProps {
  label?: ReactNode;
  value?: unknown;
}

export function ChatToolResult({children, className, label, value, ...props}: ChatToolResultProps) {
  return (
    <div className={cx("chat-tool__result", className)} data-slot="chat-tool-result" {...props}>
      {label ? <div className="chat-tool__result-label">{label}</div> : null}
      {children ?? <JsonCode text={formatValue(value)} />}
    </div>
  );
}
ChatToolResult.displayName = "ChatTool.Result";

export interface ChatToolErrorProps extends DivProps {
  errorText?: string;
  label?: ReactNode;
}

export function ChatToolError({
  children,
  className,
  errorText,
  label,
  ...props
}: ChatToolErrorProps) {
  if (!children && !errorText) return null;

  return (
    <div className={cx("chat-tool__error", className)} data-slot="chat-tool-error" {...props}>
      {label ? <div className="chat-tool__error-label">{label}</div> : null}
      {children ?? errorText}
    </div>
  );
}
ChatToolError.displayName = "ChatTool.Error";

export type ChatToolApprovalProps = DivProps;

/** Only shows while the tool waits for a decision. Has both buttons unless you pass your own. */
export function ChatToolApproval({children, className, ...props}: ChatToolApprovalProps) {
  const {onApprove, onReject, state} = useContext(ToolContext);

  if (state !== "requires-action") return null;

  return (
    <div className={cx("chat-tool__approval", className)} data-slot="chat-tool-approval" {...props}>
      {children ?? (
        <div className="chat-tool__approval-actions">
          <Button size="sm" variant="secondary" onPress={() => onReject?.()}>
            Reject
          </Button>
          <Button size="sm" onPress={() => onApprove?.()}>
            Approve
          </Button>
        </div>
      )}
    </div>
  );
}
ChatToolApproval.displayName = "ChatTool.Approval";

export type ChatToolGroupProps = DisclosureRootProps;

export function ChatToolGroupRoot({className, ...props}: ChatToolGroupProps) {
  return (
    <Disclosure
      className={composeClass(className, "chat-tool-group")}
      data-slot="chat-tool-group"
      {...props}
    />
  );
}
ChatToolGroupRoot.displayName = "ChatToolGroup";

export type ChatToolGroupTriggerProps = ChatToolTriggerProps;

export function ChatToolGroupTrigger({
  children,
  className,
  headingLevel = 3,
  ...props
}: ChatToolGroupTriggerProps) {
  return (
    <Disclosure.Heading className="chat-tool__heading" level={headingLevel}>
      <Disclosure.Trigger
        className={composeClass(className, "chat-tool-group__trigger")}
        data-slot="chat-tool-group-trigger"
        {...props}
      >
        <span className="chat-tool-group__trigger-label">{children}</span>
        <Disclosure.Indicator className="chat-tool-group__indicator" />
      </Disclosure.Trigger>
    </Disclosure.Heading>
  );
}
ChatToolGroupTrigger.displayName = "ChatToolGroup.Trigger";

export type ChatToolGroupContentProps = ChatToolContentProps;

export function ChatToolGroupContent({children, className, ...props}: ChatToolGroupContentProps) {
  return (
    <Disclosure.Content
      className={composeClass(className, "chat-tool-group__content")}
      data-slot="chat-tool-group-content"
      {...props}
    >
      <div className="chat-tool-group__content-body">{children}</div>
    </Disclosure.Content>
  );
}
ChatToolGroupContent.displayName = "ChatToolGroup.Content";
