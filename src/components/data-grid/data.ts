import type {Key} from "react-aria-components";
import type {DataGridColumn, DataGridReorderEvent, DataGridSortDescriptor} from "./types.ts";

type GetChildren<T> = (item: T) => T[] | undefined;

const isBlank = (value: unknown) => value == null || value === "" || Number.isNaN(value);

/** Numbers and dates by value, everything else as text. */
function compareValues(a: unknown, b: unknown, collator: Intl.Collator): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "bigint" && typeof b === "bigint") return a < b ? -1 : a > b ? 1 : 0;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();

  return collator.compare(String(a), String(b));
}

/**
 * Sorts a copy of the rows. Those without a value stay at the end in both directions, unless the
 * column has its own `sortFn`.
 */
export function sortRows<T>(
  rows: readonly T[],
  descriptor: DataGridSortDescriptor | undefined,
  columns: readonly DataGridColumn<T>[],
  collator: Intl.Collator,
): T[] {
  const column = descriptor && columns.find(({id}) => id === descriptor.column);

  if (!column) return rows as T[];
  const {accessorKey, sortFn} = column;

  if (!sortFn && !accessorKey) return rows as T[];
  const sign = descriptor.direction === "descending" ? -1 : 1;

  return [...rows].sort((a, b) => {
    if (sortFn) return sign * sortFn(a, b);
    const [first, second] = [a[accessorKey!], b[accessorKey!]];

    if (isBlank(first) || isBlank(second)) return Number(isBlank(first)) - Number(isBlank(second));

    return sign * compareValues(first, second, collator);
  });
}

function moveWithin<T>(
  rows: readonly T[],
  getKey: (item: T) => Key,
  {keys, target}: Pick<DataGridReorderEvent<T>, "keys" | "target">,
): T[] {
  const moved = rows.filter((row) => keys.has(getKey(row)));
  const rest = rows.filter((row) => !keys.has(getKey(row)));
  let index = rest.findIndex((row) => getKey(row) === target.key);

  if (index === -1) {
    // Dropped next to a row that moves too: keep the place it had among the others.
    const position = rows.findIndex((row) => getKey(row) === target.key);

    index = rows.slice(0, position).filter((row) => !keys.has(getKey(row))).length;
  } else if (target.dropPosition === "after") {
    index += 1;
  }

  return [...rest.slice(0, index), ...moved, ...rest.slice(index)];
}

/**
 * Applies a drop. Nested rows are moved inside a copy of their parent, which needs `getChildren` to
 * return one of the parent's own properties. Otherwise the rows come back as they were.
 */
export function moveRows<T extends object>(
  rows: readonly T[],
  getKey: (item: T) => Key,
  move: Pick<DataGridReorderEvent<T>, "keys" | "target">,
  getChildren?: GetChildren<T>,
): T[] {
  if (rows.some((row) => getKey(row) === move.target.key)) return moveWithin(rows, getKey, move);
  if (!getChildren) return [...rows];

  return rows.map((row) => {
    const children = getChildren(row);
    const property = Object.keys(row).find((name) => row[name as keyof T] === children);

    if (!children?.length || !property) return row;
    const next = moveRows(children, getKey, move, getChildren);

    return next.every((child, index) => child === children[index])
      ? row
      : {...row, [property]: next};
  });
}

/** Start-pinned columns first and end-pinned ones last, as they would otherwise cover others. */
export function orderColumns<T>(columns: readonly DataGridColumn<T>[]): DataGridColumn<T>[] {
  return [
    ...columns.filter(({pinned}) => pinned === "start"),
    ...columns.filter(({pinned}) => !pinned),
    ...columns.filter(({pinned}) => pinned === "end"),
  ];
}
