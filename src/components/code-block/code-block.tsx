"use client";

import type {TooltipButtonProps} from "../../utils/tooltip-button.tsx";
import type {CodeBlockTheme} from "./highlighter.ts";
import type {ComponentPropsWithRef, CSSProperties} from "react";
import type {ThemedToken} from "shiki/core";

import {useEffect, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {composeClass, cx} from "../../utils/cx.ts";
import {CheckIcon, CopyIcon} from "../../utils/icons.tsx";
import {TooltipButton} from "../../utils/tooltip-button.tsx";
import {useCopy} from "../../utils/use-copy.ts";

import {useHighlightedCode} from "./highlighter.ts";

export type {CodeBlockTheme} from "./highlighter.ts";

export type CodeBlockProps = ComponentPropsWithRef<"div">;

export function CodeBlockRoot({className, ...props}: CodeBlockProps) {
  return <div className={cx("code-block", className)} data-slot="code-block" {...props} />;
}
CodeBlockRoot.displayName = "CodeBlock";

export type CodeBlockHeaderProps = ComponentPropsWithRef<"div">;

export function CodeBlockHeader({className, ...props}: CodeBlockHeaderProps) {
  return (
    <div
      className={cx("code-block__header", className)}
      data-slot="code-block-header"
      {...props}
    />
  );
}
CodeBlockHeader.displayName = "CodeBlock.Header";

const ITALIC = 1;
const BOLD = 2;
const UNDERLINE = 4;

function styleOf({color, fontStyle = 0, htmlStyle}: ThemedToken): CSSProperties {
  // With two themes, both colours come as variables, and the styles choose one.
  if (htmlStyle) return htmlStyle as CSSProperties;

  return {
    color,
    fontStyle: fontStyle & ITALIC ? "italic" : undefined,
    fontWeight: fontStyle & BOLD ? "bold" : undefined,
    textDecoration: fontStyle & UNDERLINE ? "underline" : undefined,
  };
}

const DEFAULT_THEME = {dark: "github-dark", light: "github-light"};

export interface CodeBlockCodeProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  code: string;
  /** The id of a Shiki language. @default "plaintext" */
  language?: string;
  /**
   * A Shiki theme, or one for light and one for dark pages. A single theme brings its own surface.
   * @default {light: "github-light", dark: "github-dark"}
   */
  theme?: CodeBlockTheme;
}

/** Shows plain text until the colours are loaded. */
export function CodeBlockCode({
  className,
  code,
  language = "plaintext",
  ref,
  style,
  theme = DEFAULT_THEME,
  ...props
}: CodeBlockCodeProps) {
  const text = code.replace(/\n$/, "");
  const highlighted = useHighlightedCode(text, language, theme);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);

  // Without a tab stop, long lines are out of reach for the keyboard in Safari.
  useEffect(() => {
    const element = scrollRef.current!;
    const measure = () =>
      setCanScroll(
        element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight,
      );
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(element);

    return () => observer.disconnect();
  }, [text]);

  return (
    <div
      ref={mergeRefs(scrollRef, ref)}
      aria-label={canScroll ? "Code" : undefined}
      className={cx("code-block__code", className)}
      data-highlighted={highlighted ? true : undefined}
      data-slot="code-block-code"
      dir="ltr"
      role={canScroll ? "region" : undefined}
      style={
        highlighted?.background
          ? {background: highlighted.background, color: highlighted.foreground, ...style}
          : style
      }
      tabIndex={canScroll ? 0 : undefined}
      {...props}
    >
      <pre>
        <code>
          {highlighted
            ? highlighted.lines.map((line, index) => (
                <span key={index} className="code-block__line">
                  {line.map((token, i) => (
                    <span key={i} style={styleOf(token)}>
                      {token.content}
                    </span>
                  ))}
                  {index < highlighted.lines.length - 1 ? "\n" : null}
                </span>
              ))
            : text}
        </code>
      </pre>
    </div>
  );
}
CodeBlockCode.displayName = "CodeBlock.Code";

export interface CodeBlockCopyButtonProps extends Omit<TooltipButtonProps, "children"> {
  code: string;
}

export function CodeBlockCopyButton({
  className,
  code,
  onPress,
  ...props
}: CodeBlockCopyButtonProps) {
  const {copy, isCopied} = useCopy();
  const Icon = isCopied ? CheckIcon : CopyIcon;

  return (
    <>
      <TooltipButton
        isIconOnly
        aria-label="Copy code"
        className={composeClass(className, "code-block__copy-button")}
        data-copied={isCopied || undefined}
        data-slot="code-block-copy-button"
        size="sm"
        variant="ghost"
        onPress={(event) => {
          onPress?.(event);
          void copy(code);
        }}
        {...props}
      >
        <Icon className="code-block__copy-icon" />
      </TooltipButton>
      <span className="code-block__announcer" role="status">
        {isCopied ? "Copied" : ""}
      </span>
    </>
  );
}
CodeBlockCopyButton.displayName = "CodeBlock.CopyButton";
