import type {Demo} from "../demo.ts";
import type {CommandBackdropProps, CommandContainerProps} from "@tazkarti-tech/ui";
import type {ComponentType, ReactNode, SVGProps} from "react";

import {
  ArrowRightFromSquare,
  Calendar,
  ChartColumn,
  Gear,
  Magnifier,
  Moon,
  Person,
  Plus,
  QrCode,
  Receipt,
  Ticket,
} from "@gravity-ui/icons";
import {Button, Chip, Kbd} from "@heroui/react";
import {Command} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

interface Action {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  id: string;
  keys?: string;
  title: string;
}

const PAGES: Action[] = [
  {icon: Calendar, id: "matches", keys: "M", title: "Matches"},
  {icon: Receipt, id: "orders", keys: "O", title: "Orders"},
  {icon: Person, id: "fans", keys: "F", title: "Fans"},
  {icon: ChartColumn, id: "reports", title: "Reports"},
  {icon: Gear, id: "settings", keys: ",", title: "Settings"},
];

const ACTIONS: Action[] = [
  {icon: Plus, id: "new-match", keys: "N", title: "Create a match"},
  {icon: QrCode, id: "scan", keys: "S", title: "Scan a ticket"},
  {icon: Ticket, id: "refund", title: "Refund a ticket"},
  {icon: Moon, id: "theme", title: "Switch to the dark theme"},
  {icon: ArrowRightFromSquare, id: "logout", title: "Log out"},
];

function renderAction({icon: Icon, id, keys, title}: Action) {
  return (
    <Command.Item key={id} id={id} textValue={title}>
      <Icon />
      {title}
      {keys ? (
        <Kbd variant="light">
          <Kbd.Abbr keyValue="command" />
          <Kbd.Content>{keys}</Kbd.Content>
        </Kbd>
      ) : null}
    </Command.Item>
  );
}

interface PaletteProps {
  children?: (close: () => void) => ReactNode;
  hasShortcut?: boolean;
  label: string;
  size?: CommandContainerProps["size"];
  variant?: CommandBackdropProps["variant"];
}

/** A button that opens the palette, and the palette itself. */
function Palette({children, hasShortcut = false, label, size, variant}: PaletteProps) {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!hasShortcut) return;
    const toggle = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((open) => !open);
    };

    window.addEventListener("keydown", toggle);

    return () => window.removeEventListener("keydown", toggle);
  }, [hasShortcut]);

  return (
    <>
      <Button variant={hasShortcut ? "outline" : "secondary"} onPress={() => setOpen(true)}>
        {label}
        {hasShortcut ? (
          <Kbd>
            <Kbd.Abbr keyValue="command" />
            <Kbd.Content>K</Kbd.Content>
          </Kbd>
        ) : null}
      </Button>
      <Command>
        <Command.Backdrop isOpen={isOpen} variant={variant} onOpenChange={setOpen}>
          <Command.Container size={size}>
            <Command.Dialog>{children?.(close) ?? <Standard close={close} />}</Command.Dialog>
          </Command.Container>
        </Command.Backdrop>
      </Command>
    </>
  );
}

function Standard({close}: {close: () => void}) {
  return (
    <>
      <Command.InputGroup>
        <Command.InputGroup.Prefix>
          <Magnifier />
        </Command.InputGroup.Prefix>
        <Command.InputGroup.Input placeholder="Search pages and actions..." />
        <Command.InputGroup.ClearButton />
        <Command.InputGroup.Suffix>
          <Kbd variant="light">
            <Kbd.Content>Esc</Kbd.Content>
          </Kbd>
        </Command.InputGroup.Suffix>
      </Command.InputGroup>
      <Command.List onAction={close}>
        <Command.Group heading="Go to">{PAGES.map(renderAction)}</Command.Group>
        <Command.Separator />
        <Command.Group heading="Actions">{ACTIONS.map(renderAction)}</Command.Group>
      </Command.List>
    </>
  );
}

function Launcher() {
  const [last, setLast] = useState("nothing yet");

  return (
    <div className="flex flex-col items-center gap-3">
      <Palette hasShortcut label="Open the launcher">
        {(close) => (
          <>
            <Command.InputGroup>
              <Command.InputGroup.Prefix>
                <Magnifier />
              </Command.InputGroup.Prefix>
              <Command.InputGroup.Input placeholder="Where do you want to go?" />
              <Command.InputGroup.ClearButton />
            </Command.InputGroup>
            <Command.List
              renderEmptyState={() => "Nothing matches your search"}
              onAction={(key) => {
                setLast(String(key));
                close();
              }}
            >
              <Command.Group heading="Go to">{PAGES.map(renderAction)}</Command.Group>
              <Command.Group heading="Actions">{ACTIONS.map(renderAction)}</Command.Group>
            </Command.List>
            <Command.Footer>
              <span className="flex items-center gap-1.5">
                <Kbd variant="light">
                  <Kbd.Abbr keyValue="up" />
                  <Kbd.Abbr keyValue="down" />
                </Kbd>
                Move
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd variant="light">
                  <Kbd.Abbr keyValue="enter" />
                </Kbd>
                Open
              </span>
            </Command.Footer>
          </>
        )}
      </Palette>
      <p className="text-sm text-muted">Last choice: {last}</p>
    </div>
  );
}

