"use client";

import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {
  GroupImperativeHandle,
  GroupProps,
  Layout,
  PanelImperativeHandle,
  PanelProps,
  PanelSize,
  SeparatorProps,
} from "react-resizable-panels";
import type {LayoutStorage} from "../../utils/cookie.ts";

import {createContext, useContext, useEffect, useRef} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {Group, Panel, Separator} from "react-resizable-panels";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {browserStorage} from "../../utils/cookie.ts";
import {cx} from "../../utils/cx.ts";
import {GripIcon} from "../../utils/icons.tsx";

type Orientation = "horizontal" | "vertical";

const ResizableContext = createContext<{orientation: Orientation}>({orientation: "horizontal"});

export type ImperativePanelGroupHandle = GroupImperativeHandle;
export type ImperativePanelHandle = PanelImperativeHandle;
export type {PanelSize};
export type {LayoutStorage};

/** Numbers are percentages here, and pixels in react-resizable-panels. */
function toCssSize(size: number | string | undefined) {
  return typeof size === "number" ? `${size}%` : size;
}

function readLayout(storage: LayoutStorage, key: string): Layout | null {
  try {
    const saved: unknown = JSON.parse(storage.getItem(key) ?? "null");

    return saved && typeof saved === "object" ? (saved as Layout) : null;
  } catch {
    return null;
  }
}

export interface ResizableRootProps
  extends Omit<
    GroupProps,
    "defaultLayout" | "elementRef" | "groupRef" | "onLayoutChange" | "onLayoutChanged" | "ref"
  > {
  ref?: Ref<HTMLDivElement | null>;
  /** @default "horizontal" */
  orientation?: Orientation;
  /** Remembers the sizes under this name. */
  autoSaveId?: string;
  /** Where the sizes are kept. @default localStorage */
  storage?: LayoutStorage;
  /** The sizes in percent, on every change and also while dragging. */
  onLayout?: (sizes: number[]) => void;
  handleRef?: Ref<ImperativePanelGroupHandle | null>;
}

export function ResizableRoot({
  autoSaveId,
  children,
  className,
  handleRef,
  onLayout,
  orientation = "horizontal",
  ref,
  storage = browserStorage,
  ...props
}: ResizableRootProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<GroupImperativeHandle>(null);
  const isRestored = useRef(false);
  const key = autoSaveId && `react-resizable-panels:${autoSaveId}`;

  // After the first render, because the server has no storage to read from.
  useEffect(() => {
    const group = groupRef.current;
    const saved = key ? readLayout(storage, key) : null;

    if (group && saved) {
      const panels = Object.keys(group.getLayout());

      if (panels.length && panels.every((id) => typeof saved[id] === "number")) {
        group.setLayout(Object.fromEntries(panels.map((id) => [id, saved[id]!])));
      }
    }
    isRestored.current = true;
  }, [key, storage]);

  return (
    <ResizableContext value={{orientation}}>
      <Group
        className={cx("resizable", `resizable--${orientation}`, className)}
        data-slot="resizable"
        elementRef={mergeRefs(ref, elementRef)}
        groupRef={mergeRefs(handleRef, groupRef)}
        orientation={orientation}
        onLayoutChange={(layout) => {
          if (!onLayout) return;
          const panels = elementRef.current?.querySelectorAll(":scope > [data-panel]") ?? [];

          onLayout([...panels].map((panel) => layout[panel.id] ?? 0));
        }}
        onLayoutChanged={(layout) => {
          if (key && isRestored.current) storage.setItem(key, JSON.stringify(layout));
        }}
        {...props}
      >
        {children}
      </Group>
    </ResizableContext>
  );
}
ResizableRoot.displayName = "Resizable";

export interface ResizablePanelProps extends Omit<PanelProps, "elementRef" | "panelRef" | "ref"> {
  ref?: Ref<HTMLDivElement | null>;
  handleRef?: Ref<ImperativePanelHandle | null>;
  onCollapse?: () => void;
  onExpand?: () => void;
  /** Not needed: panels keep the order in which they are rendered. */
  order?: number;
}

