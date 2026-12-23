import type {Demo} from "../demo.ts";
import type {ReasoningStatus} from "@tazkarti-tech/ui";

import {Button, Spinner} from "@heroui/react";
import {ChatMessage, Reasoning} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

const TRACE =
  "The fan wants four seats together for the derby. Block A only has pairs left, so I check block B next.\n\nRow 12 has seats 7 to 10 free. They are in the shade from the start, and they cost the same.";

function Streaming() {
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState<ReasoningStatus>("streaming");

  useEffect(() => {
    if (status !== "streaming") return;
    const timer = setInterval(() => setCount((current) => current + 3), 40);

    return () => clearInterval(timer);
  }, [status]);

  if (status === "streaming" && count >= TRACE.length) setStatus("complete");

  return (
    <div className="flex min-h-64 w-full max-w-xl flex-col gap-4">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            setCount(0);
            setStatus("streaming");
          }}
        >
          Start again
        </Button>
        <Button
          isDisabled={status !== "streaming"}
          size="sm"
          variant="secondary"
          onPress={() => setStatus("stopped")}
        >
          Stop
        </Button>
      </div>
      <Reasoning duration={status === "stopped" ? "1s" : "3s"} status={status}>
        <Reasoning.Trigger />
        <Reasoning.Content>
          {/* The first moments have no text yet, so the trace stays closed. */}
          <Reasoning.Text>{TRACE.slice(0, Math.max(0, count - 40))}</Reasoning.Text>
        </Reasoning.Content>
      </Reasoning>
      {status === "complete" ? (
        <ChatMessage.Content>There are four seats together in block B, row 12.</ChatMessage.Content>
      ) : null}
    </div>
  );
}

function Statuses() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {(
        [
          ["complete", "9s"],
          ["complete", undefined],
          ["stopped", "5s"],
          ["error", undefined],
        ] as const
      ).map(([status, duration]) => (
        <Reasoning
          key={status + duration}
          defaultExpanded={status === "error"}
          duration={duration}
          status={status}
        >
          <Reasoning.Trigger />
          <Reasoning.Content>
            <Reasoning.Text>The fan wants four seats together. I check block A first, then</Reasoning.Text>
          </Reasoning.Content>
        </Reasoning>
      ))}
    </div>
  );
}

function CustomLoader() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Reasoning status="streaming">
        <Reasoning.Trigger>
          <Reasoning.Loader variant="sparkle" />
          <Reasoning.Label />
          <Reasoning.Indicator />
        </Reasoning.Trigger>
        <Reasoning.Content>
          <Reasoning.Text>The fan wants four seats together</Reasoning.Text>
        </Reasoning.Content>
      </Reasoning>
      <Reasoning status="streaming">
        <Reasoning.Trigger>
          <Reasoning.Loader>
            <Spinner size="sm" />
          </Reasoning.Loader>
          <Reasoning.Label>
            {({defaultChildren, isStreaming}) => (isStreaming ? "Looking at the seat map" : defaultChildren)}
          </Reasoning.Label>
          <Reasoning.Indicator />
        </Reasoning.Trigger>
        <Reasoning.Content>
          <Reasoning.Text>The fan wants four seats together</Reasoning.Text>
        </Reasoning.Content>
      </Reasoning>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Streaming, id: "streaming", title: "Streaming"},
  {component: Statuses, id: "statuses", title: "Statuses"},
  {component: CustomLoader, id: "custom-loader", title: "Own loader and label"},
];
