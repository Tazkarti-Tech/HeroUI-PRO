import {Label} from "@heroui/react";
import {act, fireEvent, render, renderHook, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Command,
  ContextMenu,
  EmojiPicker,
  FileTree,
  HoloCard,
  Kanban,
  ListView,
  createCookieStorage,
  useFileTree,
  useKanban,
  useKanbanColumn,
  withSkinTone,
} from "@tazkarti-tech/ui";
import {Carousel} from "@tazkarti-tech/ui/carousel";
import {EMOJI_CATEGORIES, EMOJIS} from "@tazkarti-tech/ui/emoji-data";
import {useTreeData} from "react-aria-components";
import {afterEach, describe, expect, it, vi} from "vitest";

import {moveNodes} from "../src/components/file-tree/move-nodes.ts";

describe("Command", () => {
  const Palette = ({onAction = vi.fn(), ...props}) => (
    <Command>
      <Command.Backdrop defaultOpen>
        <Command.Container>
          <Command.Dialog {...props}>
            <Command.InputGroup>
              <Command.InputGroup.Input />
              <Command.InputGroup.ClearButton />
            </Command.InputGroup>
            <Command.List onAction={onAction}>
              <Command.Group heading="Go to">
                <Command.Item id="matches">Matches</Command.Item>
                <Command.Item id="cafe">Café orders</Command.Item>
              </Command.Group>
            </Command.List>
          </Command.Dialog>
        </Command.Container>
      </Command.Backdrop>
    </Command>
  );

  it("filters without regard to accents and runs the highlighted item", async () => {
    const onAction = vi.fn();

    render(<Palette onAction={onAction} />);
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
    await userEvent.keyboard("cafe");
    expect(screen.getAllByRole("menuitem")).toHaveLength(1);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onAction.mock.calls[0]?.[0]).toBe("cafe");
  });

  it("uses an own filter and says when nothing matches", async () => {
    render(<Palette filter={(text: string, input: string) => text.startsWith(input)} />);
    await userEvent.keyboard("atches");
    expect(screen.queryAllByRole("menuitem", {name: /Matches/})).toHaveLength(0);
    expect(screen.getByText("No results")).toBeTruthy();
  });
});

