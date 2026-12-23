import {cleanup} from "@testing-library/react";
import {afterEach} from "vitest";

afterEach(cleanup);

// jsdom has no layout, so it lacks what measures or follows it. Server tests have no window.
if (typeof window !== "undefined") {
  globalThis.ResizeObserver ??= class {
    disconnect() {}
    observe() {}
    unobserve() {}
  };
  window.matchMedia ??= (query: string) =>
    ({
      addEventListener() {},
      matches: false,
      media: query,
      removeEventListener() {},
    }) as unknown as MediaQueryList;
  Element.prototype.scrollTo ??= () => {};
  Element.prototype.getAnimations ??= () => [];
}
