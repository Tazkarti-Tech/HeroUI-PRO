import {
  NavbarBrand,
  NavbarContent,
  NavbarHeader,
  NavbarItem,
  NavbarLabel,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  NavbarRoot,
  NavbarSeparator,
  NavbarSpacer,
} from "./navbar.tsx";

export * from "./navbar.tsx";

// Put together outside the client files, so that the parts also work in server components.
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
