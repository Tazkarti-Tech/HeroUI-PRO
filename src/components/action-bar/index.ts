import {ActionBarContent, ActionBarPrefix, ActionBarRoot, ActionBarSuffix} from "./action-bar.tsx";

export * from "./action-bar.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ActionBar = Object.assign(ActionBarRoot, {
  Content: ActionBarContent,
  Prefix: ActionBarPrefix,
  Root: ActionBarRoot,
  Suffix: ActionBarSuffix,
});
