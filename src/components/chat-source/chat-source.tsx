"use client";

import type {HoverCardContentProps} from "../hover-card/hover-card.tsx";
import type {
  DisclosureContentProps,
  DisclosureRootProps,
  DisclosureTriggerProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref} from "react";

import {Disclosure} from "@heroui/react";
import {cloneElement, createContext, isValidElement, useContext, useMemo, useState} from "react";
import {Button} from "react-aria-components";

import {flattenChildren} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {FileIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";
import {HoverCardContent, HoverCardRoot, HoverCardTrigger} from "../hover-card/hover-card.tsx";

export type ChatSourceType = "document" | "url";

interface SourceValue {
  description?: string;
  domain?: string;
  faviconUrl?: string;
  hasPreview: boolean;
  href?: string;
  title?: string;
  type: ChatSourceType;
}

const SourceContext = createContext<SourceValue>({hasPreview: false, type: "document"});

/** `https://www.example.com/a` → `example.com` */
function domainOf(href: string | undefined) {
  if (!href) return undefined;
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

/** A link that runs code instead of opening a page, which a source from a model could contain. */
const isUnsafe = (href: string | undefined) =>
  !!href && /^[\s\u0000-\u001f]*(javascript|data|vbscript):/i.test(href);

export interface ChatSourceProps extends Omit<ComponentPropsWithRef<"span">, "title"> {
  href?: string;
  /** The label of the chip. Without it, the domain of `href`. */
  title?: string;
  description?: string;
  faviconUrl?: string;
  /** @default "url" with an `href`, otherwise "document" */
  sourceType?: ChatSourceType;
  /** Whether a link shows a preview on hover. @default `true` with a title or description */
  enablePreview?: boolean;
}

export function ChatSourceRoot({
  children,
  className,
  description,
  enablePreview,
  faviconUrl,
  href: hrefProp,
  sourceType,
  title,
  ...props
}: ChatSourceProps) {
  const href = isUnsafe(hrefProp) ? undefined : hrefProp;
  const type = sourceType ?? (href ? "url" : "document");
  const hasPreview = type === "url" && (enablePreview ?? !!(title || description));
  const context = useMemo(
    () => ({description, domain: domainOf(href), faviconUrl, hasPreview, href, title, type}),
    [description, faviconUrl, hasPreview, href, title, type],
  );
  const content = children ?? (
    <>
      <ChatSourceTrigger />
      <ChatSourcePreview />
    </>
  );

  return (
    <SourceContext value={context}>
      <span
        className={cx("chat-source", className)}
        data-slot="chat-source"
        data-source-type={type}
        {...props}
      >
        {hasPreview ? (
          <HoverCardRoot closeDelay={150} openDelay={300}>
            {content}
          </HoverCardRoot>
        ) : (
          content
        )}
      </span>
    </SourceContext>
  );
}
ChatSourceRoot.displayName = "ChatSource";

export type ChatSourceTriggerProps = Omit<ComponentPropsWithRef<"a">, "href">;

export function ChatSourceTrigger({children, className, ref, ...props}: ChatSourceTriggerProps) {
  const {hasPreview, href, type} = useContext(SourceContext);
  const content = children ?? (
    <>
      <ChatSourceIcon />
      <ChatSourceTitle />
    </>
  );

  if (type === "document" || !href) {
    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={cx("chat-source__trigger", className)}
        data-slot="chat-source-trigger"
        {...(props as ComponentPropsWithRef<"span">)}
      >
        {content}
      </span>
    );
  }

  const link = (
    <a
      ref={ref}
      className={cx("chat-source__trigger chat-source__trigger-link", className)}
      data-slot="chat-source-trigger"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      {...props}
    >
      {content}
    </a>
  );

  return hasPreview ? (
    <HoverCardTrigger className="chat-source__hover">{link}</HoverCardTrigger>
  ) : (
    link
  );
}
ChatSourceTrigger.displayName = "ChatSource.Trigger";

export interface ChatSourceIconProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
  /** Used instead of the source's own logo. */
  faviconUrl?: string;
  /** A logo element, which gets the class of the icon. */
  children?: ReactNode;
}

