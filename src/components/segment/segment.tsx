"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";
import type {Key, ToggleButtonProps, ToggleButtonRenderProps} from "react-aria-components";

import {createContext, use} from "react";
import {SelectionIndicator, ToggleButton, ToggleButtonGroup} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";

type SegmentVariant = "default" | "ghost";
type SegmentSize = "sm" | "md" | "lg";

const SegmentContext = createContext<{size: SegmentSize; variant: SegmentVariant}>({
  size: "md",
  variant: "default",
});

export interface SegmentProps extends Omit<
  ComponentPropsWithRef<typeof ToggleButtonGroup>,
  | "defaultSelectedKeys"
  | "disallowEmptySelection"
  | "onSelectionChange"
  | "selectedKeys"
  | "selectionMode"
> {
  /** @default "default" */
  variant?: SegmentVariant;
  /** @default "md" */
  size?: SegmentSize;
  selectedKey?: Key | null;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
}

function SegmentRoot({
  className,
  defaultSelectedKey,
  onSelectionChange,
  selectedKey,
  size = "md",
  variant = "default",
  ...props
}: SegmentProps) {
  return (
    <SegmentContext value={{size, variant}}>
      <ToggleButtonGroup
        className={composeClass(
          className,
          "segment",
          `segment--${size}`,
          variant === "ghost" && "segment--ghost",
        )}
        data-slot="segment"
        {...props}
        disallowEmptySelection
        defaultSelectedKeys={defaultSelectedKey === undefined ? undefined : [defaultSelectedKey]}
        selectedKeys={
          selectedKey === undefined ? undefined : selectedKey === null ? [] : [selectedKey]
        }
        selectionMode="single"
        onSelectionChange={(keys) => {
          const [key] = keys;

          if (key !== undefined) onSelectionChange?.(key);
        }}
      />
    </SegmentContext>
  );
}
SegmentRoot.displayName = "Segment";

export interface SegmentItemProps extends Omit<ToggleButtonProps, "children"> {
  children?: ReactNode | ((values: ToggleButtonRenderProps) => ReactNode);
  ref?: React.Ref<HTMLButtonElement>;
}

function SegmentItem({children, className, ...props}: SegmentItemProps) {
  const {size, variant} = use(SegmentContext);

  return (
    <ToggleButton
      className={composeClass(
        className,
        "segment__item",
        `segment__item--${size}`,
        variant === "ghost" && "segment__item--ghost",
      )}
      data-slot="segment-item"
      {...props}
    >
      {(values) => (
        <>
          <SelectionIndicator
            className={cx("segment__indicator", variant === "ghost" && "segment__indicator--ghost")}
            data-slot="segment-indicator"
          />
          {typeof children === "function" ? children(values) : children}
        </>
      )}
    </ToggleButton>
  );
}
SegmentItem.displayName = "Segment.Item";

function SegmentSeparator({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cx("segment__separator", className)}
      data-slot="segment-separator"
      {...props}
    />
  );
}
SegmentSeparator.displayName = "Segment.Separator";

export const Segment = Object.assign(SegmentRoot, {
  Item: SegmentItem,
  Root: SegmentRoot,
  Separator: SegmentSeparator,
});
