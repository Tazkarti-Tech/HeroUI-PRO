"use client";

import type {
  DropdownItemIndicatorProps,
  DropdownItemProps,
  DropdownSectionProps,
  DropdownSubmenuIndicatorProps,
  DropdownSubmenuTriggerProps,
} from "@heroui/react";
import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref, RefObject} from "react";
import type {MenuProps, PopoverProps, SeparatorProps} from "react-aria-components";

import {Dropdown, dom} from "@heroui/react";
import {createContext, useContext, useEffect, useMemo, useRef} from "react";
import {Menu, Popover, Separator} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";

/** How long a finger has to rest before the menu opens, and how far it may move meanwhile. */
const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE = 10;

interface Point {
  x: number;
  y: number;
}

interface ContextMenuContextValue {
  /** An empty element at the click point, which the menu is placed against. */
  anchorRef: RefObject<HTMLSpanElement | null>;
  close: () => void;
  isDisabled: boolean;
  isOpen: boolean;
  openAt: (point: Point) => void;
  setOpen: (isOpen: boolean) => void;
}

const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

/** A submenu is placed by its parent item and closes together with it. */
const IsSubmenuContext = createContext(false);

function useContextMenu(part: string) {
  const context = useContext(ContextMenuContext);

  if (!context) throw new Error(`ContextMenu.${part} has to be inside a ContextMenu.`);

  return context;
}

export interface ContextMenuRootProps {
  children?: ReactNode;
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** @default false */
  isDisabled?: boolean;
}

export function ContextMenuRoot({
  children,
  defaultOpen = false,
  isDisabled = false,
  onOpenChange,
  open,
}: ContextMenuRootProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const context = useMemo<ContextMenuContextValue>(
    () => ({
      anchorRef,
      close: () => setOpen(false),
      isDisabled,
      isOpen: isOpen && !isDisabled,
      openAt: ({x, y}) => {
        const anchor = anchorRef.current;

        if (anchor) {
          anchor.style.left = `${x}px`;
          anchor.style.top = `${y}px`;
        }
        setOpen(true);
      },
      setOpen,
    }),
    [isDisabled, isOpen, setOpen],
  );

  return <ContextMenuContext value={context}>{children}</ContextMenuContext>;
}
ContextMenuRoot.displayName = "ContextMenu";

export type ContextMenuTriggerProps = ComponentPropsWithRef<"div"> &
  DOMRenderProps<"div", undefined>;

export function ContextMenuTrigger({
  children,
  className,
  onClickCapture,
  onContextMenu,
  onKeyDown,
  onPointerCancel,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  ...props
}: ContextMenuTriggerProps) {
  const {anchorRef, isDisabled, isOpen, openAt} = useContextMenu("Trigger");
  const longPress = useRef<{start: Point; timer: ReturnType<typeof setTimeout>} | null>(null);
  const wasLongPress = useRef(false);

  const stopLongPress = () => {
    clearTimeout(longPress.current?.timer);
    longPress.current = null;
  };

  useEffect(() => stopLongPress, []);

  /** Positions inside the trigger, so that the menu stays with it when the page scrolls. */
  const openFrom = (element: HTMLElement, clientX: number, clientY: number) => {
    const box = element.getBoundingClientRect();

    openAt({x: clientX - box.left - element.clientLeft, y: clientY - box.top - element.clientTop});
  };

  return (
    <dom.div
      className={cx("context-menu__trigger", className)}
      data-disabled={isDisabled || undefined}
      data-open={isOpen || undefined}
      data-slot="context-menu-trigger"
      onClickCapture={(event) => {
        onClickCapture?.(event);
        // Lifting the finger after a long press must not click what is under it.
        if (wasLongPress.current) {
          event.preventDefault();
          event.stopPropagation();
        }
        wasLongPress.current = false;
      }}
      onContextMenu={(event) => {
        onContextMenu?.(event);
        if (event.defaultPrevented || isDisabled) return;
        event.preventDefault();
        event.stopPropagation();
        stopLongPress();
        // Some touch browsers send this event as well, after the long press has opened the menu.
        if (wasLongPress.current) return;

        const {currentTarget} = event;

        // The keyboard shortcut has no pointer position.
        if (event.button !== 2 && event.clientX === 0 && event.clientY === 0) {
          openAt({x: currentTarget.clientWidth / 2, y: currentTarget.clientHeight / 2});
        } else {
          openFrom(currentTarget, event.clientX, event.clientY);
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || isDisabled) return;
        // macOS browsers have no shortcut of their own for this.
        if (event.key === "Enter" && event.ctrlKey && event.target === event.currentTarget) {
          event.preventDefault();
          openAt({x: event.currentTarget.clientWidth / 2, y: event.currentTarget.clientHeight / 2});
        }
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        stopLongPress();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        wasLongPress.current = false;
        if (isDisabled || event.pointerType === "mouse" || !event.isPrimary) return;

        const {clientX, clientY, currentTarget} = event;

        stopLongPress();
        longPress.current = {
          start: {x: clientX, y: clientY},
          timer: setTimeout(() => {
            wasLongPress.current = true;
            longPress.current = null;
            openFrom(currentTarget, clientX, clientY);
          }, LONG_PRESS_MS),
        };
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const start = longPress.current?.start;

        if (!start) return;
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > LONG_PRESS_MOVE) {
          stopLongPress();
        }
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        stopLongPress();
      }}
      {...props}
    >
      {children}
      <span ref={anchorRef} aria-hidden className="context-menu__anchor" />
    </dom.div>
  );
}
ContextMenuTrigger.displayName = "ContextMenu.Trigger";

