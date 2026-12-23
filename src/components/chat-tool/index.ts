import {
  ChatToolApproval,
  ChatToolArgs,
  ChatToolContent,
  ChatToolError,
  ChatToolGroupContent,
  ChatToolGroupRoot,
  ChatToolGroupTrigger,
  ChatToolResult,
  ChatToolRoot,
  ChatToolStatusIcon,
  ChatToolTrigger,
} from "./chat-tool.tsx";

export * from "./chat-tool.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ChatTool = Object.assign(ChatToolRoot, {
  Approval: ChatToolApproval,
  Args: ChatToolArgs,
  Content: ChatToolContent,
  Error: ChatToolError,
  Result: ChatToolResult,
  Root: ChatToolRoot,
  StatusIcon: ChatToolStatusIcon,
  Trigger: ChatToolTrigger,
});

export const ChatToolGroup = Object.assign(ChatToolGroupRoot, {
  Content: ChatToolGroupContent,
  Root: ChatToolGroupRoot,
  Trigger: ChatToolGroupTrigger,
});
