"use client";

import type {ButtonProps} from "@heroui/react";
import type {
  ComponentPropsWithRef,
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  Ref,
  RefObject,
} from "react";

import {Button, ScrollShadow} from "@heroui/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {useLocale} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {composeClass, cx} from "../../utils/cx.ts";
import {
  CloseIcon,
  DotsHorizontalIcon,
  FileIcon,
  GripIcon,
  SteerIcon,
} from "../../utils/icons.tsx";

type DivProps = ComponentPropsWithRef<"div">;

export interface PromptInputQueueProps extends DivProps {
  /** When the buttons of a row show. @default "hover" */
  actionsVisibility?: "always" | "hover";
}

/** Prompts that wait for the running answer, above the composer. */
export function PromptInputQueueRoot({
  actionsVisibility = "hover",
  className,
  ...props
}: PromptInputQueueProps) {
  return (
    <div
      className={cx("prompt-input__queue", className)}
      data-actions-visibility={actionsVisibility}
      data-slot="prompt-input-queue"
      {...props}
    />
  );
}
PromptInputQueueRoot.displayName = "PromptInput.Queue";

type Axis = "x" | "y";

interface Drag {
  /** Where the row was, and where it would go. */
  from: number;
  to: number;
  /** How far the pointer moved. */
  offset: number;
  /** The space that the row leaves behind. */
  space: number;
}

interface ListContextValue {
  axis: Axis;
  canReorder: boolean;
  drag: Drag | null;
  move: (from: number, to: number) => void;
  setDrag: (drag: Drag | null) => void;
  values: readonly unknown[];
}

const ListContext = createContext<ListContextValue>({
  axis: "y",
  canReorder: false,
  drag: null,
  move: () => {},
  setDrag: () => {},
  values: [],
});

export interface PromptInputQueueListProps<T> extends Omit<ComponentPropsWithRef<"ul">, "values"> {
  /** The values of the rows. With `onReorder`, their order can be changed. */
  values?: T[];
  onReorder?: (values: T[]) => void;
  /** @default "y" */
  axis?: Axis;
}

export function PromptInputQueueList<T>({
  axis = "y",
  className,
  onReorder,
  values,
  ...props
}: PromptInputQueueListProps<T>) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState("");
  const context = useMemo<ListContextValue>(
    () => ({
      axis,
      canReorder: !!values && !!onReorder,
      drag,
      move: (from, to) => {
        if (!values || !onReorder || from === to || to < 0 || to >= values.length) return;
        const next = [...values];

        next.splice(to, 0, ...next.splice(from, 1));
        onReorder(next);
        setMessage(`Moved to position ${to + 1} of ${values.length}`);
      },
      setDrag,
      values: values ?? [],
    }),
    [axis, drag, onReorder, values],
  );

  return (
    <ListContext value={context}>
      <ScrollShadow
        hideScrollBar
        className="prompt-input__queue-list"
        data-slot="prompt-input-queue-list"
        orientation={axis === "x" ? "horizontal" : "vertical"}
        size={24}
      >
        <ul
          className={cx("prompt-input__queue-list-items", className)}
          data-axis={axis}
          data-dragging={!!drag || undefined}
          data-slot="prompt-input-queue-list-items"
          {...props}
        />
      </ScrollShadow>
      <span aria-live="polite" className="prompt-input__queue-announcer" role="status">
        {message}
      </span>
    </ListContext>
  );
}
PromptInputQueueList.displayName = "PromptInput.Queue.List";

interface ItemContextValue {
  index: number;
  ref: RefObject<HTMLLIElement | null>;
}

const ItemContext = createContext<ItemContextValue | null>(null);

export interface PromptInputQueueItemProps<T> extends Omit<ComponentPropsWithRef<"li">, "value"> {
  /** The entry of `values` that the row stands for. */
  value?: T;
}

export function PromptInputQueueItemRoot<T>({
  className,
  ref,
  style,
  value,
  ...props
}: PromptInputQueueItemProps<T>) {
  const {axis, drag, values} = useContext(ListContext);
  const itemRef = useRef<HTMLLIElement>(null);
  const index = value === undefined ? -1 : values.indexOf(value);
  const context = useMemo(() => ({index, ref: itemRef}), [index]);
  const isDragged = !!drag && drag.from === index;
  let shift = 0;

  if (drag && isDragged) shift = drag.offset;
  // The rows between the old and the new place make room.
  else if (drag && index > drag.from && index <= drag.to) shift = -drag.space;
  else if (drag && index < drag.from && index >= drag.to) shift = drag.space;

  return (
    <ItemContext value={context}>
      <li
        ref={mergeRefs(itemRef, ref)}
        className={cx("prompt-input__queue-item", className)}
        data-dragging={isDragged || undefined}
        data-slot="prompt-input-queue-item"
        style={
          drag
            ? ({
                transform: axis === "x" ? `translateX(${shift}px)` : `translateY(${shift}px)`,
                ...style,
              } as CSSProperties)
            : style
        }
        {...props}
      />
    </ItemContext>
  );
}
PromptInputQueueItemRoot.displayName = "PromptInput.Queue.Item";

