"use client";

import type {ChatAttachmentFileKind, ChatAttachmentMediaType} from "./file-kind.tsx";
import type {ButtonProps, CloseButtonProps, ProgressCircleProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactElement, ReactNode, Ref} from "react";
import type {PressEvent} from "react-aria-components";

import {Button, CloseButton, ProgressCircle} from "@heroui/react";
import {createContext, useContext, useEffect, useMemo, useRef, useState} from "react";
import {Button as AriaButton} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {composeClass, cx} from "../../utils/cx.ts";
import {CircleAlertIcon, DownloadIcon, RetryIcon} from "../../utils/icons.tsx";
import {usePresence} from "../../utils/use-presence.ts";

import {
  FILE_KIND_ICONS,
  FILE_KIND_LABELS,
  formatChatAttachmentSize,
  inferChatAttachmentFileKind,
} from "./file-kind.tsx";
import {AttachmentGroupContext, AttachmentPlaceContext} from "./group-context.ts";

export type ChatAttachmentStatusValue = "failed" | "queued" | "uploading";
export type ChatAttachmentSurface = "composer" | "message";

interface AttachmentContextValue {
  isTile: boolean;
  kind: ChatAttachmentFileKind;
  name?: string;
  size?: number;
  src?: string;
  status?: ChatAttachmentStatusValue;
  surface?: ChatAttachmentSurface;
}

const AttachmentContext = createContext<AttachmentContextValue>({isTile: false, kind: "unknown"});

export interface ChatAttachmentProps extends ComponentPropsWithRef<"div"> {
  /** Read from `mimeType` and `name` without it. */
  mediaType?: ChatAttachmentMediaType;
  mimeType?: string;
  name?: string;
  /** In bytes. */
  size?: number;
  /** Where to load the preview of an image or video from. */
  src?: string;
  /** Leave it out once the file is uploaded. */
  status?: ChatAttachmentStatusValue;
  /** Where the attachment sits. Without it, it is a small outlined card. */
  surface?: ChatAttachmentSurface;
}

export function ChatAttachmentRoot({
  children,
  className,
  mediaType,
  mimeType,
  name,
  ref,
  size,
  src,
  status,
  surface: surfaceProp,
  ...props
}: ChatAttachmentProps) {
  const group = useContext(AttachmentGroupContext);
  const place = useContext(AttachmentPlaceContext);
  const surface = surfaceProp ?? (group?.isStack ? "message" : undefined);
  const inferred = inferChatAttachmentFileKind(mimeType, name);
  const kind = mediaType && mediaType !== "unknown" ? kindOf(mediaType, inferred) : inferred;
  const isTile = surface !== "composer" && (kind === "image" || kind === "video");
  const [firstStatus] = useState(status);
  const [hasChanged, setHasChanged] = useState(false);

  if (!hasChanged && status !== firstStatus) setHasChanged(true);

  const context = useMemo(
    () => ({isTile, kind, name, size, src, status, surface}),
    [isTile, kind, name, size, src, status, surface],
  );

  return (
    <AttachmentContext value={context}>
      <div
        ref={mergeRefs(place?.ref, ref)}
        className={cx("chat-attachment", surface && `chat-attachment--${surface}`, className)}
        data-changed={hasChanged || undefined}
        data-entering={place?.isEntering || undefined}
        data-exiting={place?.isExiting || undefined}
        data-kind={kind}
        data-slot="chat-attachment"
        data-status={status}
        data-surface={surface}
        data-variant={isTile ? "media" : "file"}
        inert={place?.isExiting || undefined}
        {...props}
      >
        {children ?? (
          <>
            <ChatAttachmentPreview />
            <ChatAttachmentInfo />
          </>
        )}
      </div>
    </AttachmentContext>
  );
}
ChatAttachmentRoot.displayName = "ChatAttachment";

/** A media type given by hand wins over the file name, but keeps the finer kinds of a document. */
function kindOf(
  mediaType: Exclude<ChatAttachmentMediaType, "unknown">,
  inferred: ChatAttachmentFileKind,
): ChatAttachmentFileKind {
  if (mediaType !== "document") return mediaType;

  return ["audio", "image", "unknown", "video"].includes(inferred) ? "document" : inferred;
}

