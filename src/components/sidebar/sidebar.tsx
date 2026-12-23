"use client";

import type {Navigate} from "../../utils/navigation.ts";
import type {SidebarCollapsible, SidebarSide, SidebarVariant} from "./context.ts";
import type {
  ButtonProps,
  ScrollShadowProps,
  SeparatorProps,
  SheetBackdropProps,
  TooltipContentProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, ReactElement, ReactNode} from "react";

import {Button, ScrollShadow, Separator, Sheet, Tooltip} from "@heroui/react";
import {use, useCallback, useId, useLayoutEffect, useMemo, useState} from "react";
import {useLocale} from "react-aria-components";

import {savePanelState} from "../../utils/cookie.ts";
import {cx} from "../../utils/cx.ts";
import {PanelStartIcon} from "../../utils/icons.tsx";
import {useShortcut} from "../../utils/shortcut.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {useMediaQuery} from "../../utils/use-media-query.ts";
import {
  SidebarContext,
  SidebarGroupContext,
  SidebarLabelContext,
  SidebarSettingsContext,
  SidebarSurfaceContext,
  useSidebar,
} from "./context.ts";
import {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuActions,
  SidebarMenuChip,
  SidebarMenuHeader,
  SidebarMenuIcon,
  SidebarMenuIndicator,
  SidebarMenuItem,
  SidebarMenuItemContent,
  SidebarMenuLabel,
  SidebarMenuSection,
  SidebarMenuTrigger,
  SidebarSubmenu,
} from "./sidebar-menu.tsx";
import {SidebarPage, SidebarPages} from "./sidebar-pages.tsx";

export interface SidebarProviderProps extends ComponentPropsWithRef<"div"> {
  open?: boolean;
  /** @default true */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `left` is the start side, so it moves to the right in right-to-left layouts. @default "left" */
  side?: SidebarSide;
  /** @default "sidebar" */
  variant?: SidebarVariant;
  /** Collapses to an icon rail, off the screen, or not at all. @default "icon" */
  collapsible?: SidebarCollapsible;
  /** Client-side navigation for items with an `href`, such as `router.push`. */
  navigate?: Navigate;
  /** Turns off submenu and page animations. @default false */
  reduceMotion?: boolean;
  /** Combo such as `mod+shift+s`. `false` turns it off. @default "mod+b" */
  toggleShortcut?: string | false | null;
}

