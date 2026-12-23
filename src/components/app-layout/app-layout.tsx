"use client";

import type {SidebarProviderProps} from "../sidebar/index.ts";
import type {PanelResizeBehavior, PanelSize} from "./use-panel-size.ts";
import type {ButtonProps, TooltipContentProps, TooltipRootProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, ReactElement, ReactNode, RefObject} from "react";

import {Button, Sheet, Tooltip} from "@heroui/react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {useLocale} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {savePanelState} from "../../utils/cookie.ts";
import {cx} from "../../utils/cx.ts";
import {MenuIcon, PanelEndIcon} from "../../utils/icons.tsx";
import {useShortcut} from "../../utils/shortcut.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {useMediaQuery} from "../../utils/use-media-query.ts";
import {NavbarSlotContext} from "../navbar/navbar.tsx";
import {Sidebar, useSidebar} from "../sidebar/index.ts";
import {usePanelSize} from "./use-panel-size.ts";

export type {PanelResizeBehavior, PanelSize} from "./use-panel-size.ts";

export interface AppLayoutContextValue {
  isAsideOpen: boolean;
  setAsideOpen: (open: boolean) => void;
  toggleAside: () => void;
}

interface InternalContextValue extends AppLayoutContextValue {
  asideTriggerRef: RefObject<HTMLButtonElement | null>;
  /** Whether the trigger opens the sheet right now instead of the column. */
  hasAside: boolean;
  isSheet: boolean;
  isSheetOpen: boolean;
}

const AppLayoutContext = createContext<InternalContextValue | null>(null);

/** The aside state of the enclosing `AppLayout`, or `null` outside of one. */
export function useAppLayout(): AppLayoutContextValue | null {
  const context = use(AppLayoutContext);

  return useMemo(
    () =>
      context && {
        isAsideOpen: context.isAsideOpen,
        setAsideOpen: context.setAsideOpen,
        toggleAside: context.toggleAside,
      },
    [context],
  );
}

export interface AppLayoutProps extends Omit<
  SidebarProviderProps,
  "collapsible" | "defaultOpen" | "onOpenChange" | "open" | "side" | "variant"
> {
  /** Usually a `Sidebar` next to a `Sidebar.Mobile`. */
  sidebar?: ReactNode;
  navbar?: ReactNode;
  /** Side panel at the end of the layout. */
  aside?: ReactNode;
  /** Second sticky row, below the navbar. */
  toolbar?: ReactNode;
  /** Row at the bottom of the body column. */
  footer?: ReactNode;
  sidebarOpen?: boolean;
  /** @default true */
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  /** @default "left" */
  sidebarSide?: SidebarProviderProps["side"];
  /** @default "sidebar" */
  sidebarVariant?: SidebarProviderProps["variant"];
  /** @default "icon" */
  sidebarCollapsible?: SidebarProviderProps["collapsible"];
  asideOpen?: boolean;
  /** @default true */
  defaultAsideOpen?: boolean;
  onAsideOpenChange?: (open: boolean) => void;
  /** Combo such as `mod+.`. Off by default. */
  asideToggleShortcut?: string | false | null;
  /** Below 64rem the aside is hidden, or opens in a sheet. @default "hidden" */
  asideMobile?: "hidden" | "sheet";
  /** Scrolls the page, or only the main column. @default "page" */
  scrollMode?: "page" | "content";
  /** Needs `sidebarCollapsible` to be `offcanvas` or `none`. @default false */
  sidebarResizable?: boolean;
  /** Numbers are percentages of the layout, strings are CSS lengths. @default 18 */
  sidebarDefaultSize?: PanelSize;
  /** @default 12 */
  sidebarMinSize?: PanelSize;
  /** @default 30 */
  sidebarMaxSize?: PanelSize;
  /** @default "preserve-relative-size" */
  sidebarResizeBehavior?: PanelResizeBehavior;
  /** @default false */
  asideResizable?: boolean;
  /** @default 20 */
  asideDefaultSize?: PanelSize;
  /** @default 15 */
  asideMinSize?: PanelSize;
  /** @default 40 */
  asideMaxSize?: PanelSize;
  /** @default "preserve-relative-size" */
  asideResizeBehavior?: PanelResizeBehavior;
  /** Remembers resized panels in localStorage under this name. */
  resizableAutoSaveId?: string;
}

