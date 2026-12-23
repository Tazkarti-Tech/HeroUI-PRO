"use client";

import type {ItemCardVariant} from "../item-card/item-card.tsx";
import type {ComponentPropsWithRef, CSSProperties} from "react";

import {createContext, use, useId} from "react";

import {cx} from "../../utils/cx.ts";
import {flattenChildren, isElementOf} from "../../utils/children.ts";

const GroupContext = createContext<{titleId?: string}>({});

export interface ItemCardGroupProps extends ComponentPropsWithRef<"div"> {
  /** @default "list" */
  layout?: "list" | "grid";
  /** @default "default" */
  variant?: ItemCardVariant;
  /** Grid columns when `layout` is `"grid"`. @default 2 */
  columns?: 2 | 3;
}

function ItemCardGroupRoot({
  children,
  className,
  columns = 2,
  layout = "list",
  style,
  variant = "default",
  ...props
}: ItemCardGroupProps) {
  const titleId = useId();
  const parts = flattenChildren(children);
  const headers = parts.filter((part) => isElementOf(part, ItemCardGroupHeader));
  const cards = parts.filter((part) => !isElementOf(part, ItemCardGroupHeader));
  const isNamed = props["aria-label"] != null || props["aria-labelledby"] != null;

  return (
    <GroupContext value={{titleId}}>
      <div
        aria-labelledby={!isNamed && headers.length > 0 ? titleId : undefined}
        className={cx("item-card-group-root", className)}
        data-slot="item-card-group"
        role="group"
        style={style}
        {...props}
      >
        {headers}
        <div
          className={cx(
            "item-card-group",
            `item-card-group--${variant}`,
            `item-card-group--${layout}`,
          )}
          style={
            layout === "grid"
              ? ({"--item-card-group-columns": columns} as CSSProperties)
              : undefined
          }
        >
          {cards}
        </div>
      </div>
    </GroupContext>
  );
}
ItemCardGroupRoot.displayName = "ItemCardGroup";

function ItemCardGroupHeader({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("item-card-group__header", className)}
      data-slot="item-card-group-header"
      {...props}
    />
  );
}
ItemCardGroupHeader.displayName = "ItemCardGroup.Header";

function ItemCardGroupTitle({className, ...props}: ComponentPropsWithRef<"h3">) {
  const {titleId} = use(GroupContext);

  return (
    <h3
      className={cx("item-card-group__title", className)}
      data-slot="item-card-group-title"
      id={titleId}
      {...props}
    />
  );
}
ItemCardGroupTitle.displayName = "ItemCardGroup.Title";

function ItemCardGroupDescription({className, ...props}: ComponentPropsWithRef<"p">) {
  return (
    <p
      className={cx("item-card-group__description", className)}
      data-slot="item-card-group-description"
      {...props}
    />
  );
}
ItemCardGroupDescription.displayName = "ItemCardGroup.Description";

export const ItemCardGroup = Object.assign(ItemCardGroupRoot, {
  Description: ItemCardGroupDescription,
  Header: ItemCardGroupHeader,
  Root: ItemCardGroupRoot,
  Title: ItemCardGroupTitle,
});
