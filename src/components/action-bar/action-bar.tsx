"use client";

import type {ToolbarProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {Toolbar} from "@heroui/react";
import {useRef} from "react";

import {cx} from "../../utils/cx.ts";
import {usePresence} from "../../utils/use-presence.ts";

export interface ActionBarProps extends Omit<ToolbarProps, "children" | "className"> {
  /** Shows the bar. It animates in and out. */
  isOpen: boolean;
  children?: ReactNode;
  className?: string;
}

function ActionBarRoot({
  "aria-label": ariaLabel = "Actions",
  children,
  className,
  isAttached = true,
  isOpen,
  orientation = "horizontal",
  ...props
}: ActionBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {isExiting, isMounted} = usePresence(isOpen, ref);

  if (!isMounted) return null;

  return (
    <div
      ref={ref}
      className="action-bar"
      data-exiting={isExiting || undefined}
      data-orientation={orientation}
      data-slot="action-bar"
      inert={isExiting}
    >
      <Toolbar
        aria-label={ariaLabel}
        className={cx("action-bar__wrapper", className)}
        data-slot="action-bar-wrapper"
        isAttached={isAttached}
        orientation={orientation}
        {...props}
      >
        {children}
      </Toolbar>
    </div>
  );
}
ActionBarRoot.displayName = "ActionBar";

const part = (name: "prefix" | "content" | "suffix", displayName: string) => {
  const Part = ({className, ...props}: ComponentPropsWithRef<"div">) => (
    <div
      className={cx(`action-bar__${name}`, className)}
      data-slot={`action-bar-${name}`}
      {...props}
    />
  );

  Part.displayName = displayName;

  return Part;
};

export const ActionBar = Object.assign(ActionBarRoot, {
  Content: part("content", "ActionBar.Content"),
  Prefix: part("prefix", "ActionBar.Prefix"),
  Root: ActionBarRoot,
  Suffix: part("suffix", "ActionBar.Suffix"),
});
