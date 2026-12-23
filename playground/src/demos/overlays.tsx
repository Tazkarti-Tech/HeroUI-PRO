import type {Demo} from "../demo.ts";

import {Archive, Copy, TrashBin, Xmark} from "@gravity-ui/icons";
import {Avatar, Button, Chip, Link, Separator, Switch} from "@heroui/react";
import {ActionBar, FloatingToc, HoverCard} from "@tazkarti-tech/ui";
import {useEffect, useRef, useState} from "react";

function Actions() {
  const [isOpen, setOpen] = useState(true);

  return (
    <>
      <Switch isSelected={isOpen} onChange={setOpen}>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Content>3 rows selected</Switch.Content>
      </Switch>
      <ActionBar aria-label="Bulk actions" isOpen={isOpen}>
        <ActionBar.Prefix>
          <Chip size="sm">3 selected</Chip>
        </ActionBar.Prefix>
        <Separator orientation="vertical" />
        <ActionBar.Content>
          <Button size="sm" variant="ghost">
            <Copy />
            <span className="action-bar__label">Copy</span>
          </Button>
          <Button size="sm" variant="ghost">
            <Archive />
            <span className="action-bar__label">Archive</span>
          </Button>
          <Button size="sm" variant="ghost">
            <TrashBin />
            <span className="action-bar__label">Delete</span>
          </Button>
        </ActionBar.Content>
        <Separator orientation="vertical" />
        <ActionBar.Suffix>
          <Button
            isIconOnly
            aria-label="Clear selection"
            size="sm"
            variant="ghost"
            onPress={() => setOpen(false)}
          >
            <Xmark />
          </Button>
        </ActionBar.Suffix>
      </ActionBar>
    </>
  );
}

const SECTIONS = [
  {level: 1, title: "Overview"},
  {level: 1, title: "Tickets"},
  {level: 2, title: "Pricing"},
  {level: 2, title: "Seat maps"},
  {level: 1, title: "Payouts"},
];

function Toc({triggerMode}: {triggerMode?: "hover" | "press"}) {
  const [active, setActive] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current!;
    const onScroll = () => {
      const sections = [...page.querySelectorAll("section")];

      setActive(
        Math.max(
          0,
          sections.findLastIndex((section) => section.offsetTop <= page.scrollTop + 40),
        ),
      );
    };

    page.addEventListener("scroll", onScroll);

    return () => page.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative w-full max-w-2xl">
      <div ref={pageRef} className="relative h-80 overflow-y-auto rounded-2xl bg-surface p-6 pe-16">
        {SECTIONS.map(({title}) => (
          <section key={title} className="h-64">
            <h3 className="font-medium">{title}</h3>
            <p className="mt-2 text-sm text-muted">
              Scroll, or use the bars at the side to jump to another section.
            </p>
          </section>
        ))}
      </div>
      <div className="absolute end-3 top-1/2 -translate-y-1/2">
        <FloatingToc triggerMode={triggerMode}>
          <FloatingToc.Trigger>
            {SECTIONS.map(({level, title}, index) => (
              <FloatingToc.Bar key={title} active={index === active} level={level} />
            ))}
          </FloatingToc.Trigger>
          <FloatingToc.Content>
            {SECTIONS.map(({level, title}, index) => (
              <FloatingToc.Item
                key={title}
                active={index === active}
                level={level}
                onClick={() => {
                  const page = pageRef.current!;

                  page.scrollTo({
                    behavior: "smooth",
                    top: page.querySelectorAll("section")[index]!.offsetTop - 24,
                  });
                }}
              >
                {title}
              </FloatingToc.Item>
            ))}
          </FloatingToc.Content>
        </FloatingToc>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Actions, id: "action-bar", title: "Action bar"},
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
                  <Link className="mt-2 text-xs" href="https://example.com">
                    example.com
                  </Link>
                </div>
              </div>
            </HoverCard.Content>
          </HoverCard>
        </p>
        <HoverCard openDelay={200}>
          <HoverCard.Trigger>
            <a className="text-accent" href="#/overlays">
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
    id: "hover-card",
    title: "Hover card",
  },
  {component: () => <Toc />, id: "toc", title: "Floating TOC"},
  {component: () => <Toc triggerMode="press" />, id: "toc-press", title: "Floating TOC, press mode"},
];
