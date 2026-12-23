import type {Demo} from "../demo.ts";
import type {KanbanRootProps} from "@tazkarti-tech/ui";
import type {CSSProperties} from "react";
import type {DropTarget} from "react-aria-components";

import {Calendar, Ellipsis, Plus} from "@gravity-ui/icons";
import {Avatar, Button, Chip} from "@heroui/react";
import {Kanban, useKanban, useKanbanCardPlaceholder, useKanbanColumn} from "@tazkarti-tech/ui";

interface Task {
  date?: string;
  id: string;
  kind: "Gates" | "Payments" | "App";
  owner: string;
  status: string;
  title: string;
}

const COLUMNS = [
  {color: "var(--muted)", id: "Planned"},
  {color: "var(--accent)", id: "In progress"},
  {color: "var(--warning)", id: "In review"},
  {color: "var(--success)", id: "Done"},
];

const TASKS: Task[] = [
  {id: "1", kind: "Gates", owner: "MA", status: "Planned", title: "Test the scanners at gate 4"},
  {date: "Jun 20", id: "2", kind: "App", owner: "SK", status: "Planned", title: "Dark theme for the seat map"},
  {date: "Jun 12", id: "3", kind: "Payments", owner: "OH", status: "In progress", title: "Refunds to wallets"},
  {id: "4", kind: "App", owner: "MA", status: "In progress", title: "Show the row number on the ticket so that fans find their seat"},
  {id: "5", kind: "Gates", owner: "NR", status: "In review", title: "Offline check for tickets"},
  {id: "6", kind: "Payments", owner: "SK", status: "Done", title: "Receipts by email"},
];

const KIND_COLOR = {App: "accent", Gates: "warning", Payments: "success"} as const;

const useBoard = (tasks = TASKS) =>
  useKanban<Task>({
    getColumn: ({status}) => status,
    initialItems: tasks,
    setColumn: (task, status) => ({...task, status}),
  });

interface ColumnProps {
  color: string;
  id: string;
  isScrollable?: boolean;
  kanban: ReturnType<typeof useBoard>;
}

const renderIndicator = (target: DropTarget) => <Kanban.DropIndicator target={target} />;

function Column({color, id, isScrollable, kanban}: ColumnProps) {
  const {renderDropIndicator} = useKanbanCardPlaceholder({renderIndicator});
  const {dragAndDropHooks, items} = useKanbanColumn(kanban, id, {renderDropIndicator});

  const cards = (
    <Kanban.CardList
      aria-label={id}
      dragAndDropHooks={dragAndDropHooks}
      items={items}
      renderEmptyState={() => "Drop a card here"}
    >
      {({date, kind, owner, title}) => (
        <Kanban.Card textValue={title}>
          <Kanban.DragHandle />
          <span className="font-medium">{title}</span>
          <span className="flex items-center gap-2">
            <Chip color={KIND_COLOR[kind]} size="sm" variant="soft">
              {kind}
            </Chip>
            {date ? (
              <span className="flex items-center gap-1 text-xs text-muted">
                <Calendar className="size-3" />
                {date}
              </span>
            ) : null}
            <Avatar className="ms-auto size-6">
              <Avatar.Fallback className="text-[10px]">{owner}</Avatar.Fallback>
            </Avatar>
          </span>
        </Kanban.Card>
      )}
    </Kanban.CardList>
  );

  return (
    <Kanban.Column>
      <Kanban.ColumnHeader>
        <Kanban.ColumnIndicator style={{color}} />
        <Kanban.ColumnTitle>{id}</Kanban.ColumnTitle>
        <Kanban.ColumnCount>{items.length}</Kanban.ColumnCount>
        <Kanban.ColumnActions>
          <Button isIconOnly aria-label={`Options for ${id}`} size="sm" variant="ghost">
            <Ellipsis />
          </Button>
          <Button
            isIconOnly
            aria-label={`Add a card to ${id}`}
            size="sm"
            variant="ghost"
            onPress={() =>
              kanban.addItem({
                id: crypto.randomUUID(),
                kind: "App",
                owner: "ME",
                status: id,
                title: "New card",
              })
            }
          >
            <Plus />
          </Button>
        </Kanban.ColumnActions>
      </Kanban.ColumnHeader>
      <Kanban.ColumnBody>
        {isScrollable ? (
          <Kanban.ScrollShadow className="max-h-72">{cards}</Kanban.ScrollShadow>
        ) : (
          cards
        )}
      </Kanban.ColumnBody>
    </Kanban.Column>
  );
}

function Board({
  isScrollable,
  tasks,
  ...props
}: KanbanRootProps & {isScrollable?: boolean; tasks?: Task[]}) {
  const kanban = useBoard(tasks);

  return (
    <Kanban {...props}>
      {COLUMNS.map((column) => (
        <Column key={column.id} isScrollable={isScrollable} kanban={kanban} {...column} />
      ))}
    </Kanban>
  );
}

const MANY = Array.from({length: 14}, (_, index) => ({
  ...TASKS[index % TASKS.length]!,
  id: String(index),
  status: COLUMNS[index % 2]!.id,
}));

export const demos: Demo[] = [
  {component: () => <Board />, id: "default", title: "Drag cards, or use Enter on their handle"},
  {
    component: () => (
      <Board
        className="[&_.kanban\_\_column-body]:bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]"
        size="sm"
        style={{"--kanban-column-gap": "8px"} as CSSProperties}
      />
    ),
    id: "small",
    title: "Small, with other colors",
  },
  {component: () => <Board size="lg" />, id: "large", title: "Large"},
  {component: () => <Board isScrollable tasks={MANY} />, id: "scroll", title: "Columns that scroll"},
];
