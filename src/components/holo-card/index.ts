import {
  HoloCardContent,
  HoloCardFrame,
  HoloCardImage,
  HoloCardInset,
  HoloCardPattern,
  HoloCardRoot,
  HoloCardRotator,
  HoloCardShine,
  HoloCardShinePattern,
  HoloCardSurface,
} from "./holo-card.tsx";

export * from "./holo-card.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const HoloCard = Object.assign(HoloCardRoot, {
  Content: HoloCardContent,
  Frame: HoloCardFrame,
  Image: HoloCardImage,
  Inset: HoloCardInset,
  Pattern: HoloCardPattern,
  Root: HoloCardRoot,
  Rotator: HoloCardRotator,
  Shine: HoloCardShine,
  ShinePattern: HoloCardShinePattern,
  Surface: HoloCardSurface,
});
