import {CodeBlockCode, CodeBlockCopyButton, CodeBlockHeader, CodeBlockRoot} from "./code-block.tsx";

export * from "./code-block.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const CodeBlock = Object.assign(CodeBlockRoot, {
  Code: CodeBlockCode,
  CopyButton: CodeBlockCopyButton,
  Header: CodeBlockHeader,
  Root: CodeBlockRoot,
});
