import {
  PromptSuggestionDescription,
  PromptSuggestionGroup,
  PromptSuggestionHeader,
  PromptSuggestionItem,
  PromptSuggestionItemDescription,
  PromptSuggestionItemFooter,
  PromptSuggestionItemHeader,
  PromptSuggestionItemMeta,
  PromptSuggestionItemTags,
  PromptSuggestionItemTitle,
  PromptSuggestionItems,
  PromptSuggestionRoot,
  PromptSuggestionTitle,
} from "./prompt-suggestion.tsx";

export * from "./prompt-suggestion.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const PromptSuggestion = Object.assign(PromptSuggestionRoot, {
  Description: PromptSuggestionDescription,
  Group: PromptSuggestionGroup,
  Header: PromptSuggestionHeader,
  Item: PromptSuggestionItem,
  ItemDescription: PromptSuggestionItemDescription,
  ItemFooter: PromptSuggestionItemFooter,
  ItemHeader: PromptSuggestionItemHeader,
  ItemMeta: PromptSuggestionItemMeta,
  ItemTags: PromptSuggestionItemTags,
  ItemTitle: PromptSuggestionItemTitle,
  Items: PromptSuggestionItems,
  Root: PromptSuggestionRoot,
  Title: PromptSuggestionTitle,
});
