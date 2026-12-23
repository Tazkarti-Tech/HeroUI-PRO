"use client";

import type {ComponentPropsWithRef, CSSProperties, ReactNode, Ref} from "react";
import type {
  GridListHeaderProps,
  SectionProps,
  TreeItemContentRenderProps,
  TreeItemProps,
  TreeProps,
} from "react-aria-components";

import {Checkbox} from "@heroui/react";
import {createContext, useContext, useEffect, useRef, useState} from "react";
import {
  Button,
  Tree,
  TreeHeader,
  TreeItem,
  TreeItemContent,
  TreeSection,
} from "react-aria-components";

import {flattenChildren, isElementOf, textOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronRightIcon, GripIcon} from "../../utils/icons.tsx";

type FileTreeSize = "sm" | "md" | "lg";

interface FileTreeContextValue {
  /** True once the tree is on screen: rows that come later fade in. */
  isShown: () => boolean;
  showGuideLines: boolean | "hover";
  size: FileTreeSize;
}

const FileTreeContext = createContext<FileTreeContextValue>({
  isShown: () => false,
  showGuideLines: true,
  size: "md",
});

export interface FileTreeRootProps<T> extends TreeProps<T> {
  ref?: Ref<HTMLDivElement>;
  /** Shows new rows without an animation. @default false */
  reduceMotion?: boolean;
  /** `"hover"` shows the lines while the pointer is over the tree. @default true */
  showGuideLines?: boolean | "hover";
  /** @default "md" */
  size?: FileTreeSize;
}

export function FileTreeRoot<T extends object>({
  className,
  reduceMotion = false,
  showGuideLines = true,
  size = "md",
  ...props
}: FileTreeRootProps<T>) {
  const shown = useRef(false);

  useEffect(() => {
    shown.current = true;
  }, []);

  const [isShown] = useState(() => () => shown.current);

  return (
    <FileTreeContext value={{isShown, showGuideLines, size}}>
      <Tree<T>
        className={composeClass(className, "file-tree", `file-tree--${size}`)}
        data-reduce-motion={reduceMotion || undefined}
        data-slot="file-tree"
        {...props}
      />
    </FileTreeContext>
  );
}
FileTreeRoot.displayName = "FileTree";

export type FileTreeItemRenderProps = Pick<
  TreeItemContentRenderProps,
  "allowsDragging" | "hasChildItems" | "isExpanded"
>;

export interface FileTreeItemProps<T = object> extends Omit<TreeItemProps<T>, "children" | "textValue"> {
  ref?: Ref<HTMLDivElement>;
  /** The items in this folder, and an own `FileTree.Indicator`. */
  children?: ReactNode;
  /** The label. */
  title: ReactNode;
  /** Needed for typeahead when `title` holds no text. */
  textValue?: string;
  icon?: ReactNode | ((props: FileTreeItemRenderProps) => ReactNode);
  /** The drag handle. `false` hides it. */
  dragIcon?: ReactNode | false;
}

export function FileTreeItem<T extends object>({
  children,
  className,
  dragIcon,
  icon,
  textValue,
  title,
  ...props
}: FileTreeItemProps<T>) {
  const {size} = useContext(FileTreeContext);
  const parts = flattenChildren(children);
  const indicator = parts.find((part) => isElementOf(part, FileTreeIndicator));

  return (
    <TreeItem<T>
      className={composeClass(className, "file-tree__item", `file-tree__item--${size}`)}
      data-slot="file-tree-item"
      textValue={textValue ?? textOf(title)}
      {...props}
    >
      <TreeItemContent>
        {(values) => (
          <FileTreeRow dragIcon={dragIcon} icon={icon} indicator={indicator} values={values}>
            {title}
          </FileTreeRow>
        )}
      </TreeItemContent>
      {parts.filter((part) => part !== indicator)}
    </TreeItem>
  );
}
FileTreeItem.displayName = "FileTree.Item";

interface FileTreeRowProps {
  children: ReactNode;
  dragIcon: FileTreeItemProps["dragIcon"];
  icon: FileTreeItemProps["icon"];
  indicator: ReactNode;
  values: TreeItemContentRenderProps;
}

function FileTreeRow({children, dragIcon, icon, indicator, values}: FileTreeRowProps) {
  const {isShown, showGuideLines} = useContext(FileTreeContext);
  const [isNew] = useState(isShown);
  const {allowsDragging, hasChildItems, isExpanded, level, selectionBehavior, selectionMode} =
    values;
  const shownIcon =
    typeof icon === "function" ? icon({allowsDragging, hasChildItems, isExpanded}) : icon;

  return (
    <div
      className="file-tree__item-content"
      data-new={isNew || undefined}
      data-slot="file-tree-item-content"
    >
      {Array.from({length: level - 1}, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cx(
            "file-tree__guide-line",
            showGuideLines === "hover" && "file-tree__guide-line--hover",
            showGuideLines === false && "file-tree__guide-line--none",
          )}
          style={{"--file-tree-guide": index} as CSSProperties}
        />
      ))}
      {selectionMode !== "none" && selectionBehavior === "toggle" ? (
        <span className="file-tree__checkbox" data-slot="file-tree-checkbox">
          <Checkbox slot="selection">
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
            </Checkbox.Content>
          </Checkbox>
        </span>
      ) : null}
      {hasChildItems ? (
        <Button className="file-tree__chevron" slot="chevron">
          {indicator ?? <FileTreeIndicator />}
        </Button>
      ) : (
        <span aria-hidden className="file-tree__chevron" />
      )}
      {shownIcon ? (
        <span aria-hidden className="file-tree__icon" data-slot="file-tree-icon">
          {shownIcon}
        </span>
      ) : null}
      <span className="file-tree__label" data-slot="file-tree-label">
        {children}
      </span>
      {allowsDragging && dragIcon !== false ? (
        <Button className="file-tree__drag-handle" slot="drag">
          {dragIcon ?? <GripIcon />}
        </Button>
      ) : null}
    </div>
  );
}

export type FileTreeIndicatorProps = ComponentPropsWithRef<"span">;

export function FileTreeIndicator({children, className, ...props}: FileTreeIndicatorProps) {
  return (
    <span
      aria-hidden
      className={cx("file-tree__indicator", className)}
      data-slot="file-tree-indicator"
      {...props}
    >
      {children ?? <ChevronRightIcon />}
    </span>
  );
}
FileTreeIndicator.displayName = "FileTree.Indicator";

export interface FileTreeSectionProps<T> extends SectionProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function FileTreeSection<T extends object>({className, ...props}: FileTreeSectionProps<T>) {
  return (
    <TreeSection<T>
      className={cx("file-tree__section", className)}
      data-slot="file-tree-section"
      {...props}
    />
  );
}
FileTreeSection.displayName = "FileTree.Section";

export interface FileTreeHeaderProps extends GridListHeaderProps {
  ref?: Ref<HTMLElement>;
}

export function FileTreeHeader({className, ...props}: FileTreeHeaderProps) {
  return (
    <TreeHeader
      className={cx("file-tree__section-header", className)}
      data-slot="file-tree-header"
      {...props}
    />
  );
}
FileTreeHeader.displayName = "FileTree.Header";
