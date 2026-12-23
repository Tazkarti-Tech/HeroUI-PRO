import type {Demo} from "../demo.ts";

import {CodeBlock} from "@tazkarti-tech/ui/code-block";

const TS = `import {holdSeats} from "@tazkarti/api";

/** Holds the best seats together for ten minutes. */
export async function holdBest(matchId: string, count = 2) {
  const seats = await holdSeats({matchId, count, minutes: 10});

  if (seats.length < count) throw new Error("Not enough seats together");

  return seats.map(({block, row, number}) => \`\${block}-\${row}-\${number}\`);
}`;

const SHELL = `npm install @tazkarti-tech/ui shiki
npm run dev -- --port 3000`;

const JSON_CODE = `{
  "order": 4821,
  "seats": ["B-12-7", "B-12-8"],
  "paid": true
}`;

function Default() {
  return (
    <CodeBlock className="max-w-2xl">
      <CodeBlock.Header>
        <span>typescript</span>
        <CodeBlock.CopyButton code={TS} />
      </CodeBlock.Header>
      <CodeBlock.Code code={TS} language="typescript" />
    </CodeBlock>
  );
}

function WithoutHeader() {
  return (
    <CodeBlock className="max-w-2xl">
      <CodeBlock.CopyButton code={SHELL} />
      <CodeBlock.Code code={SHELL} language="bash" />
    </CodeBlock>
  );
}

function OneTheme() {
  return (
    <CodeBlock className="max-w-2xl">
      <CodeBlock.Code code={JSON_CODE} language="json" theme="dracula" />
    </CodeBlock>
  );
}

function Plain() {
  return (
    <CodeBlock className="max-w-2xl">
      <CodeBlock.Header>
        <span>gate-4.log</span>
        <CodeBlock.CopyButton code="18:02 gate 4 open" />
      </CodeBlock.Header>
      <CodeBlock.Code code={"18:02 gate 4 open\n18:41 312 people in\n19:05 gate 4 closed"} />
    </CodeBlock>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: WithoutHeader, id: "without-header", title: "Without a header"},
  {component: OneTheme, id: "one-theme", title: "One theme"},
  {component: Plain, id: "plain", title: "Plain text"},
];
