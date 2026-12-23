"use client";

import type {CSSProperties, ReactElement, ReactNode, Ref} from "react";
import type {DragAndDropHooks, Key, SelectionMode, TableProps} from "react-aria-components";
import type {
  DataGridColumn,
  DataGridColumnSize,
  DataGridReorderEvent,
  DataGridSelection,
  DataGridSortDescriptor,
  DataGridSortDirection,
} from "./types.ts";
import type {PinnedColumn} from "./use-pinned-columns.ts";

import {Checkbox, Table} from "@heroui/react";
import {useMemo, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {useCollator} from "react-aria/useCollator";
import {Button, Collection, Virtualizer, useDragAndDrop, useLocale} from "react-aria-components";
import {useIsSSR} from "react-aria/SSRProvider";

import {cx} from "../../utils/cx.ts";
import {ChevronRightIcon, ChevronUpIcon, GripIcon} from "../../utils/icons.tsx";

import {moveRows, orderColumns, sortRows} from "./data.ts";
import {PinnedTableLayout} from "./pinned-table-layout.ts";
import {getPinnedStyle, pinVariables, usePinnedColumns} from "./use-pinned-columns.ts";

const SELECTION_COLUMN = "__selection__";
const DRAG_COLUMN = "__drag__";
const SELECTION_WIDTH = 40;
const DRAG_WIDTH = 32;

export interface DataGridProps<T extends object> {
  ref?: Ref<HTMLDivElement>;
  /** ID of the element with the grid role. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-details"?: string;
  data: readonly T[];
  columns: readonly DataGridColumn<T>[];
  getRowId: (item: T) => Key;
  variant?: "primary" | "secondary";
  className?: string;
  style?: CSSProperties;
  /** Class of the table element, for example `min-w-[1200px]` to scroll sideways. */
  contentClassName?: string;
  /** Class of the element that scrolls, for example `max-h-[400px]`. */
  scrollContainerClassName?: string;
  /** Keeps the header in view. Needs a height on the scroll container. */
  stickyHeader?: boolean;
  verticalAlign?: "top" | "middle" | "bottom";

  selectionMode?: SelectionMode;
  selectionBehavior?: TableProps["selectionBehavior"];
  selectedKeys?: DataGridSelection;
  defaultSelectedKeys?: DataGridSelection;
  onSelectionChange?: (keys: DataGridSelection) => void;
  showSelectionCheckboxes?: boolean;
  disabledKeys?: Iterable<Key>;
  onRowAction?: (key: Key) => void;

  /** Set this to sort the data yourself. */
  sortDescriptor?: DataGridSortDescriptor;
  defaultSortDescriptor?: DataGridSortDescriptor;
  onSortChange?: (descriptor: DataGridSortDescriptor) => void;

  allowsColumnResize?: boolean;
  onColumnResize?: (widths: Map<Key, DataGridColumnSize>) => void;
  onColumnResizeEnd?: (widths: Map<Key, DataGridColumnSize>) => void;

  /** Turns on dragging rows into a new order. */
  onReorder?: (event: DataGridReorderEvent<T>) => void;
  /** Your own drag and drop, in place of `onReorder`. */
  dragAndDropHooks?: DragAndDropHooks<T>;

  renderEmptyState?: () => ReactNode;
  footer?: ReactNode;
  footerClassName?: string;

  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  loadMoreContent?: ReactNode;

  /** Renders only the rows in view. Every row is `rowHeight` tall. */
  virtualized?: boolean;
  rowHeight?: number;
  headingHeight?: number;

  /** Turns the grid into a tree. */
  getChildren?: (item: T) => T[] | undefined;
  treeColumn?: string;
  treeIndent?: number;
  expandedKeys?: Iterable<Key>;
  defaultExpandedKeys?: Iterable<Key>;
  onExpandedChange?: (keys: Set<Key>) => void;
}

const isNumeric = (size: DataGridColumnSize | undefined) =>
  size !== undefined && !Number.isNaN(Number(size));

/** Width of a header cell when the browser lays out the columns. */
function getColumnStyle<T>(
  {defaultWidth, maxWidth, minWidth, width: declaredWidth}: DataGridColumn<T>,
  totalFraction: number,
): CSSProperties {
  const size = declaredWidth ?? defaultWidth;
  const isFraction = typeof size === "string" && size.endsWith("fr");

  return {
    maxWidth,
    minWidth: minWidth ?? (isNumeric(size) ? Number(size) : undefined),
    width: isFraction
      ? `${(parseFloat(size) / totalFraction) * 100}%`
      : isNumeric(size)
        ? Number(size)
        : (size as string | undefined),
  };
}

function renderValue(value: unknown, locale: string): ReactNode {
  if (value instanceof Date) return value.toLocaleDateString(locale);
  if (typeof value === "boolean" || typeof value === "bigint") return String(value);

  return value as ReactNode;
}

interface SelectionCheckboxProps {
  variant?: "primary" | "secondary";
}

function SelectionCheckbox({variant}: SelectionCheckboxProps) {
  return (
    <Checkbox slot="selection" variant={variant}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

interface HeaderContentProps<T> {
  column: DataGridColumn<T>;
  sortDirection: DataGridSortDirection | undefined;
}

function HeaderContent<T>({column, sortDirection}: HeaderContentProps<T>) {
  const {header} = column;

  // A custom header draws its own indicator.
  if (typeof header === "function") return header({sortDirection});

  return (
    <>
      {header}
      {sortDirection ? (
        <ChevronUpIcon
          className="data-grid__sort-icon"
          data-direction={sortDirection}
          data-slot="data-grid-sort-icon"
        />
      ) : null}
    </>
  );
}

interface TreeCellProps {
  children: ReactNode;
  hasChildren: boolean;
  indent: number;
  isExpanded: boolean;
}

function TreeCell({children, hasChildren, indent, isExpanded}: TreeCellProps) {
  return (
    <div
      className="data-grid__tree-cell"
      data-slot="data-grid-tree-cell"
      style={{paddingInlineStart: indent}}
    >
      {hasChildren ? (
        <Button
          className="data-grid__tree-toggle"
          data-slot="data-grid-tree-toggle"
          slot="chevron"
        >
          <ChevronRightIcon
            className="data-grid__tree-toggle-icon"
            data-expanded={isExpanded || undefined}
          />
        </Button>
      ) : (
        <span aria-hidden="true" className="data-grid__tree-toggle-spacer" />
      )}
      {children}
    </div>
  );
}

export function DataGrid<T extends object>({
  allowsColumnResize = false,
  className,
  columns: columnsProp,
  contentClassName,
  data,
  defaultExpandedKeys,
  defaultSelectedKeys,
  defaultSortDescriptor,
  disabledKeys,
  dragAndDropHooks: customDragAndDropHooks,
  expandedKeys,
  footer,
  footerClassName,
  getChildren,
  getRowId,
  headingHeight = 36,
  isLoadingMore = false,
  loadMoreContent,
  onColumnResize,
  onColumnResizeEnd,
  onExpandedChange,
  onLoadMore,
  onReorder,
  onRowAction,
  onSelectionChange,
  onSortChange,
  ref,
  renderEmptyState,
  rowHeight = 42,
  scrollContainerClassName,
  selectedKeys,
  selectionBehavior = "toggle",
  selectionMode = "none",
  showSelectionCheckboxes = false,
  sortDescriptor: sortDescriptorProp,
  stickyHeader = false,
  style,
  treeColumn: treeColumnProp,
  treeIndent = 20,
  variant = "primary",
  verticalAlign = "middle",
  virtualized = false,
  ...tableProps
}: DataGridProps<T>) {
  const {locale} = useLocale();
  const collator = useCollator({numeric: true, sensitivity: "base"});
  const rootRef = useRef<HTMLDivElement>(null);
  const columns = useMemo(() => orderColumns(columnsProp), [columnsProp]);
  const isTree = getChildren !== undefined;
  const rowHeaderId = (columns.find(({isRowHeader}) => isRowHeader) ?? columns[0])?.id;
  const treeColumn = treeColumnProp ?? rowHeaderId;

  /* Sorting: a controlled descriptor means that the data already comes sorted. */
  const isSortControlled = sortDescriptorProp !== undefined;
  const [ownDescriptor, setOwnDescriptor] = useState(defaultSortDescriptor);
  const sortDescriptor = sortDescriptorProp ?? ownDescriptor;
  const clientDescriptor = isSortControlled ? undefined : ownDescriptor;
  const rows = useMemo(
    () => sortRows(data, clientDescriptor, columns, collator),
    [clientDescriptor, collator, columns, data],
  );
  // React Aria writes every row into the HTML of a server, also the ones out of view. For thousands
  // of rows that takes seconds, so they wait for the browser.
  const isWaiting = useIsSSR() && virtualized;

  /* Dragging */
  const reorder = useDragAndDrop<T>({
    getItems: (keys) => [...keys].map((key) => ({"text/plain": String(key)})),
    isDisabled: !onReorder,
    onReorder: ({keys, target}) => {
      if (target.dropPosition === "on") return;
      const move = {
        keys: new Set(keys),
        target: {dropPosition: target.dropPosition, key: target.key},
      };

      // The rows were dropped into the order on screen. Sorting again would undo that.
      if (!isSortControlled) setOwnDescriptor(undefined);
      onReorder?.({...move, reorderedData: moveRows(rows, getRowId, move, getChildren)});
    },
    pointerDragSource: "handle",
  });
  const dragAndDropHooks =
    customDragAndDropHooks ?? (onReorder ? reorder.dragAndDropHooks : undefined);
  const hasDragColumn = Boolean(dragAndDropHooks?.useDraggableCollectionState);
  const hasSelectionColumn = showSelectionCheckboxes && selectionMode !== "none";

  /* Pinning: the leading helper columns stay with the first pinned column. */
  const hasPinnedStart = columns.some(({pinned}) => pinned === "start");
  const leading = [
    ...(hasDragColumn ? [{id: DRAG_COLUMN, size: DRAG_WIDTH}] : []),
    ...(hasSelectionColumn ? [{id: SELECTION_COLUMN, size: SELECTION_WIDTH}] : []),
  ];
  const pinnedColumns: (PinnedColumn | null)[] = [
    ...leading.map(({size}) => (hasPinnedStart ? ({side: "start", size} as const) : null)),
    ...columns.map(({defaultWidth, minWidth, pinned, width}) =>
      pinned ? {side: pinned, size: Number([width, defaultWidth].find(isNumeric) ?? minWidth ?? 0)} : null,
    ),
  ];
  const [pinnedLayout] = useState(() => new PinnedTableLayout<T>());

  usePinnedColumns(
    rootRef,
    pinnedColumns,
    virtualized ? (pinnedLayout as PinnedTableLayout<unknown>) : null,
  );

  const getPinProps = (index: number) => {
    const pinned = pinnedColumns[index];

    if (!pinned) return undefined;
    const isEdge = pinnedColumns[index + (pinned.side === "start" ? 1 : -1)]?.side !== pinned.side;
    const {offset, size} = pinVariables(index);

    return {
      "data-pinned": pinned.side,
      "data-pinned-edge": isEdge || undefined,
      style: {
        "--data-grid-pin": `var(${offset})`,
        "--data-grid-pin-size": `var(${size})`,
      } as CSSProperties,
    };
  };

  /* Column widths: worked out by React Aria when they can change, by the browser otherwise. */
  const hasColumnLayout = allowsColumnResize || virtualized;
  const totalFraction = columns.reduce((total, {defaultWidth, width}) => {
    const size = String(width ?? defaultWidth ?? "");

    return total + (size.endsWith("fr") ? parseFloat(size) : 0);
  }, 0);

  const renderColumn = (column: DataGridColumn<T>, index: number) => {
    const {align = "start", defaultWidth, header, id, maxWidth, minWidth, width} = column;
    const pinProps = getPinProps(leading.length + index);
    const isWidthControlled = onColumnResize !== undefined && width !== undefined;
    const layoutProps = hasColumnLayout
      ? {
          defaultWidth: isWidthControlled ? undefined : (defaultWidth ?? width),
          maxWidth,
          minWidth,
          width: isWidthControlled ? width : undefined,
        }
      : undefined;

    return (
      <Table.Column
        key={id}
        allowsSorting={column.allowsSorting}
        className={column.headerClassName}
        data-align={align}
        id={id}
        isRowHeader={id === rowHeaderId}
        textValue={typeof header === "string" && header ? header : id}
        {...layoutProps}
        {...pinProps}
        style={{
          ...(hasColumnLayout ? undefined : getColumnStyle(column, totalFraction)),
          ...pinProps?.style,
        }}
      >
        {({sortDirection}) => (
          <>
            <span className="data-grid__column-label">
              <HeaderContent column={column} sortDirection={sortDirection} />
            </span>
            {allowsColumnResize && column.allowsResizing ? <Table.ColumnResizer /> : null}
          </>
        )}
      </Table.Column>
    );
  };

  const renderCell = (item: T, column: DataGridColumn<T>, index: number) => {
    const {accessorKey, align = "start", cell, cellClassName, id} = column;
    const content = cell
      ? cell(item, column)
      : accessorKey && renderValue(item[accessorKey], locale);

    return (
      <Table.Cell
        key={id}
        className={cellClassName}
        data-align={align}
        {...getPinProps(leading.length + index)}
      >
        {isTree && id === treeColumn
          ? ({hasChildItems, isExpanded, level}) => (
              <TreeCell
                hasChildren={hasChildItems}
                indent={(level - 1) * treeIndent}
                isExpanded={isExpanded}
              >
                {content}
              </TreeCell>
            )
          : content}
      </Table.Cell>
    );
  };

  const dependencies = [columns, clientDescriptor, hasDragColumn, hasSelectionColumn, treeColumn];

  const renderRow = (item: T): ReactElement => {
    const children = getChildren?.(item);
    const rowHeader = columns.find(({id}) => id === rowHeaderId)?.accessorKey;
    const label = rowHeader ? item[rowHeader] : undefined;

    return (
      <Table.Row
        id={getRowId(item)}
        textValue={typeof label === "string" || typeof label === "number" ? String(label) : undefined}
      >
        {hasDragColumn ? (
          <Table.Cell
            key={DRAG_COLUMN}
            allowsArrowNavigation
            className="data-grid__drag-handle-cell"
            focusMode="child"
            {...getPinProps(0)}
          >
            <Button
              className="data-grid__drag-handle"
              data-slot="data-grid-drag-handle"
              slot="drag"
            >
              <GripIcon />
            </Button>
          </Table.Cell>
        ) : null}
        {hasSelectionColumn ? (
          <Table.Cell
            key={SELECTION_COLUMN}
            allowsArrowNavigation
            className="data-grid__selection-cell"
            focusMode="child"
            {...getPinProps(leading.length - 1)}
          >
            <SelectionCheckbox variant="secondary" />
          </Table.Cell>
        ) : null}
        {columns.map((column, index) => renderCell(item, column, index))}
        {children?.length ? (
          <Collection
            dependencies={dependencies}
            items={sortRows(children, clientDescriptor, columns, collator)}
          >
            {renderRow}
          </Collection>
        ) : null}
      </Table.Row>
    );
  };

  const hasLoader = onLoadMore !== undefined || isLoadingMore;
  const table = (
    <Table.Content
      {...tableProps}
      className={contentClassName}
      defaultExpandedKeys={defaultExpandedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      disabledKeys={disabledKeys}
      dragAndDropHooks={dragAndDropHooks as DragAndDropHooks | undefined}
      expandedKeys={expandedKeys}
      selectedKeys={selectedKeys}
      selectionBehavior={selectionBehavior}
      selectionMode={selectionMode}
      sortDescriptor={sortDescriptor}
      treeColumn={isTree ? treeColumn : undefined}
      onExpandedChange={onExpandedChange}
      onRowAction={onRowAction}
      onSelectionChange={onSelectionChange}
      onSortChange={(descriptor) => {
        if (!isSortControlled) setOwnDescriptor(descriptor);
        onSortChange?.(descriptor);
      }}
    >
      <Table.Header>
        {hasDragColumn ? (
          <Table.Column
            className="data-grid__drag-handle-column"
            id={DRAG_COLUMN}
            maxWidth={DRAG_WIDTH}
            minWidth={DRAG_WIDTH}
            width={DRAG_WIDTH}
            {...getPinProps(0)}
          />
        ) : null}
        {hasSelectionColumn ? (
          <Table.Column
            allowsArrowNavigation
            className="data-grid__selection-column"
            focusMode="child"
            id={SELECTION_COLUMN}
            maxWidth={SELECTION_WIDTH}
            minWidth={SELECTION_WIDTH}
            width={SELECTION_WIDTH}
            {...getPinProps(leading.length - 1)}
          >
            {selectionMode === "multiple" ? <SelectionCheckbox /> : null}
          </Table.Column>
        ) : null}
        {columns.map(renderColumn)}
      </Table.Header>
      <Table.Body
        renderEmptyState={
          renderEmptyState && !isWaiting
            ? () => (
                <div className="data-grid__empty-state" data-slot="data-grid-empty-state">
                  {renderEmptyState()}
                </div>
              )
            : undefined
        }
      >
        <Collection dependencies={dependencies} items={isWaiting ? [] : rows}>
          {renderRow}
        </Collection>
        {hasLoader ? (
          <Table.LoadMore isLoading={isLoadingMore} onLoadMore={onLoadMore}>
            <Table.LoadMoreContent>{loadMoreContent}</Table.LoadMoreContent>
          </Table.LoadMore>
        ) : null}
      </Table.Body>
    </Table.Content>
  );
  const content = virtualized ? (
    <Virtualizer layout={pinnedLayout} layoutOptions={{headingHeight, rowHeight}}>
      {table}
    </Virtualizer>
  ) : (
    table
  );

  return (
    <Table
      ref={mergeRefs(rootRef, ref)}
      className={cx("data-grid", className)}
      data-slot="data-grid"
      data-sticky-header={stickyHeader || undefined}
      data-vertical-align={verticalAlign}
      data-virtualized={virtualized || undefined}
      style={{...getPinnedStyle(pinnedColumns), ...style}}
      variant={variant}
    >
      {allowsColumnResize ? (
        <Table.ResizableContainer
          className={scrollContainerClassName}
          onResize={onColumnResize as never}
          onResizeEnd={onColumnResizeEnd as never}
        >
          {content}
        </Table.ResizableContainer>
      ) : (
        <Table.ScrollContainer className={scrollContainerClassName}>{content}</Table.ScrollContainer>
      )}
      {footer == null ? null : <Table.Footer className={footerClassName}>{footer}</Table.Footer>}
    </Table>
  );
}
DataGrid.displayName = "DataGrid";
