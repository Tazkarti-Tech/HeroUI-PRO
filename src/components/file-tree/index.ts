import {
  FileTreeHeader,
  FileTreeIndicator,
  FileTreeItem,
  FileTreeRoot,
  FileTreeSection,
} from "./file-tree.tsx";

export * from "./file-tree.tsx";
export * from "./use-file-tree.ts";

// Put together outside the client files, so that the parts also work in server components.
export const FileTree = Object.assign(FileTreeRoot, {
  Header: FileTreeHeader,
  Indicator: FileTreeIndicator,
  Item: FileTreeItem,
  Root: FileTreeRoot,
  Section: FileTreeSection,
});
