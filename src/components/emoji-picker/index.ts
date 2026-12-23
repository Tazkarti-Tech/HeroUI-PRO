import {
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerGrid,
  EmojiPickerItem,
  EmojiPickerPopover,
  EmojiPickerRoot,
  EmojiPickerSearch,
  EmojiPickerSkinToneContent,
  EmojiPickerSkinToneOption,
  EmojiPickerSkinTonePicker,
  EmojiPickerSkinToneTrigger,
  EmojiPickerTrigger,
  EmojiPickerValue,
} from "./emoji-picker.tsx";

export * from "./emoji-picker.tsx";
export * from "./skin-tones.ts";

// Put together outside the client files, so that the parts also work in server components.
export const EmojiPicker = Object.assign(EmojiPickerRoot, {
  Content: EmojiPickerContent,
  Footer: EmojiPickerFooter,
  Grid: EmojiPickerGrid,
  Item: EmojiPickerItem,
  Popover: EmojiPickerPopover,
  Root: EmojiPickerRoot,
  Search: EmojiPickerSearch,
  SkinToneContent: EmojiPickerSkinToneContent,
  SkinToneOption: EmojiPickerSkinToneOption,
  SkinTonePicker: EmojiPickerSkinTonePicker,
  SkinToneTrigger: EmojiPickerSkinToneTrigger,
  Trigger: EmojiPickerTrigger,
  Value: EmojiPickerValue,
});
