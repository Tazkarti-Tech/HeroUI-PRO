"use client";

import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {ButtonProps, LinkProps} from "react-aria-components";

import {createContext, useContext} from "react";
import {Button, Link} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {ArrowUpIcon} from "../../utils/icons.tsx";

export type PromptSuggestionVariant = "card" | "pill";

const VariantContext = createContext<PromptSuggestionVariant>("pill");

type DivProps = ComponentPropsWithRef<"div">;

export interface PromptSuggestionProps extends DivProps {
  /** @default "pill" */
  variant?: PromptSuggestionVariant;
}

export function PromptSuggestionRoot({
  className,
  variant = "pill",
  ...props
}: PromptSuggestionProps) {
  return (
    <VariantContext value={variant}>
      <div
        className={cx("prompt-suggestion", `prompt-suggestion--${variant}`, className)}
        data-slot="prompt-suggestion"
        {...props}
      />
    </VariantContext>
  );
}
PromptSuggestionRoot.displayName = "PromptSuggestion";

export function PromptSuggestionHeader({className, ...props}: DivProps) {
  return (
    <div
      className={cx("prompt-suggestion__header", className)}
      data-slot="prompt-suggestion-header"
      {...props}
    />
  );
}
PromptSuggestionHeader.displayName = "PromptSuggestion.Header";

export function PromptSuggestionTitle({className, ...props}: ComponentPropsWithRef<"h2">) {
  return (
    <h2
      className={cx("prompt-suggestion__title", className)}
      data-slot="prompt-suggestion-title"
      {...props}
    />
  );
}
PromptSuggestionTitle.displayName = "PromptSuggestion.Title";

export function PromptSuggestionDescription({className, ...props}: ComponentPropsWithRef<"p">) {
  return (
    <p
      className={cx("prompt-suggestion__description", className)}
      data-slot="prompt-suggestion-description"
      {...props}
    />
  );
}
PromptSuggestionDescription.displayName = "PromptSuggestion.Description";

export interface PromptSuggestionGroupProps extends ComponentPropsWithRef<"section"> {
  description?: ReactNode;
  label?: ReactNode;
}

export function PromptSuggestionGroup({
  children,
  className,
  description,
  label,
  ...props
}: PromptSuggestionGroupProps) {
  return (
    <section
      className={cx("prompt-suggestion__group", className)}
      data-slot="prompt-suggestion-group"
      {...props}
    >
      {label || description ? (
        <div className="prompt-suggestion__group-header">
          {label ? <h3 className="prompt-suggestion__group-label">{label}</h3> : null}
          {description ? (
            <p className="prompt-suggestion__group-description">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
PromptSuggestionGroup.displayName = "PromptSuggestion.Group";

export function PromptSuggestionItems({className, ...props}: DivProps) {
  const variant = useContext(VariantContext);

  return (
    <div
      className={cx(
        "prompt-suggestion__items",
        `prompt-suggestion__items--${variant}`,
        className,
      )}
      data-slot="prompt-suggestion-items"
      {...props}
    />
  );
}
PromptSuggestionItems.displayName = "PromptSuggestion.Items";

interface ItemOwnProps {
  children?: ReactNode;
  /** The arrow that a pill shows on hover. @default true */
  showEndIcon?: boolean;
}

export type PromptSuggestionItemProps = ItemOwnProps &
  (
    | (Omit<ButtonProps, "children"> & {href?: undefined; ref?: Ref<HTMLButtonElement>})
    | (Omit<LinkProps, "children" | "href"> & {href: string; ref?: Ref<HTMLAnchorElement>})
  );

export function PromptSuggestionItem({
  children,
  showEndIcon = true,
  ...props
}: PromptSuggestionItemProps) {
  const variant = useContext(VariantContext);
  const classes = ["prompt-suggestion__item", `prompt-suggestion__item--${variant}`];
  const content =
    variant === "pill" ? (
      <>
        <span className="prompt-suggestion__item-label">{children}</span>
        {showEndIcon ? <ArrowUpIcon className="prompt-suggestion__item-end-icon" /> : null}
      </>
    ) : (
      children
    );

  // Without an `href`, React Aria's Link would be a span that only looks like a button.
  return props.href === undefined ? (
    <Button
      data-slot="prompt-suggestion-item"
      {...props}
      className={composeClass(props.className, ...classes)}
    >
      {content}
    </Button>
  ) : (
    <Link
      data-slot="prompt-suggestion-item"
      {...props}
      className={composeClass(props.className, ...classes)}
    >
      {content}
    </Link>
  );
}
PromptSuggestionItem.displayName = "PromptSuggestion.Item";

/** Only holds elements that may be inside a button. */
function part(name: string, displayName: string) {
  const Part = ({className, ...props}: ComponentPropsWithRef<"span">) => (
    <span
      className={cx(`prompt-suggestion__item-${name}`, className)}
      data-slot={`prompt-suggestion-item-${name}`}
      {...props}
    />
  );

  Part.displayName = `PromptSuggestion.${displayName}`;

  return Part;
}

export const PromptSuggestionItemHeader = part("header", "ItemHeader");
export const PromptSuggestionItemTitle = part("title", "ItemTitle");
export const PromptSuggestionItemDescription = part("description", "ItemDescription");
export const PromptSuggestionItemMeta = part("meta", "ItemMeta");
export const PromptSuggestionItemTags = part("tags", "ItemTags");
export const PromptSuggestionItemFooter = part("footer", "ItemFooter");
