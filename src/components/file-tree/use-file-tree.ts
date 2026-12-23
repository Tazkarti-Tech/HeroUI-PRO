"use client";

import type {DragAndDropHooks, DragAndDropOptions, Key} from "react-aria-components";
import type {TreeDataManager} from "./move-nodes.ts";

import {useMemo} from "react";
import {useDragAndDrop} from "react-aria-components";

import {moveNodes} from "./move-nodes.ts";

export type {TreeDataManager} from "./move-nodes.ts";

export interface FileTreeNode {
  id: string;
  children?: FileTreeNode[];
}

export interface UseFileTreeOptions<T extends FileTreeNode> {
  items: T[];
  /** Whether a node is a file. Without it, a node without children is one. */
  isLeaf?: (node: T) => boolean;
}

export interface UseFileTreeReturn<T extends FileTreeNode> {
  /** The keys of every folder, for `defaultExpandedKeys`. */
  expandableKeys: string[];
  /** Keeps the files that match, together with the folders that lead to them. */
  filterTree: (predicate: (node: T) => boolean) => T[];
  /** Every file in the tree, in order. */
  leaves: T[];
}

const hasNoChildren = (node: FileTreeNode) => !node.children?.length;

export function useFileTree<T extends FileTreeNode>({
  isLeaf = hasNoChildren,
  items,
}: UseFileTreeOptions<T>): UseFileTreeReturn<T> {
  return useMemo(() => {
    const expandableKeys: string[] = [];
    const leaves: T[] = [];

    const visit = (nodes: T[]) => {
      for (const node of nodes) {
        if (isLeaf(node)) {
          leaves.push(node);
        } else {
          expandableKeys.push(node.id);
          visit((node.children ?? []) as T[]);
        }
      }
    };

    visit(items);

    const filterNodes = (nodes: T[], predicate: (node: T) => boolean): T[] =>
      nodes.flatMap((node) => {
        if (isLeaf(node)) return predicate(node) ? [node] : [];
        const children = filterNodes((node.children ?? []) as T[], predicate);

        return children.length ? [{...node, children}] : [];
      });

    return {expandableKeys, filterTree: (predicate) => filterNodes(items, predicate), leaves};
  }, [isLeaf, items]);
}

type DragItem = ReturnType<NonNullable<DragAndDropOptions["getItems"]>>[number];

export interface UseFileTreeDragOptions {
  /** The result of `useTreeData`. */
  tree: TreeDataManager;
  /** What is handed to other apps and lists. The key as plain text when left out. */
  getItems?: (keys: Set<Key>) => DragItem[];
  /** Runs after the items have moved. */
  onMove?: (keys: Set<Key>, target: {dropPosition: string; key: Key}) => void;
}

export function useFileTreeDrag({getItems, onMove, tree}: UseFileTreeDragOptions): {
  dragAndDropHooks: DragAndDropHooks;
} {
  const {dragAndDropHooks} = useDragAndDrop({
    getItems: getItems ?? ((keys) => [...keys].map((key) => ({"text/plain": String(key)}))),
    onMove: ({keys, target}) => {
      const moved = moveNodes(tree, keys, target);

      onMove?.(moved, {dropPosition: target.dropPosition, key: target.key});
    },
  });

  return {dragAndDropHooks};
}
