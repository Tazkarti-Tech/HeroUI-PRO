"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef} from "react";

import {dom} from "@heroui/react";

import {cx} from "../../utils/cx.ts";

export interface TextShimmerProps
  extends ComponentPropsWithRef<"span">, DOMRenderProps<"span", undefined> {}

/** Text with a light that runs over it, for labels such as "Thinking". */
export function TextShimmer({children, className, ...props}: TextShimmerProps) {
  return (
    <dom.span className={cx("text-shimmer", className)} data-slot="text-shimmer" {...props}>
      <span className="text-shimmer__text" data-slot="text-shimmer-text">
        {children}
      </span>
      {/* The outer window moves over the text and the copy inside moves back by the same distance,
          so the copy seems to stand still. Nothing has to be painted again. */}
      <span
        inert
        aria-hidden="true"
        className="text-shimmer__highlight"
        data-slot="text-shimmer-highlight"
      >
        <span>{children}</span>
      </span>
    </dom.span>
  );
}
TextShimmer.displayName = "TextShimmer";