type ButtonPropsWithRef = ButtonProps & {ref?: Ref<HTMLButtonElement>};

export type PromptInputQueueItemHandleProps = ButtonPropsWithRef;

/** Moves its row by dragging, or with the arrow keys. */
export function PromptInputQueueItemHandle({
  children,
  className,
  onKeyDown,
  ref,
  ...props
}: PromptInputQueueItemHandleProps) {
  const {axis, canReorder, drag, move, setDrag} = useContext(ListContext);
  const item = useContext(ItemContext);
  const {direction} = useLocale();
  const handleRef = useRef<HTMLButtonElement>(null);
  const [isFocusLost, setFocusLost] = useState(false);
  const stop = useRef<() => void>(undefined);
  const index = item?.index ?? -1;

  useEffect(() => () => stop.current?.(), []);

  // The browser drops the focus of an element that moves to another place in the page.
  useLayoutEffect(() => {
    if (!isFocusLost) return;
    handleRef.current?.focus();
    setFocusLost(false);
  }, [index, isFocusLost]);

  const start = (event: PointerEvent<HTMLElement>) => {
    const row = item?.ref.current;
    const list = row?.parentElement;

    if (!canReorder || !row || !list || index < 0 || event.button !== 0 || drag) return;
    const isAcross = axis === "x";
    const position = (e: {clientX: number; clientY: number}) => (isAcross ? e.clientX : e.clientY);
    const boxes = [...list.children].map((child) => {
      const {bottom, left, right, top} = child.getBoundingClientRect();

      return isAcross ? {end: right, start: left} : {end: bottom, start: top};
    });
    const own = boxes[index]!;
    // In right-to-left text, a row of items starts at the right.
    const isReversed = isAcross && direction === "rtl";
    const neighbour = boxes[index + 1] ?? boxes[index - 1];
    const gap = neighbour
      ? Math.max(0, Math.max(neighbour.start - own.end, own.start - neighbour.end))
      : 0;
    const space = (own.end - own.start + gap) * (isReversed ? -1 : 1);
    const origin = position(event);
    const {pointerId} = event;
    let last: Drag = {from: index, offset: 0, space, to: index};

    // Stops the page from scrolling under a finger, and text from being selected.
    event.preventDefault();
    handleRef.current?.focus();

    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const offset = position(e) - origin;
      const middle = (own.start + own.end) / 2 + offset;
      let to = index;

      boxes.forEach((box, i) => {
        const center = (box.start + box.end) / 2;
        const isPassed = isReversed ? middle < center : middle > center;

        if (i > index && isPassed) to = Math.max(to, i);
        if (i < index && !isPassed) to = Math.min(to, i);
      });
      last = {from: index, offset, space, to};
      setDrag(last);
    };
    const finish = (isDone: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      stop.current = undefined;
      setDrag(null);
      if (isDone && last.to !== last.from) {
        setFocusLost(true);
        move(last.from, last.to);
      }
    };
    const onUp = (e: globalThis.PointerEvent) => {
      if (e.pointerId === pointerId) finish(true);
    };
    const onCancel = (e: globalThis.PointerEvent) => {
      if (e.pointerId === pointerId) finish(false);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    stop.current = () => finish(false);
  };

  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    const isBack = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const isNext = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const [previousKey, nextKey] = axis === "x" ? [isBack, isNext] : ["ArrowUp", "ArrowDown"];
    const step = event.key === nextKey ? 1 : event.key === previousKey ? -1 : 0;

    if (!canReorder || index < 0 || step === 0) return;
    event.preventDefault();
    event.stopPropagation();
    setFocusLost(true);
    move(index, index + step);
  };

  return (
    <span
      className="prompt-input__queue-item-handle-area"
      onKeyDownCapture={onKey}
      onPointerDownCapture={start}
    >
      <Button
        ref={mergeRefs(handleRef, ref)}
        isIconOnly
        aria-label="Reorder queue item"
        className={composeClass(className, "prompt-input__queue-item-handle")}
        data-slot="prompt-input-queue-item-handle"
        size="sm"
        variant="ghost"
        onKeyDown={onKeyDown}
        {...props}
      >
        {children ?? <GripIcon className="prompt-input__queue-icon" />}
      </Button>
    </span>
  );
}
PromptInputQueueItemHandle.displayName = "PromptInput.Queue.Item.Handle";

export type PromptInputQueueItemBodyProps = DivProps;

export function PromptInputQueueItemBody({className, ...props}: PromptInputQueueItemBodyProps) {
  return (
    <div
      className={cx("prompt-input__queue-item-body", className)}
      data-slot="prompt-input-queue-item-body"
      {...props}
    />
  );
}
PromptInputQueueItemBody.displayName = "PromptInput.Queue.Item.Body";

type SpanProps = ComponentPropsWithRef<"span">;

export type PromptInputQueueItemIconProps = SpanProps;

