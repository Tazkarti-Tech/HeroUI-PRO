import {
  FloatingTocBar,
  FloatingTocContent,
  FloatingTocItem,
  FloatingTocRoot,
  FloatingTocTrigger,
} from "./floating-toc.tsx";

export * from "./floating-toc.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const FloatingToc = Object.assign(FloatingTocRoot, {
  Bar: FloatingTocBar,
  Content: FloatingTocContent,
  Item: FloatingTocItem,
  Root: FloatingTocRoot,
  Trigger: FloatingTocTrigger,
});
