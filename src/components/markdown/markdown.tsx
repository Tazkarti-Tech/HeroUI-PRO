"use client";

import type {Element, Root, RootContent, Text} from "hast";
import type {ComponentPropsWithRef} from "react";
import type {Components, ExtraProps, Options} from "react-markdown";

import {marked} from "marked";
import {memo, useId, useMemo} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {cx} from "../../utils/cx.ts";
import {CodeBlock} from "../code-block/index.ts";

import {repairMarkdown} from "./repair-markdown.ts";

const textOf = (node: RootContent): string =>
  node.type === "text"
    ? node.value
    : node.type === "element"
      ? node.children.map(textOf).join("")
      : "";

function InlineCode({className, node: _, ...props}: ComponentPropsWithRef<"code"> & ExtraProps) {
  return <code className={cx("markdown__inline-code", className)} {...props} />;
}

function Pre({children, node}: ComponentPropsWithRef<"pre"> & ExtraProps) {
  const code = node?.children[0];

  if (code?.type !== "element" || code.tagName !== "code") return <pre>{children}</pre>;
  const names = code.properties.className;
  const language = (Array.isArray(names) ? names : [])
    .map((name) => /^language-(.+)$/.exec(String(name))?.[1])
    .find(Boolean);
  const text = textOf(code).replace(/\n$/, "");

  return (
    <CodeBlock>
      <CodeBlock.Header>
        <span className="markdown__code-language">{language ?? "text"}</span>
        <CodeBlock.CopyButton code={text} />
      </CodeBlock.Header>
      <CodeBlock.Code code={text} language={language} />
    </CodeBlock>
  );
}

function Anchor({href, node: _, ...props}: ComponentPropsWithRef<"a"> & ExtraProps) {
  const isExternal = /^(?:https?:)?\/\//.test(href ?? "");

  return (
    <a
      href={href}
      {...(isExternal && {rel: "noopener noreferrer", target: "_blank"})}
      {...props}
    />
  );
}

function Table({node: _, ...props}: ComponentPropsWithRef<"table"> & ExtraProps) {
  return (
    <div className="markdown__table">
      <table {...props} />
    </div>
  );
}

const COMPONENTS: Components = {a: Anchor, code: InlineCode, pre: Pre, table: Table};
const REMARK_PLUGINS: Options["remarkPlugins"] = [remarkGfm];

/** Puts every word in its own element, so that the styles can fade in the new ones. */
function wrapWords() {
  const visit = (parent: Element | Root) => {
    parent.children = (parent.children as RootContent[]).flatMap((node): RootContent[] => {
      if (node.type === "element" && node.tagName !== "code") visit(node);
      if (node.type !== "text" || node.value.trim() === "") return [node];

      return node.value
        .split(/(\s+)/)
        .filter(Boolean)
        .map((value): Element | Text =>
          value.trim() === ""
            ? {type: "text", value}
            : {
                children: [{type: "text", value}],
                properties: {className: ["markdown__word"]},
                tagName: "span",
                type: "element",
              },
        );
    }) as typeof parent.children;
  };

  return visit;
}

const NO_CARET_INSIDE = new Set(["br", "code", "hr", "img", "input", "pre", "table"]);

/** Adds the caret after the last letter, however deep in lists or quotes that is. */
function addCaret() {
  return (root: Root) => {
    let parent: Element | Root = root;

    for (;;) {
      const last: RootContent | undefined = (parent.children as RootContent[]).findLast(
        (node) => node.type !== "text" || node.value.trim() !== "",
      );

      if (last?.type !== "element" || NO_CARET_INSIDE.has(last.tagName)) break;
      if (last.properties.className?.toString() === "markdown__word") break;
      parent = last;
    }
    if (parent.type === "root" && root.children.length > 0) return;
    parent.children.push({
      children: [],
      properties: {ariaHidden: "true", className: ["markdown__caret"]},
      tagName: "span",
      type: "element",
    });
  };
}

interface BlockProps {
  components: Components;
  hasCaret?: boolean;
  isAnimated?: boolean;
  /** Keeps the ids of footnotes apart from those of other answers on the page. */
  seed: string;
  text: string;
}

