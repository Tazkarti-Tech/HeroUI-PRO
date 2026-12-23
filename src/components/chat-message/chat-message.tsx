"use client";

import type {ComponentPropsWithRef} from "react";

import {Avatar} from "@heroui/react";

import {cx} from "../../utils/cx.ts";

type DivProps = ComponentPropsWithRef<"div">;

export type ChatMessageUserProps = DivProps;

export function ChatMessageUser({className, ...props}: ChatMessageUserProps) {
  return (
    <div className={cx("chat-message--user", className)} data-slot="chat-message-user" {...props} />
  );
}
ChatMessageUser.displayName = "ChatMessage.User";

export interface ChatMessageAssistantProps extends DivProps {
  /** `card` puts the turn on a card. @default "default" */
  variant?: "card" | "default";
}

export function ChatMessageAssistant({
  className,
  variant = "default",
  ...props
}: ChatMessageAssistantProps) {
  return (
    <div
      className={cx(
        "chat-message--assistant",
        variant === "card" && "chat-message--card",
        className,
      )}
      data-slot="chat-message-assistant"
      data-variant={variant}
      {...props}
    />
  );
}
ChatMessageAssistant.displayName = "ChatMessage.Assistant";

export interface ChatMessageAvatarProps extends Omit<DivProps, "children" | "color"> {
  alt?: string;
  /** Text without an image, such as initials. */
  fallback?: string;
  src?: string;
  /** `false` leaves the space free, for a second message of the same sender. @default true */
  show?: boolean;
}

export function ChatMessageAvatar({
  alt,
  className,
  fallback,
  show = true,
  src,
  ...props
}: ChatMessageAvatarProps) {
  if (!show) {
    return (
      <div
        aria-hidden="true"
        className={cx("chat-message__avatar-spacer", className)}
        data-slot="chat-message-avatar-spacer"
        {...props}
      />
    );
  }

  return (
    <div
      className={cx("chat-message__avatar", className)}
      data-slot="chat-message-avatar"
      {...props}
    >
      <Avatar size="sm">
        {src ? <Avatar.Image alt={alt} src={src} /> : null}
        <Avatar.Fallback>{fallback}</Avatar.Fallback>
      </Avatar>
    </div>
  );
}
ChatMessageAvatar.displayName = "ChatMessage.Avatar";

export type ChatMessageBodyProps = DivProps;

export function ChatMessageBody({className, ...props}: ChatMessageBodyProps) {
  return (
    <div className={cx("chat-message__body", className)} data-slot="chat-message-body" {...props} />
  );
}
ChatMessageBody.displayName = "ChatMessage.Body";

export type ChatMessageBubbleProps = DivProps;

export function ChatMessageBubble({className, ...props}: ChatMessageBubbleProps) {
  return (
    <div
      className={cx("chat-message__bubble", className)}
      data-slot="chat-message-bubble"
      {...props}
    />
  );
}
ChatMessageBubble.displayName = "ChatMessage.Bubble";

export type ChatMessageContentProps = DivProps;

export function ChatMessageContent({className, ...props}: ChatMessageContentProps) {
  return (
    <div
      className={cx("chat-message__content", className)}
      data-slot="chat-message-content"
      {...props}
    />
  );
}
ChatMessageContent.displayName = "ChatMessage.Content";

export type ChatMessageMediaProps = DivProps;

export function ChatMessageMedia({className, ...props}: ChatMessageMediaProps) {
  return (
    <div
      className={cx("chat-message__media", className)}
      data-slot="chat-message-media"
      {...props}
    />
  );
}
ChatMessageMedia.displayName = "ChatMessage.Media";
