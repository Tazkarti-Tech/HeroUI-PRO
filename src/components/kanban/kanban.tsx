"use client";

import type {DOMRenderProps, ScrollShadowProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, Ref, RefObject} from "react";
import type {
  ButtonProps,
  DropIndicatorProps,
  GridListItemProps,
  GridListProps,
} from "react-aria-components";

import {ScrollShadow, dom} from "@heroui/react";
import {createContext, useContext, useLayoutEffect, useMemo, useRef} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {Button, DropIndicator, GridList, GridListItem} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {GripIcon} from "../../utils/icons.tsx";

type KanbanSize = "sm" | "md" | "lg";

const KanbanContext = createContext<{size: KanbanSize}>({size: "md"});

export interface KanbanRootProps extends Omit<ScrollShadowProps, "size"> {
  /** The width of the columns and the size of the cards. @default "md" */
  size?: KanbanSize;
}

export function KanbanRoot({
  className,
  orientation = "horizontal",
  size = "md",
  ...props
}: KanbanRootProps) {
  const context = useMemo(() => ({size}), [size]);

  return (
    <KanbanContext value={context}>
      <ScrollShadow
        className={cx("kanban", `kanban--${size}`, className)}
        data-slot="kanban"
        orientation={orientation}
        {...props}
      />
    </KanbanContext>
  );
}
KanbanRoot.displayName = "Kanban";

export type KanbanColumnProps = ComponentPropsWithRef<"section">;

export function KanbanColumn({className, ...props}: KanbanColumnProps) {
  return (
    <section className={cx("kanban__column", className)} data-slot="kanban-column" {...props} />
  );
}
KanbanColumn.displayName = "Kanban.Column";

type DivProps = ComponentPropsWithRef<"div"> & DOMRenderProps<"div", undefined>;
type SpanProps = ComponentPropsWithRef<"span"> & DOMRenderProps<"span", undefined>;

export type KanbanColumnBodyProps = DivProps;

export function KanbanColumnBody({className, ...props}: KanbanColumnBodyProps) {
  return (
    <dom.div
      className={cx("kanban__column-body", className)}
      data-slot="kanban-column-body"
      {...props}
    />
  );
}
KanbanColumnBody.displayName = "Kanban.ColumnBody";

export type KanbanColumnHeaderProps = ComponentPropsWithRef<"header">;

export function KanbanColumnHeader({className, ...props}: KanbanColumnHeaderProps) {
  return (
    <header
      className={cx("kanban__column-header", className)}
      data-slot="kanban-column-header"
      {...props}
    />
  );
}
KanbanColumnHeader.displayName = "Kanban.ColumnHeader";

export type KanbanColumnActionsProps = DivProps;

export function KanbanColumnActions({className, ...props}: KanbanColumnActionsProps) {
  return (
    <dom.div
      className={cx("kanban__column-actions", className)}
      data-slot="kanban-column-actions"
      {...props}
    />
  );
}
KanbanColumnActions.displayName = "Kanban.ColumnActions";

export type KanbanColumnIndicatorProps = SpanProps;

/** A dot in the current text colour, or a place for an icon. */
export function KanbanColumnIndicator({
  children,
  className,
  ...props
}: KanbanColumnIndicatorProps) {
  return (
    <dom.span
      aria-hidden
      className={cx("kanban__column-indicator", className)}
      data-has-icon={children ? true : undefined}
      data-slot="kanban-column-indicator"
      {...props}
    >
      {children}
    </dom.span>
  );
}
KanbanColumnIndicator.displayName = "Kanban.ColumnIndicator";

export type KanbanColumnTitleProps = ComponentPropsWithRef<"h3">;

export function KanbanColumnTitle({children, className, ...props}: KanbanColumnTitleProps) {
  return (
    <h3 className={cx("kanban__column-title", className)} data-slot="kanban-column-title" {...props}>
      {children}
    </h3>
  );
}
KanbanColumnTitle.displayName = "Kanban.ColumnTitle";

export type KanbanColumnCountProps = SpanProps;

export function KanbanColumnCount({className, ...props}: KanbanColumnCountProps) {
  return (
    <dom.span
      className={cx("kanban__column-count", className)}
      data-slot="kanban-column-count"
      {...props}
    />
  );
}
KanbanColumnCount.displayName = "Kanban.ColumnCount";