type SpanProps = ComponentPropsWithRef<"span">;

export type ChatAttachmentPreviewProps = ComponentPropsWithRef<"div">;

export function ChatAttachmentPreview({
  children,
  className,
  ...props
}: ChatAttachmentPreviewProps) {
  const {isTile, kind, name, src} = useContext(AttachmentContext);

  return (
    <div
      className={cx("chat-attachment__preview", className)}
      data-slot="chat-attachment-preview"
      {...props}
    >
      {children ??
        (src && kind === "image" ? (
          <PreviewImage alt={isTile ? (name ?? "") : ""} src={src} />
        ) : src && kind === "video" ? (
          <video
            muted
            playsInline
            aria-label={isTile ? name : undefined}
            className="chat-attachment__preview-video"
            data-slot="chat-attachment-preview-video"
            preload="metadata"
            src={src}
          />
        ) : (
          <ChatAttachmentIcon />
        ))}
    </div>
  );
}
ChatAttachmentPreview.displayName = "ChatAttachment.Preview";

/** Leaves the last picture below the new one until that has loaded. */
function PreviewImage({alt, src}: {alt: string; src: string}) {
  const [loadedSrc, setLoadedSrc] = useState(src);

  return (
    <>
      {loadedSrc !== src ? (
        <img alt="" className="chat-attachment__preview-image" src={loadedSrc} />
      ) : null}
      <img
        key={src}
        alt={alt}
        className="chat-attachment__preview-image"
        data-slot="chat-attachment-preview-image"
        src={src}
        onError={() => setLoadedSrc(src)}
        onLoad={() => setLoadedSrc(src)}
      />
    </>
  );
}

export type ChatAttachmentIconProps = SpanProps;

export function ChatAttachmentIcon({children, className, ...props}: ChatAttachmentIconProps) {
  const {kind} = useContext(AttachmentContext);
  const Icon = FILE_KIND_ICONS[kind];

  return (
    <span
      aria-hidden="true"
      className={cx("chat-attachment__icon", className)}
      data-slot="chat-attachment-icon"
      {...props}
    >
      {children ?? <Icon />}
    </span>
  );
}
ChatAttachmentIcon.displayName = "ChatAttachment.Icon";

export type ChatAttachmentInfoProps = ComponentPropsWithRef<"div">;

export function ChatAttachmentInfo({children, className, ...props}: ChatAttachmentInfoProps) {
  return (
    <div
      className={cx("chat-attachment__info", className)}
      data-slot="chat-attachment-info"
      {...props}
    >
      {children ?? (
        <>
          <ChatAttachmentName />
          <ChatAttachmentSize />
        </>
      )}
    </div>
  );
}
ChatAttachmentInfo.displayName = "ChatAttachment.Info";

export type ChatAttachmentNameProps = SpanProps;

export function ChatAttachmentName({children, className, ...props}: ChatAttachmentNameProps) {
  const {name} = useContext(AttachmentContext);

  return (
    <span
      className={cx("chat-attachment__name", className)}
      data-slot="chat-attachment-name"
      // File names keep their order next to right-to-left text.
      dir="auto"
      title={name}
      {...props}
    >
      {children ?? name}
    </span>
  );
}
ChatAttachmentName.displayName = "ChatAttachment.Name";

export interface ChatAttachmentTypeRenderProps {
  defaultLabel: string;
  kind: ChatAttachmentFileKind;
}

export interface ChatAttachmentTypeProps extends Omit<SpanProps, "children"> {
  children?: ReactNode | ((renderProps: ChatAttachmentTypeRenderProps) => ReactNode);
}

export function ChatAttachmentType({children, className, ...props}: ChatAttachmentTypeProps) {
  const {kind} = useContext(AttachmentContext);
  const defaultLabel = FILE_KIND_LABELS[kind];

  return (
    <span
      className={cx("chat-attachment__type", className)}
      data-slot="chat-attachment-type"
      {...props}
    >
      {typeof children === "function" ? children({defaultLabel, kind}) : (children ?? defaultLabel)}
    </span>
  );
}
ChatAttachmentType.displayName = "ChatAttachment.Type";

