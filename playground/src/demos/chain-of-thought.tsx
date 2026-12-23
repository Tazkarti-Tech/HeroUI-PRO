import type {Demo} from "../demo.ts";
import type {ChainOfThoughtStepStatus, ReasoningStatus} from "@tazkarti-tech/ui";

import {Magnifier} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {ChainOfThought, ChatSource, ChatSources, Reasoning} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

const STEPS = [
  {description: "1,240 seats left", title: "Read the seat map of the derby"},
  {description: "Block A only has pairs", title: "Looked for four seats together"},
  {description: "Row 12, seats 7 to 10", title: "Checked which seats are in the shade"},
  {description: "Until 18:40", title: "Hold the seats"},
];

function Live() {
  const [current, setCurrent] = useState(0);
  const [isStopped, setStopped] = useState(false);
  const status: ReasoningStatus = isStopped
    ? "stopped"
    : current < STEPS.length
      ? "streaming"
      : "complete";

  useEffect(() => {
    if (status !== "streaming") return;
    const timer = setTimeout(() => setCurrent(current + 1), 1400);

    return () => clearTimeout(timer);
  }, [current, status]);

  const statusOf = (index: number): ChainOfThoughtStepStatus =>
    index < current ? "complete" : index === current ? "active" : "pending";

  return (
    <div className="flex min-h-80 w-full max-w-xl flex-col gap-4">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            setCurrent(0);
            setStopped(false);
          }}
        >
          Start again
        </Button>
        <Button
          isDisabled={status !== "streaming"}
          size="sm"
          variant="secondary"
          onPress={() => setStopped(true)}
        >
          Stop
        </Button>
      </div>
      <Reasoning collapseDelay={Infinity} duration="6s" status={status}>
        <Reasoning.Trigger />
        <Reasoning.Content>
          <ChainOfThought>
            {STEPS.map(({description, title}, index) => (
              <ChainOfThought.Step key={title} status={statusOf(index)}>
                <ChainOfThought.StepTitle>{title}</ChainOfThought.StepTitle>
                {index < current ? (
                  <ChainOfThought.StepDescription>{description}</ChainOfThought.StepDescription>
                ) : null}
              </ChainOfThought.Step>
            ))}
          </ChainOfThought>
        </Reasoning.Content>
      </Reasoning>
    </div>
  );
}

function Statuses() {
  return (
    <ChainOfThought className="w-full max-w-md" status="streaming">
      <ChainOfThought.Step indicator={<Magnifier />} status="complete">
        <ChainOfThought.StepTitle>Searched the return policy</ChainOfThought.StepTitle>
        <ChatSources.List className="py-1">
          <ChatSource href="https://example.com/returns" title="Return policy" />
          <ChatSource title="terms-2027.pdf" />
        </ChatSources.List>
      </ChainOfThought.Step>
      <ChainOfThought.Step status="error">
        <ChainOfThought.StepTitle>Asked the payment service</ChainOfThought.StepTitle>
        <ChainOfThought.StepDescription>No answer in 30 seconds</ChainOfThought.StepDescription>
      </ChainOfThought.Step>
      <ChainOfThought.Step>
        <ChainOfThought.StepTitle>Try once more in a minute</ChainOfThought.StepTitle>
      </ChainOfThought.Step>
      <ChainOfThought.Step status="active">
        <ChainOfThought.StepTitle>Asking the payment service again</ChainOfThought.StepTitle>
      </ChainOfThought.Step>
      <ChainOfThought.Step status="pending">
        <ChainOfThought.StepTitle>Send the receipt</ChainOfThought.StepTitle>
      </ChainOfThought.Step>
    </ChainOfThought>
  );
}

export const demos: Demo[] = [
  {component: Live, id: "live", title: "Live"},
  {component: Statuses, id: "statuses", title: "Statuses"},
];
