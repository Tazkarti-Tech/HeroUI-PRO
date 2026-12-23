"use client";

import type {Navigate} from "../../utils/navigation.ts";
import type {DOMRenderProps, SeparatorProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, ReactNode, RefObject} from "react";
import type {ButtonProps, LinkProps, PressEvent, ToggleButtonProps} from "react-aria-components";

import {dom, Separator} from "@heroui/react";
import {createContext, use, useEffect, useId, useMemo, useRef, useState} from "react";
import {Button, Link, RouterProvider, ToggleButton} from "react-aria-components";
import {usePreventScroll} from "react-aria/usePreventScroll";

import {composeClass, cx} from "../../utils/cx.ts";
import {hardNavigate, linkProps, toRouter} from "../../utils/navigation.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {usePresence} from "../../utils/use-presence.ts";

export type NavbarSize = "sm" | "md" | "lg";
export type NavbarPosition = "sticky" | "static" | "floating";
export type NavbarMaxWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export interface NavbarContextValue {
  height: string;
  isHidden: boolean;
  isMenuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  navigate: Navigate | undefined;
}

interface InternalContextValue extends NavbarContextValue {
  maxWidth: NavbarMaxWidth;
  menuId: string;
  size: NavbarSize;
}

const NavbarContext = createContext<InternalContextValue | null>(null);

/** Set by `AppLayout` around its navbar slot. */
export const NavbarSlotContext = createContext<{navigate?: Navigate} | null>(null);

function useNavbarContext(part: string) {
  const context = use(NavbarContext);

  if (!context) throw new Error(`${part} must be used inside <Navbar>`);

  return context;
}

export function useNavbar(): NavbarContextValue {
  const {height, isHidden, isMenuOpen, navigate, setMenuOpen} = useNavbarContext("useNavbar");

  return {height, isHidden, isMenuOpen, navigate, setMenuOpen};
}

function useHideOnScroll(isEnabled: boolean, parentRef?: RefObject<HTMLElement | null>) {
  const [isHidden, setHidden] = useState(false);

  useEffect(() => {
    if (!isEnabled) {
      setHidden(false);

      return;
    }
    const parent = parentRef?.current;
    const target: HTMLElement | Window = parent ?? window;
    const position = () => (parent ? parent.scrollTop : window.scrollY);
    let last = position();
    const onScroll = () => {
      const next = Math.max(0, position());

      // A few pixels of tolerance ignores jitter and the bounce at the end of a page.
      if (Math.abs(next - last) < 6) return;
      setHidden(next > last && next > 64);
      last = next;
    };

    target.addEventListener("scroll", onScroll, {passive: true});

    return () => target.removeEventListener("scroll", onScroll);
  }, [isEnabled, parentRef]);

  return isHidden;
}

export interface NavbarProps extends ComponentPropsWithRef<"nav"> {
  /** @default "sticky" */
  position?: NavbarPosition;
  /** @default "md" */
  size?: NavbarSize;
  /** @default "lg" */
  maxWidth?: NavbarMaxWidth;
  /** Height of the bar. Defaults to the height of `size`. */
  height?: string;
  /** Hides the bar while scrolling down and brings it back on the way up. @default false */
  hideOnScroll?: boolean;
  /** Scroll container watched by `hideOnScroll`. Defaults to the window. */
  parentRef?: RefObject<HTMLElement | null>;
  isMenuOpen?: boolean;
  /** @default false */
  defaultMenuOpen?: boolean;
  onMenuOpenChange?: (isOpen: boolean) => void;
  /** Locks page scroll while the menu is open. @default true */
  shouldBlockScroll?: boolean;
  /** Client-side navigation, such as `router.push`. */
  navigate?: Navigate;
}

const HEIGHTS: Record<NavbarSize, string> = {lg: "5rem", md: "4rem", sm: "3rem"};

