export interface EmojiSkinToneItem {
  id: string;
  /** Shown in the picker. */
  emoji: string;
  name: string;
}

export const EMOJI_SKIN_TONES: EmojiSkinToneItem[] = [
  {emoji: "✋", id: "default", name: "Default"},
  {emoji: "✋🏻", id: "light", name: "Light"},
  {emoji: "✋🏼", id: "medium-light", name: "Medium light"},
  {emoji: "✋🏽", id: "medium", name: "Medium"},
  {emoji: "✋🏾", id: "medium-dark", name: "Medium dark"},
  {emoji: "✋🏿", id: "dark", name: "Dark"},
];

/** Adds a skin tone to an emoji. Only for emoji that have one: `hasSkinTones` in the emoji data. */
export function withSkinTone(emoji: string, toneId: string): string {
  const tone = EMOJI_SKIN_TONES.findIndex(({id}) => id === toneId);

  if (tone < 1) return emoji;
  const [first = "", ...rest] = emoji;

  // The tone follows the hand or person, and takes the place of the "draw as emoji" mark.
  return first + String.fromCodePoint(0x1f3fa + tone) + rest.join("").replace(/^\ufe0f/, "");
}
