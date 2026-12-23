import type {Demo} from "../demo.ts";
import type {
  ImperativePanelHandle,
  ResizableHandleProps,
  ResizableRootProps,
} from "@tazkarti-tech/ui/resizable";
import type {ReactNode} from "react";

import {Button} from "@heroui/react";
import {Resizable} from "@tazkarti-tech/ui/resizable";
import {useRef, useState} from "react";

function Fill({children, className = ""}: {children: ReactNode; className?: string}) {
  return (
    <div
      className={`flex h-full items-center justify-center overflow-hidden p-2 text-sm font-medium ${className}`}
    >
      {children}
    </div>
  );
}

function Frame({children, className = "h-72"}: {children: ReactNode; className?: string}) {
  return (
    <div className={`w-full overflow-hidden rounded-2xl border border-separator ${className}`}>
      {children}
    </div>
  );
}

function Two({handle, ...props}: ResizableRootProps & {handle?: ResizableHandleProps}) {
  return (
    <Resizable {...props}>
      <Resizable.Panel defaultSize={40} minSize={20}>
        <Fill className="bg-surface">Seats</Fill>
      </Resizable.Panel>
      <Resizable.Handle {...handle} />
      <Resizable.Panel minSize={20}>
        <Fill>Map</Fill>
      </Resizable.Panel>
    </Resizable>
  );
}

function Collapsible() {
  const sidebar = useRef<ImperativePanelHandle>(null);
  const [isCollapsed, setCollapsed] = useState(false);

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Button
        size="sm"
        variant="secondary"
        onPress={() => (isCollapsed ? sidebar.current?.expand() : sidebar.current?.collapse())}
      >
        {isCollapsed ? "Show" : "Hide"} the sidebar
      </Button>
      <Frame>
        <Resizable>
          <Resizable.Panel
            collapsible
            collapsedSize={0}
            defaultSize="220px"
            groupResizeBehavior="preserve-pixel-size"
            handleRef={sidebar}
            maxSize="320px"
            minSize="140px"
            onCollapse={() => setCollapsed(true)}
            onExpand={() => setCollapsed(false)}
          >
            <Fill className="bg-surface">Sidebar</Fill>
          </Resizable.Panel>
          <Resizable.Handle type="pill" />
          <Resizable.Panel minSize={30}>
            <Fill>Content</Fill>
          </Resizable.Panel>
        </Resizable>
      </Frame>
    </div>
  );
}

function Saved() {
  const [sizes, setSizes] = useState<number[]>([]);

  return (
    <div className="flex w-full flex-col gap-3">
      <Frame className="h-48">
        <Two autoSaveId="playground" onLayout={setSizes} />
      </Frame>
      <p className="text-sm text-muted tabular-nums">
        {sizes.length ? sizes.map((size) => `${Math.round(size)}%`).join(" and ") : "Drag the line"}.
        The sizes are still there after a reload.
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    component: () => (
      <Frame>
        <Two />
      </Frame>
    ),
    id: "default",
    title: "Two panels",
  },
  {
    component: () => (
      <Frame>
        <Two orientation="vertical" />
      </Frame>
    ),
    id: "vertical",
    title: "Vertical",
  },
  {
    component: () => (
      <div className="grid w-full gap-4 sm:grid-cols-2">
        {(["line", "drag", "pill", "handle"] as const).map((type) => (
          <div key={type} className="flex flex-col gap-2">
            <p className="text-sm text-muted">{type}</p>
            <Frame className="h-36">
              <Two handle={{type}} />
            </Frame>
          </div>
        ))}
      </div>
    ),
    id: "types",
    title: "Handle types",
  },
  {
    component: () => (
      <div className="grid w-full gap-4 sm:grid-cols-3">
        {(["primary", "secondary", "tertiary"] as const).map((variant) => (
          <div key={variant} className="flex flex-col gap-2">
            <p className="text-sm text-muted">{variant}</p>
            <Frame className="h-28">
              <Two handle={{variant, withIndicator: true}} />
            </Frame>
          </div>
        ))}
      </div>
    ),
    id: "variants",
    title: "Handle colors",
  },
  {
    component: () => (
      <Frame className="h-80">
        <Resizable>
          <Resizable.Panel defaultSize={25} minSize={15}>
            <Fill className="bg-surface">Matches</Fill>
          </Resizable.Panel>
          <Resizable.Handle />
          <Resizable.Panel>
            <Resizable orientation="vertical">
              <Resizable.Panel defaultSize={65} minSize={20}>
                <Fill>Seat map</Fill>
              </Resizable.Panel>
              <Resizable.Handle />
              <Resizable.Panel minSize={15}>
                <Fill className="bg-surface-secondary">Sales</Fill>
              </Resizable.Panel>
            </Resizable>
          </Resizable.Panel>
        </Resizable>
      </Frame>
    ),
    id: "nested",
    title: "Panels in a panel",
  },
  {component: Collapsible, id: "collapsible", title: "A sidebar in pixels that closes"},
  {component: Saved, id: "saved", title: "Remembered sizes"},
];
