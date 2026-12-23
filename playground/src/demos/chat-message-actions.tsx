import type {Demo} from "../demo.ts";
import type {ReactNode} from "react";

import {Copy, ThumbsUp} from "@gravity-ui/icons";
import {ChatMessage, ChatMessageActions} from "@tazkarti-tech/ui";
import {useState} from "react";

function Reply({children, text}: {children: ReactNode; text: string}) {
  return (
    <ChatMessage.Assistant className="max-w-xl">
      <ChatMessage.Avatar alt="Assistant" fallback="AI" />
      <ChatMessage.Body>
        <ChatMessage.Content>{text}</ChatMessage.Content>
        {children}
      </ChatMessage.Body>
    </ChatMessage.Assistant>
  );
}

function Default() {
  const [rating, setRating] = useState<"bad" | "good">();
  const text = "Your four tickets are in block B, row 12, seats 7 to 10.";

  return (
    <Reply text={text}>
      <ChatMessageActions>
        <ChatMessageActions.Copy text={text} />
        <ChatMessageActions.ThumbsUp
          isSelected={rating === "good"}
          onPress={() => setRating(rating === "good" ? undefined : "good")}
        />
        <ChatMessageActions.ThumbsDown
          isSelected={rating === "bad"}
          onPress={() => setRating(rating === "bad" ? undefined : "bad")}
        />
        <ChatMessageActions.Retry />
        <ChatMessageActions.Share />
      </ChatMessageActions>
    </Reply>
  );
}

function Minimal() {
  return (
    <Reply text="Two actions are enough for a small chat.">
      <ChatMessageActions>
        <ChatMessageActions.Copy text="Two actions are enough for a small chat." />
        <ChatMessageActions.More />
      </ChatMessageActions>
    </Reply>
  );
}

function CustomIcons() {
  return (
    <Reply text="Any icon fits into an action.">
      <ChatMessageActions>
        <ChatMessageActions.Action aria-label="Copy" className="text-accent" tooltip="Copy">
          <ChatMessageActions.Icon>
            <Copy />
          </ChatMessageActions.Icon>
        </ChatMessageActions.Action>
        <ChatMessageActions.ThumbsUp className="text-success">
          <ChatMessageActions.Icon>
            <ThumbsUp />
          </ChatMessageActions.Icon>
        </ChatMessageActions.ThumbsUp>
      </ChatMessageActions>
    </Reply>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Minimal, id: "minimal", title: "Minimal"},
  {component: CustomIcons, id: "custom-icons", title: "Custom icons"},
];
