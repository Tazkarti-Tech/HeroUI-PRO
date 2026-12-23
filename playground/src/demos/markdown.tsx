import type {Demo} from "../demo.ts";

import {Button} from "@heroui/react";
import {ChatMessage} from "@tazkarti-tech/ui";
import {Markdown, StreamMarkdown} from "@tazkarti-tech/ui/markdown";
import {useEffect, useState} from "react";

const ANSWER = `## Seats for the derby

The best four seats are in **block B, row 12**. They are in the shade from the start, see the [seat plan](https://example.com/plan).

1. Seats 7 to 10 are together.
2. The nearest gate is \`gate 4\`.
   - It opens at 18:00.
   - The queue is shortest *before 18:30*.

| Block | Price | Shade |
| --- | --- | --- |
| A | EGP 450 | From 17:00 |
| B | EGP 380 | All day |
| C | EGP 250 | No |

> Prices are for one adult. Children pay half.

- [x] Seats found
- [ ] Order paid

To hold them from your own code:

\`\`\`ts
const seats = await holdSeats({matchId: "derby", count: 4});
\`\`\`
`;

function Default() {
  return <Markdown className="max-w-xl">{ANSWER}</Markdown>;
}

/** Hands out a text in small parts, as a model does. */
function useStream(text: string) {
  const [count, setCount] = useState(0);
  const isDone = count >= text.length;

  useEffect(() => {
    if (isDone) return;
    const timer = setInterval(() => setCount((current) => current + 4), 30);

    return () => clearInterval(timer);
  }, [isDone]);

  return {isDone, restart: () => setCount(0), text: text.slice(0, count)};
}

function Streaming() {
  const {isDone, restart, text} = useStream(ANSWER);

  return (
    <div className="flex min-h-[46rem] w-full max-w-xl flex-col gap-4">
      <Button className="self-start" size="sm" variant="secondary" onPress={restart}>
        Start again
      </Button>
      <StreamMarkdown animated isAnimating={!isDone}>
        {text}
      </StreamMarkdown>
    </div>
  );
}

const SHORT =
  "Block B is a good choice:\n\n- It is **in the shade** all day.\n- It costs less than block A.\n- Gate 4 is *two minutes* away.";

function InMessage() {
  const {isDone, restart, text} = useStream(SHORT);

  return (
    <div className="flex min-h-56 w-full max-w-xl flex-col gap-4">
      <Button className="self-start" size="sm" variant="secondary" onPress={restart}>
        Start again
      </Button>
      <ChatMessage.Assistant>
        <ChatMessage.Avatar alt="Assistant" fallback="AI" />
        <ChatMessage.Body>
          <ChatMessage.Content>
            <StreamMarkdown caret="circle" isAnimating={!isDone}>
              {text}
            </StreamMarkdown>
          </ChatMessage.Content>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
    </div>
  );
}

const COMPONENTS = {
  h3: ({children}: {children?: React.ReactNode}) => (
    <h3 className="text-accent-soft-foreground">{children}</h3>
  ),
};

function CustomElements() {
  return (
    <Markdown className="max-w-xl" components={COMPONENTS}>
      {"### A heading in your own colour\n\nThe rest looks as usual."}
    </Markdown>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Streaming, id: "streaming", title: "While it is being written"},
  {component: InMessage, id: "in-message", title: "In a chat message"},
  {component: CustomElements, id: "custom", title: "Your own elements"},
];