export type ChatAttachmentSizeProps = SpanProps;

export function ChatAttachmentSize({children, className, ...props}: ChatAttachmentSizeProps) {
  const {size} = useContext(AttachmentContext);
  const content = children ?? formatChatAttachmentSize(size);

  if (!content) return null;

  return (
    <span
      className={cx("chat-attachment__size", className)}
      data-slot="chat-attachment-size"
      {...props}
    >
      {/* Keeps the number before its unit in right-to-left text. */}
      {children ?? <bdi dir="ltr">{content}</bdi>}
    </span>
  );
}
ChatAttachmentSize.displayName = "ChatAttachment.Size";

/** With a file name, a function returns the sentence for screen readers, otherwise the visible text. */
export type ChatAttachmentStatusLabel = string | ((name?: string) => string);

export type ChatAttachmentStatusLabels = Record<
  ChatAttachmentStatusValue | "complete",
  ChatAttachmentStatusLabel
>;

const STATUS_LABELS: ChatAttachmentStatusLabels = {
  complete: "Uploaded",
  failed: "Upload failed",
  queued: "Waiting to upload",
  uploading: "Uploading",
};

export interface ChatAttachmentStatusRenderProps {
  defaultLabel: string;
  status: ChatAttachmentStatusValue;
}

export interface ChatAttachmentStatusProps extends Omit<SpanProps, "children"> {
  children?: ReactNode | ((renderProps: ChatAttachmentStatusRenderProps) => ReactNode);
  labels?: Partial<ChatAttachmentStatusLabels>;
}

/** Shows the status, and says each change once to screen readers. */
export function ChatAttachmentStatus({
  children,
  className,
  labels,
  ...props
}: ChatAttachmentStatusProps) {
  const {name, status} = useContext(AttachmentContext);
  const group = useContext(AttachmentGroupContext);
  const place = useContext(AttachmentPlaceContext);
  const [ownMessage, setOwnMessage] = useState("");
  const isExpanded = group?.isExpanded;
  // Someone who adds a file hears about it, but nobody hears a page that just loaded.
  const last = useRef({isExpanded, status: place?.isEntering ? undefined : status});
  const labelOf = (value: ChatAttachmentStatusValue | "complete", forName?: string) => {
    const label = labels?.[value] ?? STATUS_LABELS[value];

    if (typeof label === "function") return label(forName);

    return forName ? `${forName}, ${label}` : label;
  };

  useEffect(() => {
    const previous = last.current;

    last.current = {isExpanded, status};
    // The card on top of a stack can show the status of the whole pile while it is closed.
    if (previous.status === status || previous.isExpanded !== isExpanded) return;
    const message = labelOf(status ?? "complete", name);

    if (group) group.announce(message);
    else setOwnMessage(message);
  }, [status, isExpanded]);

  const defaultLabel = status && labelOf(status);

  return (
    <>
      {status && defaultLabel ? (
        <span
          className={cx("chat-attachment__status", className)}
          data-slot="chat-attachment-status"
          data-status={status}
          {...props}
        >
          {typeof children === "function"
            ? children({defaultLabel, status})
            : (children ?? defaultLabel)}
        </span>
      ) : null}
      {group ? null : (
        <span aria-live="polite" className="chat-attachment__announcer" role="status">
          {ownMessage}
        </span>
      )}
    </>
  );
}
ChatAttachmentStatus.displayName = "ChatAttachment.Status";

export interface ChatAttachmentProgressProps extends Omit<ProgressCircleProps, "children"> {
  /** From 0 to 100. @default 0 */
  value?: number;
  /** Text inside the ring, such as `1/4`. */
  children?: ReactNode;
  /** @default "Upload failed" */
  failedLabel?: string;
}

