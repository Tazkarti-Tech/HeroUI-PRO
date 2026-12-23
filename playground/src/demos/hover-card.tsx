import type {Demo} from "../demo.ts";

import {Avatar, Link} from "@heroui/react";
import {HoverCard} from "@tazkarti-tech/ui";

export const demos: Demo[] = [
  {
    component: () => (
      <div className="flex flex-col items-center gap-6">
        <p className="text-sm">
          Built by{" "}
          <HoverCard openDelay={200}>
            <HoverCard.Trigger>
              <span className="font-medium underline">Tazkarti</span>
            </HoverCard.Trigger>
            <HoverCard.Content>
              <HoverCard.Arrow />
              <div className="flex gap-3">
                <Avatar>
                  <Avatar.Fallback>TZ</Avatar.Fallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">Tazkarti</span>
                  <span className="text-xs text-muted">Tickets for matches and events</span>
                  <Link className="mt-2 text-xs" href="https://example.com" target="_blank">
                    example.com
                  </Link>
                </div>
              </div>
            </HoverCard.Content>
          </HoverCard>
        </p>
        <HoverCard openDelay={200}>
          <HoverCard.Trigger>
            <a className="text-accent" href="#/hover-card">
              A plain link as the trigger
            </a>
          </HoverCard.Trigger>
          <HoverCard.Content placement="right">
            <HoverCard.Arrow />
            The link stays the tab stop.
          </HoverCard.Content>
        </HoverCard>
      </div>
    ),
    id: "triggers",
    title: "Text and link triggers",
  },
];
