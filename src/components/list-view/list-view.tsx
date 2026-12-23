"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {GridListItemProps, GridListProps} from "react-aria-components";

import {Checkbox, dom} from "@heroui/react";
import {createContext, useContext} from "react";
import {
  Button,
  GridList,
  GridListItem,
  ListLayout,
  Virtualizer,
  composeRenderProps,
} from "react-aria-components";
import {useIsSSR} from "react-aria/SSRProvider";

import {composeClass, cx} from "../../utils/cx.ts";
import {GripIcon} from "../../utils/icons.tsx";

type ListViewVariant = "primary" | "secondary";

const ListViewContext = createContext<{variant: ListViewVariant}>({variant: "primary"});

export interface ListViewRootProps<T> extends GridListProps<T> {
  ref?: Ref<HTMLDivElement>;
  /** @default "primary" */
  variant?: ListViewVariant;
  /** Only draws the rows in view, for long lists. Give the list a height. @default false */
  virtualized?: boolean;
  /** The estimated height of a row in pixels, for `virtualized`. @default 48 */
  rowHeight?: number;
}

export function ListViewRoot<T extends object>({
  className,
  renderEmptyState,
  rowHeight = 48,
  selectionMode = "none",
  variant = "primary",
  virtualized = false,
  ...props
}: ListViewRootProps<T>) {
  // React Aria writes every row into the HTML of a server, also the ones out of view. For thousands
  // of rows that takes seconds, so they wait for the browser.
  const isWaiting = useIsSSR() && virtualized;
  const list = (
    <GridList<T>
      className={composeClass(className, "list-view", `list-view--${variant}`)}
      data-slot="list-view"
      data-virtualized={virtualized || undefined}
      renderEmptyState={(state) =>
        isWaiting ? null : (
          <div className="list-view__empty-state" data-slot="list-view-empty-state">
            {renderEmptyState?.(state) ?? "No items"}
          </div>
        )
      }
      selectionMode={selectionMode}
      {...props}
      {...(isWaiting && {children: null, items: undefined})}
    />
  );

  return (
    <ListViewContext value={{variant}}>
      {virtualized ? (
        <Virtualizer
          layout={ListLayout}
          layoutOptions={{
            estimatedRowHeight: rowHeight,
            // Padding in CSS would push the rows out on the other side.
            padding: variant === "primary" ? 4 : 0,
          }}
        >
          {list}
        </Virtualizer>
      ) : (
        list
      )}
    </ListViewContext>
  );
}
ListViewRoot.displayName = "ListView";

export interface ListViewItemProps<T = object> extends GridListItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function ListViewItem<T extends object>({
  children,
  className,
  textValue,
  ...props
}: ListViewItemProps<T>) {
  const {variant} = useContext(ListViewContext);

  return (
    <GridListItem<T>
      className={composeRenderProps(className, (resolved, {id, state}) =>
        cx(
          "list-view__item",
          state.collection.getFirstKey() === id && "list-view__item--first",
          state.collection.getLastKey() === id && "list-view__item--last",
          resolved,
        ),
      )}
      data-slot="list-view-item"
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      {...props}
    >
      {(values) => (
        <>
          {values.allowsDragging ? (
            <Button className="list-view__drag-handle" slot="drag">
              <GripIcon />
            </Button>
          ) : null}
          {values.selectionMode !== "none" && values.selectionBehavior === "toggle" ? (
            <span className="list-view__selection-cell" data-slot="list-view-selection-cell">
              <Checkbox
                slot="selection"
                variant={variant === "primary" ? "secondary" : "primary"}
              >
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Content>
              </Checkbox>
            </span>
          ) : null}
          {typeof children === "function" ? children(values) : children}
        </>
      )}
    </GridListItem>
  );
}
ListViewItem.displayName = "ListView.Item";

type DivProps = ComponentPropsWithRef<"div"> & DOMRenderProps<"div", undefined>;

export type ListViewItemContentProps = DivProps;

export function ListViewItemContent({className, ...props}: ListViewItemContentProps) {
  return (
    <dom.div
      className={cx("list-view__item-content", className)}
      data-slot="list-view-item-content"
      {...props}
    />
  );
}
ListViewItemContent.displayName = "ListView.ItemContent";

type SpanProps = ComponentPropsWithRef<"span"> & DOMRenderProps<"span", undefined>;

export type ListViewTitleProps = SpanProps;

export function ListViewTitle({className, ...props}: ListViewTitleProps) {
  return (
    <dom.span className={cx("list-view__title", className)} data-slot="list-view-title" {...props} />
  );
}
ListViewTitle.displayName = "ListView.Title";

export type ListViewDescriptionProps = SpanProps;

export function ListViewDescription({className, ...props}: ListViewDescriptionProps) {
  return (
    <dom.span
      className={cx("list-view__description", className)}
      data-slot="list-view-description"
      {...props}
    />
  );
}
ListViewDescription.displayName = "ListView.Description";

export type ListViewItemActionProps = DivProps & {children?: ReactNode};

export function ListViewItemAction({className, ...props}: ListViewItemActionProps) {
  return (
    <dom.div
      className={cx("list-view__item-action", className)}
      data-slot="list-view-item-action"
      {...props}
    />
  );
}
ListViewItemAction.displayName = "ListView.ItemAction";
