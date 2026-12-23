import {ChatAttachmentGroupRoot, ChatAttachmentGroupToggle} from "./chat-attachment-group.tsx";
import {
  ChatAttachmentInputDropzone,
  ChatAttachmentInputRoot,
  ChatAttachmentInputTrigger,
} from "./chat-attachment-input.tsx";
import {
  ChatAttachmentDownload,
  ChatAttachmentIcon,
  ChatAttachmentInfo,
  ChatAttachmentName,
  ChatAttachmentPreview,
  ChatAttachmentProgress,
  ChatAttachmentRemove,
  ChatAttachmentRetry,
  ChatAttachmentRoot,
  ChatAttachmentSize,
  ChatAttachmentStatus,
  ChatAttachmentType,
} from "./chat-attachment.tsx";

export * from "./chat-attachment-group.tsx";
export type * from "./chat-attachment-input.tsx";
export {
  ChatAttachmentInputDropzone,
  ChatAttachmentInputRoot,
  ChatAttachmentInputTrigger,
} from "./chat-attachment-input.tsx";
export * from "./chat-attachment.tsx";
export type {ChatAttachmentFileKind, ChatAttachmentMediaType} from "./file-kind.tsx";
export {formatChatAttachmentSize, inferChatAttachmentFileKind} from "./file-kind.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatAttachment = Object.assign(ChatAttachmentRoot, {
  Download: ChatAttachmentDownload,
  Icon: ChatAttachmentIcon,
  Info: ChatAttachmentInfo,
  Name: ChatAttachmentName,
  Preview: ChatAttachmentPreview,
  Progress: ChatAttachmentProgress,
  Remove: ChatAttachmentRemove,
  Retry: ChatAttachmentRetry,
  Root: ChatAttachmentRoot,
  Size: ChatAttachmentSize,
  Status: ChatAttachmentStatus,
  Type: ChatAttachmentType,
});

export const ChatAttachmentGroup = Object.assign(ChatAttachmentGroupRoot, {
  Root: ChatAttachmentGroupRoot,
  Toggle: ChatAttachmentGroupToggle,
});

export const ChatAttachmentInput = Object.assign(ChatAttachmentInputRoot, {
  Dropzone: ChatAttachmentInputDropzone,
  Root: ChatAttachmentInputRoot,
  Trigger: ChatAttachmentInputTrigger,
});
