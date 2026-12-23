import {
  PromptInputQueueItemAction,
  PromptInputQueueItemActions,
  PromptInputQueueItemAttachments,
  PromptInputQueueItemAttachmentsOverflow,
  PromptInputQueueItemBody,
  PromptInputQueueItemContent,
  PromptInputQueueItemDescription,
  PromptInputQueueItemHandle,
  PromptInputQueueItemIcon,
  PromptInputQueueItemMore,
  PromptInputQueueItemRemove,
  PromptInputQueueItemRoot,
  PromptInputQueueList,
  PromptInputQueueRoot,
} from "./prompt-input-queue.tsx";
import {
  PromptInputToken,
  PromptInputTokenInput,
  PromptInputTokens,
  PromptInputTokenSuggestions,
} from "./prompt-input-tokens.tsx";
import {
  PromptInputAction,
  PromptInputAttachments,
  PromptInputContent,
  PromptInputFooter,
  PromptInputRoot,
  PromptInputSend,
  PromptInputShell,
  PromptInputTextArea,
  PromptInputToolbar,
  PromptInputToolbarEnd,
  PromptInputToolbarStart,
} from "./prompt-input.tsx";

export * from "./prompt-input-queue.tsx";
export type * from "./prompt-input-tokens.tsx";
export {
  PromptInputToken,
  PromptInputTokenInput,
  PromptInputTokens,
  PromptInputTokenSuggestions,
  TokenFieldValue,
  usePromptInputTokens,
} from "./prompt-input-tokens.tsx";
export * from "./prompt-input.tsx";

// Put together outside the client files, so that the parts also work in server components.
const PromptInputQueueItem = Object.assign(PromptInputQueueItemRoot, {
  Action: PromptInputQueueItemAction,
  Actions: PromptInputQueueItemActions,
  Attachments: PromptInputQueueItemAttachments,
  AttachmentsOverflow: PromptInputQueueItemAttachmentsOverflow,
  Body: PromptInputQueueItemBody,
  Content: PromptInputQueueItemContent,
  Description: PromptInputQueueItemDescription,
  Handle: PromptInputQueueItemHandle,
  Icon: PromptInputQueueItemIcon,
  More: PromptInputQueueItemMore,
  Remove: PromptInputQueueItemRemove,
  Root: PromptInputQueueItemRoot,
});

const PromptInputQueue = Object.assign(PromptInputQueueRoot, {
  Item: PromptInputQueueItem,
  List: PromptInputQueueList,
  Root: PromptInputQueueRoot,
});

export const PromptInput = Object.assign(PromptInputRoot, {
  Action: PromptInputAction,
  Attachments: PromptInputAttachments,
  Content: PromptInputContent,
  Footer: PromptInputFooter,
  Queue: PromptInputQueue,
  Root: PromptInputRoot,
  Send: PromptInputSend,
  Shell: PromptInputShell,
  TextArea: PromptInputTextArea,
  Token: PromptInputToken,
  TokenInput: PromptInputTokenInput,
  Tokens: PromptInputTokens,
  TokenSuggestions: PromptInputTokenSuggestions,
  Toolbar: PromptInputToolbar,
  ToolbarEnd: PromptInputToolbarEnd,
  ToolbarStart: PromptInputToolbarStart,
});
