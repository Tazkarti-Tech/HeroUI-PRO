import {
  EmojiReactionButtonCount,
  EmojiReactionButtonEmoji,
  EmojiReactionButtonRoot,
} from "./emoji-reaction-button.tsx";

export * from "./emoji-reaction-button.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const EmojiReactionButton = Object.assign(EmojiReactionButtonRoot, {
  Count: EmojiReactionButtonCount,
  Emoji: EmojiReactionButtonEmoji,
  Root: EmojiReactionButtonRoot,
});
