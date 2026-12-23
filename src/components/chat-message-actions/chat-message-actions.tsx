"use client";

import type {TooltipButtonProps} from "../../utils/tooltip-button.tsx";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {cloneElement, isValidElement} from "react";

import {composeClass, cx} from "../../utils/cx.ts";
import {
  CheckIcon,
  CopyIcon,
  DotsHorizontalIcon,
  RetryIcon,
  ShareIcon,
  ThumbDownIcon,
  ThumbUpIcon,
} from "../../utils/icons.tsx";
import {TooltipButton} from "../../utils/tooltip-button.tsx";
import {useCopy} from "../../utils/use-copy.ts";

export type ChatMessageActionsProps = ComponentPropsWithRef<"div">;

export function ChatMessageActionsRoot({className, ...props}: ChatMessageActionsProps) {
  return (
    <div
      className={cx("chat-message-actions chat-message__actions", className)}
      data-slot="chat-message-actions"
      {...props}
    />
  );
}
ChatMessageActionsRoot.displayName = "ChatMessageActions";

export interface ChatMessageActionProps extends TooltipButtonProps {
  /** For a rating: whether it is the chosen one. */
  isSelected?: boolean;
}

export function ChatMessageAction({
  children,
  className,
  isSelected,
  render,
  ...props
}: ChatMessageActionProps) {
  return (
    <TooltipButton
      isIconOnly
      className={composeClass(className, "chat-message__action")}
      data-selected={isSelected || undefined}
      data-slot="chat-message-action"
      render={
        render ??
        (isSelected === undefined
          ? undefined
          : (button) => <button {...(button as ComponentPropsWithRef<"button">)} aria-pressed={isSelected} />)
      }
      size="sm"
      variant="ghost"
      {...props}
    >
      {children}
    </TooltipButton>
  );
}
ChatMessageAction.displayName = "ChatMessageActions.Action";

export interface ChatMessageActionsIconProps {
  children: ReactNode;
  className?: string;
}

/** Gives an icon of your own the size of the others. */
export function ChatMessageActionsIcon({children, className}: ChatMessageActionsIconProps) {
  if (!isValidElement<{className?: string; "data-slot"?: string}>(children)) return children;

  return cloneElement(children, {
    className: cx("chat-message-actions__icon", className, children.props.className),
    "data-slot": "chat-message-actions-icon",
  });
}
ChatMessageActionsIcon.displayName = "ChatMessageActions.Icon";

/** An action with a name and an icon, which can both be replaced. */
function preset(displayName: string, label: string, icon: ReactNode) {
  const Preset = ({children, ...props}: ChatMessageActionProps) => (
    <ChatMessageAction aria-label={label} tooltip={label} {...props}>
      {children ?? <ChatMessageActionsIcon>{icon}</ChatMessageActionsIcon>}
    </ChatMessageAction>
  );

  Preset.displayName = displayName;

  return Preset;
}

export interface ChatMessageActionsCopyProps extends ChatMessageActionProps {
  /** Copied on press. Leave it out to copy in `onPress` yourself. */
  text?: string;
  /** The name while the check mark shows. @default "Copied" */
  copiedLabel?: string;
}

export function ChatMessageActionsCopy({
  children,
  copiedLabel = "Copied",
  onPress,
  text,
  ...props
}: ChatMessageActionsCopyProps) {
  const {copy, isCopied} = useCopy();

  return (
    <ChatMessageAction
      aria-label="Copy"
      tooltip="Copy"
      {...props}
      {...(isCopied && {"aria-label": copiedLabel, tooltip: copiedLabel})}
      onPress={(event) => {
        if (text !== undefined) void copy(text);
        onPress?.(event);
      }}
    >
      {(values) => (
        <>
          {isCopied ? (
            <CheckIcon className="chat-message-actions__icon" />
          ) : typeof children === "function" ? (
            children(values)
          ) : (
            (children ?? <CopyIcon className="chat-message-actions__icon" />)
          )}
        </>
      )}
    </ChatMessageAction>
  );
}
ChatMessageActionsCopy.displayName = "ChatMessageActions.Copy";

export const ChatMessageActionsThumbsUp = preset(
  "ChatMessageActions.ThumbsUp",
  "Good response",
  <ThumbUpIcon />,
);
export const ChatMessageActionsThumbsDown = preset(
  "ChatMessageActions.ThumbsDown",
  "Bad response",
  <ThumbDownIcon />,
);
export const ChatMessageActionsRetry = preset("ChatMessageActions.Retry", "Retry", <RetryIcon />);
export const ChatMessageActionsShare = preset("ChatMessageActions.Share", "Share", <ShareIcon />);
export const ChatMessageActionsMore = preset(
  "ChatMessageActions.More",
  "More",
  <DotsHorizontalIcon />,
);
