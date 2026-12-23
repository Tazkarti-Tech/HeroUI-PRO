import {ResizableHandle, ResizableIndicator, ResizablePanel, ResizableRoot} from "./resizable.tsx";

export * from "./resizable.tsx";
export {createCookieStorage} from "../../utils/cookie.ts";

// Put together outside the client files, so that the parts also work in server components.
export const Resizable = Object.assign(ResizableRoot, {
  Handle: ResizableHandle,
  Indicator: ResizableIndicator,
  Panel: ResizablePanel,
  Root: ResizableRoot,
});