function AppLayoutRoot({
  aside,
  asideDefaultSize = 20,
  asideMaxSize = 40,
  asideMinSize = 15,
  asideMobile = "hidden",
  asideOpen,
  asideResizable = false,
  asideResizeBehavior = "preserve-relative-size",
  asideToggleShortcut,
  children,
  className,
  defaultAsideOpen = true,
  defaultSidebarOpen = true,
  footer,
  navbar,
  navigate,
  onAsideOpenChange,
  onSidebarOpenChange,
  ref,
  resizableAutoSaveId,
  scrollMode = "page",
  sidebar,
  sidebarCollapsible = "icon",
  sidebarDefaultSize = 18,
  sidebarMaxSize = 30,
  sidebarMinSize = 12,
  sidebarOpen,
  sidebarResizable = false,
  sidebarResizeBehavior = "preserve-relative-size",
  sidebarSide = "left",
  sidebarVariant = "sidebar",
  style,
  toolbar,
  ...props
}: AppLayoutProps) {
  const layoutRef = useRef<HTMLDivElement>(null);
  const asideTriggerRef = useRef<HTMLButtonElement>(null);
  const asideHandleRef = useRef<HTMLDivElement>(null);
  const hasAside = aside != null && aside !== false;
  const isAsideControlled = asideOpen !== undefined;
  const [isAsideOpen, setAsideOpenState] = useControllable(
    asideOpen,
    defaultAsideOpen,
    onAsideOpenChange,
  );
  const [isSheetOpen, setSheetOpen] = useState(false);
  const isNarrow = useMediaQuery("(width < 64rem)");
  const isSheet = isNarrow && asideMobile === "sheet";
  const {direction} = useLocale();

  if (!isSheet && isSheetOpen) setSheetOpen(false);

  const setAsideOpen = useCallback(
    (next: boolean) => {
      if (isSheet) {
        setSheetOpen(next);

        return;
      }
      setAsideOpenState(next);
      if (!isAsideControlled) savePanelState("aside_state", next);
    },
    [isAsideControlled, isSheet, setAsideOpenState],
  );
  const isAsideShown = isSheet ? isSheetOpen : isAsideOpen;
  const toggleAside = useCallback(() => setAsideOpen(!isAsideShown), [isAsideShown, setAsideOpen]);

  useShortcut(hasAside && asideToggleShortcut, toggleAside);

  // The rail has a fixed width, so free resizing only works with the other two modes.
  const canResizeSidebar = sidebarResizable && sidebarCollapsible !== "icon";
  const canResizeAside = asideResizable && hasAside;
  const isResizable = canResizeSidebar || canResizeAside;

  useLayoutEffect(() => {
    const layout = layoutRef.current;

    if (!layout || !isResizable || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      layout.style.setProperty("--app-layout-width", `${layout.clientWidth}px`);
    });

    observer.observe(layout);

    return () => observer.disconnect();
  }, [isResizable]);

  const asideSize = usePanelSize({
    behavior: asideResizeBehavior,
    canCollapse: true,
    defaultSize: asideDefaultSize,
    growsTowards: -1,
    isEnabled: canResizeAside,
    isOpen: isAsideOpen,
    layoutRef,
    maxSize: asideMaxSize,
    minSize: asideMinSize,
    setOpen: setAsideOpen,
    storageKey: resizableAutoSaveId && `${resizableAutoSaveId}:aside`,
  });
  const isAsideHandleOff = isAsideControlled && !isAsideOpen;

  useEffect(() => {
    if (isAsideHandleOff && document.activeElement === asideHandleRef.current) {
      asideTriggerRef.current?.focus();
    }
  }, [isAsideHandleOff]);

  const context = useMemo(
    () => ({
      asideTriggerRef,
      hasAside,
      isAsideOpen: isAsideShown,
      isSheet,
      isSheetOpen,
      setAsideOpen,
      toggleAside,
    }),
    [hasAside, isAsideShown, isSheet, isSheetOpen, setAsideOpen, toggleAside],
  );
  const slot = useMemo(() => ({navigate}), [navigate]);
  const mobileAside = flattenChildren(children).find((child) =>
    isElementOf<{children?: ReactNode}>(child, AppLayoutMobileAside),
  ) as ReactElement<{children?: ReactNode}> | undefined;

  return (
    <AppLayoutContext value={context}>
      <Sidebar.Provider
        ref={mergeRefs(ref, layoutRef)}
        className={cx("app-layout", isResizable && "app-layout__resizable", className)}
        collapsible={sidebarCollapsible}
        data-app-layout=""
        data-aside-mobile={asideMobile}
        data-resizing={asideSize.isDragging || undefined}
        data-scroll-mode={scrollMode}
        defaultOpen={defaultSidebarOpen}
        navigate={navigate}
        open={sidebarOpen}
        side={sidebarSide}
        style={
          {
            ...(canResizeAside && {"--app-layout-aside-width": asideSize.length}),
            ...style,
          } as CSSProperties
        }
        variant={sidebarVariant}
        onOpenChange={onSidebarOpenChange}
        {...props}
      >
        {canResizeSidebar ? (
          <ResizableSidebar
            behavior={sidebarResizeBehavior}
            defaultSize={sidebarDefaultSize}
            layoutRef={layoutRef}
            maxSize={sidebarMaxSize}
            minSize={sidebarMinSize}
            storageKey={resizableAutoSaveId && `${resizableAutoSaveId}:sidebar`}
          >
            {sidebar}
          </ResizableSidebar>
        ) : (
          sidebar
        )}
        <div className="app-layout__body" data-slot="app-layout-body">
          {navbar || toolbar ? (
            <header className="app-layout__header" data-slot="app-layout-header">
              <NavbarSlotContext value={slot}>{navbar}</NavbarSlotContext>
              {toolbar ? (
                <div className="app-layout__toolbar" data-slot="app-layout-toolbar">
                  {toolbar}
                </div>
              ) : null}
            </header>
          ) : null}
          <main className="app-layout__main" data-slot="app-layout-main">
            {children}
          </main>
          {footer ? (
            <footer className="app-layout__footer" data-slot="app-layout-footer">
              {footer}
            </footer>
          ) : null}
        </div>
        {hasAside ? (
          <>
            {canResizeAside ? (
              <div
                ref={asideHandleRef}
                aria-controls={undefined}
                aria-disabled={isAsideHandleOff || undefined}
                aria-label="Resize details"
                aria-orientation="vertical"
                className="app-layout__handle app-layout__aside-handle"
                data-dragging={asideSize.isDragging || undefined}
                hidden={isAsideHandleOff}
                role="separator"
                tabIndex={isAsideHandleOff ? -1 : 0}
                {...(!isAsideHandleOff && asideSize.handleProps)}
              />
            ) : null}
            <aside
              className="app-layout__aside"
              data-slot="app-layout-aside"
              data-state={isAsideOpen ? "open" : "closed"}
              inert={!isAsideOpen}
            >
              <div className="app-layout__aside-content">{aside}</div>
            </aside>
          </>
        ) : null}
        {hasAside && isSheet ? (
          <Sheet
            isOpen={isSheetOpen}
            placement={direction === "rtl" ? "left" : "right"}
            onOpenChange={setSheetOpen}
          >
            <Sheet.Backdrop variant="blur">
              <Sheet.Content className="app-layout__mobile-aside-sheet">
                <Sheet.Dialog aria-label="Details" className="app-layout__mobile-aside-dialog">
                  <div className="app-layout__mobile-aside">
                    {mobileAside ? mobileAside.props.children : aside}
                  </div>
                </Sheet.Dialog>
              </Sheet.Content>
            </Sheet.Backdrop>
          </Sheet>
        ) : null}
      </Sidebar.Provider>
    </AppLayoutContext>
  );
}
AppLayoutRoot.displayName = "AppLayout";

