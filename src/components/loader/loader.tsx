"use client";

import type {LoaderVariant} from "./indicators.tsx";
import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {dom} from "@heroui/react";
import {createContext, use, useLayoutEffect, useMemo, useState} from "react";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {cx} from "../../utils/cx.ts";
import {LOADER_DRAWINGS} from "./indicators.tsx";

export type {LoaderVariant} from "./indicators.tsx";

/** Every drawing, in the order the docs list them. */
export const LOADER_VARIANTS: readonly LoaderVariant[] = [
  "ring",
  "classic",
  "dots",
  "pulse",
  "scan",
  "grid",
  "shuffle",
  "wave",
  "sparkle",
  "atom",
  "morph",
  "helix",
  "twist",
  "infinity",
];

interface LoaderContextValue {
  registerLabel: () => () => void;
  variant: LoaderVariant;
}

const LoaderContext = createContext<LoaderContextValue>({
  registerLabel: () => () => {},
  variant: "ring",
});

export interface LoaderProps
  extends
    Omit<ComponentPropsWithRef<"span">, "color">,
    Pick<DOMRenderProps<"span", undefined>, "render"> {
  /** @default "ring" */
  variant?: LoaderVariant;
  /** 16, 20 or 24px. @default "md" */
  size?: "sm" | "md" | "lg";
  /** `current` inherits the text colour. @default "accent" */
  color?: "accent" | "current" | "success" | "warning" | "danger";
  /** Visible text next to the indicator. Ignored when `children` is set. */
  label?: string;
  /** Read instead of the visible label. Without a label this is the hidden status text. @default "Loading" */
  "aria-label"?: string;
}

function LoaderRoot({
  "aria-label": ariaLabel,
  children,
  className,
  color = "accent",
  label,
  size = "md",
  variant = "ring",
  ...props
}: LoaderProps) {
  const [labels, setLabels] = useState(0);
  const context = useMemo(
    () => ({
      registerLabel: () => {
        setLabels((count) => count + 1);

        return () => setLabels((count) => count - 1);
      },
      variant,
    }),
    [variant],
  );
  const content: ReactNode = children ?? (
    <>
      <LoaderIndicator />
      {label ? <LoaderLabel>{label}</LoaderLabel> : null}
    </>
  );
  const hasLabel =
    labels > 0 ||
    (children == null && !!label) ||
    flattenChildren(children).some((child) => isElementOf(child, LoaderLabel));

  return (
    <LoaderContext value={context}>
      <dom.span
        aria-label={hasLabel ? ariaLabel : undefined}
        className={cx(
          "loader",
          `loader--${color}`,
          size !== "md" && `loader--${size}`,
          className,
        )}
        data-size={size}
        data-slot="loader"
        data-variant={variant}
        role="status"
        {...props}
      >
        {content}
        {hasLabel ? null : <span className="loader__fallback">{ariaLabel ?? "Loading"}</span>}
      </dom.span>
    </LoaderContext>
  );
}
LoaderRoot.displayName = "Loader";

function LoaderIndicator({children, className, ...props}: ComponentPropsWithRef<"svg">) {
  const {variant} = use(LoaderContext);

  return (
    <svg
      aria-hidden="true"
      className={cx("loader__indicator", `loader__indicator--${variant}`, className)}
      data-slot="loader-indicator"
      viewBox={variant === "infinity" && !children ? "0 0 36 24" : "0 0 24 24"}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {children ?? LOADER_DRAWINGS[variant]}
    </svg>
  );
}
LoaderIndicator.displayName = "Loader.Indicator";

function LoaderLabel({className, ...props}: ComponentPropsWithRef<"span">) {
  const {registerLabel} = use(LoaderContext);

  useLayoutEffect(() => registerLabel(), [registerLabel]);

  return <span className={cx("loader__label", className)} data-slot="loader-label" {...props} />;
}
LoaderLabel.displayName = "Loader.Label";

export const Loader = Object.assign(LoaderRoot, {
  Indicator: LoaderIndicator,
  Label: LoaderLabel,
  Root: LoaderRoot,
});
