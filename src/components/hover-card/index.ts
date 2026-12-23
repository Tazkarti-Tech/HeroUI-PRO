import {HoverCardArrow, HoverCardContent, HoverCardRoot, HoverCardTrigger} from "./hover-card.tsx";

export * from "./hover-card.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const HoverCard = Object.assign(HoverCardRoot, {
  Arrow: HoverCardArrow,
  Content: HoverCardContent,
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
});