/** Only draws again when its own text changes. */
const Block = memo(function Block({components, hasCaret, isAnimated, seed, text}: BlockProps) {
  const plugins: NonNullable<Options["rehypePlugins"]> = [];

  if (isAnimated) plugins.push(wrapWords);
  if (hasCaret) plugins.push(addCaret);

  return (
    <div className="markdown__block">
      <ReactMarkdown
        components={components}
        rehypePlugins={plugins}
        remarkPlugins={REMARK_PLUGINS}
        remarkRehypeOptions={{clobberPrefix: `${seed}-`}}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
});

/** Splits a text into parts that can be drawn on their own. */
function splitBlocks(source: string) {
  // The numbers of footnotes count through the whole text.
  if (/^\[\^[^\]]+\]:/m.test(source)) return [{isCode: false, text: source}];
  const tokens = marked.lexer(source, {gfm: true});
  const definitions = tokens
    .filter(({type}) => type === "def")
    .map(({raw}) => raw.trim())
    .join("\n");

  return tokens
    .filter(({type}) => type !== "space" && type !== "def")
    .map(({raw, type}) => ({
      isCode: type === "code",
      // A link such as [seats][1] needs its address, which can be anywhere in the text.
      text: definitions && raw.includes("]") ? `${raw}\n\n${definitions}` : raw,
    }));
}

export interface MarkdownProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  children: string;
  /**
   * Used in place of the built-in elements, as in `react-markdown`. Create the object outside of the
   * component, because a new object draws every block again. With `code`, code blocks go there too.
   */
  components?: Partial<Components>;
}

function useComponents(components: Partial<Components> | undefined) {
  return useMemo(() => {
    if (!components) return COMPONENTS;
    const merged = {...COMPONENTS, ...components};

    if (components.code && !components.pre) delete merged.pre;

    return merged;
  }, [components]);
}

/** Draws the Markdown of an answer. While the text grows, only its last block draws again. */
export function Markdown({children, className, components, id, ...props}: MarkdownProps) {
  const ownId = useId();
  const seed = id ?? ownId;
  const merged = useComponents(components);
  const blocks = useMemo(() => splitBlocks(children), [children]);

  return (
    <div className={cx("markdown", className)} data-slot="markdown" id={id} {...props}>
      {blocks.map(({text}, index) => (
        <Block key={`${seed}-${index}`} components={merged} seed={seed} text={text} />
      ))}
    </div>
  );
}
Markdown.displayName = "Markdown";

export interface StreamMarkdownProps extends MarkdownProps {
  /** Fades in new words while the text is being written. @default false */
  animated?: boolean;
  /** Marks the place where the text goes on. `null` for none. @default "block" */
  caret?: "block" | "circle" | null;
  /** Set this while the text is still being written. @default false */
  isAnimating?: boolean;
}

/** Like `Markdown`, for a text that is still being written. It completes what is unfinished. */
export function StreamMarkdown({
  animated = false,
  caret = "block",
  children,
  className,
  components,
  id,
  isAnimating = false,
  ...props
}: StreamMarkdownProps) {
  const ownId = useId();
  const seed = id ?? ownId;
  const merged = useComponents(components);
  const blocks = useMemo(() => splitBlocks(children), [children]);
  const last = blocks.length - 1;
  const hasCaret = isAnimating && caret !== null;

  return (
    <div
      aria-busy={isAnimating || undefined}
      className={cx("markdown", className)}
      data-animating={isAnimating || undefined}
      data-caret={hasCaret ? caret : undefined}
      data-slot="stream-markdown"
      id={id}
      {...props}
    >
      {blocks.map(({isCode, text}, index) => (
        <Block
          key={`${seed}-${index}`}
          components={merged}
          hasCaret={hasCaret && index === last}
          isAnimated={animated && isAnimating}
          seed={seed}
          text={isAnimating && index === last && !isCode ? repairMarkdown(text) : text}
        />
      ))}
      {hasCaret && blocks.length === 0 ? (
        <span aria-hidden="true" className="markdown__caret" />
      ) : null}
    </div>
  );
}
StreamMarkdown.displayName = "StreamMarkdown";
