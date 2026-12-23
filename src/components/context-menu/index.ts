import {
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuMenu,
  ContextMenuPopover,
  ContextMenuRoot,
  ContextMenuSection,
  ContextMenuSeparator,
  ContextMenuSubmenuIndicator,
  ContextMenuSubmenuTrigger,
  ContextMenuTrigger,
} from "./context-menu.tsx";

export * from "./context-menu.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ContextMenu = Object.assign(ContextMenuRoot, {
  Item: ContextMenuItem,
  ItemIndicator: ContextMenuItemIndicator,
  Menu: ContextMenuMenu,
  Popover: ContextMenuPopover,
  Root: ContextMenuRoot,
  Section: ContextMenuSection,
  Separator: ContextMenuSeparator,
  SubmenuIndicator: ContextMenuSubmenuIndicator,
  SubmenuTrigger: ContextMenuSubmenuTrigger,
  Trigger: ContextMenuTrigger,
});
