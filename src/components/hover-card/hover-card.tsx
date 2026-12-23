"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";
import type {OverlayArrowProps, PopoverProps} from "react-aria-components";

import {useLayoutEffect, useState} from "react";
import {OverlayArrow, Popover, PreviewTrigger} from "react-aria-components";
import {mergeProps} from "react-aria/mergeProps";
import {useFocusable} from "react-aria/useFocusable";
import {useObjectRef} from "react-aria/useObjectRef";

import {composeClass, cx} from "../../utils/cx.ts";

export interface HoverCardProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Milliseconds before opening. @default 700 */
  openDelay?: number;
  /** Milliseconds before closing. @default 300 */
  closeDelay?: number;
  /** @default false */
  isDisabled?: boolean;
}

function HoverCardRoot({
  children,
  closeDelay = 300,
  defaultOpen,
  isDisabled = false,
  onOpenChange,
  open,
  openDelay = 700,
}: HoverCardProps) {
  return (
    <PreviewTrigger
      closeDelay={closeDelay}
      defaultOpen={defaultOpen}
      delay={openDelay}
      isDisabled={isDisabled}
      isOpen={isDisabled ? false : open}
      onOpenChange={onOpenChange}
    >
      {children}
    </PreviewTrigger>
  );
}
HoverCardRoot.displayName = "HoverCard";

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

/**
 * Wraps any content. When the content has its own link or button that stays the tab stop,
 * otherwise the wrapper becomes focusable so keyboard users can open the card too.
 */
function HoverCardTrigger({children, className, ref, ...props}: ComponentPropsWithRef<"span">) {
  const triggerRef = useObjectRef(ref);
  const [ownsFocus, setOwnsFocus] = useState(true);
  const {focusableProps} = useFocusable({}, triggerRef);
  const {onFocus} = focusableProps;

  useLayoutEffect(() => {
    setOwnsFocus(!triggerRef.current?.querySelector(FOCUSABLE));
  }, [children, triggerRef]);

  return (
    <span
      ref={triggerRef}
      {...mergeProps(props, focusableProps, {
        className: cx("hover-card__trigger", className),
        "data-slot": "hover-card-trigger",
        role: ownsFocus ? "button" : undefined,
        tabIndex: ownsFocus ? 0 : undefined,
      })}
      // React Aria skips focus events of descendants, so a focused inner link is passed on as ours.
      onFocus={(event) => {
        props.onFocus?.(event);
        onFocus?.(ownsFocus ? event : {...event, target: event.currentTarget});
      }}
    >
      {children}
    </span>
  );
}
HoverCardTrigger.displayName = "HoverCard.Trigger";

export interface HoverCardContentProps extends Omit<
  PopoverProps,
  "defaultOpen" | "isOpen" | "onOpenChange" | "triggerRef"
> {
  ref?: React.Ref<HTMLElement>;
}

function HoverCardContent({
  className,
  offset = 8,
  placement = "top",
  ...props
}: HoverCardContentProps) {
  return (
    <Popover
      className={composeClass(className, "hover-card__content")}
      data-slot="hover-card-content"
      offset={offset}
      placement={placement}
      {...props}
    />
  );
}
HoverCardContent.displayName = "HoverCard.Content";

export interface HoverCardArrowProps extends Omit<OverlayArrowProps, "children"> {
  children?: ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

function HoverCardArrow({children, className, ...props}: HoverCardArrowProps) {
  return (
    <OverlayArrow
      className={composeClass(className, "hover-card__arrow")}
      data-slot="hover-card-arrow"
      {...props}
    >
      {children ?? (
        <svg aria-hidden="true" height="8" viewBox="0 0 16 8" width="16">
          <path d="M0 0c3 0 4 1.5 5.6 4.2C6.6 5.9 7.2 7 8 7s1.4-1.1 2.4-2.8C12 1.5 13 0 16 0Z" />
        </svg>
      )}
    </OverlayArrow>
  );
}
HoverCardArrow.displayName = "HoverCard.Arrow";

export const HoverCard = Object.assign(HoverCardRoot, {
  Arrow: HoverCardArrow,
  Content: HoverCardContent,
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
});