interface ResizableSidebarProps {
  behavior: PanelResizeBehavior;
  children: ReactNode;
  defaultSize: PanelSize;
  layoutRef: RefObject<HTMLDivElement | null>;
  maxSize: PanelSize;
  minSize: PanelSize;
  storageKey: string | undefined;
}

/** Lives inside the provider, because dragging far enough also closes the sidebar. */
function ResizableSidebar({behavior, children, layoutRef, ...options}: ResizableSidebarProps) {
  const {collapsible, isOpen, setOpen, side} = useSidebar();
  const {handleProps, isDragging, length} = usePanelSize({
    ...options,
    behavior,
    canCollapse: collapsible === "offcanvas",
    growsTowards: side === "left" ? 1 : -1,
    isEnabled: true,
    isOpen,
    layoutRef,
    setOpen,
  });

  return (
    <>
      <div
        className="app-layout__sidebar-panel"
        data-resizing={isDragging || undefined}
        data-side={side}
        style={{"--sidebar-width": length} as CSSProperties}
      >
        {children}
      </div>
      <div
        aria-label="Resize sidebar"
        aria-orientation="vertical"
        className="app-layout__handle app-layout__sidebar-handle"
        data-dragging={isDragging || undefined}
        data-side={side}
        role="separator"
        tabIndex={0}
        {...handleProps}
      />
    </>
  );
}

