import type {Demo} from "../demo.ts";
import type {EmojiReactionButtonProps} from "@tazkarti-tech/ui";

import {EmojiReactionButton} from "@tazkarti-tech/ui";
import {useState} from "react";

interface ReactionProps extends Omit<EmojiReactionButtonProps, "children" | "onChange"> {
  count: number;
  emoji: string;
  name: string;
}

/** `count` holds the reactions of everyone else. */
function Reaction({count, defaultSelected = false, emoji, name, ...props}: ReactionProps) {
  const [isSelected, setSelected] = useState(defaultSelected);
  const total = count + (isSelected ? 1 : 0);

  return (
    <EmojiReactionButton
      aria-label={`${name}, ${total}`}
      isSelected={isSelected}
      onChange={setSelected}
      {...props}
    >
      <EmojiReactionButton.Emoji>{emoji}</EmojiReactionButton.Emoji>
      <EmojiReactionButton.Count>{total}</EmojiReactionButton.Count>
    </EmojiReactionButton>
  );
}

export const demos: Demo[] = [
  {
    component: () => (
      <div className="flex flex-wrap gap-1.5">
        <Reaction defaultSelected count={11} emoji="❤️" name="Love" />
        <Reaction count={3} emoji="👍" name="Like" />
        <Reaction count={7} emoji="🎉" name="Party" />
        <Reaction count={99} emoji="⚽" name="Goal" />
      </div>
    ),
    id: "default",
    title: "Reactions",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Reaction count={5} emoji="🔥" name="Fire" size="sm" />
        <Reaction count={5} emoji="🔥" name="Fire" size="md" />
        <Reaction count={5} emoji="🔥" name="Fire" size="lg" />
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Reaction isReadOnly count={8} emoji="👏" name="Applause, read-only" />
        <Reaction isReadOnly count={2} defaultSelected emoji="❤️" name="Love, read-only" />
        <Reaction isDisabled count={4} emoji="😮" name="Surprise, disabled" />
      </div>
    ),
    id: "states",
    title: "Read-only and disabled",
  },
];
