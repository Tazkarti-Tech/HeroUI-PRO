"use client";

import type {LeavingItem} from "./use-leaving.ts";
import type {ComponentPropsWithRef, CSSProperties, Key, ReactElement, ReactNode, Ref} from "react";
import type {ButtonProps as AriaButtonProps} from "react-aria-components";

import {
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {Button} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronRightIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

import {AttachmentGroupContext, AttachmentPlaceContext} from "./group-context.ts";
import {useLeaving} from "./use-leaving.ts";

interface StackContextValue {
  count: number;
  isExpanded: boolean;
  itemsId: string;
  toggle: () => void;
  toggleRef: Ref<HTMLButtonElement>;
}

const StackContext = createContext<StackContextValue | null>(null);

export interface ChatAttachmentGroupProps extends ComponentPropsWithRef<"div"> {
  /** What a stack holds. @default "files" */
  kind?: "files" | "images";
  /** @default false */
  defaultExpanded?: boolean;
  /** Whether a stack is open as a list. */
  isExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
}

/** A row of attachments, or with a toggle in it, a pile that opens to a list. */
export function ChatAttachmentGroupRoot({
  children,
  className,
  defaultExpanded = false,
  isExpanded: isExpandedProp,
  kind = "files",
  onExpandedChange,
  ref,
  style,
  ...props
}: ChatAttachmentGroupProps) {
  const [isExpanded, setExpanded] = useControllable(
    isExpandedProp,
    defaultExpanded,
    onExpandedChange,
  );
  const nodes = flattenChildren(children);
  const toggle = nodes.find((node) => isElementOf(node, ChatAttachmentGroupToggle));
  const isStack = !!toggle;
  const elements = nodes.filter(
    (node): node is ReactElement => isValidElement(node) && node !== toggle,
  );
  const {drop, items, settle} = useLeaving(elements);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);
  const itemsId = useId();
  const [message, setMessage] = useState("");
  const pending = useRef<string[]>([]);

  const announce = useCallback((text: string) => {
    pending.current.push(text);
    if (pending.current.length > 1) return;
    // Changes from the same render become one message.
    queueMicrotask(() => {
      setMessage(pending.current.join(". "));
      pending.current = [];
    });
  }, []);

  // A closed stack has no reachable cards, so the focus must not stay in one.
  useLayoutEffect(() => {
    if (isStack && !isExpanded && itemsRef.current?.contains(document.activeElement)) {
      toggleRef.current?.focus();
    }
  }, [isExpanded, isStack]);

  const group = useMemo(() => ({announce, isExpanded, isStack}), [announce, isExpanded, isStack]);
  const count = elements.length;
  const stack = useMemo(
    () => ({count, isExpanded, itemsId, toggle: () => setExpanded(!isExpanded), toggleRef}),
    [count, isExpanded, itemsId, setExpanded],
  );
  const presence = (item: LeavingItem) => (
    <Presence
      key={item.element.key}
      drop={drop}
      isEntering={item.isEntering}
      isExiting={item.isExiting}
      itemKey={item.element.key}
      settle={settle}
    >
      {item.element}
    </Presence>
  );
  const columns = kind === "images" ? 2 : 1;
  // An attachment on its way out keeps the place it had, on top of the ones that move up.
  let position = -1;

  return (
    <AttachmentGroupContext value={group}>
      <StackContext value={isStack ? stack : null}>
        <div
          ref={ref}
          className={cx(
            "chat-attachment-group",
            isStack && "chat-attachment-group--stack",
            className,
          )}
          data-expanded={(isStack && isExpanded) || undefined}
          data-kind={isStack ? kind : undefined}
          data-pile={(isStack && !isExpanded) || undefined}
          data-slot="chat-attachment-group"
          style={
            isStack
              ? ({
                  "--chat-attachment-group-rows": Math.max(1, Math.ceil(count / columns)),
                  ...style,
                } as CSSProperties)
              : style
          }
          {...props}
        >
          {isStack ? (
            <>
              <div
                ref={itemsRef}
                className="chat-attachment-group__items"
                id={itemsId}
                inert={!isExpanded}
              >
                {items.map((item) => {
                  if (!item.isExiting) position++;
                  const index = Math.max(0, position);

                  return (
                    <div
                      key={item.element.key}
                      className="chat-attachment-group__item"
                      style={
                        {
                          "--chat-attachment-group-column": index % columns,
                          "--chat-attachment-group-depth": Math.max(0, count - 1 - index),
                          "--chat-attachment-group-row": Math.floor(index / columns),
                        } as CSSProperties
                      }
                    >
                      {presence(item)}
                    </div>
                  );
                })}
              </div>
              {toggle}
            </>
          ) : (
            items.map(presence)
          )}
          <span aria-live="polite" className="chat-attachment-group__announcer" role="status">
            {message}
          </span>
        </div>
      </StackContext>
    </AttachmentGroupContext>
  );
}
ChatAttachmentGroupRoot.displayName = "ChatAttachmentGroup";

