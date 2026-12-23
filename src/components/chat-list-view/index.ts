import {
  ChatListViewIcon,
  ChatListViewItem,
  ChatListViewItemContent,
  ChatListViewMeta,
  ChatListViewPreview,
  ChatListViewRoot,
  ChatListViewText,
  ChatListViewTitle,
} from "./chat-list-view.tsx";

export * from "./chat-list-view.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatListView = Object.assign(ChatListViewRoot, {
  Icon: ChatListViewIcon,
  Item: ChatListViewItem,
  ItemContent: ChatListViewItemContent,
  Meta: ChatListViewMeta,
  Preview: ChatListViewPreview,
  Root: ChatListViewRoot,
  Text: ChatListViewText,
  Title: ChatListViewTitle,
});
