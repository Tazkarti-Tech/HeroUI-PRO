import type {Demo} from "../demo.ts";
import type {Selection} from "react-aria-components";

import {Archive, FileText, Folder, Lock, QrCode, TrashBin} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {ActionBar, EmptyState, ListView} from "@tazkarti-tech/ui";
import {useState} from "react";
import {useDragAndDrop, useListData} from "react-aria-components";

interface Doc {
  id: string;
  isFolder?: boolean;
  isLocked?: boolean;
  name: string;
  updated: string;
}

const DOCS: Doc[] = [
  {id: "1", isFolder: true, name: "Season 2026", updated: "Updated 2 days ago"},
  {id: "2", isFolder: true, name: "Stadium photos", updated: "Updated last week"},
  {id: "3", isLocked: true, name: "Seating plan.pdf", updated: "Updated 3 hours ago"},
  {id: "4", name: "Gate schedule.xlsx", updated: "Updated yesterday"},
  {id: "5", isLocked: true, name: "Old prices.csv", updated: "Updated 2 weeks ago"},
  {id: "6", name: "Refund rules.md", updated: "Updated just now"},
];

function renderDoc({id, isFolder, isLocked, name, updated}: Doc) {
  return (
    <ListView.Item key={id} id={id} textValue={name}>
      <ListView.ItemContent>
        {isFolder ? <Folder /> : <FileText />}
        <div>
          <ListView.Title>{name}</ListView.Title>
          <ListView.Description>{updated}</ListView.Description>
        </div>
      </ListView.ItemContent>
      {isLocked ? (
        <ListView.ItemAction>
          <Lock />
        </ListView.ItemAction>
      ) : null}
    </ListView.Item>
  );
}

function WithActionBar() {
  const [docs, setDocs] = useState(DOCS);
  const [selected, setSelected] = useState<Selection>(new Set(["2"]));
  const count = selected === "all" ? docs.length : selected.size;

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ListView
        aria-label="Documents"
        items={docs}
        renderEmptyState={() => (
          <EmptyState size="sm">
            <EmptyState.Header>
              <EmptyState.Title>No documents</EmptyState.Title>
            </EmptyState.Header>
            <EmptyState.Content>
              <Button size="sm" variant="secondary" onPress={() => setDocs(DOCS)}>
                Bring them back
              </Button>
            </EmptyState.Content>
          </EmptyState>
        )}
        selectedKeys={selected}
        selectionMode="multiple"
        onSelectionChange={setSelected}
      >
        {renderDoc}
      </ListView>
      <ActionBar aria-label="Selected documents" isOpen={count > 0}>
        <ActionBar.Prefix>{count} selected</ActionBar.Prefix>
        <ActionBar.Content>
          <Button size="sm" variant="ghost" onPress={() => setSelected(new Set())}>
            <Archive />
            Archive
          </Button>
          <Button
            size="sm"
            variant="danger-soft"
            onPress={() => {
              setDocs(docs.filter(({id}) => selected !== "all" && !selected.has(id)));
              setSelected(new Set());
            }}
          >
            <TrashBin />
            Delete
          </Button>
        </ActionBar.Content>
      </ActionBar>
    </div>
  );
}

const TICKETS = Array.from({length: 5000}, (_, index) => ({
  id: index + 1,
  name: `Ticket ${String(index + 1).padStart(5, "0")}`,
  seat: `Row ${(index % 40) + 1}, seat ${(index % 28) + 1}`,
}));

function Reorder() {
  const list = useListData({initialItems: DOCS});
  const {dragAndDropHooks} = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({"text/plain": String(key)})),
    onReorder: ({keys, target}) => {
      if (target.dropPosition === "before") list.moveBefore(target.key, keys);
      else list.moveAfter(target.key, keys);
    },
  });

  return (
    <ListView
      aria-label="Documents in your order"
      className="max-w-md"
      dragAndDropHooks={dragAndDropHooks}
      items={list.items}
    >
      {renderDoc}
    </ListView>
  );
}

export const demos: Demo[] = [
  {component: WithActionBar, id: "action-bar", title: "Select rows and act on them"},
  {
    component: () => (
      <ListView
        aria-label="Documents"
        className="max-w-md"
        items={DOCS}
        selectionMode="multiple"
        variant="secondary"
      >
        {renderDoc}
      </ListView>
    ),
    id: "secondary",
    title: "Without a background",
  },
  {
    component: () => (
      <div className="grid w-full gap-4 md:grid-cols-3">
        {(["none", "single", "multiple"] as const).map((mode) => (
          <div key={mode} className="flex min-w-0 flex-col gap-2">
            <p className="text-sm font-medium">{mode}</p>
            <ListView aria-label={`Selection: ${mode}`} items={DOCS.slice(0, 4)} selectionMode={mode}>
              {renderDoc}
            </ListView>
          </div>
        ))}
      </div>
    ),
    id: "selection-modes",
    title: "Selection modes",
  },
  {
    component: () => (
      <ListView
        aria-label="Documents"
        className="max-w-md"
        disabledKeys={["3", "5"]}
        items={DOCS}
        selectionMode="multiple"
      >
        {renderDoc}
      </ListView>
    ),
    id: "disabled",
    title: "Locked rows",
  },
  {component: Reorder, id: "reorder", title: "Drag to change the order"},
  {
    component: () => (
      <ListView
        virtualized
        aria-label="Tickets"
        className="h-80 max-w-md overflow-auto"
        items={TICKETS}
        rowHeight={53}
        selectionMode="multiple"
      >
        {({id, name, seat}) => (
          <ListView.Item id={id} textValue={name}>
            <ListView.ItemContent>
              <QrCode />
              <div>
                <ListView.Title>{name}</ListView.Title>
                <ListView.Description>{seat}</ListView.Description>
              </div>
            </ListView.ItemContent>
          </ListView.Item>
        )}
      </ListView>
    ),
    id: "virtualized",
    title: "5,000 rows",
  },
];