interface PresenceProps {
  children: ReactElement;
  drop: (key: Key | null) => void;
  isEntering: boolean;
  isExiting: boolean;
  itemKey: Key | null;
  settle: (key: Key | null) => void;
}

const CONTROLS = "a[href], button:not(:disabled)";

/** Waits for the animations of an attachment that was added or removed. */
function Presence({
  children,
  drop,
  isEntering,
  isExiting,
  itemKey,
  settle,
}: PresenceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const place = useMemo(() => ({isEntering, isExiting, ref}), [isEntering, isExiting]);

  useLayoutEffect(() => {
    if (!isExiting) return;
    const node = ref.current;
    const focused = document.activeElement;

    if (!node || !focused || !node.contains(focused)) return;
    // Read from the page, because the refs of parents are not set yet at this point.
    const group = node.closest("[data-slot='chat-attachment-group']") ?? node;
    const controls = [...group.querySelectorAll<HTMLElement>(CONTROLS)].filter(
      (control) => control === focused || !control.closest("[inert]"),
    );
    const index = controls.indexOf(focused as HTMLElement);

    (controls[index + 1] ?? controls[index - 1])?.focus();
  }, [isExiting]);

  useLayoutEffect(() => {
    if (!isEntering && !isExiting) return;
    let isCancelled = false;
    const animations = ref.current?.getAnimations?.() ?? [];

    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (isCancelled) return;
      if (isExiting) drop(itemKey);
      else settle(itemKey);
    });

    return () => {
      isCancelled = true;
    };
  }, [drop, isEntering, isExiting, itemKey, settle]);

  return <AttachmentPlaceContext value={place}>{children}</AttachmentPlaceContext>;
}

export interface ChatAttachmentGroupToggleRenderProps {
  count: number;
  isExpanded: boolean;
}

export interface ChatAttachmentGroupToggleProps extends Omit<AriaButtonProps, "children"> {
  /** A function is called for both states, which fade into each other. */
  children?: ReactNode | ((renderProps: ChatAttachmentGroupToggleRenderProps) => ReactNode);
  ref?: Ref<HTMLButtonElement>;
}

const toggleLabel = ({count, isExpanded}: ChatAttachmentGroupToggleRenderProps) =>
  isExpanded ? "Show less" : `See all ${count}`;

export function ChatAttachmentGroupToggle({
  children = toggleLabel,
  className,
  onPress,
  ref,
  ...props
}: ChatAttachmentGroupToggleProps) {
  const stack = useContext(StackContext);

  if (!stack) return null;
  const {count, isExpanded, itemsId, toggle, toggleRef} = stack;

  return (
    <Button
      ref={mergeRefs(toggleRef, ref)}
      aria-controls={itemsId}
      aria-expanded={isExpanded}
      className={composeClass(className, "chat-attachment-group__toggle")}
      data-slot="chat-attachment-group-toggle"
      onPress={(event) => {
        onPress?.(event);
        toggle();
      }}
      {...props}
    >
      {[false, true].map((state) => (
        <span
          key={String(state)}
          aria-hidden={state !== isExpanded || undefined}
          className="chat-attachment-group__toggle-label"
          data-current={state === isExpanded || undefined}
          data-expanded={state || undefined}
        >
          {typeof children === "function" ? children({count, isExpanded: state}) : children}
          <ChevronRightIcon className="chat-attachment-group__toggle-indicator" />
        </span>
      ))}
    </Button>
  );
}
ChatAttachmentGroupToggle.displayName = "ChatAttachmentGroup.Toggle";
