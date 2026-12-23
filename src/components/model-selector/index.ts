import {ModelSelectorDetail} from "./model-selector-detail.tsx";
import {ModelSelectorEffort} from "./model-selector-effort.tsx";
import {
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorPopover,
  ModelSelectorRoot,
  ModelSelectorSearch,
  ModelSelectorTrigger,
} from "./model-selector.tsx";

export * from "./model-selector-detail.tsx";
export * from "./model-selector-effort.tsx";
export * from "./model-selector.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const ModelSelector = Object.assign(ModelSelectorRoot, {
  Detail: ModelSelectorDetail,
  Effort: ModelSelectorEffort,
  Group: ModelSelectorGroup,
  Item: ModelSelectorItem,
  List: ModelSelectorList,
  Popover: ModelSelectorPopover,
  Root: ModelSelectorRoot,
  Search: ModelSelectorSearch,
  Trigger: ModelSelectorTrigger,
});
