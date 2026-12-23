import {
  CommandBackdrop,
  CommandContainer,
  CommandDialog,
  CommandFooter,
  CommandGroup,
  CommandHeader,
  CommandInputGroup,
  CommandInputGroupClearButton,
  CommandInputGroupInput,
  CommandInputGroupPrefix,
  CommandInputGroupSuffix,
  CommandItem,
  CommandList,
  CommandRoot,
  CommandSeparator,
} from "./command.tsx";

export * from "./command.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Command = Object.assign(CommandRoot, {
  Backdrop: CommandBackdrop,
  Container: CommandContainer,
  Dialog: CommandDialog,
  Footer: CommandFooter,
  Group: CommandGroup,
  Header: CommandHeader,
  InputGroup: Object.assign(CommandInputGroup, {
    ClearButton: CommandInputGroupClearButton,
    Input: CommandInputGroupInput,
    Prefix: CommandInputGroupPrefix,
    Suffix: CommandInputGroupSuffix,
  }),
  Item: CommandItem,
  List: CommandList,
  Root: CommandRoot,
  Separator: CommandSeparator,
});
