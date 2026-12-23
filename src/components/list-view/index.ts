import {
  ListViewDescription,
  ListViewItem,
  ListViewItemAction,
  ListViewItemContent,
  ListViewRoot,
  ListViewTitle,
} from "./list-view.tsx";

export * from "./list-view.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ListView = Object.assign(ListViewRoot, {
  Description: ListViewDescription,
  Item: ListViewItem,
  ItemAction: ListViewItemAction,
  ItemContent: ListViewItemContent,
  Root: ListViewRoot,
  Title: ListViewTitle,
});
