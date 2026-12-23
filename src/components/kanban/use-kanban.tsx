"use client";

import type {ReactElement} from "react";
import type {DragAndDropHooks, DropTarget, Key, ListData} from "react-aria-components";

import {useCallback, useLayoutEffect, useRef} from "react";
import {isTextDropItem, useDragAndDrop, useListData} from "react-aria-components";

export interface UseKanbanOptions<T> {
  initialItems: T[];
  /** The column that an item is in. */
  getColumn: (item: T) => string;
  /** A copy of the item in another column. */
  setColumn: (item: T, column: string) => T;
  /** Cards only move between boards with the same type. @default "kanban-item-id" */
  dragType?: string;
  /** Reads `item.id` when left out. */
  getKey?: (item: T) => Key;
}

export interface UseKanbanReturn<T> {
  /** React Aria's list with the items of every column. */
  list: ListData<T>;
  addItem: (item: T) => void;
  removeItem: (key: Key) => void;
  /** Moves an item to the end of a column. */
  moveItem: (key: Key, toColumn: string) => void;
  updateItem: (key: Key, item: T) => void;
  getColumn: (item: T) => string;
  setColumn: (item: T, column: string) => T;
  getKey: (item: T) => Key;
  dragType: string;
}

const readId = (item: unknown) => (item as {id: Key}).id;

export function useKanban<T>({
  dragType = "kanban-item-id",
  getColumn,
  getKey = readId,
  initialItems,
  setColumn,
}: UseKanbanOptions<T>): UseKanbanReturn<T> {
  const list = useListData<T>({getKey, initialItems});

  return {
    addItem: (item) => list.append(item),
    dragType,
    getColumn,
    getKey,
    list,
    moveItem: (key, toColumn) => {
      const item = list.getItem(key);
      const last = list.items.at(-1);

      if (!item || !last) return;
      list.update(key, setColumn(item, toColumn));
      if (getKey(last) !== key) list.moveAfter(getKey(last), [key]);
    },
    removeItem: (key) => list.remove(key),
    setColumn,
    updateItem: (key, item) => list.update(key, item),
  };
}

export interface UseKanbanColumnOptions {
  renderDropIndicator?: (target: DropTarget) => ReactElement;
}

export interface UseKanbanColumnReturn<T> {
  dragAndDropHooks: DragAndDropHooks<T>;
  items: T[];
}

export function useKanbanColumn<T>(
  kanban: UseKanbanReturn<T>,
  column: string,
  {renderDropIndicator}: UseKanbanColumnOptions = {},
): UseKanbanColumnReturn<T> {
  const {dragType, getColumn, getKey, list, setColumn} = kanban;
  const items = list.items.filter((item) => getColumn(item) === column);

  /** Puts dropped cards into this column. Keys travel as text, so numbers are looked up again. */
  const take = async (dropped: {getText: (type: string) => Promise<string>}[]) => {
    const texts = await Promise.all(dropped.map((item) => item.getText(dragType)));
    const taken = list.items.filter((item) => texts.includes(String(getKey(item))));

    for (const item of taken) {
      if (getColumn(item) !== column) list.update(getKey(item), setColumn(item, column));
    }

    return taken.map(getKey);
  };

  const {dragAndDropHooks} = useDragAndDrop<T>({
    acceptedDragTypes: [dragType],
    getDropOperation: () => "move",
    getItems: (keys) =>
      [...keys].map((key) => ({[dragType]: String(key), "text/plain": String(key)})),
    onInsert: async ({items: dropped, target}) => {
      const keys = await take(dropped.filter(isTextDropItem));

      if (target.dropPosition === "before") list.moveBefore(target.key, keys);
      else list.moveAfter(target.key, keys);
    },
    onReorder: ({keys, target}) => {
      if (target.dropPosition === "before") list.moveBefore(target.key, keys);
      else list.moveAfter(target.key, keys);
    },
    onRootDrop: async ({items: dropped}) => {
      const keys = await take(dropped.filter(isTextDropItem));
      const last = items.at(-1);

      if (last && !keys.includes(getKey(last))) list.moveAfter(getKey(last), keys);
    },
    renderDropIndicator,
  });

  return {dragAndDropHooks, items};
}

export interface UseKanbanCardPlaceholderOptions {
  renderIndicator: (target: DropTarget) => ReactElement;
}

/** Makes the drop indicator as tall as the card that is being dragged. */
export function useKanbanCardPlaceholder({renderIndicator}: UseKanbanCardPlaceholderOptions): {
  renderDropIndicator: (target: DropTarget) => ReactElement;
} {
  const render = useRef(renderIndicator);

  useLayoutEffect(() => {
    render.current = renderIndicator;
  });

  const renderDropIndicator = useCallback(
    (target: DropTarget) => (
      <>
        {render.current(target)}
        <MeasureDraggedCard />
      </>
    ),
    [],
  );

  return {renderDropIndicator};
}

/** Appears together with the indicator and passes the height of the card on to the board. */
function MeasureDraggedCard() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const board = ref.current?.closest<HTMLElement>(".kanban");
    const card = board?.querySelector<HTMLElement>(".kanban__card[data-dragging]");

    if (board && card) board.style.setProperty("--kanban-drop-height", `${card.offsetHeight}px`);
  }, []);

  return <span ref={ref} hidden />;
}