export function ChatAttachmentProgress({
  children,
  className,
  failedLabel = "Upload failed",
  value = 0,
  ...props
}: ChatAttachmentProgressProps) {
  const {name, status} = useContext(AttachmentContext);
  const ref = useRef<HTMLDivElement>(null);
  const {isExiting, isMounted} = usePresence(!!status, ref);
  const lastStatus = useRef(status);

  if (status) lastStatus.current = status;
  if (!isMounted) return null;

  if (lastStatus.current === "failed") {
    return (
      <div
        ref={ref}
        aria-label={failedLabel}
        className="chat-attachment__progress"
        data-exiting={isExiting || undefined}
        data-slot="chat-attachment-progress"
        data-status="failed"
        role="img"
      >
        <CircleAlertIcon className="chat-attachment__progress-mark" />
      </div>
    );
  }

  return (
    <ProgressCircle
      ref={ref}
      aria-label={name ? `Uploading ${name}` : "Uploading"}
      className={composeClass(className, "chat-attachment__progress")}
      data-exiting={isExiting || undefined}
      data-slot="chat-attachment-progress"
      data-status={lastStatus.current}
      value={isExiting ? 100 : value}
      {...props}
    >
      <ProgressCircle.Track className="chat-attachment__progress-track">
        <ProgressCircle.TrackCircle />
        <ProgressCircle.FillCircle className="chat-attachment__progress-fill" />
      </ProgressCircle.Track>
      {children == null ? null : (
        <span className="chat-attachment__progress-content">{children}</span>
      )}
    </ProgressCircle>
  );
}
ChatAttachmentProgress.displayName = "ChatAttachment.Progress";

const labelFor = (verb: string, name: string | undefined) => (name ? `${verb} ${name}` : verb);

export type ChatAttachmentRetryProps = ButtonProps & {ref?: Ref<HTMLButtonElement>};

export function ChatAttachmentRetry({children, className, ...props}: ChatAttachmentRetryProps) {
  const {name, status} = useContext(AttachmentContext);

  if (status !== "failed") return null;

  return (
    <Button
      isIconOnly
      aria-label={labelFor("Retry", name)}
      className={composeClass(className, "chat-attachment__retry")}
      data-slot="chat-attachment-retry"
      size="sm"
      variant="ghost"
      {...props}
    >
      {children ?? <RetryIcon />}
    </Button>
  );
}
ChatAttachmentRetry.displayName = "ChatAttachment.Retry";

export interface ChatAttachmentDownloadProps extends ComponentPropsWithRef<"a"> {
  /** Used without an `href`, such as to ask for a signed URL first. */
  onPress?: (event: PressEvent) => void;
  /** Renders another element, such as the link of a router. */
  render?: (props: ComponentPropsWithRef<"a">) => ReactElement;
}

/** Fills the end of a card, or covers the picture of a message. */
export function ChatAttachmentDownload({
  children,
  className,
  download,
  href,
  onPress,
  ref,
  render,
  ...props
}: ChatAttachmentDownloadProps) {
  const {isTile, kind, name, status, surface} = useContext(AttachmentContext);

  if (status) return null;
  const isCover = isTile && surface === "message" && kind === "image";
  const shared = {
    "aria-label": labelFor(isCover ? "Open" : "Download", name),
    children: children ?? (isCover ? null : <DownloadIcon />),
    className: cx("chat-attachment__download", className),
    "data-cover": isCover || undefined,
    "data-slot": "chat-attachment-download",
  };

  if (!href && !render) {
    return (
      <AriaButton
        ref={ref as Ref<HTMLButtonElement>}
        {...shared}
        {...(props as object)}
        onPress={onPress}
      />
    );
  }
  const link: ComponentPropsWithRef<"a"> = {
    ...shared,
    // A picture opens, everything else is saved under its own name.
    download: download ?? (isCover ? undefined : (name ?? true)),
    href,
    ref,
    rel: "noopener noreferrer",
    target: "_blank",
    ...props,
  };

  return render ? render(link) : <a {...link}>{link.children}</a>;
}
ChatAttachmentDownload.displayName = "ChatAttachment.Download";

export type ChatAttachmentRemoveProps = CloseButtonProps & {ref?: Ref<HTMLButtonElement>};

export function ChatAttachmentRemove({className, ...props}: ChatAttachmentRemoveProps) {
  const {name} = useContext(AttachmentContext);

  return (
    <CloseButton
      aria-label={labelFor("Remove", name)}
      className={composeClass(className, "chat-attachment__remove")}
      data-slot="chat-attachment-remove"
      {...props}
    />
  );
}
ChatAttachmentRemove.displayName = "ChatAttachment.Remove";
