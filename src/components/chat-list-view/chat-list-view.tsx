"use client";

import type {ListViewItemContentProps, ListViewItemProps, ListViewRootProps} from "../list-view/list-view.tsx";
import type {ComponentPropsWithRef} from "react";

import {composeClass, cx} from "../../utils/cx.ts";
import {ListViewItem, ListViewItemContent, ListViewRoot} from "../list-view/list-view.tsx";

export interface ChatListViewRootProps<T> extends ListViewRootProps<T> {
  /** @default "comfortable" */
  density?: "comfortable" | "compact";
}

export function ChatListViewRoot<T extends object>({
  className,
  density = "comfortable",
  ...props
}: ChatListViewRootProps<T>) {
  return (
    <ListViewRoot<T>
      className={composeClass(className, "chat-list-view", `chat-list-view--${density}`)}
      data-density={density}
      rowHeight={density === "compact" ? 36 : 56}
      // The selected chat is the open one, so a row needs no checkbox.
      selectionBehavior="replace"
      variant="secondary"
      {...props}
    />
  );
}
ChatListViewRoot.displayName = "ChatListView";

export type ChatListViewItemProps<T = object> = ListViewItemProps<T>;

export function ChatListViewItem<T extends object>({className, ...props}: ChatListViewItemProps<T>) {
  return <ListViewItem<T> className={composeClass(className, "chat-list-view__item")} {...props} />;
}
ChatListViewItem.displayName = "ChatListView.Item";

export type ChatListViewItemContentProps = ListViewItemContentProps;

export function ChatListViewItemContent({className, ...props}: ChatListViewItemContentProps) {
  return (
    <ListViewItemContent className={cx("chat-list-view__item-content", className)} {...props} />
  );
}
ChatListViewItemContent.displayName = "ChatListView.ItemContent";

type SpanProps = ComponentPropsWithRef<"span">;

function part(name: string, displayName: string) {
  const Part = ({className, ...props}: SpanProps) => (
    <span
      className={cx(`chat-list-view__${name}`, className)}
      data-slot={`chat-list-view-${name}`}
      {...props}
    />
  );

  Part.displayName = `ChatListView.${displayName}`;

  return Part;
}

export const ChatListViewIcon = part("icon", "Icon");
/** The column with the title and the preview. */
export const ChatListViewText = part("text", "Text");
export const ChatListViewTitle = part("title", "Title");
export const ChatListViewPreview = part("preview", "Preview");
/** The end of a row, such as a time or the number of unread messages. */
export const ChatListViewMeta = part("meta", "Meta");
