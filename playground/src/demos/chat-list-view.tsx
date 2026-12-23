import type {Demo} from "../demo.ts";
import type {Selection} from "@heroui/react";

import {Comment} from "@gravity-ui/icons";
import {ChatListView} from "@tazkarti-tech/ui";
import {useState} from "react";

const CHATS = [
  {id: "seats", preview: "Two of your four seats are in the shade.", time: "2m", title: "Seats for the derby"},
  {id: "refund", preview: "The money is back on your card by Tuesday.", time: "1h", title: "Refund for the cup final"},
  {id: "parking", preview: "Lot C is the closest one with free places.", time: "3h", title: "Parking at Borg El Arab"},
  {id: "names", preview: "Both names are changed. The new tickets are in the app.", time: "2d", title: "Change the names on two tickets"},
];

function Default() {
  const [selected, setSelected] = useState<Selection>(new Set(["seats"]));

  return (
    <ChatListView
      disallowEmptySelection
      aria-label="Recent chats"
      className="max-w-md"
      items={CHATS}
      selectedKeys={selected}
      selectionMode="single"
      onSelectionChange={setSelected}
    >
      {({preview, time, title}) => (
        <ChatListView.Item textValue={title}>
          <ChatListView.ItemContent>
            <ChatListView.Icon>
              <Comment />
            </ChatListView.Icon>
            <ChatListView.Text>
              <ChatListView.Title>{title}</ChatListView.Title>
              <ChatListView.Preview>{preview}</ChatListView.Preview>
            </ChatListView.Text>
            <ChatListView.Meta>{time}</ChatListView.Meta>
          </ChatListView.ItemContent>
        </ChatListView.Item>
      )}
    </ChatListView>
  );
}

function Compact() {
  const [opened, setOpened] = useState("nothing yet");

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ChatListView
        aria-label="Chats"
        density="compact"
        items={CHATS}
        onAction={(id) => setOpened(CHATS.find((chat) => chat.id === id)!.title)}
      >
        {({title}) => (
          <ChatListView.Item textValue={title}>
            <ChatListView.ItemContent>
              <ChatListView.Icon>
                <Comment />
              </ChatListView.Icon>
              <ChatListView.Text>
                <ChatListView.Title>{title}</ChatListView.Title>
              </ChatListView.Text>
            </ChatListView.ItemContent>
          </ChatListView.Item>
        )}
      </ChatListView>
      <p className="text-center text-sm text-muted">Opened: {opened}</p>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Compact, id: "compact", title: "Compact"},
];
