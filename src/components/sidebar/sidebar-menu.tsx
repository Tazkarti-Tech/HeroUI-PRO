"use client";

import type {TooltipContentProps, TooltipRootProps} from "@heroui/react";
import type {ComponentProps, ComponentPropsWithRef, ReactElement, ReactNode, Ref} from "react";
import type {
  ButtonProps,
  Key,
  TreeItemProps,
  TreeProps,
} from "react-aria-components";

import {Tooltip} from "@heroui/react";
import {
  cloneElement,
  createContext,
  isValidElement,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Button,
  RouterProvider,
  Tree,
  TreeHeader,
  TreeItem,
  TreeItemContent,
  TreeSection,
} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";
import {useFocusable} from "react-aria/useFocusable";

import {flattenChildren, isElementOf, textOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronRightIcon} from "../../utils/icons.tsx";
import {linkProps, RELOAD, toRouter} from "../../utils/navigation.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {
  SidebarGroupContext,
  SidebarSettingsContext,
  SidebarSurfaceContext,
  useSidebar,
} from "./context.ts";
import {useMenuMotion} from "./use-menu-motion.ts";

const MenuContext = createContext({closeMobileOnAction: true});
const ItemContext = createContext({hasChildItems: false, isExpanded: false});
const NO_KEYS: ReadonlySet<Key> = new Set();

type SelectionProps =
  | "defaultSelectedKeys"
  | "disallowEmptySelection"
  | "escapeKeyBehavior"
  | "onSelectionChange"
  | "selectedKeys"
  | "selectionBehavior"
  | "selectionMode";

export interface SidebarMenuProps<T> extends Omit<TreeProps<T>, SelectionProps> {
  /** Closes the mobile sheet when an item is pressed. Inherited from the group. @default true */
  closeMobileOnAction?: boolean;
  /** Turns off the submenu animation for this menu. Inherited from the provider. */
  reduceMotion?: boolean;
  /** Lines beside nested items: always, never, or while the menu is hovered. @default true */
  showGuideLines?: boolean | "hover";
  ref?: Ref<HTMLDivElement>;
}

export function SidebarMenu<T extends object>({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
  closeMobileOnAction,
  defaultExpandedKeys = NO_KEYS,
  expandedKeys: expandedKeysProp,
  onExpandedChange,
  reduceMotion,
  ref,
  showGuideLines = true,
  ...props
}: SidebarMenuProps<T>) {
  const {setOpen} = useSidebar();
  const {isRail} = use(SidebarSurfaceContext);
  const settings = use(SidebarSettingsContext);
  const group = use(SidebarGroupContext);
  const menuRef = useRef<HTMLDivElement>(null);
  const [expandedKeys, setExpandedKeys] = useControllable<Iterable<Key>>(
    expandedKeysProp,
    defaultExpandedKeys,
    onExpandedChange as (keys: Iterable<Key>) => void,
  );
  const captureLayout = useMenuMotion(menuRef, !(reduceMotion ?? settings.reduceMotion));
  const closesMobile = closeMobileOnAction ?? group.closeMobileOnAction;
  const context = useMemo(() => ({closeMobileOnAction: closesMobile}), [closesMobile]);
  const labelledby = ariaLabelledby ?? (ariaLabel ? undefined : group.labelId);

  const tree = (
    <Tree
      ref={mergeRefs(ref, menuRef)}
      aria-label={ariaLabel ?? (labelledby ? undefined : "Navigation")}
      aria-labelledby={labelledby}
      className={composeClass(className, "sidebar__menu")}
      data-guide-lines={
        showGuideLines === "hover" ? "hover" : showGuideLines ? "always" : undefined
      }
      data-slot="sidebar-menu"
      // A rail has no room for nested items. Opening one there opens the sidebar with it.
      expandedKeys={isRail ? NO_KEYS : expandedKeys}
      selectionMode="none"
      onExpandedChange={(keys) => {
        if (isRail) {
          setExpandedKeys(new Set([...expandedKeys, ...keys]));
          setOpen(true);

          return;
        }
        captureLayout();
        setExpandedKeys(keys);
      }}
      {...props}
    />
  );

  return (
    <MenuContext value={context}>
      {settings.navigate ? (
        <RouterProvider navigate={toRouter(settings.navigate)}>{tree}</RouterProvider>
      ) : (
        tree
      )}
    </MenuContext>
  );
}
SidebarMenu.displayName = "Sidebar.Menu";

export type SidebarMenuSectionProps = ComponentProps<typeof TreeSection>;

export function SidebarMenuSection({className, ...props}: SidebarMenuSectionProps) {
  return (
    <TreeSection
      className={cx("sidebar__menu-section", className)}
      data-slot="sidebar-menu-section"
      {...props}
    />
  );
}
SidebarMenuSection.displayName = "Sidebar.MenuSection";

