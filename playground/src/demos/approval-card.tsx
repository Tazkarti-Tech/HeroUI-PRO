import type {Demo} from "../demo.ts";
import type {ApprovalCardQuestion, ApprovalCardSubmitResult} from "@tazkarti-tech/ui";

import {Button, Chip, Kbd} from "@heroui/react";
import {ApprovalCard, ChatMessage} from "@tazkarti-tech/ui";
import {useState} from "react";

const QUESTIONS: ApprovalCardQuestion[] = [
  {
    id: "seats",
    options: [
      {description: "In the shade from the start, 350 EGP", id: "b", label: "Block B, row 12"},
      {description: "Sun until 18:15, 280 EGP", id: "c", label: "Block C, row 4"},
      {description: "Upper ring, 150 EGP", id: "f", label: "Block F, row 20"},
    ],
    title: "Which seats do you want?",
  },
  {
    allowCustom: true,
    id: "extras",
    options: [
      {id: "parking", label: "Parking in lot C"},
      {id: "scarf", label: "A scarf for each seat"},
      {id: "food", label: "A voucher for food"},
    ],
    selectionMode: "multiple",
    title: "Anything else with your tickets?",
  },
  {
    allowCustom: true,
    allowSkip: false,
    id: "delivery",
    options: [
      {id: "app", label: "In the app"},
      {id: "email", label: "By email"},
    ],
    title: "How do you want to get them?",
  },
];

function Result({onReset, text}: {onReset: () => void; text: string}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-muted">{text}</p>
      <Button size="sm" variant="secondary" onPress={onReset}>
        Ask again
      </Button>
    </div>
  );
}

const describe = ({answers, skipped}: ApprovalCardSubmitResult) =>
  [
    ...Object.entries(answers).map(
      ([id, {custom, selected}]) => `${id}: ${[...selected, custom].filter(Boolean).join(", ")}`,
    ),
    skipped.length > 0 && `skipped: ${skipped.join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ");

function Questions() {
  const [result, setResult] = useState<string>();

  return (
    <div className="flex w-full max-w-100 flex-col gap-4">
      <ChatMessage.Content>I found seats for the derby. Three quick questions first.</ChatMessage.Content>
      {result === undefined ? (
        <ApprovalCard
          questions={QUESTIONS}
          onDismiss={() => setResult("Dismissed")}
          onSubmit={(answers) => setResult(describe(answers))}
        />
      ) : (
        <Result text={result} onReset={() => setResult(undefined)} />
      )}
    </div>
  );
}

const ROWS = [
  ["2 × Block B, row 12", "700.00 EGP"],
  ["Service fee, not refunded", "−35.00 EGP"],
];

function CustomApproval() {
  const [result, setResult] = useState<string>();

  if (result !== undefined) {
    return <Result text={result} onReset={() => setResult(undefined)} />;
  }

  return (
    <ApprovalCard
      className="max-w-md"
      questions={[{id: "refund", title: "Refund order 4821"}]}
      onKeyDown={(event) => {
        if (event.key === "Escape") setResult("Declined");
      }}
      onSubmit={({answers}) => setResult("refund" in answers ? "Refunded" : "Declined")}
    >
      <ApprovalCard.Header>
        <ApprovalCard.Title />
        <Chip color="success" size="sm" variant="soft">
          Until Wednesday
        </Chip>
      </ApprovalCard.Header>
      <ApprovalCard.Content>
        <dl className="flex flex-col gap-2 text-sm">
          {ROWS.map(([name, price]) => (
            <div key={name} className="flex justify-between gap-4">
              <dt className="text-muted">{name}</dt>
              <dd className="tabular-nums">{price}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 font-medium">
            <dt>Back to the card</dt>
            <dd className="tabular-nums">665.00 EGP</dd>
          </div>
        </dl>
      </ApprovalCard.Content>
      <ApprovalCard.Footer>
        <ApprovalCard.Actions>
          <ApprovalCard.Skip variant="tertiary">
            Decline
            <Kbd className="pointer-coarse:hidden">Esc</Kbd>
          </ApprovalCard.Skip>
          <ApprovalCard.Continue>Refund</ApprovalCard.Continue>
        </ApprovalCard.Actions>
      </ApprovalCard.Footer>
    </ApprovalCard>
  );
}

function ManyQuestions() {
  const [result, setResult] = useState<string>();
  const questions = Array.from({length: 12}, (_, index) => ({
    id: `q${index + 1}`,
    options: [
      {id: "yes", label: "Yes"},
      {id: "no", label: "No"},
    ],
    title: `Do you want a reminder for match ${index + 1}?`,
  }));

  return result === undefined ? (
    <ApprovalCard
      className="max-w-100"
      defaultStep={4}
      questions={questions}
      variant="secondary"
      onSubmit={(answers) => setResult(describe(answers))}
    />
  ) : (
    <Result text={result} onReset={() => setResult(undefined)} />
  );
}

export const demos: Demo[] = [
  {component: Questions, id: "questions", title: "Questions"},
  {component: CustomApproval, id: "custom-approval", title: "Approval of one action"},
  {component: ManyQuestions, id: "many-questions", title: "Many questions"},
];
