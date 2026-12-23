import {LoaderIndicator, LoaderLabel, LoaderRoot} from "./loader.tsx";

export * from "./loader.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Loader = Object.assign(LoaderRoot, {
  Indicator: LoaderIndicator,
  Label: LoaderLabel,
  Root: LoaderRoot,
});
