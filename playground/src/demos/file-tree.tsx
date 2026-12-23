import type {Demo} from "../demo.ts";
import type {FileTreeItemRenderProps, FileTreeNode, FileTreeRootProps} from "@tazkarti-tech/ui";
import type {Selection} from "react-aria-components";

import {CaretRight, CodeTrunk, FileCode, FileText, Folder, FolderOpen} from "@gravity-ui/icons";
import {SearchField} from "@heroui/react";
import {FileTree, useFileTree, useFileTreeDrag} from "@tazkarti-tech/ui";
import {useState} from "react";
import {Collection, useTreeData} from "react-aria-components";

interface Node extends FileTreeNode {
  children?: Node[];
  name: string;
}

const node = (id: string, children?: Node[]): Node => ({
  children,
  id,
  name: id.split("/").at(-1)!,
});

const FILES: Node[] = [
  node("app", [
    node("app/checkout", [node("app/checkout/page.tsx"), node("app/checkout/seat-map.tsx")]),
    node("app/matches", [node("app/matches/page.tsx"), node("app/matches/filters.tsx")]),
    node("app/layout.tsx"),
  ]),
  node("lib", [node("lib/price.ts"), node("lib/ticket.ts")]),
  node("package.json"),
  node("README.md"),
];

const folderIcon = ({hasChildItems, isExpanded}: FileTreeItemRenderProps) =>
  hasChildItems ? isExpanded ? <FolderOpen /> : <Folder /> : <FileText />;

const icon = (name: string) =>
  name.endsWith(".tsx") || name.endsWith(".ts") ? <FileCode /> : folderIcon;

function renderNode({children, id, name}: Node) {
  return (
    <FileTree.Item key={id} icon={icon(name)} id={id} title={name}>
      <Collection items={children ?? []}>{renderNode}</Collection>
    </FileTree.Item>
  );
}

function Files(props: Partial<FileTreeRootProps<Node>>) {
  return (
    <FileTree
      aria-label="Files"
      className="max-w-72"
      defaultExpandedKeys={["app", "app/checkout"]}
      items={FILES}
      {...props}
    >
      {renderNode}
    </FileTree>
  );
}

function Filtered() {
  const [search, setSearch] = useState("");
  const {expandableKeys, filterTree, leaves} = useFileTree({items: FILES});
  const items = search
    ? filterTree(({name}) => name.toLowerCase().includes(search.toLowerCase()))
    : FILES;

  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <SearchField aria-label="Filter files" value={search} onChange={setSearch}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder={`Filter ${leaves.length} files...`} />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <FileTree
        aria-label="Filtered files"
        defaultExpandedKeys={expandableKeys}
        items={items}
        renderEmptyState={() => "No file has this name"}
      >
        {renderNode}
      </FileTree>
    </div>
  );
}

function MultipleSelection() {
  const [selected, setSelected] = useState<Selection>(new Set(["lib/price.ts"]));

  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <Files selectedKeys={selected} selectionMode="multiple" onSelectionChange={setSelected} />
      <p className="px-2 text-sm text-muted">
        Selected: {selected === "all" ? "all" : [...selected].join(", ") || "none"}
      </p>
    </div>
  );
}

type TreeNode = ReturnType<typeof useTreeData<Node>>["items"][number];

function Draggable() {
  const tree = useTreeData<Node>({
    getChildren: (item) => item.children ?? [],
    getKey: (item) => item.id,
    initialItems: FILES,
  });
  const {dragAndDropHooks} = useFileTreeDrag({tree});

  const render = ({children, key, value}: TreeNode) => (
    <FileTree.Item icon={icon(value.name)} id={key} title={value.name}>
      <Collection items={children ?? []}>{render}</Collection>
    </FileTree.Item>
  );

  return (
    <FileTree
      aria-label="Files to move"
      className="max-w-72"
      defaultExpandedKeys={["app", "lib"]}
      dragAndDropHooks={dragAndDropHooks}
      items={tree.items}
    >
      {render}
    </FileTree>
  );
}

export const demos: Demo[] = [
  {component: () => <Files />, id: "default", title: "Files and folders"},
  {component: Filtered, id: "filter", title: "With a filter"},
  {
    component: () => (
      <div className="grid w-full gap-6 sm:grid-cols-3">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Files key={size} aria-label={`Files, size ${size}`} size={size} />
        ))}
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <div className="grid w-full gap-6 sm:grid-cols-2">
        <Files aria-label="Lines on hover" showGuideLines="hover" />
        <Files aria-label="No lines" showGuideLines={false} />
      </div>
    ),
    id: "guide-lines",
    title: "Guide lines on hover, or never",
  },
  {component: MultipleSelection, id: "selection", title: "Multiple selection"},
  {component: Draggable, id: "drag", title: "Drag files into other folders"},
  {
    component: () => (
      <FileTree aria-label="Project" className="max-w-72" defaultExpandedKeys={["src"]}>
        <FileTree.Section>
          <FileTree.Header>Project</FileTree.Header>
          <FileTree.Item icon={folderIcon} id="src" title="src">
            <FileTree.Indicator>
              <CaretRight />
            </FileTree.Indicator>
            <FileTree.Item icon={<FileCode />} id="index" title="index.ts" />
          </FileTree.Item>
        </FileTree.Section>
        <FileTree.Section>
          <FileTree.Header>Branches</FileTree.Header>
          <FileTree.Item icon={<CodeTrunk />} id="main" title="main" />
        </FileTree.Section>
      </FileTree>
    ),
    id: "sections",
    title: "Sections and an own arrow",
  },
];
