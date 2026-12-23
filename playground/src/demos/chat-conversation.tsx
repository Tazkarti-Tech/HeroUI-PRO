import type {Demo} from "../demo.ts";

import {Button} from "@heroui/react";
import {ChatConversation, ChatMessage, TextShimmer} from "@tazkarti-tech/ui";
import {useEffect, useRef, useState} from "react";

interface Message {
  id: number;
  role: "assistant" | "user";
  text: string;
}

const START: Message[] = [
  {id: 1, role: "user", text: "When do the gates open on Friday?"},
  {
    id: 2,
    role: "assistant",
    text: "All gates open at 17:00, three hours before kick-off. Gate 4 is the closest one to your seat, and the queue is shortest before 18:30.",
  },
  {id: 3, role: "user", text: "Can I bring a small bag?"},
  {
    id: 4,
    role: "assistant",
    text: "Yes, up to the size of an A4 sheet. Larger bags go to the lockers next to gate 2, which cost 20 EGP and close half an hour after the match.",
  },
];

const REPLY =
  "Two of your four seats are in the shade from the start. The other two get sun until about 18:15 and are in the shade for the whole match after that. If that is a problem, there are still pairs free in block B, one row higher, at the same price. I can hold them for ten minutes while you decide, and move your tickets without a fee.";

function Messages({messages}: {messages: Message[]}) {
  return messages.map(({id, role, text}) =>
    role === "user" ? (
      <ChatMessage.User key={id}>
        <ChatMessage.Bubble>
          <ChatMessage.Content>{text}</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>
    ) : (
      <ChatMessage.Assistant key={id}>
        <ChatMessage.Avatar alt="Assistant" fallback="AI" />
        <ChatMessage.Body>
          <ChatMessage.Content>{text || <TextShimmer>Thinking</TextShimmer>}</ChatMessage.Content>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
    ),
  );
}

function Streaming() {
  const [messages, setMessages] = useState(START);
  const [isStreaming, setStreaming] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const ask = () => {
    const id = Date.now();
    const words = REPLY.split(" ");
    let count = 0;

    setStreaming(true);
    setMessages((current) => [
      ...current,
      {id, role: "user", text: "Are my seats in the sun?"},
      {id: id + 1, role: "assistant", text: ""},
    ]);
    timer.current = setInterval(() => {
      count++;
      setMessages((current) =>
        current.map((message) =>
          message.id === id + 1 ? {...message, text: words.slice(0, count).join(" ")} : message,
        ),
      );
      if (count === words.length) {
        clearInterval(timer.current);
        setStreaming(false);
      }
    }, 45);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ChatConversation
        aria-busy={isStreaming}
        aria-label="Conversation"
        className="h-96"
        initial="instant"
      >
        <ChatConversation.Content>
          <Messages messages={messages} />
        </ChatConversation.Content>
        <ChatConversation.ScrollButton tooltip="Latest message" />
      </ChatConversation>
      <Button className="self-center" isDisabled={isStreaming} variant="secondary" onPress={ask}>
        Are my seats in the sun?
      </Button>
    </div>
  );
}

function ScrollButton() {
  return (
    <ChatConversation aria-label="Older conversation" className="h-72 w-full max-w-xl">
      <ChatConversation.Content>
        <Messages messages={[...START, ...START.map((item) => ({...item, id: item.id + 10}))]} />
      </ChatConversation.Content>
      <ChatConversation.ScrollButton />
    </ChatConversation>
  );
}

export const demos: Demo[] = [
  {component: Streaming, id: "streaming", title: "Streaming"},
  {component: ScrollButton, id: "scroll-button", title: "Scroll button"},
];