interface Stadium {
  capacity: string;
  city: string;
  id: string;
  name: string;
}

const STADIUMS: Stadium[] = [
  {capacity: "74,100", city: "Cairo", id: "cairo", name: "Cairo Stadium"},
  {capacity: "86,000", city: "Alexandria", id: "borg", name: "Borg El Arab Stadium"},
  {capacity: "30,000", city: "Cairo", id: "salam", name: "Al Salam Stadium"},
  {capacity: "45,000", city: "Suez", id: "suez", name: "Suez Canal Stadium"},
];

interface StadiumNameProps {
  isActive: boolean;
  onActive: (stadium: Stadium) => void;
  stadium: Stadium;
}

/** The focus stays in the search field, so the item itself reports when it is highlighted. */
function StadiumName({isActive, onActive, stadium}: StadiumNameProps) {
  useEffect(() => {
    if (isActive) onActive(stadium);
  }, [isActive, onActive, stadium]);

  return stadium.name;
}

function SplitView() {
  const [focused, setFocused] = useState(STADIUMS[0]!);

  return (
    <Palette label="Split view" size="lg">
      {(close) => (
        <>
          <Command.InputGroup>
            <Command.InputGroup.Prefix>
              <Magnifier />
            </Command.InputGroup.Prefix>
            <Command.InputGroup.Input placeholder="Search stadiums..." />
          </Command.InputGroup>
          <div className="flex min-h-64 flex-1">
            <Command.List className="border-e border-separator" onAction={close}>
              {STADIUMS.map((stadium) => (
                <Command.Item
                  key={stadium.id}
                  id={stadium.id}
                  textValue={stadium.name}
                >
                  {({isFocused, isHovered}) => (
                    <StadiumName
                      isActive={isFocused || isHovered}
                      stadium={stadium}
                      onActive={setFocused}
                    />
                  )}
                </Command.Item>
              ))}
            </Command.List>
            <div className="flex-1 p-4 max-sm:hidden">
              <p className="font-medium">{focused.name}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted">City</dt>
                <dd>{focused.city}</dd>
                <dt className="text-muted">Capacity</dt>
                <dd>{focused.capacity}</dd>
              </dl>
            </div>
          </div>
        </>
      )}
    </Palette>
  );
}

/** Finds "refund ticket" as well as "ticket refund". */
const matchesEveryWord = (text: string, search: string) =>
  search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.toLowerCase().includes(word));

function SearchTerms() {
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Words in any order
      </Button>
      <Command>
        <Command.Backdrop isOpen={isOpen} onOpenChange={setOpen}>
          <Command.Container>
            <Command.Dialog filter={matchesEveryWord}>
              <Command.Header>
                <Chip size="sm">Tickets</Chip>
                <Chip size="sm">Zamalek vs Al Ahly</Chip>
              </Command.Header>
              <Command.InputGroup>
                <Command.InputGroup.Input placeholder='Try "ticket refund"' />
                <Command.InputGroup.ClearButton />
              </Command.InputGroup>
              <Command.List onAction={() => setOpen(false)}>
                {ACTIONS.map(renderAction)}
              </Command.List>
            </Command.Dialog>
          </Command.Container>
        </Command.Backdrop>
      </Command>
    </>
  );
}

export const demos: Demo[] = [
  {component: Launcher, id: "launcher", title: "Launcher, also with ⌘K or Ctrl+K"},
  {
    component: () => (
      <div className="flex flex-wrap gap-2">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Palette key={size} label={`Size ${size}`} size={size} />
        ))}
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <div className="flex flex-wrap gap-2">
        {(["transparent", "opaque", "blur"] as const).map((variant) => (
          <Palette key={variant} label={variant} variant={variant} />
        ))}
      </div>
    ),
    id: "backdrops",
    title: "Backdrops",
  },
  {component: SplitView, id: "split-view", title: "With details next to the list"},
  {component: SearchTerms, id: "search-terms", title: "Own search and a header"},
];