function NavbarRoot({
  children,
  className,
  defaultMenuOpen = false,
  height: heightProp,
  hideOnScroll = false,
  isMenuOpen: isMenuOpenProp,
  maxWidth = "lg",
  navigate: navigateProp,
  onKeyDown,
  onMenuOpenChange,
  parentRef,
  position = "sticky",
  shouldBlockScroll = true,
  size = "md",
  style,
  ...props
}: NavbarProps) {
  const slot = use(NavbarSlotContext);
  const navigate = navigateProp ?? slot?.navigate;
  const height = heightProp ?? HEIGHTS[size];
  const menuId = useId();
  const [isMenuOpen, setMenuOpen] = useControllable(
    isMenuOpenProp,
    defaultMenuOpen,
    onMenuOpenChange,
  );
  const isScrolledAway = useHideOnScroll(hideOnScroll, parentRef);
  const isHidden = isScrolledAway && !isMenuOpen;

  usePreventScroll({isDisabled: !isMenuOpen || !shouldBlockScroll});

  const context = useMemo(
    () => ({height, isHidden, isMenuOpen, maxWidth, menuId, navigate, setMenuOpen, size}),
    [height, isHidden, isMenuOpen, maxWidth, menuId, navigate, setMenuOpen, size],
  );
  const content = <NavbarContext value={context}>{children}</NavbarContext>;

  return (
    <nav
      className={cx("navbar", !slot && `navbar--${position}`, className)}
      data-hidden={isHidden || undefined}
      data-in-app-layout={slot ? true : undefined}
      data-menu-open={isMenuOpen || undefined}
      data-slot="navbar"
      style={{"--navbar-height": height, ...style} as CSSProperties}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== "Escape" || !isMenuOpen || event.defaultPrevented) return;
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLElement>("[data-slot=navbar-menu-toggle]")?.focus();
      }}
      {...props}
    >
      {navigate ? (
        <RouterProvider navigate={toRouter(navigate)}>{content}</RouterProvider>
      ) : (
        content
      )}
    </nav>
  );
}
NavbarRoot.displayName = "Navbar";

function NavbarHeader({className, ...props}: ComponentPropsWithRef<"header">) {
  const {maxWidth, size} = useNavbarContext("Navbar.Header");

  return (
    <header
      className={cx(
        "navbar__header",
        `navbar__header--${size}`,
        `navbar__header--max-${maxWidth}`,
        className,
      )}
      data-slot="navbar-header"
      {...props}
    />
  );
}
NavbarHeader.displayName = "Navbar.Header";

export interface NavbarBrandProps
  extends ComponentPropsWithRef<"div">, Pick<DOMRenderProps<"div", undefined>, "render"> {}

function NavbarBrand({className, ...props}: NavbarBrandProps) {
  return <dom.div className={cx("navbar__brand", className)} data-slot="navbar-brand" {...props} />;
}
NavbarBrand.displayName = "Navbar.Brand";

function NavbarContent({className, ...props}: ComponentPropsWithRef<"div">) {
  return <div className={cx("navbar__content", className)} data-slot="navbar-content" {...props} />;
}
NavbarContent.displayName = "Navbar.Content";

interface NavbarLinkBaseProps {
  /** External `http(s)` links open in a new tab. */
  href?: string;
  /** @default false */
  isCurrent?: boolean;
  /** Loads the page from the server instead of navigating on the client. @default false */
  forceReload?: boolean;
}

export type NavbarItemProps = NavbarLinkBaseProps &
  Omit<LinkProps & ButtonProps, "children" | "href" | "ref" | "render" | "type"> & {
    children?: ReactNode;
    ref?: React.Ref<HTMLElement>;
    /** Renders a framework link, for example `<NextLink {...props} />`. */
    render?: LinkProps["render"];
    type?: ButtonProps["type"];
  };

function NavigationControl({
  base,
  className,
  forceReload,
  href,
  isCurrent,
  ref,
  partSlot,
  render,
  type,
  ...props
}: NavbarItemProps & {base: string; partSlot: string}) {
  const shared = {
    ...props,
    "aria-current": isCurrent ? ("page" as const) : undefined,
    className: composeClass(className as string | undefined, base),
    "data-current": isCurrent || undefined,
    "data-slot": partSlot,
  };

  if (href === undefined && !render) {
    return <Button {...(shared as ButtonProps)} ref={ref as never} type={type} />;
  }
  const link = (
    <Link {...(shared as LinkProps)} {...linkProps(href)} ref={ref as never} render={render} />
  );

  return forceReload ? <RouterProvider navigate={hardNavigate}>{link}</RouterProvider> : link;
}

