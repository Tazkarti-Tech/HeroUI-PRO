import {
  ItemCardGroupDescription,
  ItemCardGroupHeader,
  ItemCardGroupRoot,
  ItemCardGroupTitle,
} from "./item-card-group.tsx";

export * from "./item-card-group.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ItemCardGroup = Object.assign(ItemCardGroupRoot, {
  Description: ItemCardGroupDescription,
  Header: ItemCardGroupHeader,
  Root: ItemCardGroupRoot,
  Title: ItemCardGroupTitle,
});
