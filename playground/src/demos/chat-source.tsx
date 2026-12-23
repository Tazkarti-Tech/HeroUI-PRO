import type {Demo} from "../demo.ts";

import {ChatMessage, ChatSource, ChatSources} from "@tazkarti-tech/ui";

const SOURCES = [
  {description: "Gates, bags, lockers and what to do when a ticket does not scan.", href: "https://example.com/stadium-guide", title: "Stadium guide"},
  {description: "Lines, last trains and the walk from the station to each gate.", href: "https://metro.example.org/cairo", title: "Metro to the stadium"},
  {description: "Who can return a ticket, until when, and what it costs.", href: "https://example.com/returns", title: "Return policy"},
  {href: "https://weather.example.net/cairo"},
];

function Mark({color, letter}: {color: string; letter: string}) {
  return (
    <span
      className="flex size-4 items-center justify-center rounded-full text-[9px] text-white ring-2 ring-background"
      style={{background: color}}
    >
      {letter}
    </span>
  );
}

function Inline() {
  return (
    <ChatMessage.Content className="max-w-xl">
      The last train leaves at 23:40, forty minutes after the match{" "}
      <ChatSource {...SOURCES[1]} />. Large bags have to go into a locker{" "}
      <ChatSource {...SOURCES[0]} />, and the seat plan is in your order{" "}
      <ChatSource title="order-4821.pdf" />.
    </ChatMessage.Content>
  );
}

function ShowMore() {
  return (
    <ChatSources.List maxVisible={2}>
      {SOURCES.map((source) => (
        <ChatSource key={source.href} {...source} />
      ))}
      <ChatSource title="order-4821.pdf" />
    </ChatSources.List>
  );
}

function Grouped() {
  return (
    <ChatSources className="w-full max-w-xl">
      <ChatSources.Trigger>
        <span className="flex -space-x-1 rtl:space-x-reverse">
          <Mark color="#2563eb" letter="S" />
          <Mark color="#dc2626" letter="M" />
          <Mark color="#059669" letter="R" />
        </span>
        4 sources
      </ChatSources.Trigger>
      <ChatSources.Content>
        <ChatSources.List>
          {SOURCES.map((source) => (
            <ChatSource key={source.href} {...source} />
          ))}
        </ChatSources.List>
      </ChatSources.Content>
    </ChatSources>
  );
}

function Composed() {
  return (
    <ChatSource enablePreview href="https://example.com/derby">
      <ChatSource.Trigger>
        <ChatSource.Icon>
          <span className="text-xs">⚽</span>
        </ChatSource.Icon>
        <ChatSource.Title>Derby on Friday</ChatSource.Title>
      </ChatSource.Trigger>
      <ChatSource.Preview>
        <div className="flex flex-col gap-1 p-4">
          <p className="font-medium">Al Ahly – Zamalek</p>
          <p className="text-sm text-muted">Friday, 20:00 · Cairo Stadium</p>
          <p className="text-sm text-muted">1,240 seats left</p>
        </div>
      </ChatSource.Preview>
    </ChatSource>
  );
}

export const demos: Demo[] = [
  {component: Inline, id: "inline", title: "In a text"},
  {component: ShowMore, id: "show-more", title: "Show more"},
  {component: Grouped, id: "grouped", title: "Grouped"},
  {component: Composed, id: "composed", title: "Own chip and preview"},
];
