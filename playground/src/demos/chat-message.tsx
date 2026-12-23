import type {Demo} from "../demo.ts";

import {Separator} from "@heroui/react";
import {
  ChatLoader,
  ChatMessage,
  ChatMessageActions,
  ChatSource,
  ChatSources,
  Loader,
  Reasoning,
  TextShimmer,
} from "@tazkarti-tech/ui";

const ANSWER =
  "The derby is on Friday at 20:00 in Cairo Stadium. There are 1,240 seats left, most of them in the upper ring.";

function Default() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>When is the next derby?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>
      <ChatMessage.Assistant>
        <ChatMessage.Avatar alt="Assistant" fallback="AI" />
        <ChatMessage.Body>
          <ChatMessage.Content>{ANSWER}</ChatMessage.Content>
          <ChatMessageActions>
            <ChatMessageActions.Copy text={ANSWER} />
            <ChatMessageActions.Retry />
          </ChatMessageActions>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
      <ChatMessage.Assistant>
        <ChatMessage.Avatar show={false} />
        <ChatMessage.Body>
          <ChatMessage.Content>Shall I look for seats next to each other?</ChatMessage.Content>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
    </div>
  );
}

function Card() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Can I return my tickets?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>
      <ChatMessage.Assistant variant="card">
        <ChatMessage.Body>
          <Reasoning duration="6s">
            <Reasoning.Trigger />
            <Reasoning.Content>
              <Reasoning.Text>
                The match is in five days. The return policy allows it until 48 hours before kick-off.
              </Reasoning.Text>
            </Reasoning.Content>
          </Reasoning>
          <ChatMessage.Content>
            Yes, until Wednesday at 20:00. The money goes back to your card in three to five working
            days, without the service fee.
          </ChatMessage.Content>
          <Separator className="mt-1" />
          <ChatSources.List className="pt-1">
            <ChatSource href="https://example.com/returns" title="Return policy" />
            <ChatSource title="terms-2027.pdf" />
          </ChatSources.List>
        </ChatMessage.Body>
      </ChatMessage.Assistant>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <ChatMessage.User>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Will it rain during the match?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </ChatMessage.User>
      <ChatMessage.Assistant>
        <ChatMessage.Avatar alt="Assistant" fallback="AI" />
        <ChatMessage.Body>
          <ChatMessage.Content>
            <TextShimmer>Checking the forecast</TextShimmer>
          </ChatMessage.Content>
          <Loader color="current" size="sm" variant="dots" />
        </ChatMessage.Body>
      </ChatMessage.Assistant>
      <ChatLoader.Skeleton />
    </div>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Card, id: "card", title: "Card"},
  {component: Loading, id: "loading", title: "Loading"},
];
