import {
  ChatMessageAction,
  ChatMessageActionsCopy,
  ChatMessageActionsIcon,
  ChatMessageActionsMore,
  ChatMessageActionsRetry,
  ChatMessageActionsRoot,
  ChatMessageActionsShare,
  ChatMessageActionsThumbsDown,
  ChatMessageActionsThumbsUp,
} from "./chat-message-actions.tsx";

export * from "./chat-message-actions.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatMessageActions = Object.assign(ChatMessageActionsRoot, {
  Action: ChatMessageAction,
  Copy: ChatMessageActionsCopy,
  Icon: ChatMessageActionsIcon,
  More: ChatMessageActionsMore,
  Retry: ChatMessageActionsRetry,
  Root: ChatMessageActionsRoot,
  Share: ChatMessageActionsShare,
  ThumbsDown: ChatMessageActionsThumbsDown,
  ThumbsUp: ChatMessageActionsThumbsUp,
});
