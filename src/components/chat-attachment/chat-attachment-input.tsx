"use client";

import type {ClipboardEvent, ComponentPropsWithRef, DragEvent, ReactElement, ReactNode} from "react";

import {Button} from "@heroui/react";
import {createContext, useContext, useMemo, useRef, useState} from "react";

import {cx} from "../../utils/cx.ts";
import {PaperclipIcon} from "../../utils/icons.tsx";

/** Follows the rules of the `accept` attribute, which only the file picker checks by itself. */
export function isAccepted(file: Pick<File, "name" | "type">, accept: string | undefined) {
  const rules = accept?.split(",").flatMap((rule) => rule.trim().toLowerCase() || []) ?? [];

  if (rules.length === 0) return true;
  const type = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule === "*/*") return true;

    return rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule;
  });
}

interface InputContextValue {
  add: (files: Iterable<File>) => boolean;
  isDisabled: boolean;
  open: () => void;
}

const InputContext = createContext<InputContextValue | null>(null);

function useAttachmentInput() {
  const context = useContext(InputContext);

  if (!context) throw new Error("This only works inside a ChatAttachmentInput");

  return context;
}

export interface ChatAttachmentInputProps {
  /** Which files the picker offers and the dropzone takes, such as `image/*,.pdf`. */
  accept?: string;
  children?: ReactNode;
  /** @default false */
  disabled?: boolean;
  /** @default true */
  multiple?: boolean;
  onFilesSelected?: (files: File[]) => void;
}

export function ChatAttachmentInputRoot({
  accept,
  children,
  disabled = false,
  multiple = true,
  onFilesSelected,
}: ChatAttachmentInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const latest = useRef({accept, disabled, multiple, onFilesSelected});

  latest.current = {accept, disabled, multiple, onFilesSelected};

  const context = useMemo<InputContextValue>(
    () => ({
      add: (list) => {
        const {accept, disabled, multiple, onFilesSelected} = latest.current;
        const files = [...list].filter((file) => isAccepted(file, accept));

        if (disabled || files.length === 0) return false;
        onFilesSelected?.(multiple ? files : files.slice(0, 1));

        return true;
      },
      isDisabled: disabled,
      open: () => inputRef.current?.click(),
    }),
    [disabled],
  );

  return (
    <InputContext value={context}>
      {children}
      <input
        ref={inputRef}
        hidden
        accept={accept}
        aria-label="Files"
        data-slot="chat-attachment-input"
        disabled={disabled}
        multiple={multiple}
        type="file"
        onChange={(event) => {
          context.add(event.target.files ?? []);
          // Without this, picking the same file again would not count as a change.
          event.target.value = "";
        }}
      />
    </InputContext>
  );
}
ChatAttachmentInputRoot.displayName = "ChatAttachmentInput";

export interface ChatAttachmentInputTriggerRenderProps {
  isDisabled: boolean;
  onPress: () => void;
}

export interface ChatAttachmentInputTriggerProps {
  /** Another button, which gets `onPress` and `isDisabled`. */
  render?: (props: ChatAttachmentInputTriggerRenderProps) => ReactElement;
}

/** Opens the file picker. */
export function ChatAttachmentInputTrigger({render}: ChatAttachmentInputTriggerProps) {
  const {isDisabled, open} = useAttachmentInput();
  const props = {isDisabled, onPress: open};

  return render ? (
    render(props)
  ) : (
    <Button isIconOnly aria-label="Attach files" size="sm" variant="ghost" {...props}>
      <PaperclipIcon />
    </Button>
  );
}
ChatAttachmentInputTrigger.displayName = "ChatAttachmentInput.Trigger";

export type ChatAttachmentInputDropzoneRenderProps = Pick<
  ComponentPropsWithRef<"div">,
  "onDragEnter" | "onDragLeave" | "onDragOver" | "onDrop" | "onPaste"
> & {"data-dragging"?: true};

export interface ChatAttachmentInputDropzoneProps extends ComponentPropsWithRef<"div"> {
  /** Another element, such as `PromptInput.Shell`, which gets the handlers. */
  render?: (props: ChatAttachmentInputDropzoneRenderProps) => ReactElement;
}

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/** Takes dropped and pasted files. */
export function ChatAttachmentInputDropzone({
  className,
  render,
  ...props
}: ChatAttachmentInputDropzoneProps) {
  const {add, isDisabled} = useAttachmentInput();
  const [isDragging, setDragging] = useState(false);

  const onDrag = (event: DragEvent<HTMLDivElement>) => {
    if (isDisabled || !hasFiles(event)) return;
    // Allows the drop. The browser would open the file otherwise.
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  };
  const handlers: ChatAttachmentInputDropzoneRenderProps = {
    "data-dragging": isDragging || undefined,
    onDragEnter: onDrag,
    onDragLeave: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDragOver: onDrag,
    onDrop: (event) => {
      if (isDisabled || !hasFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      add(event.dataTransfer.files);
    },
    onPaste: (event: ClipboardEvent<HTMLDivElement>) => {
      if (event.clipboardData.files.length > 0 && add(event.clipboardData.files)) {
        event.preventDefault();
      }
    },
  };

  return render ? (
    render(handlers)
  ) : (
    <div
      className={cx("chat-attachment-input__dropzone", className)}
      data-slot="chat-attachment-input-dropzone"
      {...handlers}
      {...props}
    />
  );
}
ChatAttachmentInputDropzone.displayName = "ChatAttachmentInput.Dropzone";