export function SidebarMenuHeader({className, ...props}: ComponentProps<typeof TreeHeader>) {
  return (
    <TreeHeader
      className={cx("sidebar__menu-header", className)}
      data-slot="sidebar-menu-header"
      {...props}
    />
  );
}
SidebarMenuHeader.displayName = "Sidebar.MenuHeader";

export interface SidebarMenuItemTooltipProps
  extends
    Pick<TooltipRootProps, "closeDelay" | "delay">,
    Pick<TooltipContentProps, "className" | "offset" | "placement" | "showArrow"> {
  content: ReactNode;
}

export interface SidebarMenuItemProps<T = object> extends Omit<
  TreeItemProps<T>,
  "children" | "textValue"
> {
  children?: ReactNode;
  /** Text for type-to-select and screen readers. Defaults to the text of `Sidebar.MenuLabel`. */
  textValue?: string;
  /** Closes the mobile sheet when pressed. Inherited from the menu. */
  closeMobileOnAction?: boolean;
  /** Loads the page from the server instead of navigating on the client. @default false */
  forceReload?: boolean;
  /** Marks the current page. @default false */
  isCurrent?: boolean;
  /** Shown beside the icon while the sidebar is a rail. Defaults to the label. */
  tooltip?: ReactNode;
  /** A tooltip that also shows while the sidebar is expanded. */
  tooltipProps?: SidebarMenuItemTooltipProps;
  ref?: Ref<HTMLDivElement>;
}

/** Finds the label anywhere in the item, for its text. */
function findLabel(children: ReactNode): ReactNode {
  for (const child of flattenChildren(children)) {
    if (isElementOf<{children?: ReactNode}>(child, SidebarMenuLabel)) {
      return flattenChildren(child.props.children).filter(
        (part) => !isElementOf(part, SidebarMenuTrigger),
      );
    }
    if (isElementOf<{children?: ReactNode}>(child, SidebarMenuItemContent)) {
      return findLabel(child.props.children);
    }
  }

  return null;
}

export function SidebarMenuItem<T extends object>({
  children,
  className,
  closeMobileOnAction,
  forceReload = false,
  href,
  isCurrent = false,
  onAction,
  render,
  textValue,
  tooltip,
  tooltipProps,
  ...props
}: SidebarMenuItemProps<T>) {
  const menu = use(MenuContext);
  const {setMobileOpen} = useSidebar();
  const parts = flattenChildren(children);
  const isNested = (part: ReactNode) =>
    isElementOf(part, SidebarSubmenu) || isElementOf(part, SidebarMenuItem);
  const nested = parts.filter(isNested);
  const content = parts.filter((part) => !isNested(part));
  const label = findLabel(content);
  const closesMobile = closeMobileOnAction ?? menu.closeMobileOnAction;
  // A parent without a link only opens its submenu, so the sheet has to stay.
  const isLeaf = nested.length === 0 || href !== undefined;
  const hasOwnAction = isLeaf || onAction !== undefined;

  return (
    <TreeItem
      className={composeClass(className, "sidebar__menu-item")}
      data-current={isCurrent || undefined}
      data-slot="sidebar-menu-item"
      render={
        render ??
        ((domProps) => <div {...domProps} aria-current={isCurrent ? "page" : undefined} />)
      }
      textValue={textValue ?? (textOf(label ?? content) || "Item")}
      {...(href !== undefined && {...linkProps(href), ...(forceReload && {routerOptions: RELOAD})})}
      onAction={
        hasOwnAction
          ? () => {
              onAction?.();
              if (closesMobile && isLeaf) setMobileOpen(false);
            }
          : undefined
      }
      {...props}
    >
      <TreeItemContent>
        {(values) => (
          <ItemContext value={values}>
            <ItemTooltip
              isFocusVisible={values.isFocusVisible}
              label={tooltip ?? label}
              tooltipProps={tooltipProps}
            >
              {content.length === 1 && isElementOf(content[0], SidebarMenuItemContent) ? (
                content[0]
              ) : (
                <SidebarMenuItemContent>{content}</SidebarMenuItemContent>
              )}
            </ItemTooltip>
          </ItemContext>
        )}
      </TreeItemContent>
      {nested}
    </TreeItem>
  );
}
SidebarMenuItem.displayName = "Sidebar.MenuItem";

interface ItemTooltipProps {
  children: ReactElement;
  isFocusVisible: boolean;
  label: ReactNode;
  tooltipProps: SidebarMenuItemTooltipProps | undefined;
}

