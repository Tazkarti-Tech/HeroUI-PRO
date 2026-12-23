import {
  KanbanCard,
  KanbanCardList,
  KanbanColumn,
  KanbanColumnActions,
  KanbanColumnBody,
  KanbanColumnCount,
  KanbanColumnHeader,
  KanbanColumnIndicator,
  KanbanColumnTitle,
  KanbanDragHandle,
  KanbanDropIndicator,
  KanbanRoot,
  KanbanScrollShadow,
} from "./kanban.tsx";

export * from "./kanban.tsx";
export * from "./use-kanban.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Kanban = Object.assign(KanbanRoot, {
  Card: KanbanCard,
  CardList: KanbanCardList,
  Column: KanbanColumn,
  ColumnActions: KanbanColumnActions,
  ColumnBody: KanbanColumnBody,
  ColumnCount: KanbanColumnCount,
  ColumnHeader: KanbanColumnHeader,
  ColumnIndicator: KanbanColumnIndicator,
  ColumnTitle: KanbanColumnTitle,
  DragHandle: KanbanDragHandle,
  DropIndicator: KanbanDropIndicator,
  Root: KanbanRoot,
  ScrollShadow: KanbanScrollShadow,
});
