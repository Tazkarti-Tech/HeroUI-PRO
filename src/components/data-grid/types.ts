import type {ReactNode} from "react";
import type {Key, Selection, SortDescriptor, SortDirection} from "react-aria-components";

export type DataGridSelection = Selection;
export type DataGridSortDescriptor = SortDescriptor;
export type DataGridSortDirection = SortDirection;

/** Pixels, a percentage, or a share of the space that is left. */
export type DataGridColumnSize = number | `${number}` | `${number}%` | `${number}fr`;

export interface DataGridColumn<T> {
  id: string;
  header?: ReactNode | ((info: {sortDirection?: DataGridSortDirection}) => ReactNode);
  /** Property to show and sort by. */
  accessorKey?: keyof T & string;
  cell?: (item: T, column: DataGridColumn<T>) => ReactNode;
  /** Announced as the name of the row. The first column is used when none is marked. */
  isRowHeader?: boolean;
  allowsSorting?: boolean;
  /** Ascending comparison. The grid reverses it for descending. */
  sortFn?: (a: T, b: T) => number;
  allowsResizing?: boolean;
  /** Initial width, or the controlled one when the grid has `onColumnResize`. */
  width?: DataGridColumnSize;
  defaultWidth?: DataGridColumnSize;
  minWidth?: number;
  maxWidth?: number;
  align?: "start" | "center" | "end";
  headerClassName?: string;
  cellClassName?: string;
  /** Keeps the column in view while scrolling sideways. Needs a numeric `width` or `minWidth`. */
  pinned?: "start" | "end";
}

export interface DataGridReorderEvent<T> {
  keys: Set<Key>;
  target: {key: Key; dropPosition: "before" | "after"};
  /** The data in its new order. */
  reorderedData: T[];
}
