import {EMOJI_LIST} from "./emoji-list.ts";

export interface EmojiData {
  /** The emoji itself, which is also its id. */
  id: string;
  emoji: string;
  name: string;
  /** More words that people may search for. */
  keywords: string;
  hasSkinTones: boolean;
}

export interface EmojiCategory {
  id: keyof typeof EMOJI_LIST;
  name: string;
  /** Stands for the category in a tab. */
  emoji: string;
  items: EmojiData[];
}

const CATEGORIES: [id: keyof typeof EMOJI_LIST, name: string, emoji: string][] = [
  ["smileys", "Smileys", "😀"],
  ["people", "People", "👋"],
  ["animals", "Animals and nature", "🐶"],
  ["food", "Food and drink", "🍎"],
  ["travel", "Travel and places", "🚗"],
  ["activities", "Activities", "⚽"],
  ["objects", "Objects", "💡"],
  ["symbols", "Symbols", "🔣"],
  ["flags", "Flags", "🏁"],
];

function parse(list: string): EmojiData[] {
  return list
    .trim()
    .split("\n")
    .map((line) => {
      const [symbol = "", name = "", keywords = ""] = line.split("|");
      const hasSkinTones = symbol.endsWith("+");
      const emoji = hasSkinTones ? symbol.slice(0, -1) : symbol;

      return {emoji, hasSkinTones, id: emoji, keywords, name};
    });
}

/** Every emoji up to Unicode 15, by category. */
export const EMOJI_CATEGORIES: EmojiCategory[] = CATEGORIES.map(([id, name, emoji]) => ({
  emoji,
  id,
  items: parse(EMOJI_LIST[id]),
  name,
}));

/** The same emoji in one list. */
export const EMOJIS: EmojiData[] = EMOJI_CATEGORIES.flatMap(({items}) => items);
