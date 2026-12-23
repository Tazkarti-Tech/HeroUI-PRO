"use client";

import type {ComponentPropsWithRef} from "react";

import {createContext, use, useLayoutEffect, useMemo, useRef} from "react";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {SidebarSettingsContext} from "./context.ts";

export interface SidebarPagesContextValue {
  activeValue: string;
  setActiveValue: (value: string) => void;
  /** Position of the active page in `order`. */
  activeIndex: number;
  /** The `value` of every page, in order. */
  order: string[];
}

const PagesContext = createContext<SidebarPagesContextValue | null>(null);

export function useSidebarPages(): SidebarPagesContextValue {
  const context = use(PagesContext);

  if (!context) throw new Error("useSidebarPages must be used inside <Sidebar.Pages>");

  return context;
}

export interface SidebarPagesProps extends Omit<ComponentPropsWithRef<"div">, "defaultValue"> {
  value?: string;
  /** Defaults to the first page. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Swaps pages without sliding. Inherited from the provider. */
  reduceMotion?: boolean;
}

export function SidebarPages({
  children,
  className,
  defaultValue,
  onValueChange,
  reduceMotion,
  value,
  ...props
}: SidebarPagesProps) {
  const settings = use(SidebarSettingsContext);
  const orderKey = flattenChildren(children)
    .flatMap((child) =>
      isElementOf<SidebarPageProps>(child, SidebarPage) ? [child.props.value] : [],
    )
    .join("\n");
  const order = useMemo(() => orderKey.split("\n"), [orderKey]);
  const [activeValue, setActiveValue] = useControllable(
    value,
    defaultValue ?? order[0] ?? "",
    onValueChange,
  );
  const context = useMemo(
    () => ({activeIndex: order.indexOf(activeValue), activeValue, order, setActiveValue}),
    [activeValue, order, setActiveValue],
  );

  return (
    <PagesContext value={context}>
      <div
        className={cx("sidebar__pages", className)}
        data-reduce-motion={(reduceMotion ?? settings.reduceMotion) || undefined}
        data-slot="sidebar-pages"
        {...props}
      >
        {children}
      </div>
    </PagesContext>
  );
}
SidebarPages.displayName = "Sidebar.Pages";

export interface SidebarPageProps extends ComponentPropsWithRef<"div"> {
  value: string;
}

const FOCUSABLE = "a[href], button:not(:disabled), input, [tabindex]:not([tabindex='-1'])";

export function SidebarPage({className, value, ...props}: SidebarPageProps) {
  const {activeIndex, activeValue, order} = useSidebarPages();
  const isActive = value === activeValue;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const wasActive = useRef(isActive);

  // Runs before `inert` drops the focus of the page that slides away.
  useLayoutEffect(() => {
    const page = wrapperRef.current;
    const hadFocus = page?.parentElement?.contains(document.activeElement);

    if (isActive && !wasActive.current && hadFocus) {
      page?.querySelector<HTMLElement>(FOCUSABLE)?.focus({preventScroll: true});
    }
    wasActive.current = isActive;
  }, [isActive]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden={!isActive || undefined}
      className={cx("sidebar__page", className)}
      data-active={isActive}
      data-position={isActive ? undefined : order.indexOf(value) < activeIndex ? "before" : "after"}
      data-slot="sidebar-page"
      inert={!isActive}
      {...props}
    />
  );
}
SidebarPage.displayName = "Sidebar.Page";
