import {
  ChatSourceIcon,
  ChatSourcePreview,
  ChatSourceRoot,
  ChatSourceTitle,
  ChatSourceTrigger,
  ChatSourcesContent,
  ChatSourcesList,
  ChatSourcesRoot,
  ChatSourcesTrigger,
} from "./chat-source.tsx";

export * from "./chat-source.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatSource = Object.assign(ChatSourceRoot, {
  Icon: ChatSourceIcon,
  Preview: ChatSourcePreview,
  Root: ChatSourceRoot,
  Title: ChatSourceTitle,
  Trigger: ChatSourceTrigger,
});

export const ChatSources = Object.assign(ChatSourcesRoot, {
  Content: ChatSourcesContent,
  List: ChatSourcesList,
  Root: ChatSourcesRoot,
  Trigger: ChatSourcesTrigger,
});
