"use client";

import type {ButtonProps, ProgressBarProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, MouseEvent, ReactNode, RefObject} from "react";
import type {
  ButtonProps as AriaButtonProps,
  DropZoneProps as AriaDropZoneProps,
  TextProps,
} from "react-aria-components";

import {Button, ProgressBar} from "@heroui/react";
import {createContext, use, useId, useLayoutEffect, useMemo, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {
  Button as AriaButton,
  composeRenderProps,
  DropZone as AriaDropZone,
  Text,
} from "react-aria-components";

import {flattenChildren} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {CloudUploadIcon, RetryIcon, TrashIcon} from "../../utils/icons.tsx";
import {usePresence} from "../../utils/use-presence.ts";

interface PickerContextValue {
  inputRef: RefObject<HTMLInputElement | null>;
  open: () => void;
}

const PickerContext = createContext<PickerContextValue | null>(null);
const AreaContext = createContext({isDisabled: false});

export interface DropZoneProps extends ComponentPropsWithRef<"div"> {}

export function DropZoneRoot({className, ...props}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const picker = useMemo(
    () => ({
      inputRef,
      open: () => {
        const input = inputRef.current;

        if (!input) return;
        // Without this, picking the same file again would not count as a change.
        input.value = "";
        input.click();
      },
    }),
    [],
  );

  return (
    <PickerContext value={picker}>
      <div className={cx("drop-zone", className)} data-slot="drop-zone" {...props} />
    </PickerContext>
  );
}
DropZoneRoot.displayName = "DropZone";

export interface DropZoneAreaProps extends AriaDropZoneProps {}

/** Takes dropped and pasted files. A click anywhere in it also opens the file picker. */
export function DropZoneArea({
  children,
  className,
  onClick,
  onClickCapture,
  ...props
}: DropZoneAreaProps) {
  const picker = use(PickerContext);
  const isDisabled = props.isDisabled ?? false;
  const area = useMemo(() => ({isDisabled}), [isDisabled]);

  const browse = (event: MouseEvent<HTMLDivElement>) => {
    onClickCapture?.(event);
    onClick?.(event);
    const isControl = (event.target as Element).closest("a, button, input, label");

    if (!isDisabled && !isControl && !event.defaultPrevented) picker?.open();
  };

  return (
    <AriaDropZone
      className={composeClass(className, "drop-zone__area")}
      data-slot="drop-zone-area"
      // React Aria replaces `onClick` with a handler of its own.
      onClickCapture={browse}
      {...props}
    >
      {composeRenderProps(children, (content) => (
        <AreaContext value={area}>{content}</AreaContext>
      ))}
    </AriaDropZone>
  );
}
DropZoneArea.displayName = "DropZone.Area";

export function DropZoneIcon({children, className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cx("drop-zone__icon", className)}
      data-slot="drop-zone-icon"
      {...props}
    >
      {children ?? <CloudUploadIcon />}
    </span>
  );
}
DropZoneIcon.displayName = "DropZone.Icon";

export function DropZoneLabel({className, ...props}: TextProps) {
  return (
    <Text
      className={cx("drop-zone__label", className)}
      data-slot="drop-zone-label"
      slot="label"
      {...props}
    />
  );
}
DropZoneLabel.displayName = "DropZone.Label";

export function DropZoneDescription({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("drop-zone__description", className)}
      data-slot="drop-zone-description"
      {...props}
    />
  );
}
DropZoneDescription.displayName = "DropZone.Description";

export interface DropZoneTriggerProps extends ButtonProps {}

export function DropZoneTrigger({children, className, onPress, ...props}: DropZoneTriggerProps) {
  const picker = use(PickerContext);
  const {isDisabled} = use(AreaContext);

  return (
    <Button
      className={composeClass(className, "drop-zone__trigger")}
      data-slot="drop-zone-trigger"
      isDisabled={isDisabled}
      size="sm"
      variant="outline"
      onPress={(event) => {
        onPress?.(event);
        picker?.open();
      }}
      {...props}
    >
      {children ?? "Select files"}
    </Button>
  );
}
DropZoneTrigger.displayName = "DropZone.Trigger";

export interface DropZoneInputProps extends Omit<ComponentPropsWithRef<"input">, "onSelect"> {
  /** Is called with the files that were picked. Dropped files go to `onDrop` of the area. */
  onSelect?: (files: FileList) => void;
}

export function DropZoneInput({
  className,
  onChange,
  onSelect,
  ref,
  ...props
}: DropZoneInputProps) {
  const inputRef = use(PickerContext)?.inputRef;
  const mergedRef = useMemo(() => mergeRefs(ref, inputRef), [inputRef, ref]);

  return (
    <input
      ref={mergedRef}
      hidden
      className={cx("drop-zone__input", className)}
      data-slot="drop-zone-input"
      type="file"
      onChange={(event) => {
        onChange?.(event);
        const {files} = event.currentTarget;

        if (files?.length) onSelect?.(files);
      }}
      {...props}
    />
  );
}
DropZoneInput.displayName = "DropZone.Input";

