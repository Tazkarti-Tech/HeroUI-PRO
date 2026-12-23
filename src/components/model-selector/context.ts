"use client";

import type {ReactNode} from "react";

import {createContext, useContext} from "react";

export interface ModelSelectorEffortLevel {
  id: string;
  label: string;
  /** What the level costs, shown below the slider. */
  description?: string;
  /** For levels that use more of a limit. */
  tone?: "max" | "ultra";
}

export interface ModelSelectorModel {
  id: string;
  name: string;
  /** The name in the trigger. */
  shortName?: string;
  /** Groups the list. */
  provider?: string;
  /** A logo of 16 pixels. */
  icon?: ReactNode;
  /** A short label after the name, such as "New". */
  badge?: string;
  description?: string;
  /** From 1 to 5. */
  intelligence?: number;
  /** From 1 to 5. */
  speed?: number;
  /** In tokens. */
  contextWindow?: number;
  /** From the lowest to the highest. */
  efforts?: ModelSelectorEffortLevel[];
  /** The level to use when the model lacks the current one. */
  defaultEffort?: string;
  isDisabled?: boolean;
}

export interface ModelSelectorLabels {
  contextWindow: string;
  effort: string;
  emptyHint: string;
  emptyTitle: (query: string) => string;
  faster: string;
  intelligence: string;
  rating: (value: number, max: number) => string;
  searchPlaceholder: string;
  smarter: string;
  speed: string;
  title: string;
  trigger: string;
}

export const DEFAULT_LABELS: ModelSelectorLabels = {
  contextWindow: "context window",
  effort: "Effort",
  emptyHint: "Try another name or provider.",
  emptyTitle: (query) => `No models match “${query}”`,
  faster: "Faster",
  intelligence: "Intelligence",
  rating: (value, max) => `${value} of ${max}`,
  searchPlaceholder: "Search models",
  smarter: "Smarter",
  speed: "Speed",
  title: "Models",
  trigger: "Model",
};

export interface ModelSelectorContextValue {
  effort: ModelSelectorEffortLevel | undefined;
  isDisabled: boolean;
  isOpen: boolean;
  labels: ModelSelectorLabels;
  model: ModelSelectorModel | undefined;
  models: ModelSelectorModel[];
  pickEffort: (id: string) => void;
  triggerLabel: string;
}

export const ModelSelectorContext = createContext<ModelSelectorContextValue | null>(null);

export function useModelSelector() {
  const context = useContext(ModelSelectorContext);

  if (!context) throw new Error("ModelSelector parts only work inside a ModelSelector");

  return context;
}

export interface PopoverContextValue {
  hasSearch: boolean;
  /** Says a message to screen readers. */
  announce: (message: string) => void;
  query: string;
  /** The row that the detail card describes. */
  shown: ShownRow | null;
  show: (row: ShownRow) => void;
  hide: (id?: string) => void;
  /** Stops a card from hiding, because the pointer is on it. */
  keep: () => void;
}

export interface ShownRow {
  element: Element;
  id: string;
}

export const PopoverContext = createContext<PopoverContextValue>({
  announce: () => {},
  hasSearch: false,
  hide: () => {},
  keep: () => {},
  query: "",
  show: () => {},
  shown: null,
});
