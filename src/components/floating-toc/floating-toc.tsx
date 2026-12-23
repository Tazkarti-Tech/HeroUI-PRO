"use client";

import type {ComponentPropsWithRef, CSSProperties, ReactNode} from "react";
import type {PopoverProps} from "react-aria-components";

import {createContext, use, useEffect, useMemo, useRef} from "react";
import {Popover, PreviewTrigger} from "react-aria-components";
import {mergeProps} from "react-aria/mergeProps";
import {useFocusable} from "react-aria/useFocusable";
import {useObjectRef} from "react-aria/useObjectRef";

import {composeClass, cx} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";

interface FloatingTocContextValue {
  isOpen: boolean;
  /** The next open came from the keyboard, so focus moves into the list. */
  focusOnOpen: React.RefObject<boolean>;
  placement: "left" | "right";
  setOpen: (open: boolean) => void;
  triggerMode: "hover" | "press";
  triggerRef: React.RefObject<HTMLSpanElement | null>;
}

const FloatingTocContext = createContext<FloatingTocContextValue | null>(null);

function useFloatingToc(part: string) {
  const context = use(FloatingTocContext);

  if (!context) throw new Error(`<${part}> must be used inside <FloatingToc>`);

  return context;
}

export interface FloatingTocProps {
  children?: ReactNode;
  /** Side of the page the bars sit on. @default "right" */
  placement?: "left" | "right";
  /** Touch always opens on tap. @default "hover" */
  triggerMode?: "hover" | "press";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Milliseconds before opening on hover. @default 200 */
  openDelay?: number;
  /** Milliseconds before closing after the pointer or focus leaves. @default 300 */
  closeDelay?: number;
}

function FloatingTocRoot({
  children,
  closeDelay = 300,
  defaultOpen = false,
  onOpenChange,
  open,
  openDelay = 200,
  placement = "right",
  triggerMode = "hover",
}: FloatingTocProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const focusOnOpen = useRef(false);
  const context = useMemo(
    () => ({focusOnOpen, isOpen, placement, setOpen, triggerMode, triggerRef}),
    [isOpen, placement, setOpen, triggerMode],
  );

  return (
    <FloatingTocContext value={context}>
      {triggerMode === "hover" ? (
        <PreviewTrigger
          closeDelay={closeDelay}
          delay={openDelay}
          isOpen={isOpen}
          onOpenChange={setOpen}
        >
          {children}
        </PreviewTrigger>
      ) : (
        children
      )}
    </FloatingTocContext>
  );
}
FloatingTocRoot.displayName = "FloatingToc";

function FloatingTocTrigger({className, ref, ...props}: ComponentPropsWithRef<"span">) {
  const {focusOnOpen, isOpen, placement, setOpen, triggerMode, triggerRef} =
    useFloatingToc("FloatingToc.Trigger");
  const spanRef = useObjectRef(ref);
  const {focusableProps} = useFocusable({}, spanRef);
  const pointerType = useRef("");
  const isPress = triggerMode === "press";

  return (
    <span
      ref={(node) => {
        spanRef.current = node;
        triggerRef.current = node;
      }}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-label="Table of contents"
      {...mergeProps(isPress ? {} : focusableProps, props, {
        onClick: () => {
          // A mouse in hover mode already has the panel open under the pointer.
          if (!isPress && pointerType.current === "mouse") return;
          setOpen(!isOpen);
        },
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          focusOnOpen.current = !isOpen;
          setOpen(!isOpen);
        },
        onPointerDown: (event: React.PointerEvent) => {
          pointerType.current = event.pointerType;
        },
      })}
      className={cx("floating-toc__trigger", className)}
      data-placement={placement}
      data-slot="floating-toc-trigger"
      role="button"
      tabIndex={0}
    />
  );
}
FloatingTocTrigger.displayName = "FloatingToc.Trigger";

const levelStyle = (level: number | undefined, style: CSSProperties | undefined) =>
  level === undefined ? style : ({"--floating-toc-level": level, ...style} as CSSProperties);

export interface FloatingTocBarProps extends ComponentPropsWithRef<"span"> {
  /** Marks the section in view. */
  active?: boolean;
  /** Nesting depth, 1 is the top level. Deeper bars are shorter. */
  level?: number;
}

function FloatingTocBar({active, className, level, style, ...props}: FloatingTocBarProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("floating-toc__bar", className)}
      data-active={active || undefined}
      data-level={level}
      data-slot="floating-toc-bar"
      style={levelStyle(level, style)}
      {...props}
    />
  );
}
FloatingTocBar.displayName = "FloatingToc.Bar";

export interface FloatingTocContentProps extends Omit<
  PopoverProps,
  "defaultOpen" | "isOpen" | "onOpenChange" | "triggerRef"
> {
  ref?: React.Ref<HTMLElement>;
}

function FloatingTocContent({
  "aria-label": ariaLabel = "Table of contents",
  children,
  className,
  offset = 8,
  placement: placementProp,
  ref,
  ...props
}: FloatingTocContentProps) {
  const {focusOnOpen, isOpen, placement, setOpen, triggerMode, triggerRef} =
    useFloatingToc("FloatingToc.Content");
  const contentRef = useObjectRef(ref);
  const isPress = triggerMode === "press";

  useEffect(() => {
    if (!isOpen) return;
    const content = contentRef.current;
    const active = content?.querySelector<HTMLElement>("[data-active]");

    // In a long list the current section would otherwise be out of sight.
    if (content && active) {
      const top = active.offsetTop - (content.clientHeight - active.offsetHeight) / 2;

      content.scrollTop = Math.max(0, top);
    }
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      (active ?? content?.querySelector<HTMLElement>("button, a"))?.focus({preventScroll: true});
    }
    if (!isPress) return;

    // The panel is not modal, so the page stays scrollable and a press outside closes it.
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (content?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown, true);

    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [contentRef, focusOnOpen, isOpen, isPress, setOpen, triggerRef]);

  return (
    <Popover
      ref={contentRef}
      aria-label={ariaLabel}
      className={composeClass(className, "floating-toc__content")}
      data-slot="floating-toc-content"
      offset={offset}
      placement={placementProp ?? (placement === "right" ? "left" : "right")}
      {...(isPress && {
        isNonModal: true,
        isOpen,
        onOpenChange: setOpen,
        shouldCloseOnInteractOutside: (element: Element) => !triggerRef.current?.contains(element),
        triggerRef,
      })}
      {...props}
    >
      {children}
    </Popover>
  );
}
FloatingTocContent.displayName = "FloatingToc.Content";

export interface FloatingTocItemProps extends ComponentPropsWithRef<"button"> {
  /** Marks the section in view. */
  active?: boolean;
  /** Nesting depth, 1 is the top level. Deeper items are indented. */
  level?: number;
}

function FloatingTocItem({active, className, level, style, ...props}: FloatingTocItemProps) {
  return (
    <button
      aria-current={active ? "location" : undefined}
      className={cx("floating-toc__item", className)}
      data-active={active || undefined}
      data-level={level}
      data-slot="floating-toc-item"
      style={levelStyle(level, style)}
      type="button"
      {...props}
    />
  );
}
FloatingTocItem.displayName = "FloatingToc.Item";

export const FloatingToc = Object.assign(FloatingTocRoot, {
  Bar: FloatingTocBar,
  Content: FloatingTocContent,
  Item: FloatingTocItem,
  Root: FloatingTocRoot,
  Trigger: FloatingTocTrigger,
});