function NavbarItem(props: NavbarItemProps) {
  const {size} = useNavbarContext("Navbar.Item");

  return (
    <NavigationControl base={`navbar__item navbar__item--${size}`} partSlot="navbar-item" {...props} />
  );
}
NavbarItem.displayName = "Navbar.Item";

function NavbarLabel({className, ...props}: ComponentPropsWithRef<"span">) {
  return <span className={cx("navbar__label", className)} data-slot="navbar-label" {...props} />;
}
NavbarLabel.displayName = "Navbar.Label";

function NavbarSeparator({className, ...props}: SeparatorProps) {
  return (
    <Separator
      className={cx("navbar__separator", className as string | undefined)}
      data-slot="navbar-separator"
      orientation="vertical"
      {...props}
    />
  );
}
NavbarSeparator.displayName = "Navbar.Separator";

function NavbarSpacer({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cx("navbar__spacer", className)}
      data-slot="navbar-spacer"
      {...props}
    />
  );
}
NavbarSpacer.displayName = "Navbar.Spacer";

export interface NavbarMenuToggleProps extends Omit<
  ToggleButtonProps,
  "children" | "defaultSelected" | "isSelected" | "onChange"
> {
  children?: ReactNode;
  /** @default "Toggle navigation menu" */
  srLabel?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

function NavbarMenuToggle({
  children,
  className,
  srLabel = "Toggle navigation menu",
  ...props
}: NavbarMenuToggleProps) {
  const {isMenuOpen, menuId, setMenuOpen, size} = useNavbarContext("Navbar.MenuToggle");

  return (
    <ToggleButton
      aria-controls={isMenuOpen ? menuId : undefined}
      aria-expanded={isMenuOpen}
      aria-label={srLabel}
      className={composeClass(
        className,
        "navbar__menu-toggle",
        `navbar__menu-toggle--${size}`,
      )}
      data-slot="navbar-menu-toggle"
      isSelected={isMenuOpen}
      onChange={setMenuOpen}
      {...props}
    >
      {children ?? <span aria-hidden="true" className="navbar__menu-toggle-icon" />}
    </ToggleButton>
  );
}
NavbarMenuToggle.displayName = "Navbar.MenuToggle";

function NavbarMenu({className, ...props}: ComponentPropsWithRef<"div">) {
  const {isMenuOpen, menuId} = useNavbarContext("Navbar.Menu");
  const ref = useRef<HTMLDivElement>(null);
  const {isExiting, isMounted} = usePresence(isMenuOpen, ref);

  if (!isMounted) return null;

  return (
    <div
      ref={ref}
      className={cx("navbar__menu", className)}
      data-exiting={isExiting || undefined}
      data-slot="navbar-menu"
      id={menuId}
      inert={isExiting}
      {...props}
    />
  );
}
NavbarMenu.displayName = "Navbar.Menu";

function NavbarMenuItem({onPress, ...props}: NavbarItemProps) {
  const {setMenuOpen, size} = useNavbarContext("Navbar.MenuItem");

  return (
    <NavigationControl
      base={`navbar__menu-item navbar__menu-item--${size}`}
      partSlot="navbar-menu-item"
      onPress={(event: PressEvent) => {
        onPress?.(event);
        setMenuOpen(false);
      }}
      {...props}
    />
  );
}
NavbarMenuItem.displayName = "Navbar.MenuItem";

export const Navbar = Object.assign(NavbarRoot, {
  Brand: NavbarBrand,
  Content: NavbarContent,
  Header: NavbarHeader,
  Item: NavbarItem,
  Label: NavbarLabel,
  Menu: NavbarMenu,
  MenuItem: NavbarMenuItem,
  MenuToggle: NavbarMenuToggle,
  Root: NavbarRoot,
  Separator: NavbarSeparator,
  Spacer: NavbarSpacer,
});
