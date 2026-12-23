"use client";

import type {TooltipButtonProps} from "../../utils/tooltip-button.tsx";
import type {ComponentPropsWithRef, RefObject} from "react";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {composeClass, cx} from "../../utils/cx.ts";
import {ArrowDownIcon} from "../../utils/icons.tsx";
import {TooltipButton} from "../../utils/tooltip-button.tsx";

export type ChatConversationScrollBehavior = "instant" | "smooth";

export interface UseChatConversationReturn {
  /** Whether the content is taller than the view. */
  hasOverflow: boolean;
  isAtBottom: boolean;
  /** Scrolls to the bottom and follows new content again. @default "smooth" */
  scrollToBottom: (behavior?: ChatConversationScrollBehavior) => void;
}

interface ContextValue extends UseChatConversationReturn {
  contentRef: RefObject<HTMLDivElement | null>;
  viewRef: RefObject<HTMLDivElement | null>;
}

const ChatConversationContext = createContext<ContextValue | null>(null);

function useConversation() {
  const context = useContext(ChatConversationContext);

  if (!context) throw new Error("This only works inside a ChatConversation");

  return context;
}

export function useChatConversation(): UseChatConversationReturn {
  const {hasOverflow, isAtBottom, scrollToBottom} = useConversation();

  return {hasOverflow, isAtBottom, scrollToBottom};
}

/** Closer to the end than this counts as the end. */
const BOTTOM_DISTANCE = 16;

export interface ChatConversationProps extends ComponentPropsWithRef<"div"> {
  /** How to scroll to the end when it first shows. @default "smooth" */
  initial?: ChatConversationScrollBehavior;
  /** How to scroll along when the content grows. @default "smooth" */
  resize?: ChatConversationScrollBehavior;
}

