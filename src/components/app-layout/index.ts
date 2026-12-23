import {
  AppLayoutAsideTrigger,
  AppLayoutMenuToggle,
  AppLayoutMobileAside,
  AppLayoutRoot,
} from "./app-layout.tsx";

export * from "./app-layout.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const AppLayout = Object.assign(AppLayoutRoot, {
  AsideTrigger: AppLayoutAsideTrigger,
  MenuToggle: AppLayoutMenuToggle,
  MobileAside: AppLayoutMobileAside,
  Root: AppLayoutRoot,
});
