"use client";

import type {Navigate} from "../../utils/navigation.ts";

import {createContext, use} from "react";

export type SidebarSide = "left" | "right";
export type SidebarVariant = "sidebar" | "floating" | "inset";
export type SidebarCollapsible = "icon" | "offcanvas" | "none";

export interface SidebarContextValue {
  /** Whether the desktop sidebar is expanded. */
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  /** Whether the viewport is narrower than 48rem. */
  isMobile: boolean;
  isMobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** Toggles the desktop sidebar, or the sheet on mobile. */
  toggleSidebar: () => void;
  side: SidebarSide;
  variant: SidebarVariant;
  collapsible: SidebarCollapsible;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const context = use(SidebarContext);

  if (!context) throw new Error("useSidebar must be used inside <Sidebar.Provider>");

  return context;
}

export interface SidebarSettings {
  navigate: Navigate | undefined;
  reduceMotion: boolean;
}

export const SidebarSettingsContext = createContext<SidebarSettings>({
  navigate: undefined,
  reduceMotion: false,
});

/** Where the parts render: the desktop panel, which may be an icon rail, or the mobile sheet. */
export const SidebarSurfaceContext = createContext({isMobileSheet: false, isRail: false});

export interface SidebarGroupContextValue {
  closeMobileOnAction: boolean;
  /** Set once the group has a label, so its menus can point to it. */
  labelId: string | undefined;
}

export const SidebarGroupContext = createContext<SidebarGroupContextValue>({
  closeMobileOnAction: true,
  labelId: undefined,
});

export interface SidebarLabelContextValue {
  id: string;
  setHasLabel: (hasLabel: boolean) => void;
}

export const SidebarLabelContext = createContext<SidebarLabelContextValue | null>(null);
