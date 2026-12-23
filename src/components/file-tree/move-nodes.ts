import type {Key} from "react-aria-components";

interface TreeDataNode {
  children: TreeDataNode[] | null;
  key: Key;
  parentKey?: Key | null;
}

/** The part of React Aria's `useTreeData` that dragging needs. */
export interface TreeDataManager {
  getItem: (key: Key) => TreeDataNode | undefined;
  move: (key: Key, toParentKey: Key | null, index: number) => void;
  moveAfter: (key: Key, keys: Iterable<Key>) => void;
  moveBefore: (key: Key, keys: Iterable<Key>) => void;
}

/** Moves nodes next to or into another one, and returns the keys that it moved. */
export function moveNodes(
  tree: TreeDataManager,
  keys: Set<Key>,
  target: {dropPosition: string; key: Key},
): Set<Key> {
  // The content of a dragged folder comes along with it.
  const moving = [...keys].filter((key) => {
    let parent = tree.getItem(key)?.parentKey;

    while (parent != null) {
      if (keys.has(parent)) return false;
      parent = tree.getItem(parent)?.parentKey;
    }

    return true;
  });

  if (target.dropPosition === "before") {
    tree.moveBefore(target.key, moving);
  } else if (target.dropPosition === "after") {
    tree.moveAfter(target.key, moving);
  } else {
    const end = tree.getItem(target.key)?.children?.length ?? 0;

    moving.forEach((key, index) => tree.move(key, target.key, end + index));
  }

  return new Set(moving);
}
