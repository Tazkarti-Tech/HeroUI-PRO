"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {dom} from "@heroui/react";

import {cx} from "../../utils/cx.ts";

export interface EmptyStateProps
  extends ComponentPropsWithRef<"div">, DOMRenderProps<"div", undefined> {
  /** @default "md" */
  size?: "sm" | "md" | "lg";
}

export function EmptyStateRoot({className, size = "md", ...props}: EmptyStateProps) {
  return (
    <dom.div
      className={cx("empty-state", `empty-state--${size}`, className)}
      data-slot="empty-state"
      {...props}
    />
  );
}
EmptyStateRoot.displayName = "EmptyState";

export type EmptyStateHeaderProps = ComponentPropsWithRef<"div">;

export function EmptyStateHeader({className, ...props}: EmptyStateHeaderProps) {
  return (
    <div className={cx("empty-state__header", className)} data-slot="empty-state-header" {...props} />
  );
}
EmptyStateHeader.displayName = "EmptyState.Header";

export interface EmptyStateMediaProps extends ComponentPropsWithRef<"div"> {
  /**
   * `icon` puts the child on a round background.
   * @default "default"
   */
  variant?: "default" | "icon";
}

export function EmptyStateMedia({className, variant = "default", ...props}: EmptyStateMediaProps) {
  return (
    <div
      className={cx("empty-state__media", className)}
      data-slot="empty-state-media"
      data-variant={variant}
      {...props}
    />
  );
}
EmptyStateMedia.displayName = "EmptyState.Media";

export type EmptyStateTitleProps = ComponentPropsWithRef<"h3">;

export function EmptyStateTitle({className, ...props}: EmptyStateTitleProps) {
  return (
    <h3 className={cx("empty-state__title", className)} data-slot="empty-state-title" {...props} />
  );
}
EmptyStateTitle.displayName = "EmptyState.Title";

export type EmptyStateDescriptionProps = ComponentPropsWithRef<"p">;

export function EmptyStateDescription({className, ...props}: EmptyStateDescriptionProps) {
  return (
    <p
      className={cx("empty-state__description", className)}
      data-slot="empty-state-description"
      {...props}
    />
  );
}
EmptyStateDescription.displayName = "EmptyState.Description";

export type EmptyStateContentProps = ComponentPropsWithRef<"div">;

export function EmptyStateContent({className, ...props}: EmptyStateContentProps) {
  return (
    <div
      className={cx("empty-state__content", className)}
      data-slot="empty-state-content"
      {...props}
    />
  );
}
EmptyStateContent.displayName = "EmptyState.Content";
