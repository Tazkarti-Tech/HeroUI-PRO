"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {dom} from "@heroui/react";

import {cx} from "../../utils/cx.ts";

export type ItemCardVariant = "default" | "secondary" | "tertiary" | "outline" | "transparent";

export interface ItemCardProps
  extends ComponentPropsWithRef<"div">, Pick<DOMRenderProps<"div", undefined>, "render"> {
  /** @default "default" */
  variant?: ItemCardVariant;
}

function ItemCardRoot({className, variant = "default", ...props}: ItemCardProps) {
  return (
    <dom.div
      className={cx("item-card", `item-card--${variant}`, className)}
      data-slot="item-card"
      {...props}
    />
  );
}
ItemCardRoot.displayName = "ItemCard";

function ItemCardIcon({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("item-card__icon", className)} data-slot="item-card-icon" {...props} />;
}
ItemCardIcon.displayName = "ItemCard.Icon";

function ItemCardContent({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div className={cx("item-card__content", className)} data-slot="item-card-content" {...props} />
  );
}
ItemCardContent.displayName = "ItemCard.Content";

function ItemCardTitle({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span className={cx("item-card__title", className)} data-slot="item-card-title" {...props} />
  );
}
ItemCardTitle.displayName = "ItemCard.Title";

function ItemCardDescription({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("item-card__description", className)}
      data-slot="item-card-description"
      {...props}
    />
  );
}
ItemCardDescription.displayName = "ItemCard.Description";

function ItemCardAction({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div className={cx("item-card__action", className)} data-slot="item-card-action" {...props} />
  );
}
ItemCardAction.displayName = "ItemCard.Action";

export const ItemCard = Object.assign(ItemCardRoot, {
  Action: ItemCardAction,
  Content: ItemCardContent,
  Description: ItemCardDescription,
  Icon: ItemCardIcon,
  Root: ItemCardRoot,
  Title: ItemCardTitle,
});
