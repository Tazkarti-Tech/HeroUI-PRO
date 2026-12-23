"use client";

import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {ToggleButtonProps, ToggleButtonRenderProps} from "react-aria-components";

import {ToggleButton} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";

export interface EmojiReactionButtonProps extends Omit<ToggleButtonProps, "children"> {
  ref?: Ref<HTMLButtonElement>;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Shows the reaction without letting anyone change it. */
  isReadOnly?: boolean;
  children?: ReactNode | ((values: ToggleButtonRenderProps) => ReactNode);
}

export function EmojiReactionButtonRoot({
  className,
  isReadOnly = false,
  size = "md",
  ...props
}: EmojiReactionButtonProps) {
  return (
    <ToggleButton
      className={composeClass(
        className,
        "emoji-reaction-button",
        `emoji-reaction-button--${size}`,
      )}
      data-readonly={isReadOnly ? "true" : undefined}
      data-slot="emoji-reaction-button"
      {...props}
      // A button that cannot be used should not take a stop in the tab order.
      {...(isReadOnly && {excludeFromTabOrder: true, isDisabled: true})}
    />
  );
}
EmojiReactionButtonRoot.displayName = "EmojiReactionButton";

export type EmojiReactionButtonEmojiProps = ComponentPropsWithRef<"span">;

export function EmojiReactionButtonEmoji({className, ...props}: EmojiReactionButtonEmojiProps) {
  return (
    <span
      className={cx("emoji-reaction-button__emoji", className)}
      data-slot="emoji-reaction-button-emoji"
      {...props}
    />
  );
}
EmojiReactionButtonEmoji.displayName = "EmojiReactionButton.Emoji";

export type EmojiReactionButtonCountProps = ComponentPropsWithRef<"span">;

export function EmojiReactionButtonCount({className, ...props}: EmojiReactionButtonCountProps) {
  return (
    <span
      className={cx("emoji-reaction-button__count", className)}
      data-slot="emoji-reaction-button-count"
      {...props}
    />
  );
}
EmojiReactionButtonCount.displayName = "EmojiReactionButton.Count";
