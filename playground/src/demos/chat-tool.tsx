import type {Demo} from "../demo.ts";
import type {ChatToolState} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {Button} from "@heroui/react";
import {ChatMessage, ChatTool, ChatToolGroup} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

function Turn({children}: {children: ReactNode}) {
  return (
    <ChatMessage.Assistant className="max-w-xl">
      <ChatMessage.Avatar alt="Assistant" fallback="AI" />
      <ChatMessage.Body>{children}</ChatMessage.Body>
    </ChatMessage.Assistant>
  );
}

function Default() {
  return (
    <Turn>
      <ChatTool
        input={{match: "derby", seats: 4, together: true}}
        output={{block: "B", price: 350, row: 12, seats: [7, 8, 9, 10]}}
        state="output-available"
        toolName="findSeats"
      />
      <ChatTool
        errorText="The payment service did not answer in 30 seconds."
        input={{order: "4821"}}
        state="output-error"
        toolName="refundOrder"
      />
    </Turn>
  );
}

function Grouped() {
  return (
    <Turn>
      <ChatToolGroup>
        <ChatToolGroup.Trigger>2 tool calls</ChatToolGroup.Trigger>
        <ChatToolGroup.Content>
          <ChatTool input={{city: "Cairo"}} output={{rain: 0.1, temperature: 24}} toolName="getWeather" />
          <ChatTool input={{match: "derby"}} output={{left: 1240}} toolName="countSeats" />
        </ChatToolGroup.Content>
      </ChatToolGroup>
    </Turn>
  );
}

const ARGS = '{"match":"derby","block":"B","seats":[7,8,9,10]}';

function Streaming() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // The last ticks leave the finished call on the screen for a moment.
    const timer = setInterval(() => setCount((current) => (current + 1) % (ARGS.length + 40)), 70);

    return () => clearInterval(timer);
  }, []);
  const state: ChatToolState =
    count < ARGS.length
      ? "input-streaming"
      : count < ARGS.length + 15
        ? "input-available"
        : "output-available";

  return (
    <Turn>
      <ChatTool
        defaultExpanded
        argsText={ARGS.slice(0, count)}
        output={{heldUntil: "18:40"}}
        state={state}
        toolName="holdSeats"
      />
    </Turn>
  );
}

function Approval() {
  const [decision, setDecision] = useState<"approved" | "rejected">();

  return (
    <Turn>
      <ChatTool
        input={{order: "4821", tickets: 2, total: 700}}
        output={{approved: decision === "approved"}}
        state={decision ? "output-available" : "requires-action"}
        toolName="refundTickets"
        triggerPrefix={decision === "rejected" ? "Rejected tool:" : undefined}
        onApprove={() => setDecision("approved")}
        onReject={() => setDecision("rejected")}
      />
      {decision ? (
        <Button className="self-start" size="sm" variant="ghost" onPress={() => setDecision(undefined)}>
          Ask again
        </Button>
      ) : null}
    </Turn>
  );
}

function Composed() {
  return (
    <Turn>
      <ChatTool state="output-available">
        <ChatTool.Trigger>
          <ChatTool.StatusIcon />
          <span>Found four seats together</span>
          <span className="text-muted">0.8s</span>
        </ChatTool.Trigger>
        <ChatTool.Content>
          <ChatTool.Args input={{match: "derby", seats: 4}} label="Input" />
          <ChatTool.Result label="Result">
            <p>Block B, row 12, seats 7 to 10, 350 EGP each.</p>
          </ChatTool.Result>
        </ChatTool.Content>
      </ChatTool>
    </Turn>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Result and error"},
  {component: Streaming, id: "streaming", title: "Streaming"},
  {component: Approval, id: "approval", title: "Approval"},
  {component: Grouped, id: "grouped", title: "Grouped"},
  {component: Composed, id: "composed", title: "Own content"},
];