function ItemTooltip({children, isFocusVisible, label, tooltipProps}: ItemTooltipProps) {
  const {side} = useSidebar();
  const {isRail} = use(SidebarSurfaceContext);
  const [isOpen, setOpen] = useState(false);
  const {content, ...ownProps} = tooltipProps ?? {};
  const text = isRail ? (label ?? content) : content;
  const isEnabled = text != null && text !== false && text !== "";
  const {closeDelay = 0, delay = isRail ? 0 : 400, ...contentProps} = ownProps as Omit<
    SidebarMenuItemTooltipProps,
    "content"
  >;

  // Keyboard focus sits on the row, outside the tooltip's own trigger.
  useEffect(() => setOpen(isFocusVisible), [isFocusVisible]);

  if (!isEnabled && !tooltipProps && !isRail) return children;

  return (
    <Tooltip
      closeDelay={closeDelay}
      delay={delay}
      isDisabled={!isEnabled}
      isOpen={isOpen && isEnabled}
      onOpenChange={setOpen}
    >
      {children}
      <Tooltip.Content placement={side === "left" ? "end" : "start"} {...contentProps}>
        {text}
      </Tooltip.Content>
    </Tooltip>
  );
}

export function SidebarMenuItemContent({className, ref, ...props}: ComponentPropsWithRef<"div">) {
  const innerRef = useRef<HTMLDivElement>(null);
  const {focusableProps} = useFocusable({}, innerRef);
  const {tabIndex: _, ...triggerProps} = focusableProps;

  return (
    <div
      ref={mergeRefs(ref, innerRef)}
      className={cx("sidebar__menu-item-content", className)}
      data-slot="sidebar-menu-item-content"
      {...triggerProps}
      {...props}
    />
  );
}
SidebarMenuItemContent.displayName = "Sidebar.MenuItemContent";

export function SidebarMenuIcon({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cx("sidebar__menu-icon", className)}
      data-slot="sidebar-menu-icon"
      {...props}
    />
  );
}
SidebarMenuIcon.displayName = "Sidebar.MenuIcon";

export function SidebarMenuLabel({children, className, ...props}: ComponentPropsWithRef<"span">) {
  const parts = flattenChildren(children);
  const triggers = parts.filter((part) => isElementOf(part, SidebarMenuTrigger));

  return (
    <span
      className={cx("sidebar__menu-label", className)}
      data-slot="sidebar-menu-label"
      {...props}
    >
      <span className="sidebar__menu-label-text">
        {parts.filter((part) => !isElementOf(part, SidebarMenuTrigger))}
      </span>
      {triggers}
    </span>
  );
}
SidebarMenuLabel.displayName = "Sidebar.MenuLabel";

export function SidebarMenuChip({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("sidebar__menu-chip", className)}
      data-slot="sidebar-menu-chip"
      {...props}
    />
  );
}
SidebarMenuChip.displayName = "Sidebar.MenuChip";

export function SidebarMenuActions({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("sidebar__menu-actions", className)}
      data-slot="sidebar-menu-actions"
      {...props}
    />
  );
}
SidebarMenuActions.displayName = "Sidebar.MenuActions";

export type SidebarMenuActionProps = ButtonProps & {ref?: Ref<HTMLButtonElement>};

export function SidebarMenuAction({className, ...props}: SidebarMenuActionProps) {
  return (
    <Button
      className={composeClass(className, "sidebar__menu-action")}
      data-slot="sidebar-menu-action"
      {...props}
    />
  );
}
SidebarMenuAction.displayName = "Sidebar.MenuAction";

export function SidebarMenuTrigger({children, className, ...props}: SidebarMenuActionProps) {
  const item = use(ItemContext);

  if (!item.hasChildItems) return null;

  return (
    <Button
      className={composeClass(className, "sidebar__menu-trigger")}
      data-slot="sidebar-menu-trigger"
      slot="chevron"
      {...props}
    >
      {children ?? <SidebarMenuIndicator />}
    </Button>
  );
}
SidebarMenuTrigger.displayName = "Sidebar.MenuTrigger";

export function SidebarMenuIndicator({
  children,
  className,
  ...props
}: ComponentPropsWithRef<"svg">) {
  const item = use(ItemContext);
  const shared = {
    "aria-hidden": true as const,
    "data-expanded": item.isExpanded || undefined,
    "data-slot": "sidebar-menu-indicator",
    ...props,
  };

  if (isValidElement<{className?: string}>(children)) {
    return cloneElement(children, {
      ...shared,
      className: cx("sidebar__menu-indicator", children.props.className, className),
    });
  }

  return <ChevronRightIcon className={cx("sidebar__menu-indicator", className)} {...shared} />;
}
SidebarMenuIndicator.displayName = "Sidebar.MenuIndicator";

export function SidebarSubmenu({children}: {children?: ReactNode}) {
  return <>{children}</>;
}
SidebarSubmenu.displayName = "Sidebar.Submenu";