function SidebarProvider({
  children,
  className,
  collapsible = "icon",
  defaultOpen = true,
  navigate,
  onOpenChange,
  open,
  reduceMotion = false,
  side = "left",
  toggleShortcut = "mod+b",
  variant = "sidebar",
  ...props
}: SidebarProviderProps) {
  const isControlled = open !== undefined;
  const [isOpenState, setOpenState] = useControllable(open, defaultOpen, onOpenChange);
  const [isMobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery("(width < 48rem)");
  const isOpen = isOpenState || collapsible === "none";

  const setOpen = useCallback(
    (next: boolean) => {
      if (collapsible === "none") return;
      setOpenState(next);
      if (!isControlled) savePanelState("sidebar_state", next);
    },
    [collapsible, isControlled, setOpenState],
  );
  const toggleSidebar = useCallback(() => {
    if (isMobile) setMobileOpen((current) => !current);
    else setOpen(!isOpen);
  }, [isMobile, isOpen, setOpen]);

  useShortcut(toggleShortcut, toggleSidebar);
  if (!isMobile && isMobileOpen) setMobileOpen(false);

  const context = useMemo(
    () => ({
      collapsible,
      isMobile,
      isMobileOpen,
      isOpen,
      setMobileOpen,
      setOpen,
      side,
      toggleSidebar,
      variant,
    }),
    [collapsible, isMobile, isMobileOpen, isOpen, setOpen, side, toggleSidebar, variant],
  );
  const settings = useMemo(() => ({navigate, reduceMotion}), [navigate, reduceMotion]);

  return (
    <SidebarContext value={context}>
      <SidebarSettingsContext value={settings}>
        <div
          className={cx("sidebar__provider", className)}
          data-side={side}
          data-slot="sidebar-provider"
          data-state={isOpen ? "expanded" : "collapsed"}
          data-variant={variant}
          {...props}
        >
          {children}
        </div>
      </SidebarSettingsContext>
    </SidebarContext>
  );
}
SidebarProvider.displayName = "Sidebar.Provider";

const DESKTOP = {isMobileSheet: false, isRail: false};
const RAIL = {isMobileSheet: false, isRail: true};
const MOBILE_SHEET = {isMobileSheet: true, isRail: false};

function SidebarRoot({className, ...props}: ComponentPropsWithRef<"aside">) {
  const {collapsible, isOpen, side, variant} = useSidebar();
  const isOffcanvas = collapsible === "offcanvas";
  const state = {
    "data-collapsible": collapsible,
    "data-side": side,
    "data-state": isOpen ? "expanded" : "collapsed",
    "data-variant": variant,
  };
  const panel = (
    <aside
      className={cx(
        "sidebar",
        `sidebar--${variant === "sidebar" ? "default" : variant}`,
        `sidebar--${side}`,
        className,
      )}
      data-slot="sidebar"
      inert={isOffcanvas && !isOpen}
      {...state}
      {...props}
    />
  );

  return (
    <SidebarSurfaceContext value={collapsible === "icon" && !isOpen ? RAIL : DESKTOP}>
      {isOffcanvas ? (
        <div className="sidebar__offcanvas-wrapper" {...state}>
          {panel}
        </div>
      ) : (
        panel
      )}
    </SidebarSurfaceContext>
  );
}
SidebarRoot.displayName = "Sidebar";

function SidebarHeader({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div className={cx("sidebar__header", className)} data-slot="sidebar-header" {...props} />
  );
}
SidebarHeader.displayName = "Sidebar.Header";

function SidebarContent({className, ...props}: ScrollShadowProps) {
  return (
    <ScrollShadow
      hideScrollBar
      className={cx("sidebar__content", className as string | undefined)}
      data-slot="sidebar-content"
      {...props}
    />
  );
}
SidebarContent.displayName = "Sidebar.Content";

function SidebarFooter({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div className={cx("sidebar__footer", className)} data-slot="sidebar-footer" {...props} />
  );
}
SidebarFooter.displayName = "Sidebar.Footer";

export interface SidebarGroupProps extends ComponentPropsWithRef<"div"> {
  /** Closes the mobile sheet when an item in the group is pressed. @default true */
  closeMobileOnAction?: boolean;
}

function SidebarGroup({className, closeMobileOnAction = true, ...props}: SidebarGroupProps) {
  const id = useId();
  const [hasLabel, setHasLabel] = useState(false);
  const labelId = hasLabel ? id : undefined;
  const context = useMemo(
    () => ({closeMobileOnAction, labelId}),
    [closeMobileOnAction, labelId],
  );
  const label = useMemo(() => ({id, setHasLabel}), [id]);

  return (
    <SidebarLabelContext value={label}>
      <SidebarGroupContext value={context}>
        <div className={cx("sidebar__group", className)} data-slot="sidebar-group" {...props} />
      </SidebarGroupContext>
    </SidebarLabelContext>
  );
}
SidebarGroup.displayName = "Sidebar.Group";

function SidebarGroupLabel({className, ...props}: ComponentPropsWithRef<"div">) {
  const label = use(SidebarLabelContext);

  useLayoutEffect(() => {
    label?.setHasLabel(true);

    return () => label?.setHasLabel(false);
  }, [label]);

  return (
    <div
      className={cx("sidebar__group-label", className)}
      data-slot="sidebar-group-label"
      id={label?.id}
      {...props}
    />
  );
}
SidebarGroupLabel.displayName = "Sidebar.GroupLabel";

function SidebarSeparator({className, ...props}: SeparatorProps) {
  return (
    <Separator
      className={cx("sidebar__separator", className as string | undefined)}
      data-slot="sidebar-separator"
      {...props}
    />
  );
}
SidebarSeparator.displayName = "Sidebar.Separator";

function SidebarTrigger({children, className, onPress, ...props}: ButtonProps) {
  const {isMobile, isMobileOpen, isOpen, side, toggleSidebar} = useSidebar();

  return (
    <Button
      isIconOnly
      aria-expanded={isMobile ? isMobileOpen : isOpen}
      aria-label="Toggle sidebar"
      className={cx("sidebar__trigger", className as string | undefined)}
      data-side={side}
      data-slot="sidebar-trigger"
      size="sm"
      variant="ghost"
      onPress={(event) => {
        onPress?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      {children ?? <PanelStartIcon />}
    </Button>
  );
}
SidebarTrigger.displayName = "Sidebar.Trigger";

function SidebarRail({className, onClick, ...props}: ComponentPropsWithRef<"button">) {
  const {collapsible, isOpen, side, toggleSidebar} = useSidebar();

  if (collapsible === "none") return null;

  return (
    <button
      aria-label="Toggle sidebar"
      className={cx("sidebar__rail", className)}
      data-side={side}
      data-slot="sidebar-rail"
      data-state={isOpen ? "expanded" : "collapsed"}
      // A pointer shortcut: the trigger and the keyboard shortcut do the same.
      tabIndex={-1}
      type="button"
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    />
  );
}
SidebarRail.displayName = "Sidebar.Rail";

function SidebarMain({className, ...props}: ComponentPropsWithRef<"main">) {
  const {variant} = useSidebar();

  return (
    <main
      className={cx("sidebar__main", className)}
      data-slot="sidebar-main"
      data-variant={variant}
      {...props}
    />
  );
}
SidebarMain.displayName = "Sidebar.Main";

export interface SidebarMobileProps extends ComponentPropsWithRef<"div"> {
  /** @default "blur" */
  backdrop?: SheetBackdropProps["variant"];
}

function SidebarMobile({
  "aria-label": ariaLabel = "Navigation",
  backdrop = "blur",
  className,
  ...props
}: SidebarMobileProps) {
  const {isMobile, isMobileOpen, setMobileOpen, side} = useSidebar();
  const {direction} = useLocale();
  const isLeft = (side === "left") === (direction === "ltr");

  if (!isMobile) return null;

  return (
    <SidebarSurfaceContext value={MOBILE_SHEET}>
      <Sheet
        isOpen={isMobileOpen}
        placement={isLeft ? "left" : "right"}
        onOpenChange={setMobileOpen}
      >
        <Sheet.Backdrop variant={backdrop}>
          <Sheet.Content className="sidebar__mobile-sheet">
            <Sheet.Dialog aria-label={ariaLabel} className="sidebar__mobile-dialog">
              <div
                className={cx("sidebar__mobile", className)}
                data-slot="sidebar-mobile"
                {...props}
              />
            </Sheet.Dialog>
          </Sheet.Content>
        </Sheet.Backdrop>
      </Sheet>
    </SidebarSurfaceContext>
  );
}
SidebarMobile.displayName = "Sidebar.Mobile";

export interface SidebarTooltipProps {
  /** A focusable element, such as a HeroUI `Button`. */
  children: ReactElement;
  content: ReactNode;
  /** Defaults to the side away from the sidebar. */
  placement?: TooltipContentProps["placement"];
  delay?: number;
  closeDelay?: number;
}

function SidebarTooltip({
  children,
  closeDelay = 0,
  content,
  delay = 0,
  placement,
}: SidebarTooltipProps) {
  const {side} = useSidebar();
  const {isRail} = use(SidebarSurfaceContext);

  return (
    <Tooltip closeDelay={closeDelay} delay={delay} isDisabled={!isRail}>
      {children}
      <Tooltip.Content placement={placement ?? (side === "left" ? "end" : "start")}>
        {content}
      </Tooltip.Content>
    </Tooltip>
  );
}
SidebarTooltip.displayName = "Sidebar.Tooltip";

export const Sidebar = Object.assign(SidebarRoot, {
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  GroupLabel: SidebarGroupLabel,
  Header: SidebarHeader,
  Main: SidebarMain,
  Menu: SidebarMenu,
  MenuAction: SidebarMenuAction,
  MenuActions: SidebarMenuActions,
  MenuChip: SidebarMenuChip,
  MenuHeader: SidebarMenuHeader,
  MenuIcon: SidebarMenuIcon,
  MenuIndicator: SidebarMenuIndicator,
  MenuItem: SidebarMenuItem,
  MenuItemContent: SidebarMenuItemContent,
  MenuLabel: SidebarMenuLabel,
  MenuSection: SidebarMenuSection,
  MenuTrigger: SidebarMenuTrigger,
  Mobile: SidebarMobile,
  Page: SidebarPage,
  Pages: SidebarPages,
  Provider: SidebarProvider,
  Rail: SidebarRail,
  Root: SidebarRoot,
  Separator: SidebarSeparator,
  Submenu: SidebarSubmenu,
  Tooltip: SidebarTooltip,
  Trigger: SidebarTrigger,
});
