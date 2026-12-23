import {
  ChatConversationContent,
  ChatConversationRoot,
  ChatConversationScrollButton,
} from "./chat-conversation.tsx";

export * from "./chat-conversation.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatConversation = Object.assign(ChatConversationRoot, {
  Content: ChatConversationContent,
  Root: ChatConversationRoot,
  ScrollButton: ChatConversationScrollButton,
});
