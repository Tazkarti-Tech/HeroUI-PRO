import {
  ItemCardAction,
  ItemCardContent,
  ItemCardDescription,
  ItemCardIcon,
  ItemCardRoot,
  ItemCardTitle,
} from "./item-card.tsx";

export * from "./item-card.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ItemCard = Object.assign(ItemCardRoot, {
  Action: ItemCardAction,
  Content: ItemCardContent,
  Description: ItemCardDescription,
  Icon: ItemCardIcon,
  Root: ItemCardRoot,
  Title: ItemCardTitle,
});