export function PromptInputQueueItemIcon({
  children,
  className,
  ...props
}: PromptInputQueueItemIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("prompt-input__queue-item-icon", className)}
      data-slot="prompt-input-queue-item-icon"
      {...props}
    >
      {children ?? <FileIcon className="prompt-input__queue-icon" />}
    </span>
  );
}
PromptInputQueueItemIcon.displayName = "PromptInput.Queue.Item.Icon";

export type PromptInputQueueItemContentProps = SpanProps;

export function PromptInputQueueItemContent({
  className,
  ...props
}: PromptInputQueueItemContentProps) {
  return (
    <span
      className={cx("prompt-input__queue-item-content", className)}
      data-slot="prompt-input-queue-item-content"
      {...props}
    />
  );
}
PromptInputQueueItemContent.displayName = "PromptInput.Queue.Item.Content";

export type PromptInputQueueItemDescriptionProps = DivProps;

export function PromptInputQueueItemDescription({
  className,
  ...props
}: PromptInputQueueItemDescriptionProps) {
  return (
    <div
      className={cx("prompt-input__queue-item-description", className)}
      data-slot="prompt-input-queue-item-description"
      {...props}
    />
  );
}
PromptInputQueueItemDescription.displayName = "PromptInput.Queue.Item.Description";

export type PromptInputQueueItemAttachmentsProps = DivProps;

export function PromptInputQueueItemAttachments({
  className,
  ...props
}: PromptInputQueueItemAttachmentsProps) {
  return (
    <div
      className={cx("prompt-input__queue-item-attachments", className)}
      data-slot="prompt-input-queue-item-attachments"
      {...props}
    />
  );
}
PromptInputQueueItemAttachments.displayName = "PromptInput.Queue.Item.Attachments";

export interface PromptInputQueueItemAttachmentsOverflowProps extends SpanProps {
  hiddenCount: number;
  /** @default "files" */
  noun?: string;
}

export function PromptInputQueueItemAttachmentsOverflow({
  children,
  className,
  hiddenCount,
  noun = "files",
  ...props
}: PromptInputQueueItemAttachmentsOverflowProps) {
  if (hiddenCount <= 0) return null;

  return (
    <span
      className={cx("prompt-input__queue-item-attachments-overflow", className)}
      data-slot="prompt-input-queue-item-attachments-overflow"
      {...props}
    >
      {children ?? `+${hiddenCount} ${noun}`}
    </span>
  );
}
PromptInputQueueItemAttachmentsOverflow.displayName = "PromptInput.Queue.Item.AttachmentsOverflow";

export type PromptInputQueueItemActionsProps = DivProps;

export function PromptInputQueueItemActions({
  className,
  ...props
}: PromptInputQueueItemActionsProps) {
  return (
    <div
      className={cx("prompt-input__queue-item-actions", className)}
      data-slot="prompt-input-queue-item-actions"
      {...props}
    />
  );
}
PromptInputQueueItemActions.displayName = "PromptInput.Queue.Item.Actions";

export type PromptInputQueueItemRemoveProps = ButtonPropsWithRef;

export function PromptInputQueueItemRemove({
  children,
  className,
  ...props
}: PromptInputQueueItemRemoveProps) {
  return (
    <Button
      isIconOnly
      aria-label="Remove from queue"
      className={composeClass(className, "prompt-input__queue-item-button")}
      data-slot="prompt-input-queue-item-remove"
      size="sm"
      variant="ghost"
      {...props}
    >
      {children ?? <CloseIcon className="prompt-input__queue-icon" />}
    </Button>
  );
}
PromptInputQueueItemRemove.displayName = "PromptInput.Queue.Item.Remove";

export type PromptInputQueueItemMoreProps = ButtonPropsWithRef;

export function PromptInputQueueItemMore({
  children,
  className,
  ...props
}: PromptInputQueueItemMoreProps) {
  return (
    <Button
      isIconOnly
      aria-label="More actions"
      className={composeClass(className, "prompt-input__queue-item-button")}
      data-slot="prompt-input-queue-item-more"
      size="sm"
      variant="ghost"
      {...props}
    >
      {children ?? <DotsHorizontalIcon className="prompt-input__queue-icon" />}
    </Button>
  );
}
PromptInputQueueItemMore.displayName = "PromptInput.Queue.Item.More";

export type PromptInputQueueItemActionProps = ButtonPropsWithRef;

/** Without content, it sends the prompt into the running answer. */
export function PromptInputQueueItemAction({
  children,
  className,
  ...props
}: PromptInputQueueItemActionProps) {
  return (
    <Button
      className={composeClass(className, "prompt-input__queue-item-button")}
      data-slot="prompt-input-queue-item-action"
      size="sm"
      variant="ghost"
      {...props}
    >
      {children ?? (
        <>
          <SteerIcon className="prompt-input__queue-steer-arrow" />
          Steer
        </>
      )}
    </Button>
  );
}
PromptInputQueueItemAction.displayName = "PromptInput.Queue.Item.Action";