interface ItemPresence {
  isExiting: boolean;
  onExited: () => void;
}

const PresenceContext = createContext<ItemPresence>({isExiting: false, onExited: () => {}});

interface Entry {
  isExiting: boolean;
  key: string;
  node: ReactNode;
}

/** Adds the new children to the entries, and marks those that are gone instead of removing them. */
function mergeEntries(previous: Entry[], children: ReactNode): Entry[] {
  const next = flattenChildren(children).map((node, index) => ({
    isExiting: false,
    key: String((node as {key?: string | null}).key ?? index),
    node,
  }));
  const keys = new Set(next.map(({key}) => key));
  const merged: Entry[] = [...next];

  previous.forEach((entry, index) => {
    if (keys.has(entry.key)) return;
    // Stays behind the entry that it followed before.
    const before = previous[index - 1];
    const position = before ? merged.findIndex(({key}) => key === before.key) + 1 : 0;

    merged.splice(position, 0, {...entry, isExiting: true});
  });

  return merged;
}

export function DropZoneFileList({children, className, ...props}: ComponentPropsWithRef<"ul">) {
  const [entries, setEntries] = useState<Entry[]>(() => mergeEntries([], children));
  const [rendered, setRendered] = useState(children);
  let current = entries;

  if (children !== rendered) {
    current = mergeEntries(entries, children);
    setEntries(current);
    setRendered(children);
  }

  const remove = (key: string) =>
    setEntries((list) => list.filter((entry) => entry.key !== key || !entry.isExiting));

  return (
    <ul className={cx("drop-zone__file-list", className)} data-slot="drop-zone-file-list" {...props}>
      {current.map(({isExiting, key, node}) => (
        <PresenceContext key={key} value={{isExiting, onExited: () => remove(key)}}>
          {node}
        </PresenceContext>
      ))}
    </ul>
  );
}
DropZoneFileList.displayName = "DropZone.FileList";

export type DropZoneFileStatus = "uploading" | "complete" | "failed";

const FileContext = createContext<{nameId: string | undefined}>({nameId: undefined});

export interface DropZoneFileItemProps extends ComponentPropsWithRef<"li"> {
  status?: DropZoneFileStatus;
}

/** Moves the focus out of an item that is about to go, so that keyboard users keep their place. */
function passFocusOn(item: HTMLElement) {
  if (!item.contains(document.activeElement)) return;
  const items = [...(item.parentElement?.children ?? [])];
  const index = items.indexOf(item);
  const candidates = [...items.slice(index + 1), ...items.slice(0, index).reverse()];
  const next = candidates.find((candidate) => !candidate.hasAttribute("data-exiting"));
  const target =
    next?.querySelector<HTMLElement>("[data-slot='drop-zone-file-remove-trigger']") ??
    item.closest(".drop-zone")?.querySelector<HTMLElement>("[data-slot='drop-zone-trigger']");

  target?.focus();
}

export function DropZoneFileItem({
  className,
  ref,
  status,
  ...props
}: DropZoneFileItemProps) {
  const itemRef = useRef<HTMLLIElement>(null);
  const mergedRef = useMemo(() => mergeRefs(ref, itemRef), [ref]);
  const {isExiting, onExited} = use(PresenceContext);
  const nameId = useId();
  const file = useMemo(() => ({nameId}), [nameId]);

  // Comes before `usePresence`, as the exit animation needs the height from its first frame.
  useLayoutEffect(() => {
    const item = itemRef.current;

    if (!isExiting || !item) return;
    passFocusOn(item);
    item.style.setProperty("--drop-zone-item-height", `${item.offsetHeight}px`);
  }, [isExiting]);

  const {isMounted} = usePresence(!isExiting, itemRef);

  useLayoutEffect(() => {
    if (!isMounted) onExited();
  }, [isMounted, onExited]);

  return (
    <FileContext value={file}>
      <li
        ref={mergedRef}
        className={cx("drop-zone__file-item", className)}
        data-exiting={isExiting || undefined}
        data-slot="drop-zone-file-item"
        data-status={status}
        inert={isExiting}
        {...props}
      />
    </FileContext>
  );
}
DropZoneFileItem.displayName = "DropZone.FileItem";

const COLORS: Record<string, string> = {
  blue: "oklch(0.58 0.19 256)",
  gray: "oklch(0.55 0.015 286)",
  green: "oklch(0.56 0.15 150)",
  orange: "oklch(0.62 0.17 47)",
  pink: "oklch(0.6 0.21 355)",
  purple: "oklch(0.56 0.22 300)",
  red: "oklch(0.58 0.22 27)",
  yellow: "oklch(0.6 0.12 80)",
};

export interface DropZoneFileFormatIconProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
  /** Name of a preset (`gray`, `red`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`) or any CSS colour. @default "gray" */
  color?: string;
  /** Short label such as "PDF". */
  format?: string;
}

export function DropZoneFileFormatIcon({
  className,
  color = "gray",
  format,
  style,
  ...props
}: DropZoneFileFormatIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("drop-zone__file-format-icon", className)}
      data-slot="drop-zone-file-format-icon"
      style={{"--drop-zone-format-color": COLORS[color] ?? color, ...style} as CSSProperties}
      {...props}
    >
      <svg fill="none" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 .75h15.5L31.25 11.5V35A4.25 4.25 0 0 1 27 39.25H5A4.25 4.25 0 0 1 .75 35V5A4.25 4.25 0 0 1 5 .75Z" />
        <path d="M20.5.75V8a3.5 3.5 0 0 0 3.5 3.5h7.25" />
      </svg>
      {format ? <span className="drop-zone__file-format-icon-badge">{format}</span> : null}
    </span>
  );
}
DropZoneFileFormatIcon.displayName = "DropZone.FileFormatIcon";

export function DropZoneFileInfo({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("drop-zone__file-info", className)}
      data-slot="drop-zone-file-info"
      {...props}
    />
  );
}
DropZoneFileInfo.displayName = "DropZone.FileInfo";

export function DropZoneFileName({children, className, ...props}: ComponentPropsWithRef<"span">) {
  const {nameId} = use(FileContext);

  return (
    <span
      className={cx("drop-zone__file-name", className)}
      data-slot="drop-zone-file-name"
      id={nameId}
      {...props}
    >
      {/* Keeps "report (1).pdf" in order in right-to-left pages, and cuts it off at its end. */}
      <bdi>{children}</bdi>
    </span>
  );
}
DropZoneFileName.displayName = "DropZone.FileName";

export function DropZoneFileMeta({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("drop-zone__file-meta", className)}
      data-slot="drop-zone-file-meta"
      {...props}
    />
  );
}
DropZoneFileMeta.displayName = "DropZone.FileMeta";

export interface DropZoneFileProgressProps extends ProgressBarProps {}

export function DropZoneFileProgress({className, ...props}: DropZoneFileProgressProps) {
  const {nameId} = use(FileContext);
  const isNamed = props["aria-label"] != null || props["aria-labelledby"] != null;

  return (
    <ProgressBar
      aria-labelledby={isNamed ? undefined : nameId}
      className={composeClass(className, "drop-zone__file-progress")}
      data-slot="drop-zone-file-progress"
      size="sm"
      {...props}
    />
  );
}
DropZoneFileProgress.displayName = "DropZone.FileProgress";

export const DropZoneFileProgressTrack = (props: ComponentPropsWithRef<"div">) => (
  <ProgressBar.Track {...props} />
);
DropZoneFileProgressTrack.displayName = "DropZone.FileProgressTrack";

export const DropZoneFileProgressFill = (props: ComponentPropsWithRef<"div">) => (
  <ProgressBar.Fill {...props} />
);
DropZoneFileProgressFill.displayName = "DropZone.FileProgressFill";

/** Names a button after its action and its file, such as "Remove Proposal.pdf". */
function useFileActionName(props: AriaButtonProps, action: string | undefined) {
  const {nameId} = use(FileContext);
  const ownId = useId();
  const id = props.id ?? ownId;

  return {
    "aria-label": props["aria-label"] ?? action,
    "aria-labelledby": props["aria-labelledby"] ?? (nameId ? `${id} ${nameId}` : undefined),
    id,
  };
}

export function DropZoneFileRetryTrigger({children, className, ...props}: AriaButtonProps) {
  const isIconOnly = children === undefined;
  // Visible text is the name of the button already.
  const name = useFileActionName(props, isIconOnly ? "Retry" : undefined);

  return (
    <AriaButton
      className={composeClass(className, "drop-zone__file-retry-trigger")}
      data-icon-only={isIconOnly || undefined}
      data-slot="drop-zone-file-retry-trigger"
      {...props}
      {...name}
    >
      {children ?? <RetryIcon />}
    </AriaButton>
  );
}
DropZoneFileRetryTrigger.displayName = "DropZone.FileRetryTrigger";

export function DropZoneFileRemoveTrigger({children, className, ...props}: AriaButtonProps) {
  const name = useFileActionName(props, "Remove");

  return (
    <AriaButton
      className={composeClass(className, "drop-zone__file-remove-trigger")}
      data-slot="drop-zone-file-remove-trigger"
      {...props}
      {...name}
    >
      {children ?? <TrashIcon />}
    </AriaButton>
  );
}
DropZoneFileRemoveTrigger.displayName = "DropZone.FileRemoveTrigger";
