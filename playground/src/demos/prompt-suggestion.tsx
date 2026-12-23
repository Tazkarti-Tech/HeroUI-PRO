import type {Demo} from "../demo.ts";

import {ArrowRotateLeft, Car, Sun, Ticket} from "@gravity-ui/icons";
import {Chip} from "@heroui/react";
import {PromptSuggestion} from "@tazkarti-tech/ui";
import {useState} from "react";

const PILLS = [
  {icon: Ticket, text: "Find four seats together"},
  {icon: Sun, text: "Which seats are in the shade?"},
  {icon: Car, text: "Where can I park?"},
  {icon: ArrowRotateLeft, text: "Return my tickets"},
];

function Pills() {
  const [picked, setPicked] = useState("nothing yet");

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <PromptSuggestion>
        <PromptSuggestion.Header>
          <PromptSuggestion.Title>What can I help with?</PromptSuggestion.Title>
          <PromptSuggestion.Description>Pick one, or ask in your own words.</PromptSuggestion.Description>
        </PromptSuggestion.Header>
        <PromptSuggestion.Items>
          {PILLS.map(({icon: Icon, text}) => (
            <PromptSuggestion.Item key={text} onPress={() => setPicked(text)}>
              <Icon />
              {text}
            </PromptSuggestion.Item>
          ))}
        </PromptSuggestion.Items>
      </PromptSuggestion>
      <p className="text-sm text-muted">Picked: {picked}</p>
    </div>
  );
}

const CARDS = [
  {description: "Turn the orders of this week into a short report.", tag: "Sales", title: "Weekly sales"},
  {description: "List matches that sell slower than usual.", tag: "Sales", title: "Slow matches"},
  {description: "Draft an answer to fans who wait for a refund.", tag: "Support", title: "Refund answers"},
];

function Cards() {
  return (
    <PromptSuggestion className="max-w-2xl" variant="card">
      <PromptSuggestion.Header>
        <PromptSuggestion.Title>Starters for the ticket team</PromptSuggestion.Title>
        <PromptSuggestion.Description>Each one opens a new chat.</PromptSuggestion.Description>
      </PromptSuggestion.Header>
      <PromptSuggestion.Group description="Numbers, reports and answers." label="Every week">
        <PromptSuggestion.Items>
          {CARDS.map(({description, tag, title}) => (
            <PromptSuggestion.Item key={title}>
              <PromptSuggestion.ItemHeader>
                <PromptSuggestion.ItemTitle>{title}</PromptSuggestion.ItemTitle>
                <PromptSuggestion.ItemDescription>{description}</PromptSuggestion.ItemDescription>
              </PromptSuggestion.ItemHeader>
              <PromptSuggestion.ItemFooter>
                <PromptSuggestion.ItemTags>
                  <Chip size="sm">{tag}</Chip>
                </PromptSuggestion.ItemTags>
                <PromptSuggestion.ItemMeta>2 min</PromptSuggestion.ItemMeta>
              </PromptSuggestion.ItemFooter>
            </PromptSuggestion.Item>
          ))}
        </PromptSuggestion.Items>
      </PromptSuggestion.Group>
    </PromptSuggestion>
  );
}

export const demos: Demo[] = [
  {component: Pills, id: "pills", title: "Pills"},
  {component: Cards, id: "cards", title: "Cards"},
];