export function ResizablePanel({
  className,
  collapsedSize,
  defaultSize,
  handleRef,
  maxSize,
  minSize,
  onCollapse,
  onExpand,
  onResize,
  order: _order,
  ref,
  ...props
}: ResizablePanelProps) {
  const panelRef = useRef<PanelImperativeHandle>(null);
  const wasCollapsed = useRef<boolean>(undefined);

  return (
    <Panel
      className={cx("resizable__panel", className)}
      collapsedSize={toCssSize(collapsedSize)}
      data-slot="resizable-panel"
      defaultSize={toCssSize(defaultSize)}
      elementRef={ref}
      maxSize={toCssSize(maxSize)}
      minSize={toCssSize(minSize)}
      panelRef={mergeRefs(handleRef, panelRef)}
      onResize={(size, id, previous) => {
        onResize?.(size, id, previous);
        const isCollapsed = panelRef.current?.isCollapsed() ?? false;

        // The first call only reports the size the panel starts with.
        if (wasCollapsed.current !== undefined && wasCollapsed.current !== isCollapsed) {
          if (isCollapsed) onCollapse?.();
          else onExpand?.();
        }
        wasCollapsed.current = isCollapsed;
      }}
      {...props}
    />
  );
}
ResizablePanel.displayName = "Resizable.Panel";

export interface ResizableHandleProps extends Omit<SeparatorProps, "elementRef" | "ref"> {
  ref?: Ref<HTMLDivElement | null>;
  /**
   * `drag` and `pill` put a grip on the line, and `handle` is a grip without a line.
   * @default "line"
   */
  type?: "line" | "drag" | "pill" | "handle";
  /** @default "primary" */
  variant?: "primary" | "secondary" | "tertiary";
  /** Puts the grip with dots on a `line` handle. */
  withIndicator?: boolean;
  onDragging?: (isDragging: boolean) => void;
}

export function ResizableHandle({
  children,
  className,
  onDragging,
  onPointerDown,
  ref,
  type = "line",
  variant = "primary",
  withIndicator = false,
  ...props
}: ResizableHandleProps) {
  const {orientation} = useContext(ResizableContext);
  const stopDragging = useRef<(() => void) | null>(null);

  useEffect(() => () => stopDragging.current?.(), []);

  const hasOwnIndicator = flattenChildren(children).some((child) =>
    isElementOf(child, ResizableIndicator),
  );
  const grip = type === "pill" || type === "handle" ? "pill" : "drag";

  return (
    <Separator
      aria-label="Resize"
      className={cx(
        "resizable__handle",
        `resizable__handle--${orientation}`,
        `resizable__handle--${type}`,
        `resizable__handle--${variant}`,
        className,
      )}
      data-slot="resizable-handle"
      elementRef={ref}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!onDragging || props.disabled || event.button !== 0) return;

        const stop = () => {
          for (const name of ["pointerup", "pointercancel"]) window.removeEventListener(name, stop);
          stopDragging.current = null;
          onDragging(false);
        };

        stopDragging.current?.();
        stopDragging.current = stop;
        for (const name of ["pointerup", "pointercancel"]) window.addEventListener(name, stop);
        onDragging(true);
      }}
      {...props}
    >
      {hasOwnIndicator || (type === "line" && !withIndicator) ? null : (
        <ResizableIndicator type={grip} />
      )}
      {children}
    </Separator>
  );
}
ResizableHandle.displayName = "Resizable.Handle";

export interface ResizableIndicatorProps extends ComponentPropsWithRef<"div"> {
  children?: ReactNode;
  /** @default "pill" */
  type?: "pill" | "drag";
}

export function ResizableIndicator({
  children,
  className,
  type = "pill",
  ...props
}: ResizableIndicatorProps) {
  return (
    <div
      aria-hidden
      className={cx(
        "resizable__handle-indicator",
        !children && `resizable__handle-indicator--${type}`,
        className,
      )}
      data-slot="resizable-indicator"
      {...props}
    >
      {children ?? (type === "drag" ? <GripIcon className="resizable__handle-indicator-icon" /> : null)}
    </div>
  );
}
ResizableIndicator.displayName = "Resizable.Indicator";
