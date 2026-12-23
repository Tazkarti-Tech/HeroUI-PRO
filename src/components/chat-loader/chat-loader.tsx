"use client";

import type {ComponentPropsWithRef} from "react";

import {Skeleton} from "@heroui/react";
import {createContext, use} from "react";

import {cx} from "../../utils/cx.ts";

type ChatLoaderSize = "sm" | "md" | "lg";

const SizeContext = createContext<ChatLoaderSize>("md");
const modifier = (base: string, size: ChatLoaderSize) => cx(base, size !== "md" && `${base}--${size}`);

export interface ChatLoaderSkeletonProps extends ComponentPropsWithRef<"div"> {
  /** Status text announced while the skeleton shows. */
  label?: string;
  /** @default "md" */
  size?: ChatLoaderSize;
}

function ChatLoaderSkeleton({
  children,
  className,
  label,
  size = "md",
  ...props
}: ChatLoaderSkeletonProps) {
  return (
    <SizeContext value={size}>
      <div
        aria-hidden={label ? undefined : true}
        className={cx("chat-loader__skeleton", className)}
        data-slot="chat-loader-skeleton"
        role={label ? "status" : undefined}
        {...props}
      >
        {label ? <span className="chat-loader__label">{label}</span> : null}
        {children ?? (
          <>
            <ChatLoaderSkeletonAvatar />
            <ChatLoaderSkeletonBlock>
              <ChatLoaderSkeletonLine />
              <ChatLoaderSkeletonLine style={{width: "85%"}} />
              <ChatLoaderSkeletonLine style={{width: "55%"}} />
            </ChatLoaderSkeletonBlock>
          </>
        )}
      </div>
    </SizeContext>
  );
}
ChatLoaderSkeleton.displayName = "ChatLoader.Skeleton";

function ChatLoaderSkeletonAvatar({className, ...props}: ComponentPropsWithRef<typeof Skeleton>) {
  return (
    <Skeleton
      className={cx(modifier("chat-loader__skeleton-avatar", use(SizeContext)), className)}
      data-slot="chat-loader-skeleton-avatar"
      {...props}
    />
  );
}
ChatLoaderSkeletonAvatar.displayName = "ChatLoader.SkeletonAvatar";

function ChatLoaderSkeletonBlock({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("chat-loader__skeleton-block", className)}
      data-slot="chat-loader-skeleton-block"
      {...props}
    />
  );
}
ChatLoaderSkeletonBlock.displayName = "ChatLoader.SkeletonBlock";

function ChatLoaderSkeletonLine({className, ...props}: ComponentPropsWithRef<typeof Skeleton>) {
  return (
    <Skeleton
      className={cx(modifier("chat-loader__skeleton-line", use(SizeContext)), className)}
      data-slot="chat-loader-skeleton-line"
      {...props}
    />
  );
}
ChatLoaderSkeletonLine.displayName = "ChatLoader.SkeletonLine";

export const ChatLoader = {
  Skeleton: ChatLoaderSkeleton,
  SkeletonAvatar: ChatLoaderSkeletonAvatar,
  SkeletonBlock: ChatLoaderSkeletonBlock,
  SkeletonLine: ChatLoaderSkeletonLine,
};