export interface ContextMenuPopoverProps
  extends Omit<PopoverProps, "children" | "isOpen" | "triggerRef"> {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function ContextMenuPopover(props: ContextMenuPopoverProps) {
  const isSubmenu = useContext(IsSubmenuContext);

  return isSubmenu ? <SubmenuPopover {...props} /> : <RootPopover {...props} />;
}
ContextMenuPopover.displayName = "ContextMenu.Popover";

function RootPopover({
  children,
  className,
  offset = 2,
  onOpenChange,
  placement = "bottom start",
  ...props
}: ContextMenuPopoverProps) {
  const {anchorRef, isOpen, setOpen} = useContextMenu("Popover");

  return (
    <Popover
      className={composeClass(className, "context-menu__popover")}
      data-slot="context-menu-popover"
      isOpen={isOpen}
      offset={offset}
      placement={placement}
      triggerRef={anchorRef}
      onOpenChange={(open) => {
        onOpenChange?.(open);
        setOpen(open);
      }}
      {...props}
    >
      <IsSubmenuContext value>{children}</IsSubmenuContext>
    </Popover>
  );
}

function SubmenuPopover({className, ...props}: ContextMenuPopoverProps) {
  return (
    <Popover
      className={composeClass(className, "context-menu__popover")}
      data-slot="context-menu-popover"
      {...props}
    />
  );
}

export interface ContextMenuMenuProps<T> extends MenuProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function ContextMenuMenu<T extends object>({
  autoFocus = "first",
  className,
  onClose,
  ...props
}: ContextMenuMenuProps<T>) {
  const {close} = useContextMenu("Menu");

  return (
    <Menu<T>
      aria-label={props["aria-labelledby"] ? undefined : "Context menu"}
      // The menu opens on request, so focus belongs in it.
      autoFocus={autoFocus}
      className={composeClass(className, "context-menu__menu")}
      data-slot="context-menu-menu"
      onClose={onClose ?? close}
      {...props}
    />
  );
}
ContextMenuMenu.displayName = "ContextMenu.Menu";

export type ContextMenuItemProps = DropdownItemProps;

export function ContextMenuItem(props: ContextMenuItemProps) {
  return <Dropdown.Item {...props} />;
}
ContextMenuItem.displayName = "ContextMenu.Item";

export type ContextMenuItemIndicatorProps = DropdownItemIndicatorProps;

export function ContextMenuItemIndicator(props: ContextMenuItemIndicatorProps) {
  return <Dropdown.ItemIndicator {...props} />;
}
ContextMenuItemIndicator.displayName = "ContextMenu.ItemIndicator";

export type ContextMenuSectionProps = DropdownSectionProps;

export function ContextMenuSection(props: ContextMenuSectionProps) {
  return <Dropdown.Section {...props} />;
}
ContextMenuSection.displayName = "ContextMenu.Section";

export type ContextMenuSubmenuTriggerProps = DropdownSubmenuTriggerProps;

export function ContextMenuSubmenuTrigger(props: ContextMenuSubmenuTriggerProps) {
  return <Dropdown.SubmenuTrigger {...props} />;
}
ContextMenuSubmenuTrigger.displayName = "ContextMenu.SubmenuTrigger";

export type ContextMenuSubmenuIndicatorProps = DropdownSubmenuIndicatorProps;

export function ContextMenuSubmenuIndicator(props: ContextMenuSubmenuIndicatorProps) {
  return <Dropdown.SubmenuIndicator {...props} />;
}
ContextMenuSubmenuIndicator.displayName = "ContextMenu.SubmenuIndicator";

export type ContextMenuSeparatorProps = SeparatorProps;

export function ContextMenuSeparator({className, ...props}: ContextMenuSeparatorProps) {
  return (
    <Separator
      className={cx("context-menu__separator", className)}
      data-slot="context-menu-separator"
      {...props}
    />
  );
}
ContextMenuSeparator.displayName = "ContextMenu.Separator";
