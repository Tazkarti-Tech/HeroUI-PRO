import {
  ChatMessageAction,
  ChatMessageActionsRoot,
} from "../chat-message-actions/chat-message-actions.tsx";
import {
  ChatMessageAssistant,
  ChatMessageAvatar,
  ChatMessageBody,
  ChatMessageBubble,
  ChatMessageContent,
  ChatMessageMedia,
  ChatMessageUser,
} from "./chat-message.tsx";

export * from "./chat-message.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatMessage = {
  Action: ChatMessageAction,
  Actions: ChatMessageActionsRoot,
  Assistant: ChatMessageAssistant,
  Avatar: ChatMessageAvatar,
  Body: ChatMessageBody,
  Bubble: ChatMessageBubble,
  Content: ChatMessageContent,
  Media: ChatMessageMedia,
  User: ChatMessageUser,
};
