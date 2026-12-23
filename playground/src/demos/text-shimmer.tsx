import type {Demo} from "../demo.ts";
import type {CSSProperties} from "react";

import {TextShimmer} from "@tazkarti-tech/ui";

export const demos: Demo[] = [
  {
    component: () => <TextShimmer className="text-sm">Thinking…</TextShimmer>,
    id: "default",
    title: "Default",
  },
  {
    component: () => (
      <div className="flex flex-col gap-3">
        <TextShimmer className="text-xs text-muted">Reading 12 files…</TextShimmer>
        <TextShimmer className="text-base text-accent">Looking for free seats…</TextShimmer>
        <TextShimmer className="text-3xl font-semibold tracking-tight">Preparing your tickets</TextShimmer>
      </div>
    ),
    id: "colors",
    title: "Colors and sizes",
  },
  {
    component: () => (
      <TextShimmer className="text-lg font-medium" style={{"--spread": "10ch"} as CSSProperties}>
        A wider light moves over this line
      </TextShimmer>
    ),
    id: "spread",
    title: "Wider light",
  },
];
