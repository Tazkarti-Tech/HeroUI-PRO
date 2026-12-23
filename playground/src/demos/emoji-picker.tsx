import type {Demo} from "../demo.ts";
import type {EmojiPickerRootProps} from "@tazkarti-tech/ui";
import type {EmojiCategory} from "@tazkarti-tech/ui/emoji-data";

import {Button} from "@heroui/react";
import {EmojiPicker, withSkinTone} from "@tazkarti-tech/ui";
import {EMOJI_CATEGORIES, EMOJIS} from "@tazkarti-tech/ui/emoji-data";
import {useMemo, useState} from "react";

function Grid({items = EMOJIS, tone = "default"}: {items?: typeof EMOJIS; tone?: string}) {
  // The names carry the tone too, so that both the list and the search follow it.
  const toned = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        shown: item.hasSkinTones ? withSkinTone(item.emoji, tone) : item.emoji,
      })),
    [items, tone],
  );

  return (
    <EmojiPicker.Grid items={toned}>
      {({id, keywords, name, shown}) => (
        <EmojiPicker.Item id={id} textValue={`${name} ${keywords}`}>
          {shown}
        </EmojiPicker.Item>
      )}
    </EmojiPicker.Grid>
  );
}

function Picker({placeholder = "🙂", ...props}: EmojiPickerRootProps) {
  return (
    <EmojiPicker placeholder={placeholder} {...props}>
      <EmojiPicker.Trigger>
        <EmojiPicker.Value />
      </EmojiPicker.Trigger>
      <EmojiPicker.Popover>
        <EmojiPicker.Content>
          <Grid />
        </EmojiPicker.Content>
      </EmojiPicker.Popover>
    </EmojiPicker>
  );
}

function WithSkinTones() {
  const [tone, setTone] = useState("default");

  return (
    <EmojiPicker defaultValue="👋">
      <EmojiPicker.Trigger>
        <EmojiPicker.Value />
      </EmojiPicker.Trigger>
      <EmojiPicker.Popover>
        <EmojiPicker.Content>
          <EmojiPicker.SkinTonePicker value={tone} onChange={setTone}>
            <EmojiPicker.SkinToneTrigger />
            <EmojiPicker.SkinToneContent />
          </EmojiPicker.SkinTonePicker>
          <Grid tone={tone} />
        </EmojiPicker.Content>
      </EmojiPicker.Popover>
    </EmojiPicker>
  );
}

function Categories() {
  const [category, setCategory] = useState<EmojiCategory>(EMOJI_CATEGORIES[0]!);

  return (
    <EmojiPicker defaultValue="⚽" size="lg">
      <EmojiPicker.Trigger>
        <EmojiPicker.Value />
      </EmojiPicker.Trigger>
      <EmojiPicker.Popover>
        <EmojiPicker.Content>
          <Grid items={category.items} />
          <EmojiPicker.Footer className="justify-between">
            {EMOJI_CATEGORIES.map((item) => (
              <Button
                key={item.id}
                isIconOnly
                aria-label={item.name}
                aria-pressed={item === category}
                className="size-7 min-w-0"
                size="sm"
                variant={item === category ? "secondary" : "ghost"}
                onPress={() => setCategory(item)}
              >
                {item.emoji}
              </Button>
            ))}
          </EmojiPicker.Footer>
        </EmojiPicker.Content>
      </EmojiPicker.Popover>
    </EmojiPicker>
  );
}

const MOODS = EMOJIS.filter(({emoji}) => ["😍", "🙂", "😐", "🙁", "😡", "🔥", "👏", "⚽"].includes(emoji));

export const demos: Demo[] = [
  {component: () => <Picker defaultValue="😀" />, id: "default", title: "Every emoji, with search"},
  {component: WithSkinTones, id: "skin-tones", title: "With skin tones"},
  {component: Categories, id: "categories", title: "With categories"},
  {
    component: () => (
      <div className="flex items-end gap-6">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Picker key={size} aria-label={`Emoji, size ${size}`} defaultValue="😎" size={size} />
        ))}
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <EmojiPicker>
        <EmojiPicker.Trigger>
          <EmojiPicker.Value>
            {({defaultChildren, isPlaceholder}) => (isPlaceholder ? "Add a mood" : defaultChildren)}
          </EmojiPicker.Value>
        </EmojiPicker.Trigger>
        <EmojiPicker.Popover>
          <EmojiPicker.Content>
            <Grid items={MOODS} />
          </EmojiPicker.Content>
        </EmojiPicker.Popover>
      </EmojiPicker>
    ),
    id: "own-list",
    title: "Only a few emoji",
  },
];