describe("ContextMenu", () => {
  const Menu = (props: {isDisabled?: boolean; onAction?: () => void}) => (
    <ContextMenu isDisabled={props.isDisabled}>
      <ContextMenu.Trigger tabIndex={0}>Ticket</ContextMenu.Trigger>
      <ContextMenu.Popover>
        <ContextMenu.Menu onAction={props.onAction}>
          <ContextMenu.Item id="copy" textValue="Copy">
            <Label>Copy</Label>
          </ContextMenu.Item>
        </ContextMenu.Menu>
      </ContextMenu.Popover>
    </ContextMenu>
  );

  afterEach(() => vi.useRealTimers());

  it("opens on right click and closes after a choice", async () => {
    const onAction = vi.fn();

    render(<Menu onAction={onAction} />);
    fireEvent.contextMenu(screen.getByText("Ticket"), {button: 2, clientX: 20, clientY: 10});
    await userEvent.click(screen.getByRole("menuitem", {name: "Copy"}));
    expect(onAction).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("leaves the browser's menu alone when disabled", () => {
    render(<Menu isDisabled />);
    // `true` means that nobody called `preventDefault`.
    expect(fireEvent.contextMenu(screen.getByText("Ticket"), {button: 2})).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens on a long press, but not when the finger moves", () => {
    vi.useFakeTimers();
    render(<Menu />);
    const ticket = screen.getByText("Ticket");
    const touch = {clientX: 20, clientY: 10, isPrimary: true, pointerType: "touch"};

    fireEvent.pointerDown(ticket, touch);
    fireEvent.pointerMove(ticket, {...touch, clientY: 60});
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.pointerUp(ticket, touch);
    fireEvent.pointerDown(ticket, touch);
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.getByRole("menu")).toBeTruthy();
  });
});

describe("ListView", () => {
  it("adds checkboxes only when rows can be selected", async () => {
    const onChange = vi.fn();
    const rows = ["One", "Two"].map((name) => (
      <ListView.Item key={name} id={name} textValue={name}>
        <ListView.ItemContent>
          <ListView.Title>{name}</ListView.Title>
        </ListView.ItemContent>
      </ListView.Item>
    ));
    const {rerender} = render(<ListView aria-label="List">{rows}</ListView>);

    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    rerender(
      <ListView aria-label="List" selectionMode="multiple" onSelectionChange={onChange}>
        {rows}
      </ListView>,
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    await userEvent.click(screen.getByText("Two"));
    expect([...onChange.mock.calls[0]![0]]).toEqual(["Two"]);
  });
});

const FILES = [
  {children: [{id: "a.ts"}, {children: [{id: "c.md"}], id: "deep"}], id: "src"},
  {children: [], id: "empty"},
  {id: "b.ts"},
];

describe("FileTree", () => {
  it("finds folders and files, and keeps the way to a match", () => {
    const {result} = renderHook(() => useFileTree({items: FILES}));

    expect(result.current.expandableKeys).toEqual(["src", "deep"]);
    expect(result.current.leaves.map(({id}) => id)).toEqual(["a.ts", "c.md", "empty", "b.ts"]);
    expect(result.current.filterTree(({id}) => id === "c.md")).toEqual([
      {children: [{children: [{id: "c.md"}], id: "deep"}], id: "src"},
    ]);
  });

  it("opens folders and replaces the arrow", async () => {
    render(
      <FileTree aria-label="Files">
        <FileTree.Item id="src" title="src">
          <FileTree.Indicator>+</FileTree.Indicator>
          <FileTree.Item id="a" title="a.ts" />
        </FileTree.Item>
      </FileTree>,
    );
    expect(screen.queryByText("a.ts")).toBeNull();
    await userEvent.click(screen.getByText("+"));
    expect(screen.getByRole("row", {name: /a\.ts/}).getAttribute("aria-level")).toBe("2");
  });

  it("moves a dragged folder once, together with what is in it", () => {
    const {result} = renderHook(() =>
      useTreeData<{children?: {id: string}[]; id: string}>({
        getChildren: (item) => item.children ?? [],
        initialItems: FILES,
      }),
    );
    const childrenOf = (key: string) =>
      result.current.getItem(key)?.children?.map((child) => child.key);

    act(() => {
      const moved = moveNodes(result.current, new Set(["deep", "c.md"]), {
        dropPosition: "on",
        key: "empty",
      });

      expect([...moved]).toEqual(["deep"]);
    });
    expect(childrenOf("empty")).toEqual(["deep"]);
    expect(childrenOf("deep")).toEqual(["c.md"]);
    expect(childrenOf("src")).toEqual(["a.ts"]);

    act(() => {
      moveNodes(result.current, new Set(["b.ts"]), {dropPosition: "before", key: "a.ts"});
    });
    expect(childrenOf("src")).toEqual(["b.ts", "a.ts"]);
  });
});

describe("Kanban", () => {
  interface Card {
    column: string;
    id: number;
  }

  const useBoard = () => {
    const board = useKanban<Card>({
      getColumn: ({column}) => column,
      initialItems: [
        {column: "todo", id: 1},
        {column: "done", id: 2},
        {column: "todo", id: 3},
      ],
      setColumn: (card, column) => ({...card, column}),
    });

    return {board, done: useKanbanColumn(board, "done"), todo: useKanbanColumn(board, "todo")};
  };
  const ids = ({items}: {items: Card[]}) => items.map(({id}) => id);

  it("moves, adds, changes and removes cards", () => {
    const {result} = renderHook(useBoard);

    act(() => result.current.board.moveItem(1, "done"));
    expect([ids(result.current.todo), ids(result.current.done)]).toEqual([[3], [2, 1]]);
    act(() => result.current.board.addItem({column: "todo", id: 4}));
    act(() => result.current.board.updateItem(3, {column: "done", id: 3}));
    act(() => result.current.board.removeItem(2));
    expect([ids(result.current.todo), ids(result.current.done)]).toEqual([[4], [3, 1]]);
  });

  it("shows a placeholder in an empty column", () => {
    render(
      <Kanban>
        <Kanban.Column>
          <Kanban.CardList aria-label="Done" items={[] as Card[]}>
            {({id}) => <Kanban.Card textValue={String(id)}>{id}</Kanban.Card>}
          </Kanban.CardList>
        </Kanban.Column>
      </Kanban>,
    );
    expect(screen.getByText("No cards")).toBeTruthy();
  });
});

describe("EmojiPicker", () => {
  it("has data without gaps or doubles", () => {
    expect(EMOJI_CATEGORIES).toHaveLength(9);
    expect(EMOJIS.length).toBeGreaterThan(1800);
    expect(new Set(EMOJIS.map(({id}) => id)).size).toBe(EMOJIS.length);
    expect(EMOJIS.filter(({emoji, name}) => !emoji || !name || emoji.includes("+"))).toEqual([]);
  });

  it("adds skin tones", () => {
    expect(withSkinTone("👋", "dark")).toBe("👋🏿");
    expect(withSkinTone("✌️", "light")).toBe("✌🏻");
    expect(withSkinTone("🤷‍♀️", "medium")).toBe("🤷🏽‍♀️");
    expect(withSkinTone("👋", "default")).toBe("👋");
    // Every emoji that claims to have tones turns into one single picture.
    const segments = new Intl.Segmenter("en", {granularity: "grapheme"});

    for (const {emoji} of EMOJIS.filter(({hasSkinTones}) => hasSkinTones)) {
      expect([...segments.segment(withSkinTone(emoji, "medium"))]).toHaveLength(1);
    }
  });

  it("keeps showing the chosen emoji while the list holds others", () => {
    const Picker = ({emoji}: {emoji: string[]}) => (
      <EmojiPicker defaultValue="⚽">
        <EmojiPicker.Trigger>
          <EmojiPicker.Value data-testid="value" />
        </EmojiPicker.Trigger>
        <EmojiPicker.Popover>
          <EmojiPicker.Content>
            <EmojiPicker.Grid items={emoji.map((id) => ({id}))}>
              {({id}) => (
                <EmojiPicker.Item id={id} textValue={id}>
                  {id}
                </EmojiPicker.Item>
              )}
            </EmojiPicker.Grid>
          </EmojiPicker.Content>
        </EmojiPicker.Popover>
      </EmojiPicker>
    );
    const {rerender} = render(<Picker emoji={["⚽", "🏀"]} />);

    expect(screen.getByTestId("value").textContent).toBe("⚽");
    rerender(<Picker emoji={["🍎"]} />);
    expect(screen.getByTestId("value").textContent).toBe("⚽");
  });
});

describe("Carousel", () => {
  it("throws a clear error for parts outside a carousel", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Carousel.Next />)).toThrow("only work inside a Carousel");
    log.mockRestore();
  });
});

describe("HoloCard", () => {
  it("only draws the light on a card that is awake", () => {
    const Card = (props: {activateOnHover?: boolean; isInteractive?: boolean}) => (
      <HoloCard data-testid="card" {...props}>
        <HoloCard.Shine data-testid="shine" />
      </HoloCard>
    );
    const {rerender} = render(<Card />);

    expect(screen.getByTestId("shine")).toBeTruthy();
    expect(screen.getByTestId("card").dataset.tiltOnTouch).toBe("true");
    rerender(<Card activateOnHover />);
    expect(screen.queryByTestId("shine")).toBeNull();
    expect(screen.getByTestId("card").dataset.tiltOnTouch).toBeUndefined();
    rerender(<Card isInteractive={false} />);
    expect(screen.getByTestId("card").dataset.active).toBe("false");
  });
});

it("keeps panel sizes in a cookie that a server can read", () => {
  const storage = createCookieStorage();

  storage.setItem("react-resizable-panels:app", '{"main":70}');
  expect(document.cookie).toContain(encodeURIComponent('{"main":70}'));
  localStorage.clear();
  expect(storage.getItem("react-resizable-panels:app")).toBe('{"main":70}');
  expect(storage.getItem("missing")).toBeNull();
});