export function ChatSourceIcon({
  children,
  className,
  faviconUrl: faviconProp,
  ...props
}: ChatSourceIconProps) {
  const {domain, faviconUrl: sourceFavicon, title, type} = useContext(SourceContext);
  const faviconUrl = faviconProp ?? sourceFavicon;
  const [failedUrl, setFailedUrl] = useState<string>();

  if (isValidElement<{className?: string}>(children)) {
    return cloneElement(children, {
      className: cx("chat-source__icon", className, children.props.className),
      ...({"aria-hidden": true, "data-slot": "chat-source-icon"} as object),
    });
  }
  if (type === "document" && !faviconUrl) {
    return (
      <FileIcon
        className={cx("chat-source__icon chat-source__document-icon", className)}
        data-slot="chat-source-icon"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cx("chat-source__icon", className)}
      data-slot="chat-source-icon"
      {...props}
    >
      {faviconUrl && failedUrl !== faviconUrl ? (
        <img
          alt=""
          decoding="async"
          loading="lazy"
          referrerPolicy="no-referrer"
          src={faviconUrl}
          onError={() => setFailedUrl(faviconUrl)}
        />
      ) : (
        <span className="chat-source__icon-fallback">
          {(title || domain || "S").slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
}
ChatSourceIcon.displayName = "ChatSource.Icon";

export type ChatSourceTitleProps = ComponentPropsWithRef<"span">;

export function ChatSourceTitle({children, className, ...props}: ChatSourceTitleProps) {
  const {domain, title} = useContext(SourceContext);

  return (
    <span
      className={cx("chat-source__title", className)}
      data-slot="chat-source-title"
      {...props}
    >
      {children ?? (title || domain || "Source")}
    </span>
  );
}
ChatSourceTitle.displayName = "ChatSource.Title";

export interface ChatSourcePreviewProps extends Omit<HoverCardContentProps, "children"> {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

export function ChatSourcePreview({
  children,
  className,
  description: descriptionProp,
  title: titleProp,
  ...props
}: ChatSourcePreviewProps) {
  const {description, domain, hasPreview, href, title} = useContext(SourceContext);

  if (!hasPreview) return null;
  const previewTitle = titleProp ?? title;
  const previewDescription = descriptionProp ?? description;

  return (
    <HoverCardContent
      className={composeClass(className, "chat-source__preview")}
      data-slot="chat-source-preview"
      {...props}
    >
      {children ?? (
        <a
          className="chat-source__preview-link"
          href={href}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="chat-source__preview-header">
            <ChatSourceIcon />
            <span className="chat-source__preview-domain">{domain}</span>
          </span>
          {previewTitle ? (
            <span className="chat-source__preview-title">{previewTitle}</span>
          ) : null}
          {previewDescription ? (
            <span className="chat-source__preview-description">{previewDescription}</span>
          ) : null}
        </a>
      )}
    </HoverCardContent>
  );
}
ChatSourcePreview.displayName = "ChatSource.Preview";

export type ChatSourcesProps = DisclosureRootProps;

/** Many sources behind one trigger. */
export function ChatSourcesRoot({className, ...props}: ChatSourcesProps) {
  return (
    <Disclosure
      className={composeClass(className, "chat-sources")}
      data-slot="chat-sources"
      {...props}
    />
  );
}
ChatSourcesRoot.displayName = "ChatSources";

export interface ChatSourcesTriggerProps extends Omit<DisclosureTriggerProps, "children"> {
  children?: ReactNode;
  /** @default 3 */
  headingLevel?: number;
  ref?: Ref<HTMLButtonElement>;
}

export function ChatSourcesTrigger({
  children,
  className,
  headingLevel = 3,
  ...props
}: ChatSourcesTriggerProps) {
  return (
    <Disclosure.Heading className="chat-sources__heading" level={headingLevel}>
      <Disclosure.Trigger
        className={composeClass(className, "chat-sources__trigger")}
        data-slot="chat-sources-trigger"
        {...props}
      >
        <span className="chat-sources__trigger-label">{children}</span>
        <Disclosure.Indicator className="chat-sources__indicator" />
      </Disclosure.Trigger>
    </Disclosure.Heading>
  );
}
ChatSourcesTrigger.displayName = "ChatSources.Trigger";

export type ChatSourcesContentProps = DisclosureContentProps;

export function ChatSourcesContent({children, className, ...props}: ChatSourcesContentProps) {
  return (
    <Disclosure.Content
      className={composeClass(className, "chat-sources__content")}
      data-slot="chat-sources-content"
      {...props}
    >
      <div className="chat-sources__content-body">{children}</div>
    </Disclosure.Content>
  );
}
ChatSourcesContent.displayName = "ChatSources.Content";

export interface ChatSourcesListProps extends ComponentPropsWithRef<"div"> {
  /** Shows this many sources, then a chip for the rest. */
  maxVisible?: number;
  /** @default false */
  defaultShowAll?: boolean;
  showAll?: boolean;
  onShowAllChange?: (showAll: boolean) => void;
  /** The label of the chip, which is also its name. */
  renderToggle?: (state: {hiddenCount: number; showAll: boolean}) => ReactNode;
}

export function ChatSourcesList({
  children,
  className,
  defaultShowAll = false,
  maxVisible = Infinity,
  onShowAllChange,
  renderToggle,
  showAll: showAllProp,
  ...props
}: ChatSourcesListProps) {
  const [showAll, setShowAll] = useControllable(showAllProp, defaultShowAll, onShowAllChange);
  const sources = flattenChildren(children);
  const limit = Math.max(0, Math.floor(maxVisible));
  const hiddenCount = Math.max(0, sources.length - limit);

  return (
    <div className={cx("chat-sources__list", className)} data-slot="chat-sources-list" {...props}>
      {showAll ? sources : sources.slice(0, limit)}
      {hiddenCount > 0 ? (
        <Button
          aria-expanded={showAll}
          className="chat-sources__toggle"
          data-slot="chat-sources-toggle"
          onPress={() => setShowAll(!showAll)}
        >
          {renderToggle ? (
            renderToggle({hiddenCount, showAll})
          ) : showAll ? (
            "Show less"
          ) : (
            <>
              +{hiddenCount} more<span className="chat-sources__sr-only"> sources</span>
            </>
          )}
        </Button>
      ) : null}
    </div>
  );
}
ChatSourcesList.displayName = "ChatSources.List";