export function ChatConversationRoot({
  children,
  className,
  initial = "smooth",
  ref,
  resize = "smooth",
  ...props
}: ChatConversationProps) {
  const viewRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // Whether new content moves the view. The reader decides that by scrolling.
  const isFollowing = useRef(true);
  const last = useRef({height: 0, top: 0});
  const [position, setPosition] = useState({hasOverflow: false, isAtBottom: true, isAtTop: true});

  const measure = useCallback(() => {
    const view = viewRef.current;

    if (!view) return;
    const {clientHeight, scrollHeight, scrollTop} = view;
    const next = {
      hasOverflow: scrollHeight > clientHeight + 1,
      isAtBottom: scrollHeight - clientHeight - scrollTop <= BOTTOM_DISTANCE,
      isAtTop: scrollTop <= 1,
    };

    setPosition((current) =>
      current.hasOverflow === next.hasOverflow &&
      current.isAtBottom === next.isAtBottom &&
      current.isAtTop === next.isAtTop
        ? current
        : next,
    );

    return next;
  }, []);

  const scrollToBottom = useCallback((behavior: ChatConversationScrollBehavior = "smooth") => {
    const view = viewRef.current;

    if (!view) return;
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    isFollowing.current = true;
    view.scrollTo({behavior: isCalm ? "instant" : behavior, top: view.scrollHeight});
  }, []);

  const behaviors = useRef({initial, resize});

  behaviors.current = {initial, resize};

  useLayoutEffect(() => {
    const view = viewRef.current!;

    scrollToBottom(behaviors.current.initial);
    measure();
    let isFirst = true;
    const observer = new ResizeObserver(() => {
      // The first call only reports the size that is already known.
      if (isFollowing.current && !isFirst) scrollToBottom(behaviors.current.resize);
      isFirst = false;
      measure();
    });

    observer.observe(view);
    if (contentRef.current) observer.observe(contentRef.current);

    return () => observer.disconnect();
  }, [measure, scrollToBottom]);

  // Stops following at the first turn of the wheel, move of the finger or key. Waiting for the scroll
  // event would be too late, because text that arrives in between would pull the view back.
  useEffect(() => {
    const view = viewRef.current!;
    let touchY = 0;
    const leave = () => {
      if (view.scrollTop > 0) isFollowing.current = false;
    };
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) leave();
    };
    const onKeyDown = ({key, target}: KeyboardEvent) => {
      const isTyping = (target as Element).closest("input, textarea, select, [contenteditable]");

      if (["ArrowUp", "Home", "PageUp"].includes(key) && !isTyping) leave();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;

      if (y > touchY) leave();
      touchY = y;
    };

    view.addEventListener("wheel", onWheel, {passive: true});
    view.addEventListener("keydown", onKeyDown);
    view.addEventListener("touchstart", onTouchStart, {passive: true});
    view.addEventListener("touchmove", onTouchMove, {passive: true});

    return () => {
      view.removeEventListener("wheel", onWheel);
      view.removeEventListener("keydown", onKeyDown);
      view.removeEventListener("touchstart", onTouchStart);
      view.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  const onScroll = () => {
    const {scrollHeight, scrollTop} = viewRef.current!;
    const isUp = scrollTop < last.current.top;
    // Content that gets shorter moves the view up too, without the reader.
    const isByReader = isUp && scrollHeight >= last.current.height;

    last.current = {height: scrollHeight, top: scrollTop};
    const next = measure();

    if (next?.isAtBottom && !isUp) isFollowing.current = true;
    else if (isByReader) isFollowing.current = false;
  };

  const context = useMemo(
    () => ({
      contentRef,
      hasOverflow: position.hasOverflow,
      isAtBottom: position.isAtBottom,
      scrollToBottom,
      viewRef,
    }),
    [position.hasOverflow, position.isAtBottom, scrollToBottom],
  );

  return (
    <ChatConversationContext value={context}>
      <div
        ref={mergeRefs(viewRef, ref)}
        aria-live="polite"
        className={cx("chat-conversation", className)}
        data-at-bottom={position.isAtBottom || undefined}
        data-at-top={position.isAtTop || undefined}
        data-slot="chat-conversation"
        role="log"
        tabIndex={0}
        {...props}
        onScroll={(event) => {
          onScroll();
          props.onScroll?.(event);
        }}
      >
        {children}
      </div>
    </ChatConversationContext>
  );
}
ChatConversationRoot.displayName = "ChatConversation";

export type ChatConversationContentProps = ComponentPropsWithRef<"div">;

export function ChatConversationContent({className, ref, ...props}: ChatConversationContentProps) {
  const {contentRef} = useConversation();

  return (
    <div
      ref={mergeRefs(contentRef, ref)}
      className={cx("chat-conversation__content", className)}
      data-slot="chat-conversation-content"
      {...props}
    />
  );
}
ChatConversationContent.displayName = "ChatConversation.Content";

export type ChatConversationScrollButtonProps = TooltipButtonProps;

export function ChatConversationScrollButton({
  children,
  className,
  onPress,
  ...props
}: ChatConversationScrollButtonProps) {
  const {hasOverflow, isAtBottom, scrollToBottom, viewRef} = useConversation();
  const isVisible = hasOverflow && !isAtBottom;

  return (
    <div
      aria-hidden={!isVisible || undefined}
      className="chat-conversation__scroll-button-container"
      data-slot="chat-conversation-scroll-button-container"
      data-state={isVisible ? "visible" : "hidden"}
    >
      <TooltipButton
        isIconOnly
        aria-label="Scroll to bottom"
        className={composeClass(className, "chat-conversation__scroll-button")}
        data-slot="chat-conversation-scroll-button"
        isDisabled={!isVisible}
        size="sm"
        variant="tertiary"
        {...props}
        onPress={(event) => {
          const view = viewRef.current;

          // The button is about to hide. The focus moves to where the arrow keys scroll, and it does so
          // first, because losing the focus of a hidden button would end the smooth scroll.
          view?.setAttribute("data-quiet-focus", "");
          view?.focus({preventScroll: true});
          view?.addEventListener("blur", () => view.removeAttribute("data-quiet-focus"), {
            once: true,
          });
          scrollToBottom();
          onPress?.(event);
        }}
      >
        {children ?? <ArrowDownIcon />}
      </TooltipButton>
    </div>
  );
}
ChatConversationScrollButton.displayName = "ChatConversation.ScrollButton";
