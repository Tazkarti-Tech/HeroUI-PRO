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
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMain,
  SidebarMobile,
  SidebarProvider,
  SidebarRail,
  SidebarRoot,
  SidebarSeparator,
  SidebarTooltip,
  SidebarTrigger,
} from "./sidebar.tsx";

export type {
  SidebarCollapsible,
  SidebarContextValue,
  SidebarSide,
  SidebarVariant,
} from "./context.ts";
export type {
  SidebarMenuActionProps,
  SidebarMenuItemProps,
  SidebarMenuItemTooltipProps,
  SidebarMenuProps,
  SidebarMenuSectionProps,
} from "./sidebar-menu.tsx";
export type {
  SidebarPageProps,
  SidebarPagesContextValue,
  SidebarPagesProps,
} from "./sidebar-pages.tsx";
export type {
  SidebarGroupProps,
  SidebarMobileProps,
  SidebarProviderProps,
  SidebarTooltipProps,
} from "./sidebar.tsx";

export {useSidebar} from "./context.ts";
export {useSidebarPages} from "./sidebar-pages.tsx";

// Put together outside the client files, so that the parts also work in server components.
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