export interface AppLayoutTooltipProps
  extends
    Pick<TooltipRootProps, "closeDelay" | "delay" | "isDisabled">,
    Pick<TooltipContentProps, "className" | "offset" | "placement" | "showArrow"> {}

function WithTooltip({
  children,
  content,
  tooltipProps = {},
}: {
  children: ReactElement;
  content: ReactNode;
  tooltipProps: AppLayoutTooltipProps | undefined;
}) {
  const {closeDelay, delay, isDisabled, placement = "bottom", ...contentProps} = tooltipProps;

  if (content == null || content === false) return children;

  return (
    <Tooltip closeDelay={closeDelay} delay={delay} isDisabled={isDisabled}>
      {children}
      <Tooltip.Content placement={placement} {...contentProps}>
        {content}
      </Tooltip.Content>
    </Tooltip>
  );
}

export interface AppLayoutMenuToggleProps extends ButtonProps {
  /** Without content there is no tooltip. */
  tooltip?: ReactNode;
  tooltipProps?: AppLayoutTooltipProps;
}

function AppLayoutMenuToggle({
  children,
  className,
  onPress,
  tooltip,
  tooltipProps,
  ...props
}: AppLayoutMenuToggleProps) {
  const {isMobileOpen, setMobileOpen} = useSidebar();

  return (
    <WithTooltip content={tooltip} tooltipProps={tooltipProps}>
      <Button
        isIconOnly
        aria-expanded={isMobileOpen}
        aria-label="Open navigation"
        className={cx("app-layout__menu-toggle", className as string | undefined)}
        data-slot="app-layout-menu-toggle"
        size="sm"
        variant="ghost"
        onPress={(event) => {
          onPress?.(event);
          setMobileOpen(!isMobileOpen);
        }}
        {...props}
      >
        {children ?? <MenuIcon />}
      </Button>
    </WithTooltip>
  );
}
AppLayoutMenuToggle.displayName = "AppLayout.MenuToggle";

export interface AppLayoutAsideTriggerProps extends ButtonProps {
  /** Tooltip while the aside is closed. */
  closedTooltip?: ReactNode;
  /** Tooltip while the aside is open. */
  openTooltip?: ReactNode;
  tooltipProps?: AppLayoutTooltipProps;
  ref?: React.Ref<HTMLButtonElement>;
}

function AppLayoutAsideTrigger({
  children,
  className,
  closedTooltip,
  onPress,
  openTooltip,
  ref,
  tooltipProps,
  ...props
}: AppLayoutAsideTriggerProps) {
  const context = use(AppLayoutContext);

  if (!context) throw new Error("AppLayout.AsideTrigger must be used inside <AppLayout>");
  const {asideTriggerRef, isAsideOpen, toggleAside} = context;

  return (
    <WithTooltip content={isAsideOpen ? openTooltip : closedTooltip} tooltipProps={tooltipProps}>
      <Button
        ref={mergeRefs(ref, asideTriggerRef)}
        isIconOnly
        aria-expanded={isAsideOpen}
        aria-label="Toggle details"
        className={cx("app-layout__aside-trigger", className as string | undefined)}
        data-slot="app-layout-aside-trigger"
        data-state={isAsideOpen ? "open" : "closed"}
        size="sm"
        variant="ghost"
        onPress={(event) => {
          onPress?.(event);
          toggleAside();
        }}
        {...props}
      >
        {children ?? <PanelEndIcon />}
      </Button>
    </WithTooltip>
  );
}
AppLayoutAsideTrigger.displayName = "AppLayout.AsideTrigger";

/** Marks other content for the mobile aside sheet. `AppLayout` renders it there. */
function AppLayoutMobileAside(_props: Pick<ComponentPropsWithRef<"div">, "children">) {
  return null;
}
AppLayoutMobileAside.displayName = "AppLayout.MobileAside";

export const AppLayout = Object.assign(AppLayoutRoot, {
  AsideTrigger: AppLayoutAsideTrigger,
  MenuToggle: AppLayoutMenuToggle,
  MobileAside: AppLayoutMobileAside,
  Root: AppLayoutRoot,
});