export interface KanbanCardListProps<T> extends GridListProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function KanbanCardList<T extends object>({
  className,
  ref,
  renderEmptyState,
  selectionMode = "none",
  ...props
}: KanbanCardListProps<T>) {
  const {size} = useContext(KanbanContext);
  const listRef = useRef<HTMLDivElement>(null);

  useSmoothReorder(listRef, props.items);

  return (
    <GridList<T>
      ref={mergeRefs(ref, listRef)}
      className={composeClass(className, "kanban__card-list", `kanban__card-list--${size}`)}
      data-slot="kanban-card-list"
      renderEmptyState={(state) => (
        <div className="kanban__empty" data-slot="kanban-empty">
          {renderEmptyState?.(state) ?? "No cards"}
        </div>
      )}
      selectionMode={selectionMode}
      {...props}
    />
  );
}
KanbanCardList.displayName = "Kanban.CardList";

/** Cards glide from their old place in the column to the new one. */
function useSmoothReorder(listRef: RefObject<HTMLElement | null>, items: unknown) {
  const tops = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const canMove = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, number>();

    for (const card of listRef.current?.querySelectorAll<HTMLElement>(".kanban__card") ?? []) {
      const key = card.dataset.key ?? "";
      const before = tops.current.get(key);

      next.set(key, card.offsetTop);
      if (canMove && before !== undefined && before !== card.offsetTop) {
        card.animate?.(
          [{transform: `translateY(${before - card.offsetTop}px)`}, {transform: "none"}],
          {duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)"},
        );
      }
    }
    tops.current = next;
  }, [items, listRef]);
}

export interface KanbanCardProps<T = object> extends GridListItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function KanbanCard<T extends object>({
  children,
  className,
  textValue,
  ...props
}: KanbanCardProps<T>) {
  const {size} = useContext(KanbanContext);

  return (
    <GridListItem<T>
      className={composeClass(className, "kanban__card", `kanban__card--${size}`)}
      data-slot="kanban-card"
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      {...props}
    >
      {(values) => (
        <div
          className={cx("kanban__card-content", `kanban__card-content--${size}`)}
          data-slot="kanban-card-content"
        >
          {typeof children === "function" ? children(values) : children}
        </div>
      )}
    </GridListItem>
  );
}
KanbanCard.displayName = "Kanban.Card";

export interface KanbanDropIndicatorProps extends DropIndicatorProps {
  ref?: Ref<HTMLElement>;
  /** In pixels. `useKanbanCardPlaceholder` sets it to the height of the dragged card. */
  height?: number;
}

export function KanbanDropIndicator({
  className,
  height,
  style,
  ...props
}: KanbanDropIndicatorProps) {
  const size = height === undefined ? undefined : {"--kanban-drop-height": `${height}px`};

  return (
    <DropIndicator
      className={composeClass(className, "kanban__drop-indicator")}
      data-slot="kanban-drop-indicator"
      style={
        typeof style === "function"
          ? (values) => ({...(size as CSSProperties), ...style(values)})
          : {...(size as CSSProperties), ...style}
      }
      {...props}
    />
  );
}
KanbanDropIndicator.displayName = "Kanban.DropIndicator";

export interface KanbanDragHandleProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
}

/** Lets people move a card with the keyboard. It shows up once the card has the focus. */
export function KanbanDragHandle({children, className, ...props}: KanbanDragHandleProps) {
  return (
    <Button
      className={composeClass(className, "kanban__drag-handle")}
      data-slot="kanban-drag-handle"
      slot="drag"
      {...props}
    >
      {children ?? <GripIcon />}
    </Button>
  );
}
KanbanDragHandle.displayName = "Kanban.DragHandle";

export type KanbanScrollShadowProps = ScrollShadowProps;

export function KanbanScrollShadow({className, ...props}: KanbanScrollShadowProps) {
  return (
    <ScrollShadow
      className={cx("kanban__scroll-shadow", className)}
      data-slot="kanban-scroll-shadow"
      {...props}
    />
  );
}
KanbanScrollShadow.displayName = "Kanban.ScrollShadow";
