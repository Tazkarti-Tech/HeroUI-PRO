import type {DataGridColumn} from "@tazkarti-tech/ui";

import {describe, expect, it} from "vitest";

import {moveRows, orderColumns, sortRows} from "../src/components/data-grid/data.ts";

interface Row {
  id: string;
  children?: Row[];
  date?: Date;
  name?: string | null;
  price?: number;
}

const collator = new Intl.Collator("en", {numeric: true});
const column = (rest: Partial<DataGridColumn<Row>>) =>
  ({header: "", id: "column", ...rest}) as DataGridColumn<Row>;
const ids = (rows: readonly Row[]) => rows.map(({id}) => id).join("");
const getKey = ({id}: Row) => id;

describe("sortRows", () => {
  const sort = (rows: Row[], direction: "ascending" | "descending", rest: Partial<DataGridColumn<Row>>) =>
    ids(sortRows(rows, {column: "column", direction}, [column(rest)], collator));

  it("compares numbers by value and text with numbers in it naturally", () => {
    const prices = [{id: "a", price: 100}, {id: "b", price: 20}, {id: "c", price: 3}];
    const names = [{id: "a", name: "Block 10"}, {id: "b", name: "Block 9"}];

    expect(sort(prices, "ascending", {accessorKey: "price"})).toBe("cba");
    expect(sort(prices, "descending", {accessorKey: "price"})).toBe("abc");
    expect(sort(names, "ascending", {accessorKey: "name"})).toBe("ba");
  });

  it("compares dates", () => {
    const rows = [{date: new Date("2026-02-01"), id: "a"}, {date: new Date("2025-12-01"), id: "b"}];

    expect(sort(rows, "ascending", {accessorKey: "date"})).toBe("ba");
  });

  it("keeps rows without a value at the end in both directions", () => {
    const rows = [{id: "a", name: null}, {id: "b", name: "x"}, {id: "c"}, {id: "d", name: "y"}];

    expect(sort(rows, "ascending", {accessorKey: "name"})).toBe("bdac");
    expect(sort(rows, "descending", {accessorKey: "name"})).toBe("dbac");
  });

  it("uses the function of the column, and leaves the input alone", () => {
    const rows = [{id: "a"}, {id: "b"}];

    expect(sort(rows, "ascending", {sortFn: (a, b) => b.id.localeCompare(a.id)})).toBe("ba");
    expect(ids(rows)).toBe("ab");
  });

  it("returns the rows as they are for a column that cannot be sorted", () => {
    const rows = [{id: "b"}, {id: "a"}];

    expect(sortRows(rows, undefined, [], collator)).toBe(rows);
    expect(sortRows(rows, {column: "x", direction: "ascending"}, [], collator)).toBe(rows);
  });
});

describe("moveRows", () => {
  const rows = ["a", "b", "c", "d"].map((id) => ({id}));
  const move = (keys: string[], key: string, dropPosition: "after" | "before") =>
    ids(moveRows(rows, getKey, {keys: new Set(keys), target: {dropPosition, key}}));

  it("moves one row or several", () => {
    expect(move(["a"], "c", "after")).toBe("bcad");
    expect(move(["d"], "b", "before")).toBe("adbc");
    expect(move(["d", "a"], "c", "before")).toBe("badc");
  });

  it("copes with a target that moves too", () => {
    expect(move(["b", "c"], "b", "after")).toBe("abcd");
    expect(move(["a", "c"], "c", "before")).toBe("bacd");
  });

  it("moves nested rows inside a copy of their parent", () => {
    const tree: Row[] = [{children: [{id: "x"}, {id: "y"}], id: "p"}, {id: "q"}];
    const next = moveRows(
      tree,
      getKey,
      {keys: new Set(["y"]), target: {dropPosition: "before", key: "x"}},
      ({children}) => children,
    );

    expect(ids(next[0]!.children!)).toBe("yx");
    expect(ids(tree[0]!.children!)).toBe("xy");
    expect(next[1]).toBe(tree[1]);
  });
});

it("puts pinned columns at the edges", () => {
  const columns = [
    column({id: "1", pinned: "end"}),
    column({id: "2"}),
    column({id: "3", pinned: "start"}),
  ];

  expect(orderColumns(columns).map(({id}) => id)).toEqual(["3", "2", "1"]);
});
